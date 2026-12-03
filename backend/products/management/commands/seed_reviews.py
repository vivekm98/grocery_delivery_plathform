import random

from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.management.base import BaseCommand

from accounts.models import UserProfile
from products.models import Product, ProductReview


DUMMY_USERS = [
    ("aarav_sharma", "Aarav", "Sharma", "aarav.sharma@example.com"),
    ("priya_patel", "Priya", "Patel", "priya.patel@example.com"),
    ("rohan_desai", "Rohan", "Desai", "rohan.desai@example.com"),
    ("ananya_joshi", "Ananya", "Joshi", "ananya.joshi@example.com"),
    ("kabir_mehta", "Kabir", "Mehta", "kabir.mehta@example.com"),
    ("sneha_kulkarni", "Sneha", "Kulkarni", "sneha.kulkarni@example.com"),
]

SAMPLE_REVIEWS = [
    (5, "Super fresh quality and delivered in under 20 minutes! Will order again."),
    (5, "Very clean packaging and great value for the price. Totally satisfied."),
    (4, "Good quality and fresh stock. Delivery was right on time."),
    (5, "Always my go-to item from Grocify. Consistent quality every time!"),
    (4, "Fresh and nicely packed. Slightly smaller pack than expected, but great taste."),
    (5, "Farm-fresh and super tasty. Highly recommended for daily kitchen use."),
]


class Command(BaseCommand):
    help = "Seed dummy shopper users and realistic reviews across all products."

    def handle(self, *args, **options):
        users = []
        for username, first, last, email in DUMMY_USERS:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"first_name": first, "last_name": last, "email": email},
            )
            if created:
                user.set_password("GrocifyUser123!")
                user.save()
            UserProfile.objects.get_or_create(user=user)
            users.append(user)

        created_reviews = 0
        products = list(Product.objects.all())
        for idx, product in enumerate(products):
            reviewers = random.Random(product.id).sample(users, k=3)
            for r_idx, reviewer in enumerate(reviewers):
                rating, comment = SAMPLE_REVIEWS[(idx + r_idx) % len(SAMPLE_REVIEWS)]
                _, created = ProductReview.objects.get_or_create(
                    product=product,
                    user=reviewer,
                    defaults={"rating": rating, "comment": comment},
                )
                if created:
                    created_reviews += 1

        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(users)} dummy users and {created_reviews} new reviews "
                f"(total reviews: {ProductReview.objects.count()} across {len(products)} products)."
            )
        )
