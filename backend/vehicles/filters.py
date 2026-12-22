import django_filters
from .models import Vehicle


class VehicleFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    min_year = django_filters.NumberFilter(field_name='manufacturing_year', lookup_expr='gte')
    max_year = django_filters.NumberFilter(field_name='manufacturing_year', lookup_expr='lte')
    max_km = django_filters.NumberFilter(field_name='kilometers_driven', lookup_expr='lte')
    brand = django_filters.CharFilter(field_name='brand', lookup_expr='iexact')
    city = django_filters.CharFilter(field_name='city', lookup_expr='iexact')
    fuel_type = django_filters.CharFilter(field_name='fuel_type', lookup_expr='iexact')
    transmission = django_filters.CharFilter(field_name='transmission', lookup_expr='iexact')
    vehicle_type = django_filters.CharFilter(field_name='vehicle_type', lookup_expr='iexact')
    body_type = django_filters.CharFilter(field_name='body_type', lookup_expr='iexact')
    status = django_filters.CharFilter(field_name='status', lookup_expr='iexact')

    class Meta:
        model = Vehicle
        fields = [
            'vehicle_type', 'brand', 'city', 'fuel_type', 'transmission',
            'body_type', 'status', 'is_featured', 'is_verified',
            'min_price', 'max_price', 'min_year', 'max_year', 'max_km',
        ]
