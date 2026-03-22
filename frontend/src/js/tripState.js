// ============================================================
//   Travel Buddy — Trip State Manager
//   Persists trip data in localStorage so user enters
//   details ONCE in the Planner and all other pages auto-load.
// ============================================================

const KEY = 'tb_trip_state';

/**
 * Save (merge) trip state fields into localStorage.
 * @param {Object} data - partial or full trip state
 */
export function saveTripState(data) {
  const existing = getTripState() || {};
  const merged = { ...existing, ...data, updatedAt: Date.now() };
  localStorage.setItem(KEY, JSON.stringify(merged));
  // Dispatch custom event so other components on the same page can react
  window.dispatchEvent(new CustomEvent('tripStateChanged', { detail: merged }));
}

/**
 * Read the full trip state object.
 * @returns {Object|null}
 */
export function getTripState() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

/**
 * Clear trip state (e.g. on logout or "New Trip").
 */
export function clearTripState() {
  localStorage.removeItem(KEY);
}

/**
 * Return a Google Maps Directions URL for the stored trip.
 * Opens Google Maps navigation in a new tab.
 */
export function getGoogleMapsUrl(state = null) {
  const s = state || getTripState();
  if (!s?.from || !s?.to) return null;
  const modeMap = {
    bike:   'bicycling',
    car:    'driving',
    train:  'transit',
    bus:    'transit',
    flight: 'driving', // flights don't have a maps mode; driving is fallback
  };
  const mode = modeMap[s.travelMode] || 'driving';
  const params = new URLSearchParams({
    api: '1',
    origin: s.from,
    destination: s.to,
    travelmode: mode,
  });
  return `https://www.google.com/maps/dir/?${params}`;
}

/**
 * Calculate straight-line distance (km) between two [lat, lng] pairs.
 * Uses the Haversine formula.
 */
export function haversineKm([lat1, lng1], [lat2, lng2]) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * Estimate travel time (hours) for a given distance and travel mode.
 */
export function estimateTravelTime(distanceKm, travelMode) {
  const speeds = {
    bike:    40,  // km/h
    car:     80,
    train:   110,
    bus:     65,
    flight:  700, // plus ~3h overhead
    walking: 5,
  };
  const speed = speeds[travelMode] || 60;
  let hours = distanceKm / speed;
  if (travelMode === 'flight') hours += 3; // airport overhead
  return hours;
}

/**
 * Format hours into a human-readable string.
 */
export function formatDuration(hours) {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// City coordinate lookup (lat/lng) — used by map auto-centering
export const CITY_COORDS = {
  delhi:        [28.6139, 77.2090],
  'new delhi':  [28.6139, 77.2090],
  mumbai:       [19.0760, 72.8777],
  bangalore:    [12.9716, 77.5946],
  bengaluru:    [12.9716, 77.5946],
  chennai:      [13.0827, 80.2707],
  kolkata:      [22.5726, 88.3639],
  hyderabad:    [17.3850, 78.4867],
  ahmedabad:    [23.0225, 72.5714],
  pune:         [18.5204, 73.8567],
  jaipur:       [26.9124, 75.7873],
  lucknow:      [26.8467, 80.9462],
  bhubaneswar:  [20.2961, 85.8245],
  puri:         [19.8135, 85.8312],
  goa:          [15.2993, 74.1240],
  kochi:        [9.9312,  76.2673],
  agra:         [27.1767, 78.0081],
  varanasi:     [25.3176, 82.9739],
  rishikesh:    [30.0869, 78.2676],
  shimla:       [31.1048, 77.1734],
  manali:       [32.2396, 77.1887],
  darjeeling:   [27.0360, 88.2627],
  udaipur:      [24.5854, 73.7125],
  jodhpur:      [26.2389, 73.0243],
  amritsar:     [31.6340, 74.8723],
  mysore:       [12.2958, 76.6394],
  ooty:         [11.4102, 76.6950],
  coorg:        [12.3375, 75.8069],
  munnar:       [10.0889, 77.0595],
  alleppey:     [9.4981,  76.3388],
  leh:          [34.1526, 77.5771],
  hampi:        [15.3350, 76.4600],
  pondicherry:  [11.9416, 79.8083],
  konark:       [19.8876, 86.0945],
  daringbadi:   [20.0300, 84.1400],
  srinagar:     [34.0837, 74.7973],
  haridwar:     [29.9457, 78.1642],
  nubra:        [34.7000, 77.5500],
  'rann of kutch': [23.7337, 69.8597],
};

export function getCityCoords(cityName) {
  return CITY_COORDS[cityName?.toLowerCase()] || null;
}
