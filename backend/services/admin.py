from django.contrib import admin
from .models import ServiceBooking, ServicePackage


@admin.register(ServicePackage)
class ServicePackageAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'duration_label', 'is_popular')
    list_filter = ('category', 'is_popular')


@admin.register(ServiceBooking)
class ServiceBookingAdmin(admin.ModelAdmin):
    list_display = ('booking_code', 'user', 'package', 'preferred_date', 'city', 'status')
    list_filter = ('status', 'city')
