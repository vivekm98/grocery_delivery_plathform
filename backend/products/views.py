from django_filters import rest_framework
from django.core.cache import cache
from django.db.models import Avg, Count
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, status
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from .filters import ProductFilter
import json
import urllib.request
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.throttling import AnonRateThrottle
from .models import Category, Poster, Product, ProductReview, Unit, UserRecipe
from .serializers import (
    CategorySerializer,
    PosterSerializer,
    ProductReviewSerializer,
    ProductSerializer,
    UnitSerializer,
    UserRecipeSerializer,
)


class ProductPagination(PageNumberPagination):
    page_size = 16
    page_size_query_param = "page_size"
    max_page_size = 50


class CategoryListView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdminUser()]

    def list(self, request, *args, **kwargs):
        cache_key = "categories_list"
        cached_data = cache.get(cache_key)
        if cached_data is not None:
            return Response(cached_data)
        response = super().list(request, *args, **kwargs)
        cache.set(cache_key, response.data, timeout=60 * 15)
        return response

    def perform_create(self, serializer):
        serializer.save()
        cache.delete("categories_list")


class CategoryRetrieveView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdminUser()]

    def perform_update(self, serializer):
        serializer.save()
        cache.delete("categories_list")

    def perform_destroy(self, instance):
        instance.delete()
        cache.delete("categories_list")


class Posterview(generics.ListCreateAPIView):
    queryset = Poster.objects.all().order_by("id")
    serializer_class = PosterSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdminUser()]

    def list(self, request, *args, **kwargs):
        cache_key = "posters_list"
        cached_data = cache.get(cache_key)
        if cached_data is not None:
            return Response(cached_data)
        response = super().list(request, *args, **kwargs)
        cache.set(cache_key, response.data, timeout=60 * 15)
        return response

    def perform_create(self, serializer):
        serializer.save()
        cache.delete("posters_list")


class UnitListView(generics.ListCreateAPIView):
    queryset = Unit.objects.all()
    serializer_class = UnitSerializer
    permission_classes = [IsAdminUser]


class UnitRetrieveView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Unit.objects.all()
    serializer_class = UnitSerializer
    permission_classes = [IsAdminUser]


class ProductListView(generics.ListCreateAPIView):
    queryset = (
        Product.objects.select_related("category", "unit")
        .annotate(
            avg_rating_val=Avg("reviews__rating"),
            review_count_val=Count("reviews"),
        )
        .order_by("id")
    )
    serializer_class = ProductSerializer
    pagination_class = ProductPagination

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'id', 'name']
    ordering = ['id']

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdminUser()]

    def list(self, request, *args, **kwargs):
        version = cache.get("products_cache_version", 1)
        cache_key = f"products:v{version}:{request.get_full_path()}"
        cached_data = cache.get(cache_key)
        if cached_data is not None:
            return Response(cached_data)
        response = super().list(request, *args, **kwargs)
        cache.set(cache_key, response.data, timeout=60 * 15)
        return response


    def perform_create(self, serializer):
        serializer.save()
        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)


class ProductRetrieView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.select_related("category", "unit").annotate(
        avg_rating_val=Avg("reviews__rating"),
        review_count_val=Count("reviews"),
    )
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdminUser()]

    def retrieve(self, request, *args, **kwargs):
        version = cache.get("products_cache_version", 1)
        cache_key = f"product:v{version}:{kwargs.get('pk')}"
        cached_data = cache.get(cache_key)
        if cached_data is not None:
            return Response(cached_data)
        response = super().retrieve(request, *args, **kwargs)
        cache.set(cache_key, response.data, timeout=60 * 15)
        return response

    def perform_update(self, serializer):
        serializer.save()
        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)

    def perform_destroy(self, instance):
        instance.delete()
        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)


class ProductReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductReviewSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        return ProductReview.objects.filter(product_id=self.kwargs["pk"]).select_related("user")

    def create(self, request, *args, **kwargs):
        product = get_object_or_404(Product, pk=self.kwargs["pk"])
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review, created = ProductReview.objects.update_or_create(
            product=product,
            user=request.user,
            defaults={
                "rating": serializer.validated_data["rating"],
                "comment": serializer.validated_data["comment"],
            },
        )
        version = cache.get("products_cache_version", 1)
        cache.set("products_cache_version", version + 1)
        return Response(
            ProductReviewSerializer(review).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class UserRecipeListCreateView(generics.ListCreateAPIView):
    serializer_class = UserRecipeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserRecipe.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserRecipeDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserRecipeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserRecipe.objects.filter(user=self.request.user)
