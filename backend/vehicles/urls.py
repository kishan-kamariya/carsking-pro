from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import InstantValuationView, VehicleInquiryViewSet, VehicleViewSet

router = DefaultRouter()
router.register('inquiries', VehicleInquiryViewSet, basename='vehicle-inquiries')
router.register('', VehicleViewSet, basename='vehicles')

urlpatterns = [
    path('evaluate/', InstantValuationView.as_view(), name='vehicle-evaluate'),
    path('', include(router.urls)),
]
