from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Category, Destination, DestinationImage

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class DestinationImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = DestinationImage
        fields = ['id', 'image', 'caption']

class DestinationSerializer(serializers.ModelSerializer):
    images = DestinationImageSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Destination
        fields = ['id', 'name', 'description', 'category', 'category_name', 'google_maps_url', 'latitude', 'longitude', 'price', 'images', 'created_at']
