/**
 * MediLink — Nearby Emergency Services Locator
 * Modular vanilla JS: geolocation, Leaflet map, hospitals API, filters, list UI
 */

/* ==========================================================================
   Configuration
   ========================================================================== */

const CONFIG = {
  apiBaseUrl: "/api",
  nearbyEndpoint: "/nearby",
  nearbyLimit: 20,
  map: {
    defaultZoom: 14,
    maxZoom: 18,
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    tileAttribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  geolocation: {
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 0,
  },
};

const FACILITY_LABELS = {
  icu: "ICU Available",
  blood_bank: "Blood Bank",
  emergency_care: "Emergency Care",
};

/* ==========================================================================
   Application state
   ========================================================================== */

const state = {
  userPosition: null,
  map: null,
  userMarker: null,
  hospitalMarkers: new Map(),
  activeFilters: new Set(),
  hospitals: [],
};

/* ==========================================================================
   DOM references
   ========================================================================== */

const dom = {
  loadingPanel: document.getElementById("loading-panel"),
  errorPanel: document.getElementById("error-panel"),
  errorTitle: document.getElementById("error-title"),
  errorMessage: document.getElementById("error-message"),
  retryBtn: document.getElementById("retry-btn"),
  locatorApp: document.getElementById("locator-app"),
  hospitalList: document.getElementById("hospital-list"),
  resultsCount: document.getElementById("results-count"),
  userLocationSummary: document.getElementById("user-location-summary"),
  clearFiltersBtn: document.getElementById("clear-filters"),
  filterInputs: document.querySelectorAll(".filters input[type='checkbox']"),
};

/* ==========================================================================
   UI helpers — loading, error, visibility
   ========================================================================== */

function showLoading() {
  dom.loadingPanel.classList.remove("hidden");
  dom.errorPanel.classList.add("hidden");
  dom.locatorApp.classList.add("hidden");
}

function showError(title, message) {
  dom.loadingPanel.classList.add("hidden");
  dom.errorPanel.classList.remove("hidden");
  dom.locatorApp.classList.add("hidden");
  dom.errorTitle.textContent = title;
  dom.errorMessage.textContent = message;
}

function showLocator() {
  dom.loadingPanel.classList.add("hidden");
  dom.errorPanel.classList.add("hidden");
  dom.locatorApp.classList.remove("hidden");
}

/* ==========================================================================
   Geolocation
   ========================================================================== */

function requestUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("UNSUPPORTED"));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, CONFIG.geolocation);
  });
}

function getGeolocationErrorMessage(error) {
  if (error.message === "UNSUPPORTED") {
    return {
      title: "Geolocation not supported",
      message:
        "Your browser does not support location services. Please use a modern browser such as Chrome, Firefox, or Edge.",
    };
  }

  switch (error.code) {
    case error.PERMISSION_DENIED:
      return {
        title: "Location permission denied",
        message:
          "MediLink needs your location to find nearby emergency services. Please enable location access in your browser settings and try again.",
      };
    case error.POSITION_UNAVAILABLE:
      return {
        title: "Location unavailable",
        message:
          "Your device could not determine a position. Check that GPS or location services are enabled and try again.",
      };
    case error.TIMEOUT:
      return {
        title: "Location request timed out",
        message:
          "Fetching your location took too long. Please check your connection and try again.",
      };
    default:
      return {
        title: "Could not get your location",
        message: error.message || "An unexpected error occurred. Please try again.",
      };
  }
}

/* ==========================================================================
   API helpers
   ========================================================================== */

