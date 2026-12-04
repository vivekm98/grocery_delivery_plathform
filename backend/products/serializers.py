from django.db.models import Avg
from rest_framework import serializers
from .models import Category, Poster, Product, ProductReview, Unit, UserRecipe

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id','name','description','image']

class PosterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Poster
        fields = ('id', 'image', 'created_at')
        read_only_fields = ('id','created_at')

class UnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = ['name']

class ProductSerializer(serializers.ModelSerializer):
    unit_name = serializers.CharField(source='unit.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'price', 'unit_name',
            'category', 'category_name', 'stock', 'image',
            'avg_rating', 'review_count',
        ]

    def get_avg_rating(self, obj) -> float:
        if hasattr(obj, "avg_rating_val"):
            return round(float(obj.avg_rating_val), 1) if obj.avg_rating_val is not None else 0.0
        agg = obj.reviews.aggregate(avg=Avg('rating'))
        return round(float(agg['avg']), 1) if agg['avg'] is not None else 0.0

    def get_review_count(self, obj) -> int:
        if hasattr(obj, "review_count_val"):
            return int(obj.review_count_val or 0)
        return obj.reviews.count()


class ProductReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = ProductReview
        fields = ['id', 'user_name', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'user_name', 'created_at']

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate_comment(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Please write a short review (at least 3 characters).")
        return cleaned


class UserRecipeSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserRecipe
        fields = ['id', 'title', 'steps', 'ingredients', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_title(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Recipe title must be at least 2 characters.")
        return cleaned

    def validate_steps(self, value):
        if not isinstance(value, list) or len(value) > 50:
            raise serializers.ValidationError("Steps must be a list of at most 50 items.")
        return [str(s).strip() for s in value if str(s).strip()]

    def validate_ingredients(self, value):
        if not isinstance(value, list) or len(value) > 50:
            raise serializers.ValidationError("Ingredients must be a list of at most 50 items.")
        for item in value:
            if not isinstance(item, dict):
                raise serializers.ValidationError("Each ingredient must be an object.")
        return value