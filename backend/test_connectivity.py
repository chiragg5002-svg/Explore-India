
import requests
import os

API_URL = "http://127.0.0.1:8000/api"

def test_connectivity():
    try:
        response = requests.get(f"{API_URL}/search/?q=test")
        print(f"Connectivity Check: {response.status_code}")
        if response.status_code == 200:
            print("Server is reachable.")
            return True
        else:
            print("Server response:", response.text)
            return False
    except requests.exceptions.ConnectionError:
        print("Failed to connect to server.")
        return False

if __name__ == "__main__":
    test_connectivity()
