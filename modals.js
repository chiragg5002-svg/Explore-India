// ============================================
// MODAL SYSTEMS & ADVANCED TOOLS
// ============================================

// ========== DESTINATION MODAL WITH GALLERY & MAP ==========
function openDestinationModal(item, category) {
  const modal = document.getElementById("destinationModal");
  const modalBody = document.getElementById("modalBody");

  // Track view
  trackView(item.name, category);

  // Get location for weather and map
  const location = item.location.split(",")[0].trim();

  let modalContent = `
    <h2>${item.name}</h2>
    <div class="location" style="font-size: 1.2rem; margin-bottom: 1rem;">
      <i class="fas fa-map-marker-alt"></i>
      <span>${item.location}</span>
    </div>
  `;

  // Image Gallery
  if (item.images && item.images.length > 0) {
    modalContent += `
      <div class="image-gallery">
        <button class="gallery-nav gallery-prev" onclick="changeGalleryImage(-1)">❮</button>
        <img src="${item.images[0]}" alt="${
      item.name
    }" class="gallery-main" id="galleryMainImage">
        <button class="gallery-nav gallery-next" onclick="changeGalleryImage(1)">❯</button>
        <div class="gallery-thumbs">
          ${item.images
            .map(
              (img, idx) => `
            <img src="${img}" class="gallery-thumb ${
                idx === 0 ? "active" : ""
              }" 
                 onclick="selectGalleryImage(${idx})" data-index="${idx}">
          `
            )
            .join("")}
        </div>
      </div>
    `;

    // Store images in global var for gallery navigation
    window.currentGalleryImages = item.images;
    window.currentGalleryIndex = 0;
  }

  // Google Map Embed
  if (item.mapLink) {
    const mapEmbed = item.mapLink.replace("https://maps.google.com/?q=", "");
    modalContent += `
      <h3 style="margin-top: 2rem;">📍 Location Map</h3>
      <iframe class="map-embed" 
              src="https://maps.google.com/maps?q=${mapEmbed}&output=embed"
              allowfullscreen>
      </iframe>
    `;
  }

  // Weather Widget (async load)
  modalContent += `<div id="weatherContainer"></div>`;

  // QR Code Section
  modalContent += `
    <div class="qr-code-container">
      <h3>📱 Share This Place</h3>
      <div id="qrcode"></div>
      <p>Scan to view this destination</p>
    </div>
  `;

  // Details section
  modalContent += `<div class="destination-body">${createDestinationDetails(
    item,
    category
  )}</div>`;

  // Ratings & Reviews
  modalContent += displayRatingsSection(item.name);

  // Nearby Places
  modalContent += getNearbyPlaces(item.location, category);

  // Share buttons
  modalContent += `
    <div class="share-buttons">
      <button class="share-btn whatsapp" onclick="shareViaWhatsApp('${item.name.replace(/'/g, "\\'")}', '${item.location.replace(/'/g, "\\'")}')">
        <i class="fab fa-whatsapp"></i> Share on WhatsApp
      </button>
      <button class="share-btn pdf" onclick="downloadPDF('${item.name.replace(/'/g, "\\'")}')">
        <i class="fas fa-file-pdf"></i> Download as PDF
      </button>
    </div>
  `;

  modalBody.innerHTML = modalContent;
  modal.classList.add("active");

  // Generate QR Code
  setTimeout(() => {
    const qrContainer = document.getElementById("qrcode");
    qrContainer.innerHTML = "";
    if (typeof QRCode !== "undefined") {
      new QRCode(qrContainer, {
        text: window.location.href + "#" + item.name.replace(/\s/g, "-"),
        width: 200,
        height: 200,
      });
    }
  }, 100);

  // Load weather
  getWeather(location).then((weatherHTML) => {
    document.getElementById("weatherContainer").innerHTML = weatherHTML;
  });

  // Attach star rating handlers
  setTimeout(() => attachStarRatingHandlers(item.name), 200);
}