async function fetchNearbyHospitals(lat, lng) {
  const url = `${CONFIG.apiBaseUrl}${CONFIG.nearbyEndpoint}?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&limit=${CONFIG.nearbyLimit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Unable to load hospital data from server.");
  }

  const payload = await response.json();
  if (!payload.success || !Array.isArray(payload.data)) {
    throw new Error(payload.message || "Invalid response from backend.");
  }

  return payload.data.map(convertBackendHospital);
}

function convertBackendHospital(hospital) {
  return {
    id: hospital.id,
    name: hospital.hospital_name,
    address: `${hospital.city}, ${hospital.specialization}`,
    lat: hospital.latitude,
    lng: hospital.longitude,
    phone: hospital.contact_number,
    facilities: deriveFacilities(hospital),
    isEmergency: Boolean(hospital.emergency_service),
    available_beds: hospital.available_beds,
    rating: hospital.rating,
    distanceKm: hospital.distance_km ?? null,
  };
}

function deriveFacilities(hospital) {
  const facilities = [];
  if (hospital.emergency_service) {
    facilities.push("emergency_care");
  }
  if (hospital.available_beds >= 20) {
    facilities.push("icu");
  }
  if (/(trauma|emergency|multi|cardiology|general|neurology)/i.test(hospital.specialization)) {
    facilities.push("blood_bank");
  }
  return facilities;
}

/* ==========================================================================
   Distance calculation (Haversine formula)
   ========================================================================== */

function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function formatDistance(km) {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

/* ==========================================================================
   Leaflet map & markers
   ========================================================================== */

function createMarkerIcon(type, isEmergency = true) {
  const isUser = type === "user";
  const className = isUser
    ? "marker-user"
    : isEmergency
      ? "marker-hospital"
      : "marker-hospital-standard";
  const label = isUser ? "📍" : "+";

  return L.divIcon({
    className: "",
    html: `<div class="marker-icon ${className}" aria-hidden="true"><span>${label}</span></div>`,
    iconSize: isUser ? [36, 36] : [32, 32],
    iconAnchor: isUser ? [18, 36] : [16, 32],
    popupAnchor: [0, -32],
  });
}

function initMap(lat, lng) {
  if (state.map) {
    state.map.remove();
    state.map = null;
    state.hospitalMarkers.clear();
    state.userMarker = null;
  }

  state.map = L.map("map", {
    center: [lat, lng],
    zoom: CONFIG.map.defaultZoom,
    scrollWheelZoom: true,
  });

  L.tileLayer(CONFIG.map.tileUrl, {
    attribution: CONFIG.map.tileAttribution,
    maxZoom: CONFIG.map.maxZoom,
  }).addTo(state.map);

  state.userMarker = L.marker([lat, lng], {
    icon: createMarkerIcon("user"),
  })
    .addTo(state.map)
    .bindPopup("<strong>You are here</strong><br>Your current location");

  setTimeout(() => state.map.invalidateSize(), 100);
}

function buildPopupContent(hospital, distanceKm) {
  const facilitiesHtml = hospital.facilities
    .map(
      (f) =>
        `<span class="facility-tag${f === "emergency_care" ? " emergency" : ""}">${FACILITY_LABELS[f] || f}</span>`
    )
    .join(" ");

  return `
    <div class="popup-title">${escapeHtml(hospital.name)}</div>
    <div class="popup-row"><strong>Address:</strong> ${escapeHtml(hospital.address)}</div>
    <div class="popup-row"><strong>Distance:</strong> ${formatDistance(distanceKm)}</div>
    <div class="popup-row popup-facilities"><strong>Services:</strong><br>${facilitiesHtml}</div>
    <div class="popup-row"><strong>Contact:</strong> <a href="tel:${hospital.phone.replace(/\s/g, "")}">${escapeHtml(hospital.phone)}</a></div>
  `;
}

function upsertHospitalMarker(hospital, distanceKm) {
  const popup = buildPopupContent(hospital, distanceKm);

  if (state.hospitalMarkers.has(hospital.id)) {
    const entry = state.hospitalMarkers.get(hospital.id);
    entry.marker.setPopupContent(popup);
    if (!state.map.hasLayer(entry.marker)) {
      entry.marker.addTo(state.map);
    }
    return;
  }

  const marker = L.marker([hospital.lat, hospital.lng], {
    icon: createMarkerIcon("hospital", hospital.isEmergency),
  })
    .addTo(state.map)
    .bindPopup(popup);

  state.hospitalMarkers.set(hospital.id, { marker, hospital });
}

function hideHospitalMarker(hospitalId) {
  const entry = state.hospitalMarkers.get(hospitalId);
  if (entry && state.map.hasLayer(entry.marker)) {
    state.map.removeLayer(entry.marker);
  }
}

function fitMapToVisible(visibleHospitals) {
  const points = [L.latLng(state.userPosition.lat, state.userPosition.lng)];

  visibleHospitals.forEach((h) => {
    points.push(L.latLng(h.lat, h.lng));
  });

  if (points.length === 1) {
    state.map.setView(points[0], CONFIG.map.defaultZoom);
    return;
  }

  state.map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
}

/* ==========================================================================
   Filtering
   ========================================================================== */

function getFilteredHospitals(hospitalsWithDistance) {
  if (state.activeFilters.size === 0) {
    return hospitalsWithDistance;
  }

  return hospitalsWithDistance.filter(({ hospital }) =>
    [...state.activeFilters].every((filter) => hospital.facilities.includes(filter))
  );
}

function syncFiltersFromUI() {
  state.activeFilters.clear();
  dom.filterInputs.forEach((input) => {
    if (input.checked) {
      state.activeFilters.add(input.dataset.filter);
    }
  });
}

/* ==========================================================================
   Hospital list (sidebar)
   ========================================================================== */

function openDirections(destLat, destLng) {
  const { lat, lng } = state.userPosition;
  const url = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${destLat},${destLng}&travelmode=driving`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function renderHospitalList(visibleHospitals) {
  dom.resultsCount.textContent = `${visibleHospitals.length} hospital${visibleHospitals.length === 1 ? "" : "s"} found`;

  if (visibleHospitals.length === 0) {
    dom.hospitalList.innerHTML =
      '<li class="empty-list">No hospitals match the selected filters. Try clearing filters.</li>';
    return;
  }

  dom.hospitalList.innerHTML = visibleHospitals
    .map(({ hospital, distanceKm }) => {
      const tags = hospital.facilities
        .map(
          (f) =>
            `<span class="facility-tag${f === "emergency_care" ? " emergency" : ""}">${FACILITY_LABELS[f]}</span>`
        )
        .join("");

      return `
        <li class="hospital-card" data-id="${hospital.id}">
          <div class="hospital-card-header">
            <h3>${escapeHtml(hospital.name)}</h3>
            <span class="distance-badge">${formatDistance(distanceKm)}</span>
          </div>
          <p class="hospital-address">${escapeHtml(hospital.address)}</p>
          <div class="facility-tags">${tags}</div>
          <p class="hospital-contact">
            <a href="tel:${hospital.phone.replace(/\s/g, "")}">${escapeHtml(hospital.phone)}</a>
          </p>
          <button
            type="button"
            class="btn btn-directions"
            data-lat="${hospital.lat}"
            data-lng="${hospital.lng}"
            aria-label="Get directions to ${escapeHtml(hospital.name)}"
          >
            Get Directions
          </button>
        </li>
      `;
    })
    .join("");
}

/* ==========================================================================
   Core render pipeline — sync map markers + list
   ========================================================================== */

function refreshDisplay() {
  if (!state.userPosition) return;

  const { lat, lng } = state.userPosition;

  const withDistance = state.hospitals
    .map((hospital) => ({
      hospital,
      distanceKm:
        hospital.distanceKm !== null && hospital.distanceKm !== undefined
          ? hospital.distanceKm
          : calculateDistanceKm(lat, lng, hospital.lat, hospital.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const visible = getFilteredHospitals(withDistance);
  const visibleIds = new Set(visible.map((v) => v.hospital.id));

  state.hospitals.forEach((hospital) => {
    const match = visible.find((v) => v.hospital.id === hospital.id);
    if (visibleIds.has(hospital.id) && match) {
      upsertHospitalMarker(hospital, match.distanceKm);
    } else {
      hideHospitalMarker(hospital.id);
    }
  });

  fitMapToVisible(visible.map((v) => v.hospital));
  renderHospitalList(visible);
}

/* ==========================================================================
   Utilities
   ========================================================================== */

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ==========================================================================
   Event bindings
   ========================================================================== */

function bindEvents() {
  dom.retryBtn.addEventListener("click", startApp);

  dom.filterInputs.forEach((input) => {
    input.addEventListener("change", () => {
      syncFiltersFromUI();
      refreshDisplay();
    });
  });

  dom.clearFiltersBtn.addEventListener("click", () => {
    dom.filterInputs.forEach((input) => {
      input.checked = false;
    });
    state.activeFilters.clear();
    refreshDisplay();
  });

  dom.hospitalList.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-directions");
    if (!btn) return;
    openDirections(parseFloat(btn.dataset.lat), parseFloat(btn.dataset.lng));
  });

  dom.hospitalList.addEventListener("click", (e) => {
    const card = e.target.closest(".hospital-card");
    if (!card || e.target.closest(".btn-directions")) return;

    const id = card.dataset.id;
    const entry = state.hospitalMarkers.get(id);
    if (entry) {
      state.map.setView(entry.marker.getLatLng(), 16);
      entry.marker.openPopup();
    }
  });

  window.addEventListener("resize", () => {
    if (state.map) {
      state.map.invalidateSize();
    }
  });
}

/* ==========================================================================
   App bootstrap
   ========================================================================== */

async function startApp() {
  showLoading();

  try {
    const position = await requestUserLocation();
    const { latitude: lat, longitude: lng } = position.coords;

    state.userPosition = { lat, lng };
    dom.userLocationSummary.textContent = `Your location: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;

    initMap(lat, lng);
    syncFiltersFromUI();

    state.hospitals = await fetchNearbyHospitals(lat, lng);
    showLocator();
    refreshDisplay();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("location")) {
      const details = getGeolocationErrorMessage(error);
      showError(details.title, details.message);
      return;
    }

    showError("Unable to load hospitals", message || "The backend could not be reached.");
  }
}

/* ==========================================================================
   Initialize on DOM ready
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  startApp();
});
