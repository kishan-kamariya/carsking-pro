from datetime import date, timedelta
from decimal import Decimal
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import UserProfile
from orders.models import Order, OrderItem
from products.models import Product, ProductCategory
from services.models import ServiceBooking, ServicePackage
from vehicles.models import FavoriteVehicle, Vehicle, VehicleImage, VehicleInquiry


class Command(BaseCommand):
    help = 'Seed CarsKing Pro with rich presentation-ready demo data'

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE('Seeding CarsKing Pro database...'))

        # 1. Users
        demo_buyer, created = User.objects.get_or_create(
            username='demo',
            defaults={
                'email': 'demo@carsking.in',
                'first_name': 'Aarav',
                'last_name': 'Patel',
            },
        )
        if created:
            demo_buyer.set_password('CarsKing@2026')
            demo_buyer.save()
        UserProfile.objects.update_or_create(
            user=demo_buyer,
            defaults={
                'phone': '+91 98765 43210',
                'role': 'both',
                'city': 'Ahmedabad',
                'state': 'Gujarat',
                'address': '402, Titanium City Centre, Satellite Road',
                'pin_code': '380015',
                'bio': 'Car enthusiast & verified CarsKing Pro member.',
                'is_verified': True,
            },
        )

        dealer_user, created = User.objects.get_or_create(
            username='carsking_motors',
            defaults={
                'email': 'dealer@carsking.in',
                'first_name': 'Rohan',
                'last_name': 'Desai',
                'is_staff': True,
            },
        )
        if created:
            dealer_user.set_password('Dealer@2026')
            dealer_user.save()
        UserProfile.objects.update_or_create(
            user=dealer_user,
            defaults={
                'phone': '+91 99001 22334',
                'role': 'dealer',
                'city': 'Surat',
                'state': 'Gujarat',
                'address': 'SG Highway Showroom Hub, Near Prahlad Nagar',
                'pin_code': '395007',
                'bio': 'Certified Luxury & Pre-Owned Automobile Specialist.',
                'is_verified': True,
            },
        )

        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@carsking.in',
                'first_name': 'CarsKing',
                'last_name': 'Admin',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            admin_user.set_password('Admin@2026')
            admin_user.save()
        UserProfile.objects.update_or_create(
            user=admin_user,
            defaults={'phone': '+91 90000 11111', 'role': 'dealer', 'city': 'Ahmedabad', 'state': 'Gujarat', 'is_verified': True},
        )

        # 2. Vehicles (18 curated vehicles: Used, New, Scrap)
        vehicles_data = [
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'BMW', 'model': '3 Series', 'variant': '330i M Sport',
                'body_type': 'sedan', 'manufacturing_year': 2023, 'price': 4450000, 'fuel_type': 'petrol',
                'transmission': 'automatic', 'kilometers_driven': 14200, 'owners_count': 1, 'engine_cc': 1998,
                'mileage_kmpl': 16.1, 'seating_capacity': 5, 'color': 'Mineral Grey Metallic',
                'registration_number': 'GJ-01-WK-9009', 'inspection_score': 98, 'condition_rating': 'Showroom',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': True, 'is_verified': True, 'views_count': 412,
                'description': 'Single-owner BMW 330i M Sport with full dealership service history, Harman Kardon surround audio, adaptive LED headlights, and ceramic paint protection.',
                'features': ['Panoramic Sunroof', 'Harman Kardon Audio', '360° Camera', 'Wireless CarPlay', 'ADAS Stage 2', 'Ambient Lighting'],
                'image_url': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200',
                'gallery': [
                    'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=1200',
                    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=1200',
                ],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'Mercedes-Benz', 'model': 'C-Class', 'variant': 'C 220d Avantgarde',
                'body_type': 'luxury', 'manufacturing_year': 2023, 'price': 5190000, 'fuel_type': 'diesel',
                'transmission': 'automatic', 'kilometers_driven': 11500, 'owners_count': 1, 'engine_cc': 1993,
                'mileage_kmpl': 23.0, 'seating_capacity': 5, 'color': 'Obsidian Black',
                'registration_number': 'GJ-05-MB-2201', 'inspection_score': 97, 'condition_rating': 'Showroom',
                'city': 'Surat', 'state': 'Gujarat', 'is_featured': True, 'is_verified': True, 'views_count': 389,
                'description': 'Immaculate Obsidian Black C-Class with vertical MBUX OLED touchscreen, Burmester 3D sound, ventilated memory seats, and active brake assist.',
                'features': ['MBUX OLED Display', 'Panoramic Sunroof', 'Ventilated Seats', 'Air Suspension', 'Wireless Charging', 'Parking Pilot'],
                'image_url': 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200',
                'gallery': [
                    'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=1200',
                    'https://images.unsplash.com/photo-1563720223185-11003d516935?w=1200',
                ],
            },
            {
                'seller': demo_buyer, 'vehicle_type': 'used', 'brand': 'Porsche', 'model': 'Cayenne', 'variant': 'Coupe Platinum',
                'body_type': 'luxury', 'manufacturing_year': 2022, 'price': 11800000, 'fuel_type': 'hybrid',
                'transmission': 'automatic', 'kilometers_driven': 19400, 'owners_count': 1, 'engine_cc': 2995,
                'mileage_kmpl': 12.8, 'seating_capacity': 5, 'color': 'Carrara White',
                'registration_number': 'GJ-01-PC-0007', 'inspection_score': 99, 'condition_rating': 'Mint',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': True, 'is_verified': True, 'views_count': 620,
                'description': 'Collector-grade Porsche Cayenne Coupe E-Hybrid with Sport Chrono package, 21-inch RS Spyder alloys, BOSE surround sound, and PPF wrap.',
                'features': ['Sport Chrono Package', 'Air Suspension', 'BOSE Surround', 'Matrix LED', 'Full PPF Wrap', 'Head-Up Display'],
                'image_url': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200',
                'gallery': [
                    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200',
                ],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'new', 'brand': 'Hyundai', 'model': 'Creta', 'variant': 'SX (O) Turbo DCT',
                'body_type': 'suv', 'manufacturing_year': 2026, 'price': 2045000, 'fuel_type': 'petrol',
                'transmission': 'automatic', 'kilometers_driven': 0, 'owners_count': 1, 'engine_cc': 1482,
                'mileage_kmpl': 18.4, 'seating_capacity': 5, 'color': 'Titan Grey',
                'registration_number': 'NEW-SHOWROOM', 'inspection_score': 100, 'condition_rating': 'Brand New',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': True, 'is_verified': True, 'views_count': 540,
                'description': 'Brand-new 2026 Creta SX(O) Turbo DCT with Level 2 ADAS, dual 10.25-inch curved screens, panoramic sunroof, and factory 5-year warranty.',
                'features': ['Level 2 ADAS', 'Dual 10.25" Displays', 'Ventilated Seats', 'BOSE 8-Speaker', '360° Camera', 'Panoramic Sunroof'],
                'image_url': 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200',
                'gallery': [],
            },
            {
                'seller': demo_buyer, 'vehicle_type': 'used', 'brand': 'Audi', 'model': 'A6', 'variant': '45 TFSI Technology',
                'body_type': 'sedan', 'manufacturing_year': 2022, 'price': 4890000, 'fuel_type': 'petrol',
                'transmission': 'automatic', 'kilometers_driven': 24800, 'owners_count': 1, 'engine_cc': 1984,
                'mileage_kmpl': 14.1, 'seating_capacity': 5, 'color': 'Firmament Blue',
                'registration_number': 'GJ-06-AU-4500', 'inspection_score': 95, 'condition_rating': 'Excellent',
                'city': 'Vadodara', 'state': 'Gujarat', 'is_featured': True, 'is_verified': True, 'views_count': 284,
                'description': 'Executive Audi A6 Technology edition featuring Bang & Olufsen audio, 4-zone climate control, Matrix LED headlights, and virtual cockpit plus.',
                'features': ['Bang & Olufsen Audio', '4-Zone Climate', 'Virtual Cockpit', 'Matrix LED', 'Soft-Close Doors', 'Panoramic Roof'],
                'image_url': 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'new', 'brand': 'Tata', 'model': 'Harrier EV', 'variant': 'Empowered+ AWD',
                'body_type': 'ev', 'manufacturing_year': 2026, 'price': 2690000, 'fuel_type': 'electric',
                'transmission': 'automatic', 'kilometers_driven': 0, 'owners_count': 1, 'engine_cc': 0,
                'mileage_kmpl': 540.0, 'seating_capacity': 5, 'color': 'Pristine White',
                'registration_number': 'NEW-EV-2026', 'inspection_score': 100, 'condition_rating': 'Brand New',
                'city': 'Rajkot', 'state': 'Gujarat', 'is_featured': True, 'is_verified': True, 'views_count': 498,
                'description': 'Next-gen all-electric AWD SUV with 540 km certified range, V2L bidirectional charging, JBL cinematic audio, and 5-star Bharat NCAP safety.',
                'features': ['540 km EV Range', 'All-Wheel Drive', 'V2L Charging', '12.3" OLED Screen', 'Level 2 ADAS', 'Fast DC Charge'],
                'image_url': 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200',
                'gallery': [],
            },
            {
                'seller': demo_buyer, 'vehicle_type': 'used', 'brand': 'Toyota', 'model': 'Fortuner', 'variant': 'Legender 4x4 AT',
                'body_type': 'suv', 'manufacturing_year': 2022, 'price': 4150000, 'fuel_type': 'diesel',
                'transmission': 'automatic', 'kilometers_driven': 34500, 'owners_count': 1, 'engine_cc': 2755,
                'mileage_kmpl': 14.2, 'seating_capacity': 7, 'color': 'Pearl White / Black',
                'registration_number': 'GJ-03-FT-8888', 'inspection_score': 94, 'condition_rating': 'Excellent',
                'city': 'Rajkot', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 331,
                'description': 'Commanding Fortuner Legender 4x4 Diesel Automatic with dual-tone finish, powered tailgate, JBL sound system, and verified Toyota service stamps.',
                'features': ['4x4 Terrain Mode', 'Powered Tailgate', 'Ventilated Seats', '7-Seater', 'JBL Audio', 'Cruise Control'],
                'image_url': 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'Mahindra', 'model': 'XUV700', 'variant': 'AX7 Luxury Pack',
                'body_type': 'suv', 'manufacturing_year': 2023, 'price': 2190000, 'fuel_type': 'diesel',
                'transmission': 'automatic', 'kilometers_driven': 18900, 'owners_count': 1, 'engine_cc': 2184,
                'mileage_kmpl': 16.5, 'seating_capacity': 7, 'color': 'Midnight Black',
                'registration_number': 'GJ-05-XV-7700', 'inspection_score': 95, 'condition_rating': 'Excellent',
                'city': 'Surat', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 265,
                'description': 'Flagship XUV700 AX7L Diesel AT with Skyroof, Sony 12-speaker 3D sound, flush door handles, ADAS suite, and blind-view monitor.',
                'features': ['Skyroof Sunroof', 'Sony 3D Audio', 'ADAS Suite', '360° Camera', 'Dual HD Screens', '7-Seater'],
                'image_url': 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'Kia', 'model': 'Seltos', 'variant': 'GTX+ Diesel AT',
                'body_type': 'suv', 'manufacturing_year': 2023, 'price': 1760000, 'fuel_type': 'diesel',
                'transmission': 'automatic', 'kilometers_driven': 21000, 'owners_count': 1, 'engine_cc': 1493,
                'mileage_kmpl': 19.1, 'seating_capacity': 5, 'color': 'Aurora Black Pearl',
                'registration_number': 'GJ-01-KS-1420', 'inspection_score': 93, 'condition_rating': 'Excellent',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 192,
                'description': 'Feature-packed Kia Seltos GTX+ facelift with dual panoramic displays, smart air purifier, BOSE audio, and heads-up display.',
                'features': ['Dual Zone AC', 'Air Purifier', 'BOSE Audio', 'Ventilated Seats', 'Panoramic Sunroof', 'ADAS'],
                'image_url': 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'Honda', 'model': 'City', 'variant': 'ZX e:HEV Hybrid',
                'body_type': 'sedan', 'manufacturing_year': 2023, 'price': 1680000, 'fuel_type': 'hybrid',
                'transmission': 'automatic', 'kilometers_driven': 16400, 'owners_count': 1, 'engine_cc': 1498,
                'mileage_kmpl': 27.1, 'seating_capacity': 5, 'color': 'Radiant Red',
                'registration_number': 'GJ-23-HC-5544', 'inspection_score': 96, 'condition_rating': 'Mint',
                'city': 'Anand', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 176,
                'description': 'Ultra-efficient Honda City Strong Hybrid returning 27 km/l in city traffic, equipped with Honda Sensing ADAS and electric sunroof.',
                'features': ['27.1 km/l Hybrid', 'Honda Sensing', 'LaneWatch Camera', 'Electric Sunroof', 'Leatherette Cabin', 'Keyless Entry'],
                'image_url': 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'new', 'brand': 'BMW', 'model': 'i4', 'variant': 'eDrive40 Gran Coupe',
                'body_type': 'ev', 'manufacturing_year': 2026, 'price': 7250000, 'fuel_type': 'electric',
                'transmission': 'automatic', 'kilometers_driven': 0, 'owners_count': 1, 'engine_cc': 0,
                'mileage_kmpl': 590.0, 'seating_capacity': 5, 'color': 'Frozen Portimao Blue',
                'registration_number': 'NEW-EV-BMW', 'inspection_score': 100, 'condition_rating': 'Brand New',
                'city': 'Surat', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 312,
                'description': 'Pure electric gran coupe delivering 340 hp, 590 km WLTP range, curved BMW Operating System 8.5 display, and complimentary home wallbox.',
                'features': ['590 km Range', '340 HP Electric', 'Wallbox Charger', 'Laser Headlights', 'Adaptive Cruise', 'Harman Kardon'],
                'image_url': 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'new', 'brand': 'Maruti Suzuki', 'model': 'Grand Vitara', 'variant': 'Alpha+ Strong Hybrid',
                'body_type': 'suv', 'manufacturing_year': 2026, 'price': 1980000, 'fuel_type': 'hybrid',
                'transmission': 'automatic', 'kilometers_driven': 0, 'owners_count': 1, 'engine_cc': 1490,
                'mileage_kmpl': 27.9, 'seating_capacity': 5, 'color': 'Grandeur Grey',
                'registration_number': 'NEW-MS-2026', 'inspection_score': 100, 'condition_rating': 'Brand New',
                'city': 'Vadodara', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 241,
                'description': 'India’s highest-mileage SUV with strong hybrid e-CVT, dual panoramic sunroof, head-up display, and 360° surround view camera.',
                'features': ['27.9 km/l Mileage', 'Head-Up Display', 'Ventilated Seats', 'Panoramic Sunroof', '360° Camera', '6 Airbags'],
                'image_url': 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1200',
                'gallery': [],
            },
            {
                'seller': demo_buyer, 'vehicle_type': 'used', 'brand': 'Volkswagen', 'model': 'Virtus', 'variant': 'GT Plus DSG',
                'body_type': 'sedan', 'manufacturing_year': 2024, 'price': 1620000, 'fuel_type': 'petrol',
                'transmission': 'automatic', 'kilometers_driven': 9800, 'owners_count': 1, 'engine_cc': 1498,
                'mileage_kmpl': 19.6, 'seating_capacity': 5, 'color': 'Wild Cherry Red',
                'registration_number': 'GJ-01-VW-1500', 'inspection_score': 96, 'condition_rating': 'Showroom',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 278,
                'description': 'Enthusiast-spec Virtus GT Plus with 1.5L EVO TSI engine, 7-speed DSG gearbox, red brake calipers, and active cylinder deactivation.',
                'features': ['1.5L Turbo TSI', '7-Speed DSG', 'Ventilated Seats', 'Digital Cockpit', 'Wireless CarPlay', '5-Star Safety'],
                'image_url': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200',
                'gallery': [],
            },
            {
                'seller': demo_buyer, 'vehicle_type': 'used', 'brand': 'Land Rover', 'model': 'Defender', 'variant': '110 SE Diesel',
                'body_type': 'suv', 'manufacturing_year': 2023, 'price': 9650000, 'fuel_type': 'diesel',
                'transmission': 'automatic', 'kilometers_driven': 17600, 'owners_count': 1, 'engine_cc': 2997,
                'mileage_kmpl': 11.5, 'seating_capacity': 7, 'color': 'Pangea Green',
                'registration_number': 'GJ-01-LR-0110', 'inspection_score': 98, 'condition_rating': 'Mint',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 518,
                'description': 'Iconic Pangea Green Defender 110 with Meridian surround sound, air suspension, wade sensing, and factory explorer roof rack pack.',
                'features': ['Meridian Audio', 'Wade Sensing', 'Air Suspension', '3D Surround Cam', 'Terrain Response', 'Heated/Cooled Seats'],
                'image_url': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200',
                'gallery': [],
            },
            {
                'seller': demo_buyer, 'vehicle_type': 'scrap', 'brand': 'Maruti Suzuki', 'model': 'Swift Dzire', 'variant': 'VDi End-of-Life',
                'body_type': 'sedan', 'manufacturing_year': 2010, 'price': 72000, 'fuel_type': 'diesel',
                'transmission': 'manual', 'kilometers_driven': 185000, 'owners_count': 3, 'engine_cc': 1248,
                'mileage_kmpl': 18.0, 'seating_capacity': 5, 'color': 'Silver',
                'registration_number': 'GJ-01-SD-3099', 'inspection_score': 42, 'condition_rating': 'Scrap / Parts',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 84,
                'description': '16-year-old diesel sedan eligible for certified eco-scrapping. Complete RC available, running engine block and intact body shell for parts recovery.',
                'features': ['RC Available', 'Free Towing', 'Certified Recycling', 'Salvageable Engine'],
                'image_url': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'scrap', 'brand': 'Hyundai', 'model': 'i20', 'variant': 'Sportz Petrol Scrap',
                'body_type': 'hatchback', 'manufacturing_year': 2011, 'price': 58000, 'fuel_type': 'petrol',
                'transmission': 'manual', 'kilometers_driven': 142000, 'owners_count': 2, 'engine_cc': 1197,
                'mileage_kmpl': 15.0, 'seating_capacity': 5, 'color': 'Charcoal Grey',
                'registration_number': 'GJ-05-HY-1102', 'inspection_score': 38, 'condition_rating': 'Scrap / Parts',
                'city': 'Surat', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 61,
                'description': 'Certified scrap vehicle with intact doors, glass, alternator, and alloy wheels. Eligible for Certificate of Deposit (CD) new-car discount.',
                'features': ['CD Certificate Ready', 'Clean Title', 'Intact Glass & Doors', 'Doorstep Pickup'],
                'image_url': 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'Hyundai', 'model': 'Verna', 'variant': 'SX(O) 1.5 Turbo',
                'body_type': 'sedan', 'manufacturing_year': 2024, 'price': 1590000, 'fuel_type': 'petrol',
                'transmission': 'automatic', 'kilometers_driven': 12300, 'owners_count': 1, 'engine_cc': 1482,
                'mileage_kmpl': 20.6, 'seating_capacity': 5, 'color': 'Abyss Black',
                'registration_number': 'GJ-06-VR-9901', 'inspection_score': 97, 'condition_rating': 'Showroom',
                'city': 'Vadodara', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 154,
                'description': 'Sleek parametric sedan with 160 PS turbo petrol, heated and ventilated front seats, BOSE premium sound, and electric parking brake.',
                'features': ['Heated & Cooled Seats', 'Level 2 ADAS', 'BOSE Audio', '64-Color Ambient', 'Electric Sunroof', 'Smart Trunk'],
                'image_url': 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200',
                'gallery': [],
            },
            {
                'seller': dealer_user, 'vehicle_type': 'used', 'brand': 'MG', 'model': 'ZS EV', 'variant': 'Exclusive Pro',
                'body_type': 'ev', 'manufacturing_year': 2024, 'price': 2120000, 'fuel_type': 'electric',
                'transmission': 'automatic', 'kilometers_driven': 8500, 'owners_count': 1, 'engine_cc': 0,
                'mileage_kmpl': 461.0, 'seating_capacity': 5, 'color': 'Glaze Red',
                'registration_number': 'GJ-01-MG-0046', 'inspection_score': 98, 'condition_rating': 'Showroom',
                'city': 'Ahmedabad', 'state': 'Gujarat', 'is_featured': False, 'is_verified': True, 'views_count': 205,
                'description': 'Nearly new MG ZS EV with 50.3 kWh battery pack, dual-pane Sky Roof, Level 2 ADAS, and transferable 8-year battery warranty.',
                'features': ['461 km Range', 'Dual-Pane Sky Roof', '8-Yr Battery Warranty', 'ADAS Level 2', 'i-SMART Connected', 'DC Fast Charge'],
                'image_url': 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=1200',
                'gallery': [],
            },
        ]

        created_vehicles = []
        for item in vehicles_data:
            gallery = item.pop('gallery', [])
            vehicle, v_created = Vehicle.objects.update_or_create(
                brand=item['brand'],
                model=item['model'],
                manufacturing_year=item['manufacturing_year'],
                registration_number=item['registration_number'],
                defaults=item,
            )
            if v_created and gallery:
                for g_url in gallery:
                    VehicleImage.objects.create(vehicle=vehicle, image_url=g_url, caption=f"{vehicle.brand} {vehicle.model} View")
            created_vehicles.append(vehicle)

        # 3. Product Categories & Accessories
        cat_specs = [
            ('Interior Luxury', 'interior-luxury', 'Premium seat covers, 7D mats, ambient lighting & cabin organizers.'),
            ('Smart Electronics', 'smart-electronics', '4K dashcams, wireless CarPlay adapters, TPMS & GPS trackers.'),
            ('Detailing & Care', 'detailing-care', 'Ceramic coatings, microfiber kits, foams & leather conditioners.'),
            ('Performance & Parts', 'performance-parts', 'Brake pads, synthetic oils, HEPA filters & LED lighting.'),
            ('EV Charging', 'ev-charging', 'Portable Type-2 chargers, wallboxes & cable organizers.'),
        ]
        cats = {}
        for name, slug, desc in cat_specs:
            cat, _ = ProductCategory.objects.update_or_create(slug=slug, defaults={'name': name, 'description': desc})
            cats[slug] = cat

        products_data = [
            ('smart-electronics', '4K Dual-Channel AI Dashcam Pro', '70mai', 'CK-EL-001', 11999, 15999, 24, 'Universal Fit', 'Ultra-HD Sony STARVIS 2 sensor with night vision, ADAS alerts, GPS logger, and 24H parking surveillance.', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900', 4.9, 214, True),
            ('interior-luxury', '7D Custom Leather Floor Mats', 'CarsKing Luxe', 'CK-IN-002', 4499, 6999, 45, 'SUV / Sedan Models', 'Waterproof diamond-stitched eco-leather floor mats with removable grass carpet layer and anti-slip backing.', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900', 4.8, 189, True),
            ('detailing-care', '9H Graphene Ceramic Coating Kit', 'MeguiarPro', 'CK-DC-003', 3299, 4999, 32, 'All Paint Types', 'Professional 5-year hydrophobic paint shield resisting UV oxidation, swirl marks, bird droppings, and acid rain.', 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=900', 4.9, 162, True),
            ('ev-charging', '7.4kW Smart AC Home Wallbox', 'VoltDrive', 'CK-EV-004', 28900, 34999, 12, 'Type-2 CCS EVs', 'Wi-Fi & app-enabled smart EV charger with RFID lock, dynamic load balancing, and IP65 weatherproof casing.', 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900', 4.9, 96, True),
            ('smart-electronics', 'Wireless CarPlay & Android Auto AI Box', 'AutoLink', 'CK-EL-005', 5999, 8999, 38, 'OEM Wired CarPlay Cars', 'Plug-and-play ultra-low latency 5GHz wireless dongle with built-in navigation and voice assistant support.', 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=900', 4.7, 312, False),
            ('interior-luxury', 'Nappa Perforated Seat Covers (Full Set)', 'Artisan Auto', 'CK-IN-006', 8999, 12999, 18, '5-Seater Cars', 'Airbag-compatible luxury perforated Nappa leatherette seat covers with ergonomic lumbar bolstering.', 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900', 4.8, 128, False),
            ('performance-parts', '5W-40 Fully Synthetic Engine Oil (5L)', 'Motul', 'CK-PP-007', 3850, 4500, 60, 'Turbo Petrol & Diesel', 'High-temperature ester-based synthetic motor oil reducing friction and extending turbocharger life.', 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900', 4.9, 410, False),
            ('performance-parts', 'Ceramic Low-Dust Brake Pad Set', 'Brembo', 'CK-PP-008', 5499, 7200, 22, 'SUV & Executive Sedans', 'OEM-grade ceramic compound pads engineered for quiet stopping power and minimal alloy wheel dust.', 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900', 4.8, 95, False),
            ('smart-electronics', 'Solar Digital TPMS (4 Internal Sensors)', 'SensAir', 'CK-EL-009', 2699, 3999, 50, 'Universal Fit', 'Real-time tire pressure and temperature readout with instant high/low leak warning alarms.', 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=900', 4.6, 174, False),
            ('detailing-care', 'Cordless High-Pressure Car Washer', 'AquaJet', 'CK-DC-010', 4999, 7499, 27, 'Universal Fit', 'Portable 48V rechargeable pressure washer with snow foam cannon and 5-in-1 spray nozzle.', 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=900', 4.7, 203, False),
            ('interior-luxury', 'HEPA H13 Smart Cabin Air Purifier', 'PureCabin', 'CK-IN-011', 3499, 4999, 34, 'Cupholder Universal', 'Removes 99.97% of PM2.5, smoke, pollen, and odors with real-time digital AQI ring indicator.', 'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=900', 4.6, 87, False),
            ('ev-charging', 'Heavy-Duty Portable 3.3kW EV Cable', 'VoltDrive', 'CK-EV-012', 9499, 12999, 19, '15A Plug EVs', '5-meter flame-retardant armored charging cable with surge protection and thermal shutoff.', 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=900', 4.8, 63, False),
        ]
        created_products = []
        for cat_slug, name, brand, sku, price, mrp, stock, compat, desc, img, rating, rev, feat in products_data:
            prod, _ = Product.objects.update_or_create(
                sku=sku,
                defaults={
                    'category': cats[cat_slug], 'name': name, 'brand': brand, 'price': price, 'mrp': mrp,
                    'stock': stock, 'compatibility': compat, 'description': desc, 'image_url': img,
                    'rating': rating, 'reviews_count': rev, 'is_featured': feat,
                },
            )
            created_products.append(prod)

        # 4. Service Packages
        services_data = [
            ('Comprehensive Periodic Service', 'maintenance', 4999, 6999, '4 Hours', '6 Months / 5000 km', 'Complete bumper-to-bumper scheduled maintenance with genuine OEM filters and synthetic oil.', ['Fully Synthetic Oil Replacement', 'Oil, Air & AC Filter Change', '40-Point Health Diagnostics', 'Coolant & Brake Fluid Top-Up', 'Brake Pad Cleaning & Calibration', 'Interior Vacuum & Exterior Foam Wash'], 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900', True),
            ('Signature 9H Ceramic Detailing', 'detailing', 14999, 22999, '1 Day', '3 Years Gloss Warranty', 'Multi-stage paint correction followed by mirror-finish 9H ceramic armor protection.', ['3-Stage Paint Decontamination', 'Machine Swirl & Scratch Removal', '2 Layers of 9H Ceramic Coating', 'Alloy Wheel & Glass Hydrophobic Seal', 'Interior Leather Conditioning', 'Engine Bay Steam Detail'], 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=900', True),
            ('200-Point Pre-Purchase Inspection', 'inspection', 1499, 2499, '90 Mins', 'Digital PDF Report', 'Independent master technician audit before buying any used vehicle—avoid hidden accidents.', ['OBD-II Electronic Fault Scan', 'Paint Thickness Meter Check', 'Chassis & Flood Damage Audit', 'Road Test & Suspension Check', 'Document & Challan Verification', 'Fair Market Price Estimate'], 'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=900', True),
            ('High-Performance AC Overhaul', 'ac', 2999, 4499, '3 Hours', '3 Months Cooling Warranty', 'Restore icy cabin cooling with gas recovery, condenser deep-clean, and bacterial sanitization.', ['R134a / R1234yf Gas Recharge', 'Cooling Coil & Vent Foam Flush', 'Compressor Pressure Audit', 'Condenser High-Pressure Wash', 'Cabin HEPA Filter Sanitizing'], 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900', False),
            ('Laser 3D Alignment & Balancing', 'wheels', 1199, 1799, '60 Mins', '3000 km Alignment Guarantee', 'Precision laser 4-wheel alignment, dynamic weight balancing, and nitrogen inflation.', ['3D Laser Camber/Caster/Toe Check', '4-Wheel Computerized Balancing', 'Tyre Rotation & Tread Depth Map', 'Nitrogen Gas Refill (4+1)', 'Suspension Bush Inspection'], 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=900', False),
            ('Eco-Scrap Doorstep Pickup & Deregistration', 'scrap', 0, 1500, 'Same Day', 'Official Govt. CD Certificate', 'Zero-cost flatbed towing for end-of-life cars with instant bank payout and RTO paperwork.', ['Free Flatbed Towing Pickup', 'Instant Digital Valuation Payout', 'Official Certificate of Deposit (CD)', 'Complete RTO RC Cancellation', '100% Eco-Compliant Recycling'], 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900', False),
        ]
        created_services = []
        for name, cat, price, orig, dur, war, summary, includes, img, pop in services_data:
            svc, _ = ServicePackage.objects.update_or_create(
                name=name,
                defaults={
                    'category': cat, 'price': price, 'original_price': orig, 'duration_label': dur,
                    'warranty_label': war, 'summary': summary, 'includes': includes,
                    'image_url': img, 'is_popular': pop,
                },
            )
            created_services.append(svc)

        # 5. Demo Favorites, Inquiry, Booking, Order (idempotent checks)
        if created_vehicles:
            FavoriteVehicle.objects.get_or_create(user=demo_buyer, vehicle=created_vehicles[0])
            FavoriteVehicle.objects.get_or_create(user=demo_buyer, vehicle=created_vehicles[1])
            FavoriteVehicle.objects.get_or_create(user=demo_buyer, vehicle=created_vehicles[5])

        if not VehicleInquiry.objects.exists() and created_vehicles:
            VehicleInquiry.objects.create(
                vehicle=created_vehicles[0], user=demo_buyer,
                name='Aarav Patel', email='demo@carsking.in', phone='+91 98765 43210',
                inquiry_type='test_drive', preferred_date=date.today() + timedelta(days=2),
                message='Interested in an evening test drive near SG Highway.', status='scheduled',
            )

        if not ServiceBooking.objects.exists() and created_services:
            ServiceBooking.objects.create(
                user=demo_buyer, package=created_services[0], booking_code='CKS-DEMO01',
                vehicle_brand='Hyundai', vehicle_model='Creta', vehicle_year=2023,
                registration_number='GJ-01-CR-4521', fuel_type='petrol',
                city='Ahmedabad', address='Titanium City Centre, Satellite Road',
                preferred_date=date.today() + timedelta(days=3), time_slot='10:00 AM - 12:00 PM',
                pickup_required=True, total_price=created_services[0].price, status='confirmed',
            )

        if not Order.objects.exists() and created_products:
            p1, p2 = created_products[0], created_products[1]
            subtotal = p1.price + p2.price
            tax = (subtotal * Decimal('0.18')).quantize(Decimal('0.01'))
            order = Order.objects.create(
                user=demo_buyer, invoice_number='INV-CK-DEMO01', status='delivered',
                payment_method='upi', subtotal=subtotal, discount_amount=Decimal('0.00'),
                tax_amount=tax, shipping_fee=Decimal('0.00'), total_amount=subtotal + tax,
                shipping_name='Aarav Patel', shipping_phone='+91 98765 43210',
                shipping_address='402, Titanium City Centre, Satellite Road',
                shipping_city='Ahmedabad', shipping_pincode='380015',
            )
            OrderItem.objects.create(order=order, product=p1, product_name=f"{p1.brand} {p1.name}", unit_price=p1.price, quantity=1, line_total=p1.price, image_url=p1.image_url)
            OrderItem.objects.create(order=order, product=p2, product_name=f"{p2.brand} {p2.name}", unit_price=p2.price, quantity=1, line_total=p2.price, image_url=p2.image_url)

        self.stdout.write(self.style.SUCCESS(
            f'Done! Seeded {Vehicle.objects.count()} vehicles, '
            f'{Product.objects.count()} products, '
            f'{ServicePackage.objects.count()} service packages.'
        ))
