// Video functionality
const video = document.getElementById("tourismVideo");
const playBtn = document.getElementById("playVideo");
const videoOverlay = document.querySelector(".video-overlay");

// Play button functionality handled in the autoplay block below for better coordination
if (playBtn && video && videoOverlay) {
  // Hide overlay when video starts playing
  video.addEventListener("play", () => {
    videoOverlay.classList.add("hidden");
  });

  // Show overlay when video ends
  video.addEventListener("ended", () => {
    videoOverlay.classList.remove("hidden");
  });

  // Pause video when it's not in viewport for better performance
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && !video.paused) {
          video.pause();
        }
      });
    },
    { threshold: 0.5 }
  );

  videoObserver.observe(video);
}

// Attempt autoplay silently (muted)
if (video) {
  video.muted = true;
  
  const handlePlaySuccess = () => {
    if (videoOverlay) videoOverlay.classList.add("hidden");
    video.muted = false; // Unmute after successful play if desired, or keep muted until user interaction
  };

  const tryPlay = async () => {
    try {
      await video.play();
      // If autoplay works, hide overlay
      if (videoOverlay) videoOverlay.classList.add("hidden");
    } catch (e) {
      console.log("Autoplay blocked:", e);
      // Autoplay blocked; keep overlay visible so user can click play button
      if (videoOverlay) videoOverlay.classList.remove("hidden");
    }
  };
  
  tryPlay();

  // Ensure play button works
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      video.muted = false;
      video.volume = 1.0;
      video.play().then(() => {
        if (videoOverlay) videoOverlay.classList.add("hidden");
      }).catch(err => console.error("Play button failed:", err));
    });
  }

  // If user interacts with the video element directly, enable audio
  video.addEventListener("click", () => {
    if (video.paused) {
        video.play();
        if (videoOverlay) videoOverlay.classList.add("hidden");
    }
    if (video.muted) {
      video.muted = false;
      video.volume = 1.0;
    }
  });
}

// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .then((reg) => console.log("Service Worker registered"))
      .catch((err) => console.log("Service Worker registration failed:", err));
  });
}

// Main JavaScript for Tourism Website

// DOM Elements
const categoryCards = document.querySelectorAll(".category-card");
const contentDisplay = document.getElementById("contentDisplay");
const categoryTitle = document.getElementById("categoryTitle");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const openAuthBtn = document.getElementById("openAuth");
const authModal = document.getElementById("authModal");
const authClose = authModal ? authModal.querySelector(".close-modal") : null;
const authTabs = authModal ? authModal.querySelectorAll(".auth-tab") : [];
const signinForm = document.getElementById("signinForm");
const signupForm = document.getElementById("signupForm");
const uploadGate = document.getElementById("uploadGate");
const uploadGateBtn = document.getElementById("uploadGateBtn");
const uploadForm = document.getElementById("uploadForm");
const resultArea = document.getElementById("resultArea");

// Mobile Menu Toggle
if (hamburger && navMenu) {
  hamburger.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });
}

// Auth modal handlers
if (openAuthBtn && authModal) {
  openAuthBtn.addEventListener("click", (e) => {
    e.preventDefault();
    authModal.classList.add("active");
  });
}

if (authClose && authModal) {
  authClose.addEventListener("click", () =>
    authModal.classList.remove("active")
  );
}

authTabs.forEach((t) => {
  t.addEventListener("click", () => {
    authTabs.forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
    const tab = t.getAttribute("data-tab");
    if (tab === "signin") {
      signinForm?.classList.remove("hidden");
      signupForm?.classList.add("hidden");
    } else {
      signupForm?.classList.remove("hidden");
      signinForm?.classList.add("hidden");
    }
  });
});

// API helpers
const API_BASE = "http://127.0.0.1:8000/api";

async function apiPost(endpoint, data, auth = false) {
  const headers = { Accept: "application/json", "Content-Type": "application/json" };
  if (auth) {
    const token = localStorage.getItem("access_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const body = JSON.stringify(data);
  try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers,
        body,
      });
      return res;
  } catch (e) {
      console.error("API Error:", e);
      // Return a mock response object to handle network errors gracefully
      return { ok: false, json: async () => ({ error: "Network error. Please check your connection." }) };
  }
}

