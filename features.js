// ============================================
// ADVANCED TOURISM WEBSITE FEATURES
// ============================================

// ========== DARK MODE TOGGLE ==========
const darkModeToggle = document.getElementById("darkModeToggle");
const body = document.body;

// Load dark mode preference
if (localStorage.getItem("darkMode") === "enabled") {
  body.classList.add("dark-mode");
  if (darkModeToggle) {
    darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
  }
}

if (darkModeToggle) {
  darkModeToggle.addEventListener("click", () => {
    body.classList.toggle("dark-mode");

    if (body.classList.contains("dark-mode")) {
      localStorage.setItem("darkMode", "enabled");
      darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
      localStorage.setItem("darkMode", "disabled");
      darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
  });
}

// ========== TRENDING PLACES SYSTEM ==========
function trackView(placeName, category) {
  let viewData = JSON.parse(localStorage.getItem("placeViews")) || {};

  if (!viewData[placeName]) {
    viewData[placeName] = {
      count: 0,
      category: category,
      lastViewed: Date.now(),
    };
  }

  viewData[placeName].count++;
  viewData[placeName].lastViewed = Date.now();

  localStorage.setItem("placeViews", JSON.stringify(viewData));
}

function displayTrendingPlaces() {
  const trendingContainer = document.getElementById("trendingPlaces");
  if (!trendingContainer) return;

  let viewData = JSON.parse(localStorage.getItem("placeViews")) || {};

  // Sort by view count
  let trending = Object.entries(viewData)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 6);

  if (trending.length === 0) {
    trendingContainer.innerHTML =
      '<p class="welcome-message">No trending places yet. Explore destinations to see them here!</p>';
    return;
  }

  trendingContainer.innerHTML = trending
    .map(
      ([name, data], index) => `
    <div class="destination-card" style="position: relative;">
      <div class="trending-badge">#${index + 1} 🔥 ${data.count} views</div>
      <div class="destination-header">
        <h3>${name}</h3>
        <div class="location">
          <i class="fas fa-tag"></i>
          <span>${data.category}</span>
        </div>
      </div>
      <div class="destination-body">
        <p>Last viewed: ${new Date(data.lastViewed).toLocaleDateString()}</p>
        <button class="tool-btn" onclick="viewTrendingPlace('${name.replace(/'/g, "\\'")}', '${
        data.category.replace(/'/g, "\\'")
      }')">
          View Details
        </button>
      </div>
    </div>
  `
    )
    .join("");
}

function viewTrendingPlace(name, category) {
  displayCategory(category);
  document
    .getElementById("destinations")
    .scrollIntoView({ behavior: "smooth" });
}

// ========== RATINGS & REVIEWS SYSTEM ==========
function getRatings(placeName) {
  let ratings = JSON.parse(localStorage.getItem("placeRatings")) || {};
  return ratings[placeName] || { ratings: [], reviews: [] };
}

function saveRating(placeName, rating, review) {
  let ratings = JSON.parse(localStorage.getItem("placeRatings")) || {};

  if (!ratings[placeName]) {
    ratings[placeName] = { ratings: [], reviews: [] };
  }

  ratings[placeName].ratings.push(rating);
  ratings[placeName].reviews.push({
    rating: rating,
    comment: review,
    date: new Date().toISOString(),
  });

  localStorage.setItem("placeRatings", JSON.stringify(ratings));
}

function getAverageRating(placeName) {
  let data = getRatings(placeName);
  if (data.ratings.length === 0) return 0;

  let sum = data.ratings.reduce((a, b) => a + b, 0);
  return (sum / data.ratings.length).toFixed(1);
}