function createDestinationDetails(item, category) {
  let html = '<div class="info-grid">';

  // Add common fields based on category
  const fields = {
    timings: { icon: "clock", label: "Timings" },
    entryFee: { icon: "ticket-alt", label: "Entry Fee" },
    distance: { icon: "route", label: "Distance" },
    bestSeason: { icon: "calendar-alt", label: "Best Season" },
    bestTime: { icon: "clock", label: "Best Time" },
  };

  Object.keys(fields).forEach((key) => {
    if (item[key]) {
      html += `
        <div class="info-item">
          <i class="fas fa-${fields[key].icon}"></i>
          <div>
            <strong>${fields[key].label}</strong>
            <span>${item[key]}</span>
          </div>
        </div>
      `;
    }
  });

  html += "</div>";

  if (item.history) {
    html += `
      <div class="description">
        <strong><i class="fas fa-book"></i> History:</strong>
        <p>${item.history}</p>
      </div>
    `;
  }

  return html;
}

// Gallery Functions
function changeGalleryImage(direction) {
  if (!window.currentGalleryImages) return;

  window.currentGalleryIndex += direction;

  if (window.currentGalleryIndex < 0) {
    window.currentGalleryIndex = window.currentGalleryImages.length - 1;
  } else if (window.currentGalleryIndex >= window.currentGalleryImages.length) {
    window.currentGalleryIndex = 0;
  }

  selectGalleryImage(window.currentGalleryIndex);
}

function selectGalleryImage(index) {
  const mainImage = document.getElementById("galleryMainImage");
  const thumbs = document.querySelectorAll(".gallery-thumb");

  if (mainImage && window.currentGalleryImages) {
    mainImage.src = window.currentGalleryImages[index];
    window.currentGalleryIndex = index;

    thumbs.forEach((thumb, idx) => {
      thumb.classList.toggle("active", idx === index);
    });
  }
}

// Share Functions
function shareViaWhatsApp(name, location) {
  const text = `Check out ${name} in ${location}! ${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
}

function downloadPDF(placeName) {
  const element = document.getElementById("modalBody");
  const opt = {
    margin: 1,
    filename: `${placeName.replace(/\s/g, "-")}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
  };

  if (typeof html2pdf !== "undefined") {
    html2pdf().set(opt).from(element).save();
  } else {
    alert("PDF download feature requires internet connection");
  }
}

// ========== TRIP PLANNER TOOL ==========
document.getElementById("openTripPlanner")?.addEventListener("click", () => {
  document.getElementById("tripPlannerModal").classList.add("active");
});

document.getElementById("tripPlannerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const destination = document.getElementById("tripDestination").value;
  const duration = document.getElementById("tripDuration").value;
  const budget = document.getElementById("tripBudget").value;
  const interests = Array.from(
    document.getElementById("tripInterests").selectedOptions
  ).map((o) => o.value);

  const resultDiv = document.getElementById("itineraryResult");
  resultDiv.innerHTML = '<div class="loading-spinner">Generating itinerary...</div>';

  try {
      // Use the global apiPost if available, or fetch directly
      // Assuming apiPost is available globally from script.js (if loaded) or we define a helper here
      const token = localStorage.getItem("access_token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("http://127.0.0.1:8000/api/trip-planner/", {
          method: "POST",
          headers: headers,
          body: JSON.stringify({ destination, duration, budget, interests })
      });
      
      const data = await res.json();

      if (res.ok) {
          resultDiv.innerHTML = `
            <div style="margin-top: 2rem; padding: 1.5rem; background: var(--bg-light); border-radius: 10px;">
              <h3>🗺️ Your ${duration}-Day Itinerary for ${destination}</h3>
              ${data.itinerary}
              <div class="share-buttons" style="margin-top: 2rem;">
                <button class="share-btn whatsapp" onclick="shareItinerary('${destination}', ${duration})">
                  <i class="fab fa-whatsapp"></i> Share Itinerary
                </button>
                <button class="share-btn pdf" onclick="downloadItineraryPDF()">
                  <i class="fas fa-file-pdf"></i> Download PDF
                </button>
              </div>
            </div>
          `;
      } else {
          resultDiv.innerHTML = `<div class="error-message">Error: ${data.error || "Failed to generate itinerary"}</div>`;
      }
  } catch (err) {
      console.error("Trip Planner Error:", err);
      resultDiv.innerHTML = `<div class="error-message">
        <p><strong>Error:</strong> Failed to connect to the server.</p>
        <p>Details: ${err.message}</p>
        <p>Please ensure the backend server is running on port 8000.</p>
      </div>`;
  }
});

