from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    unit_name = serializers.CharField(source="product.unit.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product", "product_name", "unit_name", "quantity", "price"]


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

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        user = self.context["request"].user

        order = Order.objects.create(user=user, **validated_data)

        for item in items_data:
            OrderItem.objects.create(order=order, **item)

        return order