function displayRatingsSection(placeName) {
  let data = getRatings(placeName);
  let avgRating = getAverageRating(placeName);

  return `
    <div class="ratings-section">
      <h3>Ratings & Reviews</h3>
      <div class="rating-summary">
        <div class="average-rating">${avgRating}</div>
        <div>
          <div class="rating-stars">${"⭐".repeat(Math.round(avgRating))}</div>
          <p>${data.ratings.length} reviews</p>
        </div>
      </div>
      
      <div class="rating-form">
        <h4>Leave a Review</h4>
        <div class="star-rating" id="starRating-${placeName.replace(
          /\s/g,
          ""
        )}">
          ${[1, 2, 3, 4, 5]
            .map((i) => `<span class="star" data-rating="${i}">☆</span>`)
            .join("")}
        </div>
        <textarea id="reviewText-${placeName.replace(/\s/g, "")}" 
                  placeholder="Share your experience..." 
                  rows="3" 
                  style="width: 100%; padding: 0.75rem; border-radius: 8px; border: 2px solid var(--border-color); margin: 1rem 0;"></textarea>
        <button class="btn-primary" onclick="submitReview('${placeName}')">Submit Review</button>
      </div>
      
      <div class="reviews-list">
        ${data.reviews
          .slice(-5)
          .reverse()
          .map(
            (review) => `
          <div class="review-item">
            <div class="review-header">
              <div class="review-stars">${"⭐".repeat(review.rating)}</div>
              <div class="review-date">${new Date(
                review.date
              ).toLocaleDateString()}</div>
            </div>
            <p>${review.comment}</p>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

function submitReview(placeName) {
  const starContainer = document.getElementById(
    `starRating-${placeName.replace(/\s/g, "")}`
  );
  const selectedStar = starContainer.querySelector(".star.active");
  const reviewText = document.getElementById(
    `reviewText-${placeName.replace(/\s/g, "")}`
  ).value;

  if (!selectedStar) {
    alert("Please select a rating");
    return;
  }

  if (!reviewText.trim()) {
    alert("Please write a review");
    return;
  }

  const rating = parseInt(selectedStar.dataset.rating);
  saveRating(placeName, rating, reviewText);

  alert("Thank you for your review!");
  // Refresh modal content if needed
  location.reload();
}

// Star rating click handler (will be attached when modal opens)
function attachStarRatingHandlers(placeName) {
  const starContainer = document.getElementById(
    `starRating-${placeName.replace(/\s/g, "")}`
  );
  if (!starContainer) return;

  const stars = starContainer.querySelectorAll(".star");
  stars.forEach((star) => {
    star.addEventListener("click", function () {
      const rating = this.dataset.rating;
      stars.forEach((s) => s.classList.remove("active"));
      for (let i = 0; i < rating; i++) {
        stars[i].classList.add("active");
        stars[i].textContent = "★";
      }
      for (let i = rating; i < 5; i++) {
        stars[i].textContent = "☆";
      }
    });
  });
}

// ========== WEATHER API INTEGRATION ==========
const WEATHER_API_KEY = "YOUR_OPENWEATHER_API_KEY_HERE"; // User needs to add their key

async function getWeather(location) {
  if (!WEATHER_API_KEY || WEATHER_API_KEY === "YOUR_OPENWEATHER_API_KEY_HERE") {
    return `
      <div class="weather-widget">
        <p>⚠️ Weather API key not configured. Get your free API key from <a href="https://openweathermap.org/api" target="_blank">OpenWeatherMap</a></p>
      </div>
    `;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${WEATHER_API_KEY}&units=metric`
    );
    const data = await response.json();

    if (data.cod === 200) {
      return `
        <div class="weather-widget">
          <h3>🌤️ Current Weather</h3>
          <div class="weather-main">
            <div class="weather-icon">${getWeatherIcon(
              data.weather[0].main
            )}</div>
            <div>
              <div class="weather-temp">${Math.round(data.main.temp)}°C</div>
              <div>${data.weather[0].description}</div>
            </div>
          </div>
          <div class="weather-details">
            <div class="weather-detail">
              <i class="fas fa-tint"></i>
              <span>Humidity: ${data.main.humidity}%</span>
            </div>
            <div class="weather-detail">
              <i class="fas fa-wind"></i>
              <span>Wind: ${data.wind.speed} m/s</span>
            </div>
            <div class="weather-detail">
              <i class="fas fa-compress"></i>
              <span>Pressure: ${data.main.pressure} hPa</span>
            </div>
          </div>
        </div>
      `;
    }
  } catch (error) {
    console.error("Weather fetch error:", error);
  }

  return "";
}

function getWeatherIcon(condition) {
  const icons = {
    Clear: "☀️",
    Clouds: "☁️",
    Rain: "🌧️",
    Drizzle: "🌦️",
    Thunderstorm: "⛈️",
    Snow: "❄️",
    Mist: "🌫️",
    Haze: "🌫️",
  };
  return icons[condition] || "🌤️";
}

// ========== NEARBY PLACES SUGGESTIONS ==========
function getNearbyPlaces(location, currentCategory) {
  if (!location) return "";
  const state = location.split(",").pop().trim();
  let nearby = [];

  // Search in all categories for same state
  Object.keys(tourismData).forEach((category) => {
    if (category === currentCategory || category === "hotels") return;

    const items = tourismData[category];
    if (!Array.isArray(items)) return;

    items.forEach((item) => {
      if (item.location && item.location.includes(state) && nearby.length < 6) {
        nearby.push({ ...item, category: category });
      }
    });
  });

  if (nearby.length === 0) return "";

  return `
    <div class="nearby-places">
      <h3>🗺️ Nearby Places in ${state}</h3>
      <div class="nearby-grid">
        ${nearby
          .map(
            (place) => `
          <div class="nearby-item" onclick="viewNearbyPlace('${place.name.replace(/'/g, "\\'")}', '${place.category.replace(/'/g, "\\'")}')">
            <i class="fas fa-map-marker-alt"></i>
            <h4>${place.name}</h4>
            <p>${place.category}</p>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

function viewNearbyPlace(name, category) {
  displayCategory(category);
  document
    .getElementById("destinations")
    .scrollIntoView({ behavior: "smooth" });
}

// ========== HOTEL BOOKING DISPLAY ==========
function displayHotels(type) {
  const hotelDisplay = document.getElementById("hotelDisplay");
  if (!hotelDisplay || !tourismData.hotels) return;

  const hotels = tourismData.hotels[type] || [];

  hotelDisplay.innerHTML = hotels
    .map(

      (hotel) => `
    <div class="hotel-card">
      <img src="${hotel.image}" alt="${hotel.name}" class="hotel-image" onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'">
      <div class="hotel-info">
        <h3 class="hotel-name">${hotel.name}</h3>
        <div class="hotel-location">
          <i class="fas fa-map-marker-alt"></i>
          ${hotel.location}
        </div>
        <div class="rating-stars" style="color: var(--accent-color); margin: 0.5rem 0;">
          ${hotel.rating}
        </div>
        <p style="color: var(--text-light); font-size: 0.9rem; margin-bottom: 0.5rem;">
          <i class="fas fa-check-circle"></i> ${hotel.amenities}
        </p>
        <div class="hotel-price">${hotel.price}</div>
        <a href="${hotel.bookingLink}" target="_blank" style="text-decoration: none;">
          <button class="hotel-book-btn">Book Now</button>
        </a>
      </div>
    </div>
  `
    )
    .join("");
}

// Hotel tab switching
document.querySelectorAll(".hotel-tab").forEach((tab) => {
  tab.addEventListener("click", function () {
    document
      .querySelectorAll(".hotel-tab")
      .forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
    displayHotels(this.dataset.hotelType);
  });
});

// Initialize hotels on page load
window.addEventListener("load", () => {
  displayHotels("budget");
  displayTrendingPlaces();
});
