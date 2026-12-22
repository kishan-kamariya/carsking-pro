import uuid
from decimal import Decimal
from django.db import transaction
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from products.models import Product
from .models import Order, OrderItem
from .serializers import OrderCreateSerializer, OrderSerializer


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.prefetch_related('items').all()
        return Order.objects.prefetch_related('items').filter(user=self.request.user)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        subtotal = Decimal('0.00')
        order_items_to_create = []

        for entry in data['items']:
            try:
                product = Product.objects.select_for_update().get(pk=entry['product_id'])
            except Product.DoesNotExist:
                return Response(
                    {'detail': f"Product ID {entry['product_id']} not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            qty = entry['quantity']
            if product.stock < qty:
                return Response(
                    {'detail': f"Insufficient stock for {product.name}. Only {product.stock} left."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            product.stock -= qty
            product.save(update_fields=['stock'])

            line_total = product.price * qty
            subtotal += line_total
            order_items_to_create.append(
                dict(
                    product=product,
                    product_name=f"{product.brand} {product.name}",
                    unit_price=product.price,
                    quantity=qty,
                    line_total=line_total,
                    image_url=product.image_url,
                )
            )

        promo = (data.get('promo_code') or '').strip().upper()
        discount = Decimal('0.00')
        if promo == 'CARSKING10':
            discount = (subtotal * Decimal('0.10')).quantize(Decimal('0.01'))
        elif promo == 'VIP500' and subtotal >= Decimal('2500'):
            discount = Decimal('500.00')

        taxable = max(Decimal('0.00'), subtotal - discount)
        tax = (taxable * Decimal('0.18')).quantize(Decimal('0.01'))
        shipping = Decimal('0.00') if taxable >= Decimal('2999') else Decimal('149.00')
        total = taxable + tax + shipping

        invoice = f"INV-CK-{uuid.uuid4().hex[:6].upper()}"
        order = Order.objects.create(
            user=request.user,
            invoice_number=invoice,
            status='confirmed',
            payment_method=data['payment_method'],
            subtotal=subtotal,
            discount_amount=discount,
            tax_amount=tax,
            shipping_fee=shipping,
            total_amount=total,
            promo_code=promo if discount > 0 else '',
            shipping_name=data['shipping_name'],
            shipping_phone=data['shipping_phone'],
            shipping_address=data['shipping_address'],
            shipping_city=data['shipping_city'],
            shipping_pincode=data['shipping_pincode'],
        )
        for item_kwargs in order_items_to_create:
            OrderItem.objects.create(order=order, **item_kwargs)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
