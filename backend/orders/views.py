from django.core.cache import cache
from django.db import transaction
from rest_framework import generics, permissions, status
from rest_framework.response import Response

from .models import Order, OrderItem, OrderStatus
from carts.models import CartItem, Cart
from products.models import Product
from .serializers import OrderSerializer

class UserOrderListAPIView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False) or not self.request.user.is_authenticated:
            return Order.objects.none()
        return (
            Order.objects.filter(user=self.request.user)
            .select_related("status")
            .prefetch_related("items__product__unit")
            .order_by("-created_at")
        )

class OrderCreateAPIView(generics.CreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        items = request.data.get("items", [])

        if not isinstance(items, list) or not items:
            return Response(
                {"error": "No items provided"},
                status=status.HTTP_400_BAD_REQUEST
            )

        required_fields = ["phone", "address", "city", "state", "country"]
        missing = [field for field in required_fields if not request.data.get(field)]
        if missing:
            return Response(
                {"error": f"Missing required shipping fields: {', '.join(missing)}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 1️⃣ Get user cart (if exists)
        cart = Cart.objects.filter(user=request.user).first()

        # 2️⃣ Merge duplicate product entries & validate stock with row lock
        merged_quantities = {}
        for item in items:
            try:
                product_id = int(item["product"])
                quantity = int(item["quantity"])
            except (KeyError, TypeError, ValueError):
                return Response(
                    {"error": "Invalid product or quantity provided"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if quantity < 1:
                return Response(
                    {"error": "Quantity must be at least 1"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            merged_quantities[product_id] = merged_quantities.get(product_id, 0) + quantity

        validated_items = []
        for product_id, quantity in merged_quantities.items():
            try:
                product = Product.objects.select_for_update().get(id=product_id)
            except Product.DoesNotExist:
                return Response(
                    {"error": "Invalid product or quantity provided"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if quantity > product.stock:
                return Response(
                    {"error": f"{product.name} has only {product.stock} items in stock"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            validated_items.append((product, quantity))

        allowed_payment_methods = {"Cash on Delivery", "UPI", "Card"}
        payment_method = (request.data.get("payment_method") or "Cash on Delivery").strip()
        if payment_method not in allowed_payment_methods:
            return Response(
                {"error": "Invalid payment method selected"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 3️⃣ Create Order
        order = Order.objects.create(
            user=request.user,
            name=request.data.get("name"),
            phone=request.data.get("phone"),
            address=request.data.get("address"),
            city=request.data.get("city"),
            state=request.data.get("state"),
            country=request.data.get("country"),
            payment_method=payment_method,
        )

        # 4️⃣ Create OrderItems + Update Stock + Remove from Cart
        for product, quantity in validated_items:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                price=product.price * quantity
            )

            product.stock -= quantity
            product.save()

            if cart:
                CartItem.objects.filter(
                    cart=cart,
                    product=product
                ).delete()

        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class OrderCancelAPIView(generics.GenericAPIView):
    """Cancel a Pending order and atomically restore product stock."""

    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk, *args, **kwargs):
        try:
            order = (
                Order.objects.select_for_update()
                .select_related("status")
                .prefetch_related("items__product")
                .get(id=pk, user=request.user)
            )
        except Order.DoesNotExist:
            return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)

        if order.status.status != "Pending":
            return Response(
                {"error": f"Cannot cancel order with status '{order.status.status}'"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        for item in order.items.all():
            product = Product.objects.select_for_update().get(id=item.product_id)
            product.stock += item.quantity
            product.save()

        cancelled_status, _ = OrderStatus.objects.get_or_create(status="Cancelled")
        order.status = cancelled_status
        order.save()

        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)

        return Response(self.get_serializer(order).data, status=status.HTTP_200_OK)
