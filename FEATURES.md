# 🌏 Explore India - Advanced Tourism Website

## 🚀 Complete Feature List

This is a **fully upgraded tourism website** with 15+ advanced features including image galleries, hotel bookings, AI trip planner, weather integration, PWA support, and much more!

---

## ✨ NEW FEATURES ADDED

### 1. 🖼️ Image Gallery per Destination

- **4-5 high-quality images** for each tourist place
- **Photo slider/gallery** with navigation arrows
- **Thumbnail preview** with active state
- Click destination cards to view full gallery in modal

### 2. 🗺️ Google Maps Integration

- **Live interactive Google Maps** embedded in destination modals
- Direct map links to each location
- Easy navigation to actual destinations

### 3. 📍 Nearby Places Suggestions

- **Auto-detect state/region** from location
- Show 6 nearby attractions from different categories
- Smart filtering by geographic proximity
- One-click navigation to nearby places

### 4. ⭐ User Ratings & Reviews System

- **5-star rating system** with interactive stars
- User comments and reviews
- **localStorage persistence** - reviews saved locally
- **Average rating calculation** displayed automatically
- Review history with dates

### 5. 🏨 Hotel Booking Section (30+ Listings)

- **Budget Hotels** (8 listings) - ₹400-700/night
- **3-Star Hotels** (9 listings) - ₹1,500-2,800/night
- **Luxury Resorts** (8 listings) - ₹4,500-25,000/night
- **Homestays** (8 listings) - ₹1,500-8,000/night
- Direct booking links, ratings, amenities, and images

### 6. 🌤️ Weather Forecast Integration

