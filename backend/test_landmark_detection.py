
import requests
import random
from PIL import Image, ImageDraw
import io

BASE_URL = 'http://127.0.0.1:8000/api'

def create_dummy_image():
    # Create a simple image
    img = Image.new('RGB', (100, 100), color = 'red')
    d = ImageDraw.Draw(img)
    d.text((10,10), "Hello World", fill=(255,255,0))
    
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_byte_arr.seek(0)
    return img_byte_arr

def test_landmark_detection():
    print("Testing Landmark Detection...")
    
    # 1. Login/Register
    rand_id = random.randint(1000, 9999)
    email = f'testuser{rand_id}@example.com'
    password = 'password123'
    
    # Register
    print("Registering...")
    requests.post(f'{BASE_URL}/register/', json={
        'fullname': f'Test User {rand_id}',
        'email': email,
        'password': password
    })
    
    # Login
    print("Logging in...")
    login_res = requests.post(f'{BASE_URL}/token/', json={
        'username': email,
        'password': password
    })
    
    if login_res.status_code != 200:
        print("Login failed")
        return

    token = login_res.json()['access']
    headers = {'Authorization': f'Bearer {token}'}
    
    # 2. Upload Image
    print("Uploading image...")
    img_data = create_dummy_image()
    files = {'image': ('test.jpg', img_data, 'image/jpeg')}
    data = {'caption': 'Test Image'}
    
    try:
        res = requests.post(f'{BASE_URL}/upload/', headers=headers, files=files, data=data)
        print(f"Status: {res.status_code}")
        print(f"Response: {res.text}")
        
        if res.status_code == 201:
            print("Upload Success!")
            json_resp = res.json()
            if json_resp.get('status') == 'success' or json_resp.get('status') == 'unknown':
                print("Landmark detection executed.")
            elif json_resp.get('status') == 'error':
                 print("Landmark detection failed with error.")
        else:
            print("Upload Failed.")
            
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == "__main__":
    test_landmark_detection()
