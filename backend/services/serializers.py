from rest_framework import serializers
from .models import ServiceBooking, ServicePackage


class ServicePackageSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = ServicePackage
        fields = [
            'id', 'name', 'category', 'category_display', 'price', 'original_price',
            'duration_label', 'warranty_label', 'summary', 'includes', 'image_url',
            'is_popular', 'created_at',
        ]


class ServiceBookingSerializer(serializers.ModelSerializer):
    package_name = serializers.CharField(source='package.name', read_only=True)
    package_category = serializers.CharField(source='package.get_category_display', read_only=True)
    package_image = serializers.CharField(source='package.image_url', read_only=True)

    class Meta:
        model = ServiceBooking
        fields = [
            'id', 'booking_code', 'package', 'package_name', 'package_category',
            'package_image', 'vehicle_brand', 'vehicle_model', 'vehicle_year',
            'registration_number', 'fuel_type', 'city', 'address', 'preferred_date',
            'time_slot', 'pickup_required', 'notes', 'total_price', 'status', 'created_at',
        ]
        read_only_fields = ['booking_code', 'total_price', 'created_at']
