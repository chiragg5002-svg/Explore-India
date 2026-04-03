import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_signup():
    print("Testing Signup...")
    # Use a random email to avoid "User already exists" error
    import random
    rand_id = random.randint(1000, 9999)
    payload = {
        'fullname': f'Test User {rand_id}',
        'email': f'testuser{rand_id}@example.com',
        'password': 'password123'
    }
    
    try:
        response = requests.post(f'{BASE_URL}/register/', json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 201:
            print("Signup Successful!")
        else:
            print("Signup Failed!")
            
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == '__main__':
    test_signup()
