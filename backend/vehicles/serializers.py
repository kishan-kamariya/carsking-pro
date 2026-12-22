from rest_framework import serializers
from accounts.serializers import UserSummarySerializer
from .models import FavoriteVehicle, Vehicle, VehicleImage, VehicleInquiry


class VehicleImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = VehicleImage
        fields = ['id', 'url', 'caption']

    def get_url(self, obj):
        request = self.context.get('request')
        if obj.image:
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class VehicleSerializer(serializers.ModelSerializer):
    seller_info = UserSummarySerializer(source='seller', read_only=True)
    images = VehicleImageSerializer(many=True, read_only=True)
    primary_image = serializers.SerializerMethodField()
    is_favorited = serializers.SerializerMethodField()
    favorites_count = serializers.IntegerField(source='favorited_by.count', read_only=True)
    estimated_emi = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = Vehicle
        fields = [
            'id', 'seller', 'seller_info', 'vehicle_type', 'brand', 'model',
            'variant', 'display_name', 'body_type', 'manufacturing_year', 'price',
            'fuel_type', 'transmission', 'kilometers_driven', 'owners_count',
            'engine_cc', 'mileage_kmpl', 'seating_capacity', 'color',
            'registration_number', 'insurance_type', 'inspection_score',
            'condition_rating', 'description', 'features', 'city', 'state',
            'main_image', 'image_url', 'primary_image', 'images', 'status',
            'is_featured', 'is_verified', 'views_count', 'is_favorited',
            'favorites_count', 'estimated_emi', 'created_at', 'updated_at',
        ]
        read_only_fields = ['seller', 'views_count', 'is_verified', 'created_at', 'updated_at']

    def get_display_name(self, obj):
        parts = [obj.brand, obj.model]
        if obj.variant:
            parts.append(obj.variant)
        return ' '.join(parts)

    def get_primary_image(self, obj):
        request = self.context.get('request')
        if obj.main_image:
            return request.build_absolute_uri(obj.main_image.url) if request else obj.main_image.url
        return obj.image_url

    def get_is_favorited(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        fav_ids = self.context.get('favorite_ids')
        if fav_ids is not None:
            return obj.id in fav_ids
        return FavoriteVehicle.objects.filter(user=request.user, vehicle=obj).exists()

    def get_estimated_emi(self, obj):
        price = float(obj.price or 0)
        if price <= 0 or obj.vehicle_type == 'scrap':
            return 0
        principal = price * 0.80  # 20% down payment
        monthly_rate = 0.095 / 12  # 9.5% p.a.
        months = 60  # 5 years
        factor = (1 + monthly_rate) ** months
        emi = principal * monthly_rate * factor / (factor - 1)
        return round(emi)


class VehicleInquirySerializer(serializers.ModelSerializer):
    vehicle_name = serializers.CharField(source='vehicle.__str__', read_only=True)
    vehicle_price = serializers.DecimalField(source='vehicle.price', max_digits=12, decimal_places=2, read_only=True)
    vehicle_city = serializers.CharField(source='vehicle.city', read_only=True)

    class Meta:
        model = VehicleInquiry
        fields = [
            'id', 'vehicle', 'vehicle_name', 'vehicle_price', 'vehicle_city',
            'user', 'name', 'email', 'phone', 'inquiry_type', 'preferred_date',
            'offer_amount', 'message', 'status', 'created_at',
        ]
        read_only_fields = ['user', 'created_at']


class ValuationRequestSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=['used', 'scrap'], default='used')
    brand = serializers.CharField(max_length=100)
    model = serializers.CharField(max_length=100)
    year = serializers.IntegerField(min_value=1990, max_value=2027)
    fuel_type = serializers.ChoiceField(choices=['petrol', 'diesel', 'cng', 'electric', 'hybrid'])
    kilometers_driven = serializers.IntegerField(min_value=0, default=30000)
    owners_count = serializers.IntegerField(min_value=1, max_value=5, default=1)
    condition = serializers.ChoiceField(
        choices=['excellent', 'good', 'fair', 'damaged'],
        default='good',
    )
    weight_kg = serializers.IntegerField(min_value=500, max_value=4000, default=1200)
