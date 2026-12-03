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
SKIP_DUMMYJSON_TITLES = {"beef steak"}

THEMEALDB_GROCERIES = [
    ("Avocado", "Fresh Fruits", "piece", 120.0, "Creamy ripe Hass avocados rich in healthy fats."),
    ("Banana", "Fresh Fruits", "kg", 60.0, "Naturally sweet farm-fresh bananas for breakfast and smoothies."),
    ("Blueberries", "Fresh Fruits", "pack", 190.0, "Antioxidant-rich fresh blueberries packed with flavor."),
    ("Orange", "Fresh Fruits", "kg", 95.0, "Juicy vitamin-C rich Nagpur oranges."),
    ("Pineapple", "Fresh Fruits", "piece", 85.0, "Sweet tropical golden pineapple, ready to slice."),
    ("Raspberries", "Fresh Fruits", "pack", 210.0, "Delicate, tangy-sweet fresh raspberries."),
    ("Broccoli", "Organic Vegetables", "piece", 75.0, "Crisp green broccoli florets, ideal for stir-fries and steaming."),
    ("Carrots", "Organic Vegetables", "kg", 55.0, "Sweet crunchy orange carrots, freshly harvested."),
    ("Cabbage", "Organic Vegetables", "piece", 45.0, "Fresh crisp green cabbage head for salads and stir-fries."),
    ("Garlic", "Organic Vegetables", "kg", 140.0, "Aromatic whole garlic bulbs for everyday cooking."),
    ("Ginger", "Organic Vegetables", "kg", 160.0, "Fresh zesty ginger root for tea and Indian dishes."),
    ("Mushrooms", "Organic Vegetables", "pack", 65.0, "Tender white button mushrooms, cleaned and packed fresh."),
    ("Spinach", "Organic Vegetables", "pack", 40.0, "Tender organic baby spinach leaves, triple-washed."),
    ("Tomatoes", "Organic Vegetables", "kg", 45.0, "Vine-ripened juicy red tomatoes for salads and gravies."),
    ("Butter", "Dairy & Eggs", "pack", 110.0, "Rich, creamy salted table butter."),
    ("Cheddar Cheese", "Dairy & Eggs", "pack", 220.0, "Aged sharp cheddar cheese block for sandwiches and pasta."),
    ("Greek Yogurt", "Dairy & Eggs", "pack", 95.0, "Thick, protein-packed plain Greek yogurt."),
    ("Mozzarella", "Dairy & Eggs", "pack", 185.0, "Soft, stretchy mozzarella cheese for pizzas and bakes."),
    ("Paneer", "Dairy & Eggs", "pack", 125.0, "Soft, fresh malai paneer cubes."),
    ("Prawns", "Meat & Seafood", "kg", 480.0, "Cleaned, deveined fresh coastal prawns."),
    ("Salmon", "Meat & Seafood", "kg", 790.0, "Fresh Atlantic salmon fillets rich in Omega-3."),
    ("Tuna", "Meat & Seafood", "pack", 260.0, "Lean, protein-rich tuna steaks."),
    ("Almonds", "Pantry & Essentials", "pack", 295.0, "Crunchy California raw almonds."),
    ("Basmati Rice", "Pantry & Essentials", "kg", 145.0, "Extra-long grain aged aromatic Basmati rice."),
    ("Brown Sugar", "Pantry & Essentials", "kg", 85.0, "Natural unrefined brown cane sugar."),
    ("Chickpeas", "Pantry & Essentials", "kg", 115.0, "Premium kabuli chana / chickpeas for curries and hummus."),
    ("Cinnamon", "Pantry & Essentials", "pack", 90.0, "Fragrant Ceylon cinnamon sticks."),
    ("Dark Chocolate", "Bakery & Snacks", "pack", 150.0, "Rich 70% cocoa dark chocolate bar."),
    ("Oats", "Bakery & Snacks", "kg", 130.0, "Wholegrain rolled oats for a healthy morning bowl."),
    ("Olive Oil", "Pantry & Essentials", "litre", 540.0, "Cold-pressed extra virgin olive oil."),
    ("Peanut Butter", "Bakery & Snacks", "pack", 195.0, "Creamy roasted peanut butter with zero added sugar."),
    ("Plain Flour", "Pantry & Essentials", "kg", 65.0, "Fine-milled all-purpose baking & cooking flour."),
    ("Lime", "Fresh Fruits", "pack", 40.0, "Zesty green limes for fresh juices, salads, and marinades."),
    ("Apricot", "Fresh Fruits", "pack", 165.0, "Soft golden apricots, naturally sweet and nutritious."),
    ("Raisins", "Bakery & Snacks", "pack", 140.0, "Sun-dried sweet golden raisins."),
    ("Asparagus", "Organic Vegetables", "pack", 180.0, "Tender green asparagus spears, freshly harvested."),
    ("Aubergine", "Organic Vegetables", "kg", 60.0, "Glossy purple brinjal / eggplant for bharta and curries."),
    ("Celery", "Organic Vegetables", "pack", 75.0, "Crisp organic celery stalks for soups and salads."),
    ("Green Beans", "Organic Vegetables", "kg", 70.0, "Fresh tender French green beans."),
    ("Kale", "Organic Vegetables", "pack", 95.0, "Nutrient-rich organic curly green kale leaves."),
    ("Leek", "Organic Vegetables", "pack", 85.0, "Mild, sweet fresh leeks for soups and stir-fries."),
    ("Lettuce", "Organic Vegetables", "piece", 55.0, "Crisp hydroponic iceberg & romaine lettuce."),
    ("Peas", "Organic Vegetables", "kg", 80.0, "Sweet tender green garden peas."),
    ("Zucchini", "Organic Vegetables", "kg", 90.0, "Fresh green zucchini, ideal for grilling and pasta."),
    ("Double Cream", "Dairy & Eggs", "pack", 135.0, "Rich velvety dairy cream for desserts and gravies."),
    ("Parmesan", "Dairy & Eggs", "pack", 290.0, "Aged Italian-style Parmesan cheese wedge."),
    ("Ricotta", "Dairy & Eggs", "pack", 175.0, "Soft, creamy fresh ricotta cheese."),
    ("Sour Cream", "Dairy & Eggs", "pack", 115.0, "Smooth and tangy cultured sour cream."),
    ("Yogurt", "Dairy & Eggs", "pack", 55.0, "Fresh probiotic plain curd / yogurt."),
    ("Cashew Nuts", "Bakery & Snacks", "pack", 340.0, "Whole roasted premium Goan cashew nuts."),
    ("Walnuts", "Bakery & Snacks", "pack", 360.0, "Crunchy brain-healthy Kashmir walnut halves."),
    ("Peanuts", "Bakery & Snacks", "kg", 155.0, "Raw, protein-rich peanuts for snacking and chutney."),
    ("Pecan Nuts", "Bakery & Snacks", "pack", 390.0, "Buttery roasted pecan halves."),
    ("Couscous", "Pantry & Essentials", "pack", 145.0, "Light and fluffy golden durum wheat couscous."),
    ("Quinoa", "Pantry & Essentials", "kg", 280.0, "High-protein organic white quinoa grains."),
    ("Lentils", "Pantry & Essentials", "kg", 125.0, "Protein-packed wholesome daily lentils / dal."),
    ("Kidney Beans", "Pantry & Essentials", "kg", 135.0, "Premium Jammu rajma / red kidney beans."),
    ("Mustard", "Pantry & Essentials", "pack", 95.0, "Tangy stone-ground mustard condiment."),
    ("Jam", "Bakery & Snacks", "pack", 120.0, "Mixed fruit preserve jam made with real fruit pulp."),
    ("Maple Syrup", "Bakery & Snacks", "litre", 495.0, "Pure Canadian amber maple syrup."),
    ("Cocoa", "Bakery & Snacks", "pack", 160.0, "Unsweetened rich Dutch-processed cocoa powder."),
    ("Black Pepper", "Pantry & Essentials", "pack", 110.0, "Aromatic whole Malabar black peppercorns."),
    ("Turmeric", "Pantry & Essentials", "pack", 75.0, "Pure high-curcumin golden turmeric powder."),
    ("Cumin", "Pantry & Essentials", "pack", 85.0, "Earthy, fragrant whole jeera / cumin seeds."),
    ("Coriander", "Organic Vegetables", "pack", 25.0, "Fresh aromatic green coriander / cilantro bunch."),
    ("Mint", "Organic Vegetables", "pack", 25.0, "Cooling farm-fresh pudina / mint leaves."),
    ("Tea", "Beverages", "pack", 145.0, "Rich Assam CTC tea leaves for aromatic masala chai."),
    ("Sugar", "Pantry & Essentials", "kg", 52.0, "Fine-grain pure white cane sugar for tea and desserts."),
    ("Cardamom", "Pantry & Essentials", "pack", 160.0, "Fragrant green elaichi / cardamom pods for chai and biryani."),
    ("Cloves", "Pantry & Essentials", "pack", 115.0, "Whole aromatic laung / cloves for curries and masala chai."),
    ("Garam Masala", "Pantry & Essentials", "pack", 95.0, "Authentic roasted Indian spice blend for rich curries."),
    ("Chili Powder", "Pantry & Essentials", "pack", 85.0, "Vibrant Kashmiri-style red chili powder for curries and tandoori."),
    ("Coriander Seeds", "Pantry & Essentials", "pack", 75.0, "Whole aromatic dhaniya / coriander seeds for tempering and grinding."),
    ("Ghee", "Dairy & Eggs", "litre", 620.0, "Pure traditional A2 cow desi ghee for biryani, dal, and rotis."),
    ("Bay Leaf", "Pantry & Essentials", "pack", 45.0, "Fragrant dried tej patta / bay leaves for biryani and pulao."),
    ("Saffron", "Pantry & Essentials", "pack", 350.0, "Pure Kashmiri kesar / saffron strands for biryani and sweets."),
    ("Tomato Puree", "Pantry & Essentials", "pack", 65.0, "Thick, smooth ripe tomato puree for butter paneer and pasta."),
    ("Penne Rigate", "Pantry & Essentials", "pack", 110.0, "Authentic durum wheat penne pasta for creamy and arrabbiata sauces."),
    ("Noodles", "Pantry & Essentials", "pack", 85.0, "Quick-cooking hakka noodles for stir-fries and chowmein."),
    ("Soy Sauce", "Pantry & Essentials", "pack", 95.0, "Naturally brewed dark soy sauce for Asian stir-fries and fried rice."),
    ("Bread", "Bakery & Snacks", "pack", 48.0, "Soft, freshly baked sandwich bread loaf."),
    ("Coconut Milk", "Pantry & Essentials", "pack", 125.0, "Creamy rich coconut milk for South Indian, Thai, and coastal curries."),
    ("Vinegar", "Pantry & Essentials", "litre", 70.0, "Clear culinary vinegar for noodles, pickles, and marinades."),
]