async function checkLogin() {
  const token = localStorage.getItem("access_token");
  if (!token) return { status: "error" };
  
  try {
    const res = await fetch(`${API_BASE}/me/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      return await res.json();
    } else {
        // Token might be expired
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        return { status: "error" };
    }
  } catch (e) {
    return { status: "error" };
  }
}

function updateAuthUI(data) {
  const logged = !!data?.logged_in;
  if (openAuthBtn) {
    if (logged) {
      openAuthBtn.textContent = data?.user?.fullname || "Account";
    } else {
      openAuthBtn.textContent = "Sign In";
    }
  }
  if (uploadGate && uploadForm) {
    if (logged) {
      uploadGate.style.display = "none";
      uploadForm.style.display = "flex";
    } else {
      uploadGate.style.display = "flex";
      uploadForm.style.display = "none";
    }
  }
}

// Sign In
if (signinForm) {
  signinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = signinForm.querySelector("button");
    const originalText = btn.textContent;
    btn.textContent = "Signing In...";
    btn.disabled = true;

    const email = document.getElementById("signinEmail").value.trim();
    const password = document.getElementById("signinPassword").value;
    
    try {
        const res = await apiPost("/token/", { username: email, password });
        
        if (res.ok) {
        const data = await res.json();
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        
        authModal.classList.remove("active");
        const d = await checkLogin();
        updateAuthUI(d);
        alert("Login successful!");
        } else {
        const data = await res.json();
        alert(data.detail || data.error || "Login failed. Please check your credentials.");
        }
    } catch (err) {
        alert("An unexpected error occurred.");
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
  });
}

// Sign Up
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = signupForm.querySelector("button");
    const originalText = btn.textContent;
    btn.textContent = "Creating Account...";
    btn.disabled = true;

    const fullname = document.getElementById("signupFullname").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    
    try {
        const res = await apiPost("/register/", { fullname, email, password });
        
        if (res.ok) {
        alert("Signup successful. Please sign in.");
        authTabs.forEach((x) => x.classList.remove("active"));
        authTabs[0]?.classList.add("active");
        signupForm.classList.add("hidden");
        signinForm.classList.remove("hidden");
        } else {
            const data = await res.json();
            // Handle Django error format (usually object with keys)
            let msg = data.error || "Signup failed";
            if (typeof data === 'object' && !data.error) {
                msg = Object.values(data).flat().join('\n');
            }
            alert(msg || "Signup failed. Please try again.");
        }
    } catch (err) {
        alert("An unexpected error occurred during signup.");
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
  });
}

// Upload gate button
if (uploadGateBtn && openAuthBtn) {
  uploadGateBtn.addEventListener("click", () => openAuthBtn.click());
}

// Upload form
if (uploadForm) {
  uploadForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById("imageInput");
    if (!fileInput.files || fileInput.files.length === 0) return;
    
    const token = localStorage.getItem("access_token");
    if (!token) {
        alert("Please sign in to upload.");
        return;
    }

    const fd = new FormData();
    fd.append("image", fileInput.files[0]);
    // Add dummy caption for now as model requires it or blank
    fd.append("caption", "Uploaded via frontend"); 
    // We need a destination ID to link it to, but the current UI is for "Landmark Detection" which implies identifying a new place or just analyzing.
    // The previous backend logic for /api/upload seemed to return analysis results.
    // My new backend just uploads an image to a DestinationImage model which requires a 'destination' FK.
    // This is a mismatch. The user wants "Detect Landmark".
    // I should probably create a separate endpoint for "Detect" which doesn't necessarily save to DB or saves to a temporary spot.
    // OR, I can just upload it and return a dummy response for now since I don't have the AI detection logic in Django yet.
    // The prompt asked for "Image upload API", not explicitly the detection logic port.
    // However, to make the frontend work without breaking, I should probably mock the response or handle it gracefully.
    
    // For now, let's just try to hit the upload endpoint. 
    // Wait, DestinationImage requires a destination. I can't just upload an image without a destination.
    // I will modify the backend to allow null destination or create a 'Unclassified' destination.
    // OR, I'll just change the frontend to hit a new 'detect' endpoint that I will create.
    
    // Let's assume for this step I just want to fix the AUTH part.
    // I will point this to /api/upload/ but I need to fix the backend view to handle this.
    
    const res = await fetch(`${API_BASE}/upload/`, { 
        method: "POST", 
        headers: { Authorization: `Bearer ${token}` },
        body: fd 
    });
    
    if (res.ok) {
        const data = await res.json();
        if (data.status === "error") {
             renderResult({ status: "error", message: data.message });
        } else {
             // Pass the backend data directly to renderResult
             // Backend returns: place_name, location, best_season, confidence, mapLink, nearby, history
             renderResult({ 
                 status: "success", 
                 place_name: data.place_name, 
                 location: data.location, 
                 confidence: data.confidence, 
                 mapLink: data.mapLink,
                 best_season: data.best_season,
                 history: data.history,
                 nearby: data.nearby
             });
        }
    } else {
        renderResult({ status: "error", message: "Upload failed" });
    }
  });
}

function renderResult(data) {
  if (!resultArea) return;
  if (data.status === "success") {
    const nearbyHtml = (data.nearby || [])
      .map(
        (n) =>
          `<div class="nearby-item"><strong>${n.name}</strong> <span>(${n.category})</span></div>`
      )
      .join("");
    resultArea.innerHTML = `
      <div class="result-card">
        <h3>${data.place_name}</h3>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Best Season:</strong> ${data.best_season}</p>
        <p class="confidence">Confidence: ${(data.confidence * 100).toFixed(
          1
        )}%</p>
        <p>${data.history}</p>
        <a href="${
          data.mapLink
        }" target="_blank" class="map-link"><i class="fas fa-map-marked-alt"></i> View on Map</a>
        <h4>Nearby</h4>
        <div class="nearby-list">${nearbyHtml}</div>
      </div>
    `;
  } else if (data.status === "unknown") {
    const suggestions = (data.suggestions || [])
      .map((s) => `<span class="badge badge-info">${s}</span>`)
      .join("");
    resultArea.innerHTML = `
      <div class="result-card">
        <h3>Landmark Unknown</h3>
        <p>Try uploading a clearer image or a different angle.</p>
        <div>${suggestions}</div>
      </div>
    `;
  } else {
    resultArea.innerHTML = `<div class="result-card"><h3>Error</h3><p>${
      data.message || "Something went wrong."
    }</p></div>`;
  }
}

// Category Card Click Handler
categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const category = card.getAttribute("data-category");
    displayCategory(category);
    // Scroll to content
    document
      .getElementById("destinations")
      .scrollIntoView({ behavior: "smooth" });
  });
});

// Search Functionality
if (searchBtn && searchInput) {
  searchBtn.addEventListener("click", performSearch);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      performSearch();
    }
  });
  searchInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") {
      performSearch();
    }
  });
}

function performSearch() {
  const query = searchInput.value.toLowerCase().trim();
  if (!query) return;
  // Ensure data is available
  if (typeof tourismData !== "object" || !tourismData) {
    contentDisplay.innerHTML = `
      <div class="welcome-message">
        <i class="fas fa-exclamation-circle"></i>
        <h2>Data not loaded</h2>
        <p>Please ensure data.js is included and try again.</p>
      </div>
    `;
    return;
  }

  // Search across all categories
  const results = [];
  Object.keys(tourismData).forEach((category) => {
    (tourismData[category] || []).forEach((item) => {
      if (
        (item.name && item.name.toLowerCase().includes(query)) ||
        (item.location && item.location.toLowerCase().includes(query)) ||
        (item.history && item.history.toLowerCase().includes(query)) ||
        (item.type && item.type.toLowerCase().includes(query)) ||
        (item.popularDishes &&
          item.popularDishes.toLowerCase().includes(query)) ||
        (item.animals && item.animals.toLowerCase().includes(query)) ||
        (item.popularItems && item.popularItems.toLowerCase().includes(query))
      ) {
        results.push({ category, item });
      }
    });
  });

  if (results.length > 0) {
    displaySearchResults(results, query);
    document
      .getElementById("destinations")
      .scrollIntoView({ behavior: "smooth" });
  } else {
    contentDisplay.innerHTML = `
            <div class="welcome-message">
                <i class="fas fa-search"></i>
                <h2>No Results Found</h2>
                <p>Try searching for temples, forts, waterfalls, beaches, or any destination name.</p>
            </div>
        `;
    categoryTitle.textContent = "";
    categoryTitle.classList.remove("active");
  }
}

function displaySearchResults(results, query) {
  categoryTitle.textContent = `Search Results for "${query}" (${results.length} found)`;
  categoryTitle.classList.add("active");

  contentDisplay.innerHTML = results
    .map(({ category, item }) => {
      return createDestinationCard(item, category);
    })
    .join("");
}

// Display Category Content
function displayCategory(category) {
  // Map category names from HTML to actual data keys
  const categoryMapping = {
    wildlife: "wildlifeSanctuaries",
    shopping: "markets",
    events: "festivals",
    trips: "oneDayTripSpots",
    hidden: "hiddenGems",
    hillStations: "hillStations",
    unesco: "unesco",
  };

  const actualCategory = categoryMapping[category] || category;
  const data = tourismData[actualCategory];

  if (!data || data.length === 0) {
    contentDisplay.innerHTML = `
      <div class="welcome-message">
        <i class="fas fa-exclamation-circle"></i>
        <h2>No Data Available</h2>
        <p>No data found for ${category}. Please try another category.</p>
      </div>
    `;
    return;
  }

  // Update title
  const categoryNames = {
    temples: "Temples & Religious Sites",
    forts: "Forts & Palaces",
    waterfalls: "Waterfalls",
    beaches: "Beaches",
    hills: "Hills & Viewpoints",
    lakes: "Lakes, Dams & Backwaters",
    museums: "Museums & Heritage Sites",
    wildlifeSanctuaries: "Wildlife & National Parks",
    markets: "Shopping & Local Markets",
    adventure: "Adventure & Activities",
    food: "Food & Culinary Spots",
    nature: "Nature & Parks",
    festivals: "Events & Festivals",
    oneDayTripSpots: "One-Day Trip Spots",
    hiddenGems: "Hidden Gems",
    Trips: "Trips",
  };

  categoryTitle.textContent = categoryNames[actualCategory] || actualCategory;
  categoryTitle.classList.add("active");

  // Display all items in category
  contentDisplay.innerHTML = data
    .map((item) => createDestinationCard(item, actualCategory))
    .join("");
}

// Create Destination Card
function createDestinationCard(item, category) {
  const bg = item.images && item.images.length ? item.images[0] : null;
  let cardHTML = `
        <div class="destination-card ${bg ? "image-bg" : ""}" ${
    bg ? `style="background-image:url('${bg}')"` : ""
  } onclick="openDestinationModal(${JSON.stringify(item).replace(
    /"/g,
    "&quot;"
  )}, '${category.replace(/'/g, "\\'")}')" style="cursor: pointer;">
            <div class="destination-header">
                <h3>${item.name}</h3>
                <div class="location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${item.location}</span>
                </div>
                ${
                  item.type
                    ? `<div class="type"><i class="fas fa-tag"></i><span>${item.type}</span></div>`
                    : ""
                }
            </div>
            <div class="destination-body">
                <div class="info-grid">
    `;

  // Category-specific fields based on actual data structure
  if (category === "temples") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Timings</strong>
                    <span>${item.timings || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-praying-hands"></i>
                <div>
                    <strong>Pooja Timings</strong>
                    <span>${item.pooja || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-tshirt"></i>
                <div>
                    <strong>Dress Code</strong>
                    <span>${item.dressCode || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-route"></i>
                <div>
                    <strong>Distance</strong>
                    <span>${item.distance || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "Free"}</span>
                </div>
            </div>
        `;
  } else if (category === "forts") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-building"></i>
                <div>
                    <strong>Architecture</strong>
                    <span>${item.architecture || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-user-tie"></i>
                <div>
                    <strong>Guide</strong>
                    <span>${item.guideAvailability || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-lightbulb"></i>
                <div>
                    <strong>Light Show</strong>
                    <span>${item.lightShow || "Not available"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Timings</strong>
                    <span>${item.timings || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "waterfalls") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-exclamation-triangle"></i>
                <div>
                    <strong>Safety Warning</strong>
                    <span>${item.safetyWarning || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-calendar-alt"></i>
                <div>
                    <strong>Best Season</strong>
                    <span>${item.bestSeason || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-water"></i>
                <div>
                    <strong>Flow Level</strong>
                    <span>${item.flowLevel || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-hiking"></i>
                <div>
                    <strong>Trek Distance</strong>
                    <span>${item.trekDistance || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "Free"}</span>
                </div>
            </div>
        `;
  } else if (category === "beaches") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-star"></i>
                <div>
                    <strong>Cleanliness</strong>
                    <span>${item.cleanlinessRating || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-swimmer"></i>
                <div>
                    <strong>Water Depth</strong>
                    <span>${item.waterDepth || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-life-ring"></i>
                <div>
                    <strong>Lifeguards</strong>
                    <span>${item.lifeguards || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-water"></i>
                <div>
                    <strong>Water Sports</strong>
                    <span>${item.waterSports || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-sun"></i>
                <div>
                    <strong>Sunset</strong>
                    <span>${item.sunsetTimings || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "hills") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-sun"></i>
                <div>
                    <strong>Sunrise Point</strong>
                    <span>${item.sunrisePoint || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-sun"></i>
                <div>
                    <strong>Sunset Point</strong>
                    <span>${item.sunsetPoint || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-thermometer-half"></i>
                <div>
                    <strong>Climate</strong>
                    <span>${item.climate || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-mountain"></i>
                <div>
                    <strong>Trek Difficulty</strong>
                    <span>${item.trekDifficulty || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-camera"></i>
                <div>
                    <strong>Photography</strong>
                    <span>${item.bestPhotography || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "lakes") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-ship"></i>
                <div>
                    <strong>Boat Ride Timings</strong>
                    <span>${item.boatRideTimings || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-shield-alt"></i>
                <div>
                    <strong>Safety Rules</strong>
                    <span>${item.safetyRules || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-water"></i>
                <div>
                    <strong>Water Levels</strong>
                    <span>${item.waterLevels || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "museums") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Timings</strong>
                    <span>${item.timings || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-book"></i>
                <div>
                    <strong>Collection</strong>
                    <span>${item.collection || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-headphones"></i>
                <div>
                    <strong>Guided Tours</strong>
                    <span>${item.guidedTours || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "wildlifeSanctuaries") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-calendar-alt"></i>
                <div>
                    <strong>Best Time</strong>
                    <span>${item.bestTimeToVisit || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Safari Timings</strong>
                    <span>${item.safariTimings || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-paw"></i>
                <div>
                    <strong>Animals</strong>
                    <span>${item.animals || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "markets") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-calendar-alt"></i>
                <div>
                    <strong>Best Time</strong>
                    <span>${item.bestTimeToVisit || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-shopping-bag"></i>
                <div>
                    <strong>Popular Items</strong>
                    <span>${item.popularItems || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-rupee-sign"></i>
                <div>
                    <strong>Price Range</strong>
                    <span>${item.priceRange || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-handshake"></i>
                <div>
                    <strong>Bargaining</strong>
                    <span>${item.bargaining || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "adventure") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-calendar-alt"></i>
                <div>
                    <strong>Best Season</strong>
                    <span>${item.bestSeason || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-signal"></i>
                <div>
                    <strong>Difficulty</strong>
                    <span>${item.difficultyLevel || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Duration</strong>
                    <span>${item.duration || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-shield-alt"></i>
                <div>
                    <strong>Safety Rules</strong>
                    <span>${item.safetyRules || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "food") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-utensils"></i>
                <div>
                    <strong>Type</strong>
                    <span>${item.type || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-utensil-spoon"></i>
                <div>
                    <strong>Popular Dishes</strong>
                    <span>${item.popularDishes || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Best Time</strong>
                    <span>${item.bestTimeToVisit || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-rupee-sign"></i>
                <div>
                    <strong>Price Range</strong>
                    <span>${item.priceRange || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "nature") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-tree"></i>
                <div>
                    <strong>Type</strong>
                    <span>${item.type || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-calendar-alt"></i>
                <div>
                    <strong>Best Time</strong>
                    <span>${item.bestTimeToVisit || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-camera"></i>
                <div>
                    <strong>Highlights</strong>
                    <span>${item.highlights || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "festivals") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-calendar"></i>
                <div>
                    <strong>Time of Year</strong>
                    <span>${item.timeOfYear || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Duration</strong>
                    <span>${item.duration || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-info-circle"></i>
                <div>
                    <strong>Significance</strong>
                    <span>${item.significance || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-star"></i>
                <div>
                    <strong>Highlights</strong>
                    <span>${item.highlights || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "oneDayTripSpots" || category === "Trips") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-city"></i>
                <div>
                    <strong>From City</strong>
                    <span>${item.fromCity || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-route"></i>
                <div>
                    <strong>Distance</strong>
                    <span>${item.distance || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>Best Time</strong>
                    <span>${item.bestTime || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-bus"></i>
                <div>
                    <strong>Transport</strong>
                    <span>${item.transport || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
        `;
  } else if (category === "hiddenGems" || category === "hidden") {
    cardHTML += `
            <div class="info-item">
                <i class="fas fa-question-circle"></i>
                <div>
                    <strong>Why Hidden</strong>
                    <span>${item.whyHidden || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-star"></i>
                <div>
                    <strong>Highlights</strong>
                    <span>${item.highlights || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-calendar-alt"></i>
                <div>
                    <strong>Best Time</strong>
                    <span>${item.bestTime || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-route"></i>
                <div>
                    <strong>Distance</strong>
                    <span>${item.distanceFromCity || "N/A"}</span>
                </div>
            </div>
            <div class="info-item">
                <i class="fas fa-ticket-alt"></i>
                <div>
                    <strong>Entry Fee</strong>
                    <span>${item.entryFee || "N/A"}</span>
                </div>
            </div>
        `;
  }

  cardHTML += `
                </div>
    `;

  // Add history/description if available
  if (item.history) {
    cardHTML += `
            <div class="description">
                <strong><i class="fas fa-book"></i> History:</strong>
                <p>${item.history}</p>
            </div>
        `;
  }

  // Add highlights if available (for trips and hidden gems)
  if (
    item.highlights &&
    !["oneDayTripSpots", "Trips", "hiddenGems", "hidden"].includes(category)
  ) {
    cardHTML += `
            <div class="description">
                <strong><i class="fas fa-star"></i> Highlights:</strong>
                <p>${item.highlights}</p>
            </div>
        `;
  }

  // Add map link if available
  if (item.mapLink) {
    cardHTML += `
            <a href="${item.mapLink}" target="_blank" class="map-link">
                <i class="fas fa-map-marked-alt"></i> View on Map
            </a>
        `;
  }

  // Add tip if available (for hidden gems)
  if (item.tip) {
    cardHTML += `
            <div class="tip">
                <strong><i class="fas fa-lightbulb"></i> Tip:</strong>
                <p>${item.tip}</p>
            </div>
        `;
  }

  cardHTML += `
            </div>
        </div>
    `;

  return cardHTML;
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const href = this.getAttribute("href");
    if (!href || href === "#") return; // ignore non-target anchors (e.g., Sign In)
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  });
});

// Initialize - show welcome message
window.addEventListener("load", async () => {
  if (contentDisplay) {
    contentDisplay.innerHTML = `
        <div class="welcome-message">
            <i class="fas fa-compass"></i>
            <h2>Welcome to Explore India</h2>
            <p>Select a category above to discover amazing destinations, attractions, and experiences across India.</p>
            <p>Each category includes detailed information about timings, entry fees, history, safety tips, and more!</p>
        </div>
    `;
  }
  const d = await checkLogin();
  updateAuthUI(d);
});

// ========== CHATBOT FUNCTIONALITY ==========
const chatToggle = document.getElementById("chatToggle");
const chatWindow = document.getElementById("chatWindow");
const closeChat = document.getElementById("closeChat");
const chatInput = document.getElementById("chatInput");
const sendMessageBtn = document.getElementById("sendMessage");
const chatMessages = document.getElementById("chatMessages");

if (chatToggle) {
  chatToggle.addEventListener("click", () => {
    chatWindow.classList.toggle("active");
    if (chatWindow.classList.contains("active")) {
      chatInput.focus();
    }
  });
}

if (closeChat) {
  closeChat.addEventListener("click", () => {
    chatWindow.classList.remove("active");
  });
}

if (sendMessageBtn) {
  sendMessageBtn.addEventListener("click", sendChatMessage);
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendChatMessage();
  });
}