function generateItinerary(destination, duration, budget, interests) {
  let itinerary = "";

  const budgetInfo = {
    budget: { hotel: "₹1,000-2,000", food: "₹500", transport: "Public" },
    moderate: { hotel: "₹3,000-5,000", food: "₹1,000", transport: "Taxi/Uber" },
    luxury: { hotel: "₹10,000+", food: "₹2,000+", transport: "Private Car" },
  };

  const info = budgetInfo[budget];

  itinerary += `
    <div style="background: var(--bg-white); padding: 1rem; border-radius: 8px; margin: 1rem 0;">
      <h4>💰 Budget Recommendations</h4>
      <p><strong>Hotel:</strong> ${info.hotel}/night</p>
      <p><strong>Food:</strong> ${info.food}/day</p>
      <p><strong>Transport:</strong> ${info.transport}</p>
    </div>
  `;

  for (let day = 1; day <= duration; day++) {
    itinerary += `
      <div style="background: var(--bg-white); padding: 1rem; border-radius: 8px; margin: 1rem 0; border-left: 4px solid var(--primary-color);">
        <h4>📅 Day ${day}</h4>
        <ul style="margin-left: 1.5rem;">
          <li>Morning: Explore ${interests[0] || "local attractions"}</li>
          <li>Afternoon: Visit ${interests[1] || "cultural sites"}</li>
          <li>Evening: Enjoy ${interests[2] || "local cuisine"}</li>
        </ul>
      </div>
    `;
  }

  return itinerary;
}

function shareItinerary(destination, duration) {
  const text = `My ${duration}-day trip plan for ${destination}!`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
}

function downloadItineraryPDF() {
  const element = document.getElementById("itineraryResult");
  const opt = {
    margin: 1,
    filename: "trip-itinerary.pdf",
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
  };

  if (typeof html2pdf !== "undefined") {
    html2pdf().set(opt).from(element).save();
  }
}

// ========== BUDGET CALCULATOR ==========
document.getElementById("openBudgetCalc")?.addEventListener("click", () => {
  document.getElementById("budgetCalcModal").classList.add("active");
  calculateBudget();
});

function calculateBudget() {
  const days = parseInt(document.getElementById("budgetDays")?.value) || 0;
  const people = parseInt(document.getElementById("budgetPeople")?.value) || 0;
  const hotelRate =
    parseInt(document.getElementById("budgetHotel")?.value) || 0;
  const foodCost = parseInt(document.getElementById("budgetFood")?.value) || 0;
  const transport =
    parseInt(document.getElementById("budgetTransport")?.value) || 0;
  const activities =
    parseInt(document.getElementById("budgetActivities")?.value) || 0;

  const totalHotel = hotelRate * days;
  const totalFood = foodCost * people * days;
  const totalActivities = activities * days;
  const grandTotal = totalHotel + totalFood + transport + totalActivities;

  document.getElementById("totalHotel").textContent = `₹${totalHotel}`;
  document.getElementById("totalFood").textContent = `₹${totalFood}`;
  document.getElementById("totalTransport").textContent = `₹${transport}`;
  document.getElementById(
    "totalActivities"
  ).textContent = `₹${totalActivities}`;
  document.getElementById("grandTotal").textContent = `₹${grandTotal}`;
}

// Auto-calculate on input change
[
  "budgetDays",
  "budgetPeople",
  "budgetHotel",
  "budgetFood",
  "budgetTransport",
  "budgetActivities",
].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", calculateBudget);
});

