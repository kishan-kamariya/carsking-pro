from django.contrib.auth.models import User
from django.db import models


class ServicePackage(models.Model):
    CATEGORIES = [
        ('maintenance', 'Periodic Maintenance'),
        ('detailing', 'Detailing & Ceramic'),
        ('inspection', 'Inspection & Diagnostics'),
        ('ac', 'AC & Electrical'),
        ('wheels', 'Tyres & Alignment'),
        ('scrap', 'Scrap Pickup & Recycling'),
    ]

    name = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    duration_label = models.CharField(max_length=50, default='3 Hours')
    warranty_label = models.CharField(max_length=60, default='1 Month / 1000 km')
    summary = models.TextField()
    includes = models.JSONField(default=list, blank=True)
    image_url = models.URLField(max_length=500, blank=True)
    is_popular = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_popular', 'price']

    def __str__(self):
        return self.name


class ServiceBooking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='service_bookings')
    package = models.ForeignKey(ServicePackage, on_delete=models.CASCADE, related_name='bookings')
    booking_code = models.CharField(max_length=30, unique=True, blank=True)
    vehicle_brand = models.CharField(max_length=80)
    vehicle_model = models.CharField(max_length=80)
    vehicle_year = models.PositiveIntegerField(default=2022)
    registration_number = models.CharField(max_length=20, blank=True)
    fuel_type = models.CharField(max_length=20, default='petrol')
    city = models.CharField(max_length=100, default='Ahmedabad')
    address = models.TextField(blank=True)
    preferred_date = models.DateField()
    time_slot = models.CharField(max_length=30, default='10:00 AM - 12:00 PM')
    pickup_required = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.booking_code} - {self.package.name}"
