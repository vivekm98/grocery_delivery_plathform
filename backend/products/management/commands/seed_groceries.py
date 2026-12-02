from io import BytesIO
import json
import re
import urllib.request

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image

from orders.models import OrderStatus
from products.models import Category, Product, Unit


DUMMYJSON_GROCERIES_URL = "https://dummyjson.com/products/category/groceries?limit=50"

CATEGORY_META = {
    "Fresh Fruits": "Handpicked seasonal and organic fruits",
    "Organic Vegetables": "Farm-fresh greens and daily veggies",
    "Dairy & Eggs": "Pure milk, yogurt, ice cream, and farm eggs",
    "Meat & Seafood": "Fresh cuts of meat and seafood",
    "Beverages": "Refreshing juices, coffee, water, and soft drinks",
    "Pantry & Essentials": "Rice, cooking oil, honey, and daily household staples",
}


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def _map_category(item: dict) -> str:
    tags = {t.lower() for t in item.get("tags", [])}
    title = item.get("title", "").lower()
    if "fruits" in tags:
        return "Fresh Fruits"
    if "vegetables" in tags:
        return "Organic Vegetables"
    if "dairy" in tags or "desserts" in tags or "milk" in title or "eggs" in title:
        return "Dairy & Eggs"
    if "meat" in tags or "seafood" in tags or "fish" in title or "chicken" in title or "beef" in title:
        return "Meat & Seafood"
    if "beverages" in tags or "coffee" in title or "juice" in title or "water" in title:
        return "Beverages"
    return "Pantry & Essentials"


def _map_unit(item: dict) -> str:
    title = item.get("title", "").lower()
    if any(w in title for w in ("apple", "kiwi", "lemon", "strawberry", "mulberry", "potatoes", "onions", "cucumber", "pepper", "rice", "steak", "meat")):
        return "kg"
    if any(w in title for w in ("milk", "oil", "juice", "water")):
        return "litre"
    if any(w in title for w in ("eggs", "drinks")):
        return "pack"
    return "piece"


def _download_png(url: str) -> bytes | None:
    if not url:
        return None
    req = urllib.request.Request(url, headers={"User-Agent": "GrocifySeeder/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        raw = resp.read()
    img = Image.open(BytesIO(raw)).convert("RGBA")
    out = BytesIO()
    img.save(out, format="PNG")
    return out.getvalue()


class Command(BaseCommand):
    help = "Seed Grocify database with real grocery items & images from DummyJSON."

    def add_arguments(self, parser):
        parser.add_argument(
            "--replace",
            action="store_true",
            help="Remove old unreferenced products without deleting products tied to existing orders.",
        )

    def handle(self, *args, **options):
        for status_name in ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]:
            OrderStatus.objects.get_or_create(status=status_name)

        units = {}
        for u_name in ["kg", "litre", "pack", "piece"]:
            units[u_name], _ = Unit.objects.get_or_create(name=u_name)

        req = urllib.request.Request(DUMMYJSON_GROCERIES_URL, headers={"User-Agent": "GrocifySeeder/1.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            payload = json.loads(resp.read().decode("utf-8"))

        items = payload.get("products", [])
        if not items:
            self.stdout.write(self.style.WARNING("No products returned from DummyJSON."))
            return

        categories = {}
        for cat_name, desc in CATEGORY_META.items():
            cat, _ = Category.objects.get_or_create(name=cat_name, defaults={"description": desc})
            if not cat.description:
                cat.description = desc
                cat.save(update_fields=["description"])
            categories[cat_name] = cat

        imported_names = set()
        created_count = 0
        updated_count = 0

        for item in items:
            title = item["title"].strip()[:100]
            imported_names.add(title)
            cat_name = _map_category(item)
            unit_name = _map_unit(item)
            price_inr = max(25.0, round(float(item.get("price", 1.99)) * 45))
            stock = max(10, int(item.get("stock", 25)))
            desc = item.get("description", "").strip()
            img_url = item.get("thumbnail") or (item.get("images") or [None])[0]

            product, created = Product.objects.update_or_create(
                name=title,
                defaults={
                    "description": desc,
                    "price": price_inr,
                    "category": categories[cat_name],
                    "unit": units[unit_name],
                    "stock": stock,
                },
            )

            if img_url:
                try:
                    png_bytes = _download_png(img_url)
                    if png_bytes:
                        filename = f"{_slug(title)}.png"
                        product.image.save(filename, ContentFile(png_bytes), save=True)

                        # Use the first product image in each category if category has no image file yet
                        cat = categories[cat_name]
                        if not cat.image or not cat.image.storage.exists(cat.image.name):
                            cat.image.save(f"{_slug(cat_name)}.png", ContentFile(png_bytes), save=True)
                except Exception as exc:
                    self.stdout.write(self.style.WARNING(f"Image skipped for {title}: {exc}"))

            if created:
                created_count += 1
            else:
                updated_count += 1

        if options.get("replace"):
            stale = Product.objects.exclude(name__in=imported_names).filter(orderitem__isnull=True)
            deleted_count, _ = stale.delete()
            empty_cats = Category.objects.filter(product__isnull=True)
            empty_cats.delete()
            self.stdout.write(self.style.NOTICE(f"Removed {deleted_count} old unreferenced products."))

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded DummyJSON groceries: {created_count} created, {updated_count} updated, "
                f"total categories: {Category.objects.count()}, total products: {Product.objects.count()}."
            )
        )
