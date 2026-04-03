from django.urls import path
from .views import PlaceListCreateView, PlaceDetailView, SearchPlacesView, NearbyPlacesView, ImageUploadView, RegisterView, CurrentUserView, TripPlannerView, ChatView, TrainSearchView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('places/', PlaceListCreateView.as_view(), name='place-list-create'),
    path('place/<int:pk>/', PlaceDetailView.as_view(), name='place-detail'),
    path('search/', SearchPlacesView.as_view(), name='search-places'),
    path('nearby/', NearbyPlacesView.as_view(), name='nearby-places'),
    path('upload/', ImageUploadView.as_view(), name='image-upload'),
    path('trains/', TrainSearchView.as_view(), name='train-search'),
    
    # JWT Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('me/', CurrentUserView.as_view(), name='current-user'),
    path('trip-planner/', TripPlannerView.as_view(), name='trip-planner'),
    path('chat/', ChatView.as_view(), name='chat'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
