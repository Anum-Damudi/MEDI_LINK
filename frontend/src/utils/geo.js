/** Geolocation + distance + route optimization helpers */

const EARTH_RADIUS_KM = 6371;
const AVG_CITY_SPEED_KMH = 42;

export function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistance(km) {
  if (km == null || Number.isNaN(km)) return "—";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function formatCoords(lat, lng) {
  if (lat == null || lng == null) return "";
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export function estimateDriveMinutes(distanceKm) {
  if (distanceKm == null) return null;
  return Math.max(2, Math.round((distanceKm / AVG_CITY_SPEED_KMH) * 60));
}

export function formatEta(minutes) {
  if (minutes == null) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function getGoogleDirectionsUrl(fromLat, fromLng, toLat, toLng) {
  return `https://www.google.com/maps/dir/?api=1&origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&travelmode=driving`;
}

export function hospitalCoords(hospital) {
  const lat = hospital.latitude ?? hospital.lat;
  const lng = hospital.longitude ?? hospital.lng;
  if (lat == null || lng == null) return null;
  return { lat, lng };
}

/** Readiness score from beds, ambulances, specialists, rating */
export function readinessScore(hospital) {
  return (
    (hospital.rating ?? 4) * 4 +
    Math.min(hospital.available_beds ?? 0, 80) * 0.08 +
    (hospital.ambulances_available ?? 0) * 0.5 +
    (hospital.specialists_on_call ?? 0) * 0.15 +
    (hospital.emergency_service ? 2 : 0)
  );
}

/**
 * Route optimization: balance proximity vs hospital readiness.
 * Higher score = better emergency routing choice.
 */
export function routeOptimizationScore(hospital, userLat, userLng) {
  const coords = hospitalCoords(hospital);
  if (!coords) {
    return {
      distanceKm: null,
      etaMinutes: null,
      routeScore: readinessScore(hospital) * 0.1,
    };
  }

  const distanceKm = calculateDistanceKm(
    userLat,
    userLng,
    coords.lat,
    coords.lng
  );
  const etaMinutes = estimateDriveMinutes(distanceKm);
  const readiness = readinessScore(hospital);
  const proximityWeight = 1 / (distanceKm + 0.8);
  const routeScore = readiness * proximityWeight - etaMinutes * 0.04;

  return { distanceKm, etaMinutes, routeScore, readiness };
}

export function enrichHospitalWithRoute(hospital, userLat, userLng) {
  const metrics = routeOptimizationScore(hospital, userLat, userLng);
  return { ...hospital, ...metrics };
}

export function rankHospitalsByRoute(hospitals, userLat, userLng) {
  return hospitals
    .map((h) => enrichHospitalWithRoute(h, userLat, userLng))
    .sort((a, b) => {
      if (a.distanceKm == null && b.distanceKm == null) return 0;
      if (a.distanceKm == null) return 1;
      if (b.distanceKm == null) return -1;
      return b.routeScore - a.routeScore;
    });
}

export function rankFacilitiesByDistance(facilities, userLat, userLng) {
  return facilities
    .map((f) => {
      const distanceKm = calculateDistanceKm(userLat, userLng, f.latitude, f.longitude);
      return {
        ...f,
        distanceKm,
        etaMinutes: estimateDriveMinutes(distanceKm),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/** OSRM public demo — driving route geometry for map overlay */
export async function fetchDrivingRoute(fromLat, fromLng, toLat, toLng) {
  const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Route fetch failed");
  const json = await res.json();
  if (json.code !== "Ok" || !json.routes?.[0]) {
    throw new Error("No route found");
  }
  const route = json.routes[0];
  const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  return {
    coordinates: coords,
    distanceKm: route.distance / 1000,
    durationMinutes: Math.round(route.duration / 60),
  };
}

export function getGeolocationErrorMessage(error) {
  if (error?.message === "UNSUPPORTED") {
    return {
      title: "Geolocation not supported",
      message: "Use a modern browser with location services enabled.",
    };
  }
  switch (error?.code) {
    case 1:
      return {
        title: "Location permission denied",
        message: "Allow location access to optimize routes to nearby hospitals.",
      };
    case 2:
      return {
        title: "Location unavailable",
        message: "Could not determine your position. Check GPS / location settings.",
      };
    case 3:
      return {
        title: "Location timed out",
        message: "Location request took too long. Try again.",
      };
    default:
      return {
        title: "Location error",
        message: error?.message || "Could not access your location.",
      };
  }
}

export function toMediLinkHospital(hospital) {
  const facilities = [];
  if (hospital.emergency_service) facilities.push("emergency_care");
  facilities.push("blood_bank");
  if ((hospital.available_beds ?? 0) >= 10) facilities.push("icu");

  return {
    id: String(hospital.id),
    name: hospital.hospital_name ?? hospital.name,
    address: `${hospital.city ?? "India"}, India`,
    lat: hospital.latitude ?? hospital.lat,
    lng: hospital.longitude ?? hospital.lng,
    phone: hospital.contact_number ?? hospital.phone ?? "",
    facilities: [...new Set(facilities)],
    isEmergency: hospital.emergency_service !== false,
  };
}
