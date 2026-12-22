import uuid
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import ServiceBooking, ServicePackage
from .serializers import ServiceBookingSerializer, ServicePackageSerializer


class ServicePackageViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ServicePackage.objects.all()
    serializer_class = ServicePackageSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['category', 'is_popular']
    search_fields = ['name', 'summary']


class ServiceBookingViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceBookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        if self.request.user.is_staff:
            return ServiceBooking.objects.select_related('package').all()
        return ServiceBooking.objects.select_related('package').filter(user=self.request.user)

    def perform_create(self, serializer):
        package = serializer.validated_data['package']
        code = f"CKS-{uuid.uuid4().hex[:6].upper()}"
        serializer.save(
            user=self.request.user,
            booking_code=code,
            total_price=package.price,
            status='confirmed',
        )

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.status in ('completed', 'cancelled'):
            return Response({'detail': 'Booking cannot be cancelled.'}, status=status.HTTP_400_BAD_REQUEST)
        booking.status = 'cancelled'
        booking.save(update_fields=['status'])
        return Response(self.get_serializer(booking).data)
