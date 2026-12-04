
from django.http import JsonResponse
from django.urls import path, include


def health_check(request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('', include('accounts.urls')),
    path('', include('products.urls')),
    path('cart/', include('carts.urls')),
    path('', include('orders.urls')),
    path('', include('subscription.urls')),
]