import re
from rest_framework import serializers
from .models import Order, OrderItem


ALLOWED_PAYMENT_METHODS = ("Cash on Delivery", "UPI on Delivery", "Demo Card")


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    unit_name = serializers.CharField(source="product.unit.name", read_only=True)
    product_image = serializers.ImageField(source="product.image", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product", "product_name", "unit_name", "product_image", "quantity", "price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    status_name = serializers.CharField(source="status.status", read_only=True)
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id",
            "name",
            "phone",
            "address",
            "city",
            "state",
            "country",
            "payment_method",
            "items",
            "total_amount",
            "created_at",
            "status",
            "status_name",
        ]
        read_only_fields = ["created_at", "status"]

    def get_total_amount(self, obj) -> float:
        return float(sum(item.price or 0 for item in obj.items.all()))

    def validate_name(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter a valid full name (at least 2 characters).")
        return cleaned

    def validate_phone(self, value):
        cleaned = re.sub(r"[\s\-()]+", "", (value or "").strip())
        digits = cleaned[1:] if cleaned.startswith("+") else cleaned
        if not digits.isdigit() or not (10 <= len(digits) <= 15):
            raise serializers.ValidationError("Please enter a valid 10 to 15 digit phone number.")
        return cleaned

    def validate_address(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Please enter a complete street address.")
        return cleaned

    def validate_city(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter a valid city.")
        return cleaned

    def validate_state(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter a valid state.")
        return cleaned

    def validate_country(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter a valid country.")
        return cleaned

    def validate_payment_method(self, value):
        if value not in ALLOWED_PAYMENT_METHODS:
            raise serializers.ValidationError("Invalid payment method selected.")
        return value

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        for item in value:
            if item.get("quantity", 0) < 1:
                raise serializers.ValidationError("Item quantity must be at least 1.")
        return value

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        user = self.context["request"].user

        order = Order.objects.create(user=user, **validated_data)

        for item in items_data:
            OrderItem.objects.create(order=order, **item)

        return order
