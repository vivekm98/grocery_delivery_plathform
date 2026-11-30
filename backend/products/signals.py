from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Category, Product, Unit


@receiver([post_save, post_delete], sender=Category)
def clear_category_cache(sender, **kwargs):
    """Clear category list and bump product cache version when a category changes."""
    cache.delete("categories_list")
    version = cache.get("products_cache_version", 1)
    cache.set("products_cache_version", version + 1)


@receiver([post_save, post_delete], sender=Product)
@receiver([post_save, post_delete], sender=Unit)
def clear_product_cache(sender, **kwargs):
    """Bump product cache version when a product or unit changes."""
    version = cache.get("products_cache_version", 1)
    cache.set("products_cache_version", version + 1)
