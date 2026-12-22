from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import ServiceBookingViewSet, ServicePackageViewSet

router = DefaultRouter()
router.register('packages', ServicePackageViewSet, basename='service-packages')
router.register('bookings', ServiceBookingViewSet, basename='service-bookings')

urlpatterns = [path('', include(router.urls))]