- **OpenWeather API** integration
- Real-time temperature, humidity, wind speed
- Weather condition icons
- Auto-fetch when destination opens
- _Note: Requires API key from [OpenWeatherMap](https://openweathermap.org/api)_

### 7. 🤖 Enhanced AI Trip Planner

- **Smart itinerary generation** based on:
  - Duration (1-30 days)
  - Budget (Budget/Moderate/Luxury)
  - Interests (temples, beaches, adventure, food, etc.)
- **Hotel and transport recommendations**
- **PDF download** of itinerary
- **WhatsApp share** functionality

### 8. 💰 Trip Budget Calculator

- Calculate total trip cost with:
  - Number of days
  - Number of people
  - Hotel rate per night
  - Food cost per person/day
  - Transport costs
  - Activities budget
- **Auto-updating totals** as you type
- **Detailed breakdown** of all expenses

### 9. 🌙 Dark Mode Toggle

- **Smooth theme switching** with CSS variables
- **Persistent preference** saved in localStorage
- Moon/Sun icon toggle button
- Fully styled dark theme for all components

### 10. 🔥 Trending Places Section

- Track **most viewed destinations** automatically
- Display **top 6 trending** places
- View count and last viewed date
- localStorage tracking system

### 11. 🏔️ Additional Travel Categories

New sections added:

- **Hill Stations** (6 destinations: Shimla, Manali, Ooty, etc.)
- **UNESCO World Heritage Sites** (5 sites: Taj Mahal, Hampi, Ajanta Caves, etc.)
- Beaches
- Wildlife Sanctuaries
- Adventure Spots
- Food Destinations

### 12. 📱 PWA - Offline Mode Support

- **Progressive Web App** with service worker
- **Cache important assets**:
  - Home page
  - Destination data
  - Images
  - Styles and scripts
- **Works without internet** after first load
- **Install on mobile** as standalone app

### 13. ⚖️ Compare Destinations Tool

- Select **2-3 destinations** to compare
- Side-by-side comparison table
- Compare:
  - Location
  - Entry fees
  - Best season
  - User ratings
  - Timings

### 14. 📱 QR Code Generator

- **Unique QR code** for each destination
- Scan to instantly open destination page
- Easy sharing at tourist locations
- Built-in QR code display in modals

### 15. 👨‍👩‍👧‍👦 Group/Family Trip Planner

- **Add family members** to trip
- **Propose destinations** for voting
- **Collaborative planning** with localStorage
- **Vote on places** as a group
- **Save and share** trip plans

### 16. 🚨 Emergency Tourist Information

Beautiful emergency section with:

- **Tourist Helpline**: 1800-11-1363
- **Police**: 100
- **Ambulance**: 108
- **Fire Service**: 101
- **Women Helpline**: 1091
- **Lost & Found**: 1512

---

## 📁 Project Structure

```
harihara/
├── index.html          # Main HTML with all sections
├── styles.css          # Complete CSS with dark mode
├── script.js           # Core functionality
├── features.js         # Dark mode, trending, ratings, weather
├── modals.js           # All modals and tools
├── data.js             # Complete tourism data + hotels
├── manifest.json       # PWA manifest
├── service-worker.js   # Offline support
└── README.md           # This file
```

---

## 🎯 How to Use

### 1. Setup Weather API (Optional)

To enable weather forecasts:

1. Get free API key from [OpenWeatherMap](https://openweathermap.org/api)
2. Open `features.js`
3. Replace `'YOUR_OPENWEATHER_API_KEY_HERE'` with your actual API key

### 2. Run the Website

Simply open `index.html` in a modern web browser:

```bash
# Option 1: Direct open
open index.html

# Option 2: Use Live Server (recommended)
# Install: npm install -g live-server
live-server
```

### 3. For PWA Features

Host on a web server (GitHub Pages, Netlify, Vercel, etc.)

- Service worker requires HTTPS
- Can test locally with `http-server` or Live Server

---

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript** - No frameworks, pure JS
- **LocalStorage API** - Data persistence
- **Service Worker** - PWA offline support
- **OpenWeather API** - Weather data
- **QRCode.js** - QR code generation
- **html2pdf.js** - PDF export
- **Google Maps Embed** - Interactive maps

---

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🎨 Features Breakdown

### User Experience

- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Smooth animations and transitions
- ✅ Interactive modals
- ✅ Image galleries with navigation
- ✅ Search functionality
- ✅ Category filtering

### Data Management

- ✅ 273+ destinations across 15 categories
- ✅ 30+ hotel listings
- ✅ LocalStorage for:
  - Reviews and ratings
  - Trending places
  - Dark mode preference
  - Group trip plans

### Sharing & Export

- ✅ WhatsApp sharing
- ✅ PDF download
- ✅ QR code generation
- ✅ Social media ready

### Planning Tools

- ✅ AI Trip Planner
- ✅ Budget Calculator
- ✅ Destination Comparison
- ✅ Group Trip Planner

---

## 🔐 Privacy

All data is stored **locally in your browser**:

- No server-side storage
- No user tracking
- No external analytics
- Complete privacy

---

## 🎓 Learning Resources

This project demonstrates:

- Progressive Web Apps (PWA)
- Service Workers
- LocalStorage management
- API integration
- Modal systems
- Image galleries
- Dark mode implementation
- PDF generation
- QR codes
- Responsive design

---

## 🤝 Contributing

Feel free to:

- Add more destinations
- Improve UI/UX
- Add new features
- Fix bugs
- Enhance documentation

---

## 📞 Support

For issues or questions:

- Check browser console for errors
- Ensure JavaScript is enabled
- For weather: Verify API key is set
- For PWA: Must be served over HTTPS

---

## 🎉 Credits

- **Images**: Unsplash
- **Icons**: Font Awesome
- **Maps**: Google Maps
- **Weather**: OpenWeather API
- **QR Codes**: QRCode.js
- **PDF**: html2pdf.js

---

## 📝 License

This project is open source and available for educational purposes.

---

## 🚀 Future Enhancements

Potential additions:

- User authentication
- Backend database
- Real-time booking
- Payment gateway
- Multi-language support
- AR/VR tours
- Social features
- Admin dashboard

---

**Built with ❤️ for travelers exploring Incredible India!** 🇮🇳

Enjoy exploring all the amazing features! 🎊