// ========== COMPARE DESTINATIONS ==========
let selectedPlaces = [];

document.getElementById("openCompare")?.addEventListener("click", () => {
  document.getElementById("compareModal").classList.add("active");
  displayCompareSelection();
});

function displayCompareSelection() {
  let allPlaces = [];
  Object.keys(tourismData).forEach((category) => {
    if (category === "hotels") return;
    const items = tourismData[category];
    if (Array.isArray(items)) {
      items.forEach((item) => {
        allPlaces.push({ ...item, category });
      });
    }
  });

  const selectionHTML = `
    <select id="placeSelector" style="width: 100%; padding: 0.75rem; margin: 1rem 0; border-radius: 8px; border: 2px solid var(--border-color);">
      <option value="">Select a destination...</option>
      ${allPlaces
        .map(
          (place, idx) => `
        <option value="${idx}">${place.name} - ${place.location}</option>
      `
        )
        .join("")}
    </select>
    <button class="btn-primary" onclick="addToComparison()">Add to Comparison</button>
    <div id="selectedPlaces" style="margin-top: 1rem;"></div>
  `;

  document.getElementById("compareSelection").innerHTML = selectionHTML;

  window.allPlacesForComparison = allPlaces;
}

function addToComparison() {
  const selector = document.getElementById("placeSelector");
  const index = selector.value;

  if (!index) {
    alert("Please select a destination");
    return;
  }

  const place = window.allPlacesForComparison[index];

  if (selectedPlaces.length >= 3) {
    alert("Maximum 3 places can be compared");
    return;
  }

  if (selectedPlaces.find((p) => p.name === place.name)) {
    alert("This place is already selected");
    return;
  }

  selectedPlaces.push(place);
  updateSelectedPlaces();

  if (selectedPlaces.length >= 2) {
    displayComparisonTable();
  }
}

function updateSelectedPlaces() {
  const container = document.getElementById("selectedPlaces");
  container.innerHTML = `
    <h4>Selected Places (${selectedPlaces.length}/3)</h4>
    ${selectedPlaces
      .map(
        (place, idx) => `
      <div style="padding: 0.5rem; background: var(--bg-light); margin: 0.5rem 0; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
        <span>${place.name}</span>
        <button onclick="removeFromComparison(${idx})" style="background: var(--accent-color); color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer;">Remove</button>
      </div>
    `
      )
      .join("")}
  `;
}

function removeFromComparison(index) {
  selectedPlaces.splice(index, 1);
  updateSelectedPlaces();
  if (selectedPlaces.length >= 2) {
    displayComparisonTable();
  } else {
    document.getElementById("comparisonTable").innerHTML = "";
  }
}

