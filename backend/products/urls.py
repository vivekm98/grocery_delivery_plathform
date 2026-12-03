from django.urls import path
from . import views
from .assistant_views import AssistantChatView

urlpatterns = [
    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('categories/<int:pk>/', views.CategoryRetrieveView.as_view(), name='category-detail'),

    # Posters
    path('posters/', views.Posterview.as_view(), name='poster-list-create'),

    # Units
    path('units/',views. UnitListView.as_view(), name='unit-list'),
    path('units/<int:pk>/',views.UnitRetrieveView.as_view(), name='unit-detail'),

    # Products
    path('products/', views.ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', views.ProductRetrieView.as_view(), name='product-detail'),
    path('products/<int:pk>/reviews/', views.ProductReviewListCreateView.as_view(), name='product-reviews'),

    # AI Recipe & Cart Assistant
    path('assistant/chat/', AssistantChatView.as_view(), name='assistant-chat'),

    # User Saved Recipes
    path('recipes/', views.UserRecipeListCreateView.as_view(), name='user-recipes'),
    path('recipes/<int:pk>/', views.UserRecipeDetailView.as_view(), name='user-recipe-detail'),
]