CATEGORY_META = {
    "Fresh Fruits": "Handpicked seasonal and organic fruits",
    "Organic Vegetables": "Farm-fresh greens and daily veggies",
    "Dairy & Eggs": "Pure milk, yogurt, ice cream, and farm eggs",
    "Meat & Seafood": "Fresh cuts of meat and seafood",
    "Beverages": "Refreshing juices, coffee, water, and soft drinks",
    "Pantry & Essentials": "Rice, cooking oil, honey, and daily household staples",
    "Bakery & Snacks": "Wholesome oats, nut butters, and sweet treats",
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
    img.thumbnail((512, 512), Image.Resampling.LANCZOS)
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
            if title.lower() in SKIP_DUMMYJSON_TITLES:
                continue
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

        for title, cat_name, unit_name, price_inr, desc in THEMEALDB_GROCERIES:
            imported_names.add(title)
            product, created = Product.objects.update_or_create(
                name=title,
                defaults={
                    "description": desc,
                    "price": price_inr,
                    "category": categories[cat_name],
                    "unit": units[unit_name],
                    "stock": 45,
                },
            )
            encoded_name = urllib.request.quote(title)
            img_url = f"https://www.themealdb.com/images/ingredients/{encoded_name}.png"
            try:
                png_bytes = _download_png(img_url)
                if png_bytes:
                    filename = f"{_slug(title)}.png"
                    product.image.save(filename, ContentFile(png_bytes), save=True)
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