function displayComparisonTable() {
  const table = `
    <div class="comparison-table" style="margin-top: 2rem;">
      <table>
        <thead>
          <tr>
            <th>Feature</th>
            ${selectedPlaces.map((p) => `<th>${p.name}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Location</strong></td>
            ${selectedPlaces
              .map((p) => `<td>${p.location || "N/A"}</td>`)
              .join("")}
          </tr>
          <tr>
            <td><strong>Entry Fee</strong></td>
            ${selectedPlaces
              .map((p) => `<td>${p.entryFee || "N/A"}</td>`)
              .join("")}
          </tr>
          <tr>
            <td><strong>Best Season</strong></td>
            ${selectedPlaces
              .map((p) => `<td>${p.bestSeason || p.bestTime || "N/A"}</td>`)
              .join("")}
          </tr>
          <tr>
            <td><strong>Rating</strong></td>
            ${selectedPlaces
              .map(
                (p) => `<td>${getAverageRating(p.name) || "No ratings"}</td>`
              )
              .join("")}
          </tr>
        </tbody>
      </table>
    </div>
  `;

  document.getElementById("comparisonTable").innerHTML = table;
}

// ========== GROUP TRIP PLANNER ==========
document.getElementById("openGroupPlanner")?.addEventListener("click", () => {
  document.getElementById("groupPlannerModal").classList.add("active");
  displayGroupPlanner();
});

function displayGroupPlanner() {
  const groupData = JSON.parse(localStorage.getItem("groupTrip")) || {
    members: [],
    places: [],
    votes: {},
  };

  const html = `
    <div class="form-group">
      <label>Trip Name</label>
      <input type="text" id="groupTripName" value="${
        groupData.name || ""
      }" placeholder="Family Vacation 2024">
    </div>
    
    <div class="form-group">
      <label>Add Member</label>
      <div style="display: flex; gap: 0.5rem;">
        <input type="text" id="memberName" placeholder="Member name">
        <button class="btn-secondary" onclick="addMember()">Add</button>
      </div>
    </div>
    
    <div id="membersList"></div>
    
    <div class="form-group" style="margin-top: 2rem;">
      <label>Propose Destination</label>
      <div style="display: flex; gap: 0.5rem;">
        <input type="text" id="proposedPlace" placeholder="Destination name">
        <button class="btn-secondary" onclick="proposePlace()">Propose</button>
      </div>
    </div>
    
    <div id="votingSection"></div>
    
    <button class="btn-primary" onclick="saveGroupTrip()" style="margin-top: 1rem;">Save Trip Plan</button>
  `;

  document.getElementById("groupPlannerBody").innerHTML = html;
  updateGroupPlannerView();
}

function addMember() {
  const name = document.getElementById("memberName").value.trim();
  if (!name) return;

  let groupData = JSON.parse(localStorage.getItem("groupTrip")) || {
    members: [],
    places: [],
    votes: {},
  };
  if (!groupData.members.includes(name)) {
    groupData.members.push(name);
    localStorage.setItem("groupTrip", JSON.stringify(groupData));
    document.getElementById("memberName").value = "";
    updateGroupPlannerView();
  }
}

function proposePlace() {
  const place = document.getElementById("proposedPlace").value.trim();
  if (!place) return;

  let groupData = JSON.parse(localStorage.getItem("groupTrip")) || {
    members: [],
    places: [],
    votes: {},
  };
  if (!groupData.places.includes(place)) {
    groupData.places.push(place);
    groupData.votes[place] = [];
    localStorage.setItem("groupTrip", JSON.stringify(groupData));
    document.getElementById("proposedPlace").value = "";
    updateGroupPlannerView();
  }
}

function updateGroupPlannerView() {
  const groupData = JSON.parse(localStorage.getItem("groupTrip")) || {
    members: [],
    places: [],
    votes: {},
  };

  // Members list
  document.getElementById("membersList").innerHTML = `
    <h4>Members (${groupData.members.length})</h4>
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 1rem 0;">
      ${groupData.members
        .map((m) => `<span class="badge badge-info">${m}</span>`)
        .join("")}
    </div>
  `;

  // Voting section
  document.getElementById("votingSection").innerHTML = `
    <h4 style="margin-top: 2rem;">Vote for Destinations</h4>
    ${groupData.places
      .map(
        (place) => `
      <div style="background: var(--bg-light); padding: 1rem; margin: 1rem 0; border-radius: 8px;">
        <strong>${place}</strong>
        <div style="margin-top: 0.5rem;">Votes: ${
          (groupData.votes[place] || []).length
        }</div>
      </div>
    `
      )
      .join("")}
  `;
}

function saveGroupTrip() {
  const name = document.getElementById("groupTripName").value;
  let groupData = JSON.parse(localStorage.getItem("groupTrip")) || {};
  groupData.name = name;
  localStorage.setItem("groupTrip", JSON.stringify(groupData));
  alert("Group trip saved!");
}

// ========== MODAL CLOSE HANDLERS ==========
document.querySelectorAll(".close-modal").forEach((btn) => {
  btn.addEventListener("click", function () {
    this.closest(".modal").classList.remove("active");
  });
});

// Close modal when clicking outside
document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", function (e) {
    if (e.target === this) {
      this.classList.remove("active");
    }
  });
});