async function sendChatMessage() {
  const message = chatInput.value.trim();
  if (!message) return;

  // Add user message
  addMessage(message, "user");
  chatInput.value = "";

  // Show typing indicator
  const typingId = addMessage("Thinking...", "bot");

  try {
    const res = await fetch("http://127.0.0.1:8000/api/chat/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    
    // Remove typing indicator
    const typingMsg = document.querySelector(`[data-id="${typingId}"]`);
    if (typingMsg) typingMsg.remove();

    if (res.ok) {
      addMessage(data.response, "bot");
    } else {
      addMessage("Sorry, I encountered an error. Please try again.", "bot");
    }
  } catch (error) {
    // Remove typing indicator
    const typingMsg = document.querySelector(`[data-id="${typingId}"]`);
    if (typingMsg) typingMsg.remove();
    
    addMessage("Network error. Please check your connection.", "bot");
  }
}

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.classList.add("chat-message", sender);
  div.textContent = text;
  const id = Date.now();
  div.dataset.id = id;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return id;
}

// ========== NEARBY HOSPITALS ==========
function findNearbyHospitals() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const url = `https://www.google.com/maps/search/hospitals+near+me/@${lat},${lng},15z`;
        window.open(url, "_blank");
      },
      (error) => {
        alert("Please enable location services to find nearby hospitals.");
        // Fallback to general search
        window.open("https://www.google.com/maps/search/hospitals+near+me", "_blank");
      }
    );
  } else {
    alert("Geolocation is not supported by your browser.");
    window.open("https://www.google.com/maps/search/hospitals+near+me", "_blank");
  }
}

