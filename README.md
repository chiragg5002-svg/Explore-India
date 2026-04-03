# 🌏 Explore India - Complete Tourism Guide

A **fully upgraded tourism website** with 15+ advanced features including image galleries, hotel bookings, AI trip planner, weather integration, ratings system, PWA support, and much more!

![Features](https://img.shields.io/badge/Features-15+-brightgreen)
![Categories](https://img.shields.io/badge/Categories-15+-blue)
![Destinations](https://img.shields.io/badge/Destinations-273+-orange)
![Hotels](https://img.shields.io/badge/Hotels-30+-red)

---

## 🚀 Quick Start

1. **Open the website**:

   ```bash
   # Simply open index.html in your browser
   # Or use a local server:
   python -m http.server 8000
   # Then visit: http://localhost:8000
   ```

2. **Enable Weather (Optional)**:

   - Get free API key from [OpenWeatherMap](https://openweathermap.org/api)
   - Edit `features.js` line 104
   - Replace `YOUR_OPENWEATHER_API_KEY_HERE` with your key

3. **Explore All Features**:
   - Click on any destination to see full details
   - Try dark mode toggle (moon/sun icon)
   - Check out the Tools section
   - Browse hotels by category
   - View trending places

---

## ✨ Complete Feature List

### 🎯 Core Features

1. ✅ **Image Gallery** - 4-5 images per destination with slider
2. ✅ **Google Maps** - Interactive embedded maps
3. ✅ **Nearby Places** - Smart location-based suggestions
4. ✅ **Ratings & Reviews** - 5-star system with localStorage
5. ✅ **30+ Hotels** - Budget, 3-star, resorts, homestays
6. ✅ **Weather API** - Real-time weather for each location
7. ✅ **AI Trip Planner** - Generate personalized itineraries
8. ✅ **Budget Calculator** - Calculate trip expenses
9. ✅ **Dark Mode** - Beautiful dark theme
10. ✅ **Trending Places** - Track most viewed destinations
11. ✅ **New Categories** - Hill stations & UNESCO sites
12. ✅ **PWA Offline Mode** - Works without internet
13. ✅ **Compare Tool** - Compare 2-3 destinations
14. ✅ **QR Codes** - Generate QR for each place
15. ✅ **Group Planner** - Family trip planning tool
16. ✅ **Emergency Info** - Tourist helplines

### 📊 Data Coverage

- **Temples**: 20+ heritage sites
- **Forts**: 20+ historic forts
- **Waterfalls**: 20+ natural waterfalls
- **Beaches**: 15+ coastal destinations
- **Hills**: 20+ viewpoints
- **Lakes**: 20+ water bodies
- **Museums**: 20+ heritage sites
- **Wildlife**: 20+ sanctuaries
- **Markets**: 20+ shopping spots
- **Adventure**: 20+ activities
- **Food**: 20+ culinary destinations
- **Nature**: 20+ parks
- **Festivals**: 20+ events
- **One-Day Trips**: 20+ getaways
- **Hidden Gems**: 20+ secret spots
- **Hill Stations**: 6 destinations
- **UNESCO Sites**: 5 world heritage sites
- **Hotels**: 30+ listings across 4 categories

---

## 🛠️ Technologies

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: LocalStorage API
- **PWA**: Service Workers
- **APIs**: OpenWeather API
- **Libraries**:
  - Font Awesome (icons)
  - QRCode.js (QR generation)
  - html2pdf.js (PDF export)
  - Google Maps Embed

---

## 🔒 Backend & AI Setup

### Node.js Backend (Auth + Upload)

- Start the server:

  ```bash
  npm install
  npm run start
  # Visit: http://localhost:3000
  ```

- Endpoints:

  - `POST /api/signup`
  - `POST /api/login`
  - `POST /api/logout`
  - `GET  /api/check_login`
  - `POST /api/upload` (multipart `image`)

- Storage:
  - SQLite file `db.sqlite` auto-created with a `users` table

### Python Vision (OpenAI)

- File: `predict.py`
- Requirements:
  - `python -m pip install openai python-dotenv`
- Create `.env` at project root:
  - `OPENAI_API_KEY=sk-...`
- Usage:
  - Called by `upload.php` as `python3 predict.py <image_path>` (falls back to `python` on Windows)

### Run Locally

1. Ensure Python and dependencies installed, `.env` created as above.
2. Start Node server in project root:

   ```bash
   npm install
   npm run start
   # Visit: http://localhost:3000
   ```

3. The Node server serves the frontend and provides API endpoints on the same origin.

---

## 🎨 South Indian Theme & UI

- Warm palette: saffron, deep red, gold, stone gray
- Subtle mandala/rangoli background pattern
- Temple-style borders on major sections
- Destination cards now use background image + dark gradient overlay + hover zoom/shadow
- Full-width video with autoplay fallback (play button shown when blocked)

---

## 🔐 Authentication UX

- Sign Up / Sign In modal with tab switch
- Form validation on email/password
- After login, navbar shows the user’s name
- Only logged-in users can access the landmark upload form

---

## 🧠 Landmark Detection Flow

1. User uploads an image in the Upload section
2. `upload.php` saves it to `uploads/` and invokes `predict.py`
3. `predict.py` sends the base64 image to OpenAI Vision and returns structured JSON:

   ```json
   {
     "status": "success",
     "place_name": "Mysore Palace",
     "location": "Mysuru, Karnataka",
     "history": "Short 2–3 sentence history",
     "confidence": 0.97,
     "best_season": "October–March",
     "mapLink": "https://maps.google.com/?q=Mysore+Palace",
     "nearby": [
       { "name": "Chamundi Hills", "category": "Temple" },
       { "name": "Brindavan Gardens", "category": "Garden" },
       { "name": "Jaganmohan Palace", "category": "Museum" }
     ]
   }
   ```

4. If confidence < 0.6, returns:

   ```json
   { "status": "unknown", "suggestions": ["Hampi Virupaksha Temple", "..."] }
   ```

---

## 🧪 Troubleshooting

- PHP: Verify `DB_*` environment variables and that the `users` table exists
- Python: Ensure `.env` contains `OPENAI_API_KEY`; `openai` package installed
- Windows: `upload.php` falls back to `python` if `python3` fails
- Video: Autoplay can be blocked; use the play button

---

## 📱 Features in Detail

### Image Gallery

- Click any destination card
- Navigate with arrows or thumbnails
- Smooth transitions
- Responsive on all devices

### Hotel Booking

- 4 categories with 30+ hotels
- Real pricing and ratings
- Direct booking links
- Filter by budget/type

### AI Trip Planner

- Enter destination, duration, budget
- Select interests (temples, beaches, adventure, etc.)
- Get detailed day-by-day itinerary
- Download as PDF or share via WhatsApp

### Budget Calculator

- Input: days, people, hotel rate, food, transport
- Auto-calculate totals
- Detailed breakdown
- Updates in real-time

### Ratings System

- Rate 1-5 stars
- Write reviews
- See average ratings
- All saved locally

### Dark Mode

- Toggle with moon/sun icon
- Preference saved
- All sections themed
- Easy on eyes

### PWA Support

- Install on mobile/desktop
- Works offline
- Fast loading
- App-like experience

### Compare Destinations

- Select 2-3 places
- Side-by-side table
- Compare fees, ratings, season
- Easy decision making

### Group Trip Planner

- Add members
- Propose destinations
- Vote on places
- Share plans

---

## 📂 File Structure

```
harihara/
├── index.html          # Main page with all sections
├── styles.css          # Complete styles + dark mode
├── script.js           # Core functionality
├── features.js         # Dark mode, trending, ratings, weather
├── modals.js           # Modals and tools (planner, calculator, compare)
├── data.js             # Tourism data + hotels (4000+ lines)
├── manifest.json       # PWA manifest
├── service-worker.js   # Offline cache
├── README.md           # This file
└── FEATURES.md         # Detailed feature documentation
```

---

## 💡 Usage Tips

1. **Search**: Use the search bar to find specific destinations
2. **Categories**: Click category cards to filter places
3. **Details**: Click destination cards for full information
4. **Dark Mode**: Click moon/sun icon in navbar
5. **Hotels**: Switch tabs to see different hotel types
6. **Tools**: Access planner, calculator, compare from Tools section
7. **Trending**: Check what others are viewing
8. **Reviews**: Share your experiences
9. **Offline**: Install as PWA for offline access

---

## 🔧 Customization

### Add More Destinations

Edit `data.js` and add to appropriate category:

```javascript
tourismData.temples.push({
  name: "Your Temple",
  location: "City, State",
  images: ["url1", "url2"],
  // ... more fields
});
```

### Change Theme Colors

Edit `styles.css` CSS variables:

```css
:root {
  --primary-color: #2563eb;
  --secondary-color: #10b981;
  --accent-color: #f59e0b;
}
```

### Add Weather API Key

Edit `features.js` line 104:

```javascript
const WEATHER_API_KEY = "your_actual_api_key";
```

---

## 🌐 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Opera 76+
- ✅ Mobile browsers

---

## 📖 Documentation

See `FEATURES.md` for:

- Detailed feature explanations
- API setup guides
- Advanced customization
- Development tips

---

## 🤝 Contributing

Contributions welcome! You can:

- Add more destinations
- Improve UI/UX
- Add new features
- Fix bugs
- Improve documentation

---

## 🎓 Learning

Great project for learning:

- Progressive Web Apps (PWA)
- Service Workers
- LocalStorage
- API Integration
- Modal Systems
- Image Galleries
- Dark Mode
- Responsive Design

---

## 📄 License

Open source - Free for educational and personal use

---

## 🎉 Acknowledgments

- Images: Unsplash
- Icons: Font Awesome
- Maps: Google Maps
- Weather: OpenWeather
- QR: QRCode.js
- PDF: html2pdf.js

---

**Happy Exploring! 🇮🇳**

Built with ❤️ for travelers exploring Incredible India!
