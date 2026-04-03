import base64
import json
import os
import sys
from typing import Any, Dict

from dotenv import load_dotenv

try:
    from openai import OpenAI
except Exception:
    OpenAI = None  # type: ignore


def err(msg: str):
    print(json.dumps({"status": "error", "message": msg}))
    sys.exit(1)


def load_api_key() -> str:
    load_dotenv()
    key = os.getenv("OPENAI_API_KEY", "").strip()
    if not key:
        err("Missing OPENAI_API_KEY in .env")
    return key


def b64_image(path: str) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


SUPPORTED = [
    "Mysore Palace",
    "Hampi Virupaksha Temple",
    "Meenakshi Amman Temple",
    "Brihadeeswara Temple",
    "Tirupati Balaji",
    "Padmanabhaswamy Temple",
    "Mahabalipuram Shore Temple",
    "Rameswaram Ramanathaswamy",
    "Golconda Fort",
    "Guruvayur Temple",
    "Athirappilly Waterfalls",
    "Jog Falls",
    "Kanyakumari Vivekananda Rock",
]


META: Dict[str, Dict[str, Any]] = {
    "Mysore Palace": {
        "location": "Mysuru, Karnataka",
        "best_season": "October–March",
        "map": "https://maps.google.com/?q=Mysore+Palace",
        "nearby": [
            {"name": "Chamundi Hills", "category": "Temple"},
            {"name": "Brindavan Gardens", "category": "Garden"},
            {"name": "Jaganmohan Palace", "category": "Museum"},
        ],
    },
    "Hampi Virupaksha Temple": {
        "location": "Hampi, Karnataka",
        "best_season": "October–February",
        "map": "https://maps.google.com/?q=Virupaksha+Temple+Hampi",
        "nearby": [
            {"name": "Vittala Temple", "category": "Temple"},
            {"name": "Stone Chariot", "category": "Monument"},
            {"name": "Hampi Bazaar", "category": "Market"},
        ],
    },
    "Meenakshi Amman Temple": {
        "location": "Madurai, Tamil Nadu",
        "best_season": "December–March",
        "map": "https://maps.google.com/?q=Meenakshi+Amman+Temple",
        "nearby": [
            {"name": "Thirumalai Nayakkar Mahal", "category": "Palace"},
            {"name": "Gandhi Museum", "category": "Museum"},
            {"name": "Vandiyur Mariamman Teppakulam", "category": "Lake"},
        ],
    },
    "Brihadeeswara Temple": {
        "location": "Thanjavur, Tamil Nadu",
        "best_season": "November–February",
        "map": "https://maps.google.com/?q=Brihadeeswara+Temple",
        "nearby": [
            {"name": "Thanjavur Palace", "category": "Palace"},
            {"name": "Art Gallery", "category": "Museum"},
        ],
    },
    "Tirupati Balaji": {
        "location": "Tirupati, Andhra Pradesh",
        "best_season": "September–March",
        "map": "https://maps.google.com/?q=Tirumala+Tirupati+Balaji",
        "nearby": [
            {"name": "Kapila Theertham", "category": "Temple"},
            {"name": "Iskcon Tirupati", "category": "Temple"},
        ],
    },
    "Padmanabhaswamy Temple": {
        "location": "Thiruvananthapuram, Kerala",
        "best_season": "October–February",
        "map": "https://maps.google.com/?q=Padmanabhaswamy+Temple",
        "nearby": [
            {"name": "Shangumugham Beach", "category": "Beach"},
            {"name": "Napier Museum", "category": "Museum"},
        ],
    },
    "Mahabalipuram Shore Temple": {
        "location": "Mahabalipuram, Tamil Nadu",
        "best_season": "November–February",
        "map": "https://maps.google.com/?q=Shore+Temple+Mahabalipuram",
        "nearby": [
            {"name": "Arjuna's Penance", "category": "Monument"},
            {"name": "Five Rathas", "category": "Monument"},
        ],
    },
    "Rameswaram Ramanathaswamy": {
        "location": "Rameswaram, Tamil Nadu",
        "best_season": "October–March",
        "map": "https://maps.google.com/?q=Ramanathaswamy+Temple",
        "nearby": [
            {"name": "Pamban Bridge", "category": "Bridge"},
            {"name": "Dhanushkodi", "category": "Beach"},
        ],
    },
    "Golconda Fort": {
        "location": "Hyderabad, Telangana",
        "best_season": "October–February",
        "map": "https://maps.google.com/?q=Golconda+Fort",
        "nearby": [
            {"name": "Qutb Shahi Tombs", "category": "Tombs"},
            {"name": "Charminar", "category": "Monument"},
        ],
    },
    "Guruvayur Temple": {
        "location": "Guruvayur, Kerala",
        "best_season": "November–February",
        "map": "https://maps.google.com/?q=Guruvayur+Temple",
        "nearby": [
            {"name": "Elephant Sanctuary", "category": "Sanctuary"},
        ],
    },
    "Athirappilly Waterfalls": {
        "location": "Thrissur, Kerala",
        "best_season": "July–September",
        "map": "https://maps.google.com/?q=Athirappilly+Waterfalls",
        "nearby": [
            {"name": "Vazhachal Falls", "category": "Waterfall"},
        ],
    },
    "Jog Falls": {
        "location": "Shimoga, Karnataka",
        "best_season": "August–October",
        "map": "https://maps.google.com/?q=Jog+Falls",
        "nearby": [
            {"name": "Sharavathi Valley", "category": "Viewpoint"},
        ],
    },
    "Kanyakumari Vivekananda Rock": {
        "location": "Kanyakumari, Tamil Nadu",
        "best_season": "October–March",
        "map": "https://maps.google.com/?q=Vivekananda+Rock+Memorial",
        "nearby": [
            {"name": "Thiruvalluvar Statue", "category": "Monument"},
            {"name": "Sunset Point", "category": "Viewpoint"},
        ],
    },
}


