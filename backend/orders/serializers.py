from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'unit_price', 'quantity', 'line_total', 'image_url']


class OrderCreateItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'invoice_number', 'status', 'payment_method', 'subtotal',
            'discount_amount', 'tax_amount', 'shipping_fee', 'total_amount',
            'promo_code', 'shipping_name', 'shipping_phone', 'shipping_address',
            'shipping_city', 'shipping_pincode', 'items', 'created_at',
        ]


class OrderCreateSerializer(serializers.Serializer):
    items = OrderCreateItemSerializer(many=True, min_length=1)
    payment_method = serializers.ChoiceField(choices=Order.PAYMENT_METHODS, default='upi')
    promo_code = serializers.CharField(required=False, allow_blank=True, default='')
    shipping_name = serializers.CharField(max_length=120)
    shipping_phone = serializers.CharField(max_length=20)
    shipping_address = serializers.CharField()
    shipping_city = serializers.CharField(max_length=100)
    shipping_pincode = serializers.CharField(max_length=10)
