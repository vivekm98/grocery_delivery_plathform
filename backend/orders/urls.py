from django.urls import path
from .views import OrderCancelAPIView, OrderCreateAPIView, UserOrderListAPIView

urlpatterns = [
    path("orders/create/", OrderCreateAPIView.as_view(), name="order-create"),
    path("orders/", UserOrderListAPIView.as_view(), name="user-orders"),
    path("orders/<int:pk>/cancel/", OrderCancelAPIView.as_view(), name="order-cancel"),
]
