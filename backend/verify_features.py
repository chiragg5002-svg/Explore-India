import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_trip_planner():
    print("Testing Trip Planner...")
    url = f"{BASE_URL}/trip-planner/"
    data = {
        "destination": "Goa",
        "duration": 3,
        "budget": "moderate",
        "interests": ["beaches", "party"]
    }
    try:
        response = requests.post(url, json=data)
        if response.status_code == 200:
            print("✅ Trip Planner: Success")
            # print(response.json())
        else:
            print(f"❌ Trip Planner: Failed ({response.status_code})")
            print(response.text)
    except Exception as e:
        print(f"❌ Trip Planner: Error - {e}")

def test_chat():
    print("\nTesting Chatbot...")
    url = f"{BASE_URL}/chat/"
    data = {
        "message": "What are the best places to visit in Kerala?"
    }
    try:
        response = requests.post(url, json=data)
        if response.status_code == 200:
            print("✅ Chatbot: Success")
            print(f"Response: {response.json().get('response')[:100]}...")
        else:
            print(f"❌ Chatbot: Failed ({response.status_code})")
            print(response.text)
    except Exception as e:
        print(f"❌ Chatbot: Error - {e}")

if __name__ == "__main__":
    test_trip_planner()
    test_chat()
