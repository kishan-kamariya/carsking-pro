from django.contrib.auth.models import User
from django.db import models


class Vehicle(models.Model):
    VEHICLE_TYPES = [
        ('new', 'New Car'),
        ('used', 'Used Car'),
        ('scrap', 'Scrap Car'),
    ]
    FUEL_TYPES = [
        ('petrol', 'Petrol'),
        ('diesel', 'Diesel'),
        ('cng', 'CNG'),
        ('electric', 'Electric'),
        ('hybrid', 'Hybrid'),
    ]
    TRANSMISSION_TYPES = [
        ('manual', 'Manual'),
        ('automatic', 'Automatic'),
    ]
    BODY_TYPES = [
        ('suv', 'SUV'),
        ('sedan', 'Sedan'),
        ('hatchback', 'Hatchback'),
        ('coupe', 'Coupe'),
        ('luxury', 'Luxury'),
        ('muv', 'MUV'),
        ('ev', 'Electric'),
    ]
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('reserved', 'Reserved'),
        ('pending', 'Pending'),
        ('sold', 'Sold'),
    ]

    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name='vehicles')
    vehicle_type = models.CharField(max_length=10, choices=VEHICLE_TYPES, default='used')
    brand = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    variant = models.CharField(max_length=100, blank=True)
    body_type = models.CharField(max_length=20, choices=BODY_TYPES, default='suv')
    manufacturing_year = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=12, decimal_places=2)
    fuel_type = models.CharField(max_length=10, choices=FUEL_TYPES)
    transmission = models.CharField(max_length=10, choices=TRANSMISSION_TYPES, default='manual')
    kilometers_driven = models.PositiveIntegerField(default=0)
    owners_count = models.PositiveSmallIntegerField(default=1)
    engine_cc = models.PositiveIntegerField(default=1498, blank=True)
    mileage_kmpl = models.DecimalField(max_digits=5, decimal_places=1, default=16.5, blank=True)
    seating_capacity = models.PositiveSmallIntegerField(default=5)
    color = models.CharField(max_length=50, blank=True)
    registration_number = models.CharField(max_length=20, blank=True)
    insurance_type = models.CharField(max_length=50, default='Comprehensive', blank=True)
    inspection_score = models.PositiveSmallIntegerField(default=92)
    condition_rating = models.CharField(max_length=20, default='Excellent', blank=True)
    description = models.TextField()
    features = models.JSONField(default=list, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, default='Gujarat')
    main_image = models.ImageField(upload_to='vehicles/', blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='available')
    is_featured = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=True)
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_featured', '-created_at']

    def __str__(self):
        return f"{self.manufacturing_year} {self.brand} {self.model}"

    @property
    def display_image(self):
        if self.main_image:
            return self.main_image.url
        return self.image_url


class VehicleImage(models.Model):
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='vehicles/gallery/', blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True)
    caption = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return f"Image - {self.vehicle}"


class FavoriteVehicle(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorite_vehicles')
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'vehicle')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} ♥ {self.vehicle}"


class VehicleInquiry(models.Model):
    INQUIRY_TYPES = [
        ('test_drive', 'Test Drive'),
        ('callback', 'Request Callback'),
        ('offer', 'Price Offer'),
        ('scrap_pickup', 'Scrap Pickup'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('contacted', 'Contacted'),
        ('scheduled', 'Scheduled'),
        ('closed', 'Closed'),
    ]

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='inquiries')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='sent_inquiries')
    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    inquiry_type = models.CharField(max_length=20, choices=INQUIRY_TYPES, default='test_drive')
    preferred_date = models.DateField(null=True, blank=True)
    offer_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.inquiry_type} for {self.vehicle} by {self.name}"
