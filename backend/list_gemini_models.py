import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv('GEMINI_API_KEY')
if not api_key:
    print("Error: GEMINI_API_KEY not found in .env")
else:
    genai.configure(api_key=api_key)
    print("Listing available models...")
    try:
        with open("models_list_utf8.txt", "w", encoding="utf-8") as f:
            f.write("Fetching models...\n")
            for m in genai.list_models():
                f.write(f"Model: {m.name}\n")
                f.write(f"Methods: {m.supported_generation_methods}\n")
                f.write("-" * 20 + "\n")
        print("Done writing to models_list_utf8.txt")
    except Exception as e:
        print(f"Error listing models: {e}")
