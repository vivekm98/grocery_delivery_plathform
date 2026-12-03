from rest_framework import serializers
from .models import Subscription, SubscriptionItem
from products.serializers import ProductSerializer


class SubscriptionItemSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source="product", read_only=True)

    class Meta:
        model = SubscriptionItem
        fields = ["id", "product", "product_detail", "quantity"]
        read_only_fields = ["id"]

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value


class SubscriptionSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source="product", read_only=True)
    items = SubscriptionItemSerializer(many=True, required=False)
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Subscription
        fields = [
            "id",
            "user",
            "product",
            "product_detail",
            "items",
            "total_amount",
            "frequency",
            "next_delivery_date",
        ]
        read_only_fields = ["id", "user"]

    def get_total_amount(self, obj) -> float:
        items = list(obj.items.all())
        if items:
            return float(sum(item.product.price * item.quantity for item in items))
        if obj.product:
            return float(obj.product.price)
        return 0.0

    def validate(self, attrs):
        items = attrs.get("items")
        product = attrs.get("product")
        if not items and not product:
            raise serializers.ValidationError(
                {"items": "Please add at least one product to your subscription."}
            )
        return attrs

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        product = validated_data.get("product")
        if not product and items_data:
            validated_data["product"] = items_data[0]["product"]

        subscription = Subscription.objects.create(**validated_data)

        if items_data:
            merged = {}
            for item in items_data:
                prod = item["product"]
                merged[prod.id] = (prod, merged.get(prod.id, (prod, 0))[1] + item["quantity"])
            for prod, qty in merged.values():
                SubscriptionItem.objects.create(
                    subscription=subscription,
                    product=prod,
                    quantity=qty,
                )
        elif product:
            SubscriptionItem.objects.create(
                subscription=subscription,
                product=product,
                quantity=1,
            )

        return subscription
