from django.contrib import admin
from .models import FavoriteVehicle, Vehicle, VehicleImage, VehicleInquiry


class VehicleImageInline(admin.TabularInline):
    model = VehicleImage
    extra = 1


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ('brand', 'model', 'manufacturing_year', 'vehicle_type', 'price', 'city', 'status', 'is_featured', 'is_verified')
    list_filter = ('vehicle_type', 'fuel_type', 'transmission', 'status', 'is_featured', 'is_verified', 'city')
    search_fields = ('brand', 'model', 'city', 'registration_number')
    inlines = [VehicleImageInline]


@admin.register(FavoriteVehicle)
class FavoriteVehicleAdmin(admin.ModelAdmin):
    list_display = ('user', 'vehicle', 'created_at')


@admin.register(VehicleInquiry)
class VehicleInquiryAdmin(admin.ModelAdmin):
    list_display = ('vehicle', 'name', 'inquiry_type', 'status', 'preferred_date', 'created_at')
    list_filter = ('inquiry_type', 'status')
