import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_signin():
    print("Testing Signin...")
    # First create a user to ensure we can sign in
    import random
    rand_id = random.randint(1000, 9999)
    email = f'testuser{rand_id}@example.com'
    password = 'password123'
    
    # Register
    reg_payload = {
        'fullname': f'Test User {rand_id}',
        'email': email,
        'password': password
    }
    requests.post(f'{BASE_URL}/register/', json=reg_payload)
    
    # Login
    login_payload = {
        'username': email,
        'password': password
    }
    
    try:
        response = requests.post(f'{BASE_URL}/token/', json=login_payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            print("Signin Successful!")
            data = response.json()
            if 'access' in data and 'refresh' in data:
                print("Tokens received.")
        else:
            print("Signin Failed!")
            
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == '__main__':
    test_signin()
