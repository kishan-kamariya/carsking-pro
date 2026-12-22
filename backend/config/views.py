from django.contrib.auth.models import User
from django.db.models import Avg, Count, Sum
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from orders.models import Order
from products.models import Product
from services.models import ServiceBooking, ServicePackage
from vehicles.models import Vehicle, VehicleInquiry


def home(request):
    return JsonResponse({
        'project': 'CarsKing Pro',
        'version': '2.0.0',
        'message': 'Welcome to CarsKing Pro API!',
        'status': 'running',
        'docs': '/api/docs/',
        'modules': ['Accounts', 'Vehicles', 'Products', 'Orders', 'Services', 'Analytics'],
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({
        'status': 'healthy',
        'service': 'carsking-pro-backend',
        'version': '2.0.0',
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def platform_stats(request):
    available_vehicles = Vehicle.objects.filter(status='available')
    by_type = list(
        available_vehicles.values('vehicle_type').annotate(count=Count('id')).order_by('vehicle_type')
    )
    by_fuel = list(
        available_vehicles.values('fuel_type').annotate(count=Count('id')).order_by('-count')
    )
    by_city = list(
        available_vehicles.values('city').annotate(count=Count('id'), avg_price=Avg('price')).order_by('-count')[:8]
    )
    by_brand = list(
        available_vehicles.values('brand').annotate(count=Count('id'), avg_price=Avg('price')).order_by('-count')[:8]
    )
    avg_price = available_vehicles.aggregate(avg=Avg('price'))['avg'] or 0
    total_inventory_value = available_vehicles.aggregate(total=Sum('price'))['total'] or 0

    return Response({
        'totals': {
            'vehicles': Vehicle.objects.count(),
            'available_vehicles': available_vehicles.count(),
            'verified_vehicles': available_vehicles.filter(is_verified=True).count(),
            'featured_vehicles': available_vehicles.filter(is_featured=True).count(),
            'products': Product.objects.count(),
            'services': ServicePackage.objects.count(),
            'bookings': ServiceBooking.objects.count(),
            'orders': Order.objects.count(),
            'inquiries': VehicleInquiry.objects.count(),
            'users': User.objects.count(),
            'avg_price': round(float(avg_price), 2),
            'total_inventory_value': round(float(total_inventory_value), 2),
        },
        'by_type': by_type,
        'by_fuel': by_fuel,
        'by_city': [
            {
                'city': item['city'],
                'count': item['count'],
                'avg_price': round(float(item['avg_price'] or 0), 2),
            }
            for item in by_city
        ],
        'by_brand': [
            {
                'brand': item['brand'],
                'count': item['count'],
                'avg_price': round(float(item['avg_price'] or 0), 2),
            }
            for item in by_brand
        ],
    })
