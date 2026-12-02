from django.db import models
from django.contrib.auth.models import User
from products.models import Product

class OrderStatus(models.Model):
    status = models.CharField(max_length=100)
    def __str__(self):
        return self.status

def get_default_order_status():
    status_obj, _ = OrderStatus.objects.get_or_create(status='Pending')
    return status_obj.id

class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders")
    name = models.CharField(max_length=100,null=True,blank=True)
    phone = models.CharField(max_length=20)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    payment_method = models.CharField(max_length=50, default="Cash on Delivery")
    status = models.ForeignKey(OrderStatus, on_delete=models.CASCADE, default=get_default_order_status)
    

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user.username} -{self.status}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2,null=True,blank=True)
    

    def __str__(self):
        return f"{self.product.name} x {self.quantity}"
