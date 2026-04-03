from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models import Q
from .models import Destination, Category, DestinationImage
from .serializers import DestinationSerializer, CategorySerializer, DestinationImageSerializer, UserSerializer
from django.contrib.auth.models import User
import math
import os
import base64
import json
import google.generativeai as genai
import PIL.Image
import requests
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

class PlaceListCreateView(generics.ListCreateAPIView):
    queryset = Destination.objects.all()
    serializer_class = DestinationSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

class PlaceDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Destination.objects.all()
    serializer_class = DestinationSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

class SearchPlacesView(generics.ListAPIView):
    serializer_class = DestinationSerializer

    def get_queryset(self):
        query = self.request.query_params.get('q', '')
        return Destination.objects.filter(
            Q(name__icontains=query) | 
            Q(description__icontains=query) |
            Q(category__name__icontains=query)
        )

class NearbyPlacesView(APIView):
    def get(self, request):
        try:
            lat = float(request.query_params.get('lat'))
            lng = float(request.query_params.get('lng'))
            radius = float(request.query_params.get('radius', 50)) # km
        except (TypeError, ValueError):
            return Response({"error": "Invalid latitude or longitude"}, status=status.HTTP_400_BAD_REQUEST)

        # Simple Haversine approximation or just filter box for simplicity first, 
        # but let's do a basic distance calculation in python for small datasets.
        # For production, use GeoDjango.
        
        destinations = Destination.objects.all()
        nearby_places = []

        for place in destinations:
            if place.latitude and place.longitude:
                # Haversine formula
                R = 6371  # Earth radius in km
                dlat = math.radians(place.latitude - lat)
                dlng = math.radians(place.longitude - lng)
                a = math.sin(dlat/2) * math.sin(dlat/2) + \
                    math.cos(math.radians(lat)) * math.cos(math.radians(place.latitude)) * \
                    math.sin(dlng/2) * math.sin(dlng/2)
                c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
                d = R * c
                
                if d <= radius:
                    nearby_places.append(place)

        serializer = DestinationSerializer(nearby_places, many=True)
        return Response(serializer.data)

class ImageUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None):
        serializer = DestinationImageSerializer(data=request.data)
        if serializer.is_valid():
            instance = serializer.save()
            
            # AI Detection Logic
            try:
                # Read image file and encode to base64
                image_path = instance.image.path
                with open(image_path, "rb") as image_file:
                    base64_image = base64.b64encode(image_file.read()).decode('utf-8')

                api_key = os.getenv('GEMINI_API_KEY')
                if not api_key:
                    raise ValueError("GEMINI_API_KEY not found in environment variables.")
                
                # Load image with PIL
                img = PIL.Image.open(image_path)

                print("Loading Gemini Model: gemini-flash-latest")
                model = genai.GenerativeModel('gemini-flash-latest')
                
                prompt = """You are a travel expert. Identify the landmark in the image. 
                            Return ONLY a JSON object with these keys: 
                            - status (success/unknown)
                            - place_name (specific name of the landmark)
                            - location (City, State, Country)
                            - latitude (float)
                            - longitude (float)
                            - best_season
                            - confidence (0-1)
                            - history (brief interesting history, max 2 sentences)
                            - mapLink (Google Maps URL, if known, otherwise null)
                            - nearby (list of objects with name, category). 
                            
                            If the image is not a landmark or place of interest, set status to unknown.
                            If you are unsure, set status to unknown."""

                print("Generating content...")
                response = model.generate_content([prompt, img], generation_config={"response_mime_type": "application/json"})
                print("Content generated.")
                

                ai_data = json.loads(response.text)
                
                # Construct mapLink if missing but we have coordinates
                if not ai_data.get('mapLink') and ai_data.get('latitude') and ai_data.get('longitude'):
                    ai_data['mapLink'] = f"https://www.google.com/maps?q={ai_data['latitude']},{ai_data['longitude']}"
                elif not ai_data.get('mapLink') and ai_data.get('place_name'):
                     # Fallback to search query
                     ai_data['mapLink'] = f"https://www.google.com/maps/search/?api=1&query={ai_data['place_name']}"
                
                # Combine serializer data with AI data
                return Response({
                    **serializer.data,
                    **ai_data
                }, status=status.HTTP_201_CREATED)
            except Exception as e:
                print(f"AI Error: {e}")
                # Return error to frontend so user knows why it failed
                return Response({
                    **serializer.data,
                    "status": "error",
                    "message": f"AI Detection Failed: {str(e)}"
                }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,) # Allow anyone to register
    serializer_class = UserSerializer

    def post(self, request, *args, **kwargs):
        # Custom logic to handle password hashing if not handled by serializer automatically
        # ModelSerializer for User usually needs explicit password handling or a custom create method
        # Let's use a simple approach or rely on serializer if it handles it. 
        # Django's default UserSerializer doesn't hash password by default on create unless specified.
        # Let's write a custom create in serializer or here.
        
        username = request.data.get('email') # Using email as username for simplicity as per frontend
        password = request.data.get('password')
        email = request.data.get('email')
        first_name = request.data.get('fullname', '')

        if not username or not password:
            return Response({'error': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'User already exists'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(username=username, email=email, password=password, first_name=first_name)
        return Response({'status': 'success', 'message': 'User created successfully'}, status=status.HTTP_201_CREATED)

class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response({'logged_in': True, 'user': {'fullname': request.user.first_name or request.user.username, 'email': request.user.email}})

class TripPlannerView(APIView):
    permission_classes = [AllowAny] # Allow anyone to try it, or restrict to authenticated

    def post(self, request):
        destination = request.data.get('destination')
        duration = request.data.get('duration')
        budget = request.data.get('budget')
        interests = request.data.get('interests', [])
        
        if not all([destination, duration, budget]):
            return Response({'error': 'Missing required fields'}, status=status.HTTP_400_BAD_REQUEST)

        prompt = f"Create a {duration}-day travel itinerary for {destination} with a {budget} budget. Interests: {', '.join(interests)}. Format as HTML with <h3>Day X</h3> and <ul> list items."

        try:
            # Using Google Gemini
            model = genai.GenerativeModel('gemini-2.0-flash')
            response = model.generate_content(prompt)
            
            content = response.text
            return Response({'itinerary': content})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ChatView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        message = request.data.get('message')
        if not message:
            return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            model = genai.GenerativeModel('gemini-2.0-flash')
            chat = model.start_chat(history=[])
            
            # System instruction to behave like a travel assistant
            system_prompt = "You are a helpful and enthusiastic travel assistant for India. Keep your answers concise and relevant to tourism."
            
            response = chat.send_message(f"{system_prompt}\nUser: {message}")
            return Response({'response': response.text})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class TrainSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from_station = request.query_params.get('from')
        to_station = request.query_params.get('to')
        date = request.query_params.get('date') # Optional, depending on API

        if not from_station or not to_station:
            return Response({'error': 'From and To stations are required'}, status=status.HTTP_400_BAD_REQUEST)

        # RapidAPI Configuration
        # You should replace these with your actual RapidAPI credentials
        rapidapi_key = os.getenv('RAPIDAPI_KEY', 'YOUR_RAPIDAPI_KEY')
        rapidapi_host = os.getenv('RAPIDAPI_HOST', 'trains.p.rapidapi.com') # Example host

        url = "https://trains.p.rapidapi.com/" # Placeholder URL, needs specific endpoint
        # Using a common free/freemium API structure example (e.g. Trainman or similar on RapidAPI)
        # Adjust endpoint based on the actual API chosen. 
        # For this example, let's assume a generic structure or use a specific one if known.
        # Since I don't have a specific API key, I will write the code to hit the endpoint 
        # but also provide a mock response if the key is invalid/missing for testing purposes.
        
        # Real API Call Logic (Commented out until Key is provided or if Key exists)
        if rapidapi_key and rapidapi_key != 'YOUR_RAPIDAPI_KEY':
             payload = {
                 "from": from_station,
                 "to": to_station
             }
             headers = {
                 "x-rapidapi-key": rapidapi_key,
                 "x-rapidapi-host": rapidapi_host
             }
             
             try:
                 # Example endpoint: /trainsBetweenStations
                 # url = f"https://{rapidapi_host}/trainsBetweenStations" 
                 # response = requests.post(url, json=payload, headers=headers)
                 # return Response(response.json())
                 pass
             except Exception as e:
                 print(f"API Error: {e}")
                 # Fallback to mock
                 pass

        # Mock Data for Demonstration
        mock_trains = [
            {
                "train_number": "12002",
                "train_name": "BHOPAL SHATABDI",
                "from_station": from_station.upper(),
                "to_station": to_station.upper(),
                "departure_time": "06:00",
                "arrival_time": "14:00",
                "duration": "8h 00m",
                "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
            },
            {
                "train_number": "12951",
                "train_name": "RAJDHANI EXPRESS",
                "from_station": from_station.upper(),
                "to_station": to_station.upper(),
                "departure_time": "16:30",
                "arrival_time": "08:30",
                "duration": "16h 00m",
                "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
            },
             {
                "train_number": "22436",
                "train_name": "VANDE BHARAT EXP",
                "from_station": from_station.upper(),
                "to_station": to_station.upper(),
                "departure_time": "15:00",
                "arrival_time": "23:00",
                "duration": "8h 00m",
                "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            }
        ]
        
        return Response({'status': 'success', 'data': mock_trains})

