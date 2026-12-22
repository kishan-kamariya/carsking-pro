from django.db.models import Count, Sum
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from orders.models import Order
from services.models import ServiceBooking
from vehicles.models import FavoriteVehicle, Vehicle, VehicleInquiry
from .models import UserProfile
from .serializers import (
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    UserProfileSerializer,
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        profile, _ = UserProfile.objects.get_or_create(user=user)
        return Response(
            {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserProfileSerializer(profile).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    def patch(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def put(self, request):
        return self.patch(request)


class DashboardSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        my_vehicles = Vehicle.objects.filter(seller=user)
        my_orders = Order.objects.filter(user=user)
        my_bookings = ServiceBooking.objects.filter(user=user)
        my_favorites = FavoriteVehicle.objects.filter(user=user)
        received_inquiries = VehicleInquiry.objects.filter(vehicle__seller=user)
        sent_inquiries = VehicleInquiry.objects.filter(user=user)

        return Response({
            'listings_count': my_vehicles.count(),
            'active_listings': my_vehicles.filter(status='available').count(),
            'sold_listings': my_vehicles.filter(status='sold').count(),
            'total_listing_views': my_vehicles.aggregate(total=Sum('views_count'))['total'] or 0,
            'saved_count': my_favorites.count(),
            'orders_count': my_orders.count(),
            'total_spent': float(my_orders.aggregate(total=Sum('total_amount'))['total'] or 0),
            'bookings_count': my_bookings.count(),
            'received_inquiries': received_inquiries.count(),
            'sent_inquiries': sent_inquiries.count(),
            'listings_by_status': list(
                my_vehicles.values('status').annotate(count=Count('id'))
            ),
        })
