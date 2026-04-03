import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_api():
    # 1. Obtain Token
    print("Testing Authentication...")
    response = requests.post(f'{BASE_URL}/token/', data={'username': 'admin', 'password': 'adminpass'})
    if response.status_code == 200:
        token = response.json()['access']
        print("Token obtained successfully.")
    else:
        print("Failed to obtain token:", response.text)
        return

    headers = {'Authorization': f'Bearer {token}'}

    # 2. List Places
    print("\nTesting List Places...")
    response = requests.get(f'{BASE_URL}/places/', headers=headers)
    if response.status_code == 200:
        print(f"Places found: {len(response.json())}")
    else:
        print("Failed to list places:", response.text)

    # 3. Create Place
    print("\nTesting Create Place...")
    new_place = {
        'name': 'New Test Place',
        'description': 'Created via API test',
        'category': 1, # Assuming category 1 exists
        'price': '50.00',
        'latitude': 12.0,
        'longitude': 22.0
    }
    response = requests.post(f'{BASE_URL}/places/', data=new_place, headers=headers)
    if response.status_code == 201:
        print("Place created successfully.")
        place_id = response.json()['id']
    else:
        print("Failed to create place:", response.text)
        place_id = None

    # 4. Search
    print("\nTesting Search...")
    response = requests.get(f'{BASE_URL}/search/?q=Sunny', headers=headers)
    if response.status_code == 200:
        print(f"Search results: {len(response.json())}")
    else:
        print("Search failed:", response.text)

    # 5. Nearby
    print("\nTesting Nearby...")
    response = requests.get(f'{BASE_URL}/nearby/?lat=10.0&lng=20.0&radius=100', headers=headers)
    if response.status_code == 200:
        print(f"Nearby places found: {len(response.json())}")
    else:
        print("Nearby search failed:", response.text)

if __name__ == '__main__':
    test_api()