PROMPT = (
    "Identify the South Indian landmark in this image. "
    "Only choose from the supported list. Return STRICT JSON with keys: "
    "status, place_name, location, history, confidence, best_season, mapLink, nearby[]. "
    "If unsure (confidence < 0.6), return {\"status\":\"unknown\", \"suggestions\":[names]}. "
    "Use 2–3 sentences for history."
)


def build_output(place: str, history: str, confidence: float) -> Dict[str, Any]:
    meta = META.get(place)
    if not meta or confidence < 0.6:
        suggestions = SUPPORTED[:5]
        return {"status": "unknown", "suggestions": suggestions}
    return {
        "status": "success",
        "place_name": place,
        "location": meta["location"],
        "history": history,
        "confidence": round(confidence, 2),
        "best_season": meta["best_season"],
        "mapLink": meta["map"],
        "nearby": meta["nearby"],
    }


def call_openai(img_b64: str) -> Dict[str, Any]:
    if OpenAI is None:
        err("openai package not installed")
    key = load_api_key()
    client = OpenAI(api_key=key)

    try:
        resp = client.responses.create(
            model="gpt-4o-mini",
            input=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": PROMPT + "\nSupported: " + ", ".join(SUPPORTED)},
                        {
                            "type": "input_image",
                            "image_url": f"data:image/jpeg;base64,{img_b64}",
                        },
                    ],
                }
            ],
        )
    except Exception as e:
        err(f"OpenAI error: {e}")

    try:
        text = resp.output_text  # type: ignore
    except Exception:
        text = json.dumps({"status": "unknown", "suggestions": SUPPORTED[:5]})

    try:
        data = json.loads(text)
        return data if isinstance(data, dict) else {"status": "unknown", "suggestions": SUPPORTED[:5]}
    except Exception:
        return {"status": "unknown", "suggestions": SUPPORTED[:5]}


def main():
    if len(sys.argv) < 2:
        err("Image path argument missing")
    path = sys.argv[1]
    if not os.path.isfile(path):
        err("Image file not found")

    img_b64 = b64_image(path)
    data = call_openai(img_b64)

    # If model returns success but missing meta, patch with local META
    if data.get("status") == "success":
        place = str(data.get("place_name", ""))
        conf = float(data.get("confidence", 0))
        hist = str(data.get("history", ""))
        data = build_output(place, hist, conf)

    print(json.dumps(data))


if __name__ == "__main__":
    main()