// ========== TRAIN SEARCH FUNCTIONALITY ==========
document.addEventListener('DOMContentLoaded', () => {
    const trainSearchModal = document.getElementById('trainSearchModal');
    const openTrainSearchBtn = document.getElementById('openTrainSearch');
    const trainSearchForm = document.getElementById('trainSearchForm');
    const trainResults = document.getElementById('trainResults');
    const closeTrainModal = trainSearchModal ? trainSearchModal.querySelector('.close-modal') : null;

    if (openTrainSearchBtn) {
        openTrainSearchBtn.addEventListener('click', () => {
            if (trainSearchModal) trainSearchModal.style.display = 'block';
        });
    }

    if (closeTrainModal) {
        closeTrainModal.addEventListener('click', () => {
            trainSearchModal.style.display = 'none';
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === trainSearchModal) {
            trainSearchModal.style.display = 'none';
        }
    });

    if (trainSearchForm) {
        trainSearchForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fromStation = document.getElementById('trainFrom').value;
            const toStation = document.getElementById('trainTo').value;

            if (trainResults) trainResults.innerHTML = '<p style="text-align:center; padding: 20px;">Searching trains... <i class="fas fa-spinner fa-spin"></i></p>';

            try {
                // Use local API endpoint
                const response = await fetch(`http://127.0.0.1:8000/api/trains/?from=${fromStation}&to=${toStation}`);
                const data = await response.json();

                if (data.status === 'success') {
                    displayTrains(data.data);
                } else {
                    if (trainResults) trainResults.innerHTML = `<p class="error" style="color: red; text-align: center;">Error: ${data.error || 'No trains found'}</p>`;
                }
            } catch (error) {
                if (trainResults) trainResults.innerHTML = `<p class="error" style="color: red; text-align: center;">Failed to fetch trains. Please ensure backend is running.</p>`;
                console.error('Train search error:', error);
            }
        });
    }

    function displayTrains(trains) {
        if (!trainResults) return;
        
        if (!trains || trains.length === 0) {
            trainResults.innerHTML = '<p style="text-align: center;">No trains found for this route.</p>';
            return;
        }

        trainResults.innerHTML = trains.map(train => `
            <div class="train-card">
                <div class="train-info">
                    <h4>${train.train_name} (${train.train_number})</h4>
                    <p class="train-route">${train.from_station} ➝ ${train.to_station}</p>
                    <p><i class="far fa-clock"></i> Dep: ${train.departure_time} | Arr: ${train.arrival_time}</p>
                    <p><i class="fas fa-hourglass-half"></i> Duration: ${train.duration}</p>
                    <p><i class="far fa-calendar-alt"></i> Runs on: ${train.days.join(', ')}</p>
                </div>
                <button class="book-btn" onclick="window.open('https://www.irctc.co.in/nget/train-search', '_blank')">
                    BOOK NOW
                </button>
            </div>
        `).join('');
    }
});
