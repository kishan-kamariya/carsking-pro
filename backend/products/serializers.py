from rest_framework import serializers
from .models import Product, ProductCategory


class ProductCategorySerializer(serializers.ModelSerializer):
    products_count = serializers.IntegerField(source='products.count', read_only=True)

    class Meta:
        model = ProductCategory
        fields = ['id', 'name', 'slug', 'description', 'products_count']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    discount_percent = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'category', 'category_name', 'category_slug', 'name', 'brand',
            'sku', 'price', 'mrp', 'discount_percent', 'stock', 'compatibility',
            'description', 'image_url', 'rating', 'reviews_count', 'is_featured',
            'created_at',
        ]

    def get_discount_percent(self, obj):
        if obj.mrp and obj.mrp > obj.price:
            return round(((float(obj.mrp) - float(obj.price)) / float(obj.mrp)) * 100)
        return 0
