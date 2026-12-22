from django.db.models import Count, F, Max, Min, Q
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend

from .filters import VehicleFilter
from .models import FavoriteVehicle, Vehicle, VehicleInquiry
from .permissions import IsOwnerOrReadOnly
from .serializers import (
    ValuationRequestSerializer,
    VehicleInquirySerializer,
    VehicleSerializer,
)


class VehicleViewSet(viewsets.ModelViewSet):
    queryset = (
        Vehicle.objects.select_related('seller', 'seller__profile')
        .prefetch_related('images', 'favorited_by')
        .all()
    )
    serializer_class = VehicleSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = VehicleFilter
    search_fields = ['brand', 'model', 'variant', 'city', 'state', 'fuel_type', 'body_type', 'description']
    ordering_fields = ['price', 'manufacturing_year', 'kilometers_driven', 'created_at', 'views_count', 'inspection_score']
    ordering = ['-is_featured', '-created_at']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if self.request.user.is_authenticated:
            context['favorite_ids'] = set(
                FavoriteVehicle.objects.filter(user=self.request.user).values_list('vehicle_id', flat=True)
            )
        return context

    def perform_create(self, serializer):
        image_url = self.request.data.get('image_url', '')
        if not image_url and not self.request.FILES.get('main_image'):
            image_url = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200'
        serializer.save(seller=self.request.user, image_url=image_url, is_verified=False)

    @action(detail=True, methods=['post'], permission_classes=[permissions.AllowAny])
    def increment_view(self, request, pk=None):
        Vehicle.objects.filter(pk=pk).update(views_count=F('views_count') + 1)
        vehicle = self.get_object()
        return Response({'views_count': vehicle.views_count})

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def toggle_favorite(self, request, pk=None):
        vehicle = self.get_object()
        fav, created = FavoriteVehicle.objects.get_or_create(user=request.user, vehicle=vehicle)
        if not created:
            fav.delete()
            return Response({'favorited': False, 'favorites_count': vehicle.favorited_by.count()})
        return Response({'favorited': True, 'favorites_count': vehicle.favorited_by.count()})

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def favorites(self, request):
        ids = FavoriteVehicle.objects.filter(user=request.user).values_list('vehicle_id', flat=True)
        qs = self.get_queryset().filter(id__in=ids)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_listings(self, request):
        qs = self.get_queryset().filter(seller=request.user).order_by('-created_at')
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True, status='available')[:6]
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def facets(self, request):
        available = Vehicle.objects.filter(status='available')
        price_bounds = available.aggregate(min_price=Min('price'), max_price=Max('price'))
        return Response({
            'brands': list(available.values('brand').annotate(count=Count('id')).order_by('brand')),
            'cities': list(available.values('city').annotate(count=Count('id')).order_by('city')),
            'fuel_types': list(available.values('fuel_type').annotate(count=Count('id')).order_by('fuel_type')),
            'body_types': list(available.values('body_type').annotate(count=Count('id')).order_by('body_type')),
            'vehicle_types': list(available.values('vehicle_type').annotate(count=Count('id')).order_by('vehicle_type')),
            'min_price': float(price_bounds['min_price'] or 0),
            'max_price': float(price_bounds['max_price'] or 5000000),
            'total_available': available.count(),
        })

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def compare(self, request):
        ids_param = request.query_params.get('ids', '')
        try:
            ids = [int(i) for i in ids_param.split(',') if i.strip()][:3]
        except ValueError:
            return Response({'detail': 'Invalid vehicle IDs.'}, status=status.HTTP_400_BAD_REQUEST)
        qs = self.get_queryset().filter(id__in=ids)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


class VehicleInquiryViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleInquirySerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return VehicleInquiry.objects.select_related('vehicle').all()
        return VehicleInquiry.objects.select_related('vehicle').filter(
            Q(user=user) | Q(vehicle__seller=user)
        ).distinct()

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)


class InstantValuationView(APIView):
    permission_classes = [permissions.AllowAny]

    BRAND_BASE_VALUES = {
        'bmw': 4800000,
        'mercedes-benz': 5600000,
        'audi': 4600000,
        'porsche': 9500000,
        'land rover': 7200000,
        'toyota': 2200000,
        'hyundai': 1350000,
        'tata': 1150000,
        'mahindra': 1650000,
        'maruti suzuki': 900000,
        'honda': 1250000,
        'kia': 1400000,
        'skoda': 1550000,
        'volkswagen': 1450000,
        'mg': 1600000,
    }

    def post(self, request):
        serializer = ValuationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if data['mode'] == 'scrap':
            weight = data['weight_kg']
            rate_per_kg = {'petrol': 38, 'diesel': 42, 'cng': 40, 'electric': 48, 'hybrid': 46}[data['fuel_type']]
            metal_value = weight * rate_per_kg
            parts_bonus = {'excellent': 28000, 'good': 19000, 'fair': 11000, 'damaged': 5000}[data['condition']]
            low = round((metal_value + parts_bonus * 0.7) / 1000) * 1000
            mid = round((metal_value + parts_bonus) / 1000) * 1000
            high = round((metal_value + parts_bonus * 1.25) / 1000) * 1000
            return Response({
                'mode': 'scrap',
                'estimated_low': low,
                'estimated_value': mid,
                'estimated_high': high,
                'breakdown': {
                    'scrap_metal_value': metal_value,
                    'recoverable_parts_bonus': parts_bonus,
                    'free_pickup': True,
                    'rto_certificate_included': True,
                },
                'summary': 'Instant certified eco-recycling quote with free doorstep towing & RC deregistration support.',
            })

        brand_key = data['brand'].strip().lower()
        base = self.BRAND_BASE_VALUES.get(brand_key, 1300000)
        age = max(0, 2026 - data['year'])
        depreciation = (0.88 ** min(age, 12))
        km_penalty = max(0.58, 1 - (data['kilometers_driven'] / 300000))
        owner_factor = {1: 1.0, 2: 0.93, 3: 0.85, 4: 0.78, 5: 0.72}[data['owners_count']]
        fuel_factor = {'electric': 1.04, 'hybrid': 1.06, 'diesel': 1.0, 'petrol': 0.98, 'cng': 0.96}[data['fuel_type']]
        condition_factor = {'excellent': 1.08, 'good': 1.0, 'fair': 0.88, 'damaged': 0.68}[data['condition']]

        mid = round((base * depreciation * km_penalty * owner_factor * fuel_factor * condition_factor) / 5000) * 5000
        mid = max(mid, 65000)
        low = round((mid * 0.93) / 5000) * 5000
        high = round((mid * 1.07) / 5000) * 5000

        return Response({
            'mode': 'used',
            'estimated_low': low,
            'estimated_value': mid,
            'estimated_high': high,
            'breakdown': {
                'base_segment_value': base,
                'age_years': age,
                'condition_multiplier': condition_factor,
                'owner_multiplier': owner_factor,
                'fuel_multiplier': fuel_factor,
            },
            'summary': 'Estimated market valuation derived from depreciation curve, mileage, ownership history, and Gujarat market demand.',
        })
