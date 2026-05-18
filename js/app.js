/**
 * MediLink — Frontend API integration & UI logic
 * Flask API: http://localhost:5000/api
 */

const API_BASE = 'http://localhost:5000/api';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

let allHospitals = [];

async function fetchHospitals() {
  const res = await fetch(`${API_BASE}/hospitals?sort=rating`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message);
  return json.data;
}

async function fetchFiltered(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/filter?${query}&sort=rating`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message);
  return json.data;
}

async function fetchEmergency() {
  const res = await fetch(`${API_BASE}/emergency?sort=rating`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message);
  return json.data;
}

async function searchHospitals(name) {
  const res = await fetch(`${API_BASE}/search?name=${encodeURIComponent(name)}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message);
  return json.data;
}

async function fetchNearby(lat, lng, limit = 6) {
  const res = await fetch(`${API_BASE}/nearby?lat=${lat}&lng=${lng}&limit=${limit}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message);
  return json.data;
}

function showLoading(show) {
  $('#loading-overlay').classList.toggle('active', show);
}

function setApiStatus(msg, isError = false) {
  const el = $('#api-status');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-center text-xs mt-2 ${isError ? 'text-medicoral-600' : 'text-slate-500'}`;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  let html = '';
  for (let i = 0; i < 5; i++) {
    const filled = i < full;
    html += `<svg class="w-4 h-4 ${filled ? 'text-amber-400' : 'text-slate-300'}" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`;
  }
  return html;
}

function createHospitalCard(hospital, options = {}) {
  const { nearby = false, aosDelay = 0 } = options;
  const emergencyBadge = hospital.emergency_service
    ? '<span class="px-2 py-0.5 text-xs font-semibold bg-red-100 text-medicoral-700 rounded-full">24/7 Emergency</span>'
    : '<span class="px-2 py-0.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full">Standard Care</span>';

  const distance = nearby && hospital.distance_km != null
    ? `<p class="flex items-center gap-1 text-sm text-mediblue-300 font-medium mt-1">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
        ${hospital.distance_km} km away
      </p>`
    : '';

  const palettes = [
    'from-mediblue-100 to-mediblue-200 text-mediblue-700',
    'from-red-100 to-red-200 text-medicoral-700',
    'from-emerald-100 to-emerald-200 text-emerald-700',
  ];
  const palette = palettes[(hospital.hospital_name || '').length % 3];
  const letter = (hospital.hospital_name || 'H').charAt(0);
  const textMuted = nearby ? 'text-mediblue-200' : 'text-slate-500';
  const titleColor = nearby ? 'text-white' : 'text-mediblue-900';
  const cardClass = nearby
    ? 'glass-dark border border-white/10 text-white'
    : 'glass shadow-md';

  return `
    <article class="hospital-card group relative ${cardClass} rounded-2xl overflow-hidden hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
      data-aos="fade-up" data-aos-delay="${aosDelay}">
      <div class="card-glow absolute inset-0 pointer-events-none z-0 opacity-0 group-hover:opacity-100 transition-opacity" style="background:radial-gradient(circle at 50% 0%, rgba(59,130,246,0.15), transparent 70%)"></div>
      <div class="w-full h-36 bg-gradient-to-br ${palette} flex items-center justify-center relative">
        <span class="text-5xl font-extrabold opacity-90">${letter}</span>
        <div class="absolute top-3 right-3">${emergencyBadge}</div>
      </div>
      <div class="p-5 relative z-10">
        <h3 class="font-bold text-lg ${titleColor}">${hospital.hospital_name}</h3>
        <p class="text-sm ${textMuted}">${hospital.city} &middot; ${hospital.specialization}</p>
        ${distance}
        <div class="flex items-center gap-1 mt-2">${renderStars(hospital.rating)}<span class="text-sm font-semibold ml-1">${hospital.rating}</span></div>
        <div class="grid grid-cols-2 gap-2 mt-4 text-sm">
          <div class="p-2 rounded-lg ${nearby ? 'bg-white/10' : 'bg-mediblue-50'}">
            <span class="${textMuted} block text-xs">Beds</span>
            <span class="font-bold">${hospital.available_beds}</span>
          </div>
          <div class="p-2 rounded-lg ${nearby ? 'bg-white/10' : 'bg-mediblue-50'}">
            <span class="${textMuted} block text-xs">Timings</span>
            <span class="font-semibold text-xs">${hospital.timings}</span>
          </div>
        </div>
        <a href="tel:${(hospital.contact_number || '').replace(/\s/g, '')}"
          class="mt-4 flex items-center justify-center gap-2 w-full py-2.5 ${nearby ? 'bg-white text-mediblue-900' : 'bg-mediblue-600 text-white'} hover:opacity-90 text-sm font-semibold rounded-xl transition-all hover:scale-[1.02]">
          Call Hospital
        </a>
      </div>
    </article>`;
}

function renderHospitals(hospitals, subtitle) {
  const grid = $('#hospitals-grid');
  const empty = $('#hospitals-empty');
  $('#hospitals-subtitle').textContent = subtitle;

  if (!hospitals.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.innerHTML = hospitals.map((h, i) => createHospitalCard(h, { aosDelay: (i % 3) * 100 })).join('');
  if (typeof AOS !== 'undefined') AOS.refresh();
}

function renderNearby(hospitals) {
  const grid = $('#nearby-grid');
  const empty = $('#nearby-empty');
  if (!hospitals.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.innerHTML = hospitals.map((h, i) => createHospitalCard(h, { nearby: true, aosDelay: i * 80 })).join('');
  if (typeof AOS !== 'undefined') AOS.refresh();
}

function updateStats(hospitals) {
  const emergencyCount = hospitals.filter((h) => h.emergency_service).length;
  const avgRating = hospitals.length
    ? (hospitals.reduce((s, h) => s + h.rating, 0) / hospitals.length).toFixed(1)
    : '—';
  $('#stat-count').textContent = hospitals.length;
  $('#stat-emergency').textContent = emergencyCount;
  $('#stat-rating').textContent = avgRating;
}

function populateFilterOptions(hospitals) {
  const cities = [...new Set(hospitals.map((h) => h.city))].sort();
  const specs = [...new Set(hospitals.map((h) => h.specialization))].sort();
  const citySelect = $('#filter-city');
  const specSelect = $('#filter-specialization');
  citySelect.innerHTML = '<option value="">All Cities</option>' + cities.map((c) => `<option value="${c}">${c}</option>`).join('');
  specSelect.innerHTML = '<option value="">All Specializations</option>' + specs.map((s) => `<option value="${s}">${s}</option>`).join('');
}

async function loadHospitals() {
  showLoading(true);
  try {
    allHospitals = await fetchHospitals();
    renderHospitals(allHospitals, `${allHospitals.length} hospitals available — sorted by rating`);
    updateStats(allHospitals);
    populateFilterOptions(allHospitals);
    setApiStatus('Connected to MediLink API');
  } catch (err) {
    console.error(err);
    setApiStatus('API offline — start Flask: cd backend && python app.py', true);
    renderHospitals([], 'Could not load hospitals. Is the backend running on port 5000?');
  } finally {
    showLoading(false);
  }
}

async function applyFilters() {
  const params = {};
  const city = $('#filter-city').value;
  const spec = $('#filter-specialization').value;
  const rating = $('#filter-rating').value;
  const emergency = $('#filter-emergency').value;
  if (city) params.city = city;
  if (spec) params.specialization = spec;
  if (rating) params.min_rating = rating;
  if (emergency) params.emergency_service = emergency;

  showLoading(true);
  try {
    const hospitals = Object.keys(params).length ? await fetchFiltered(params) : await fetchHospitals();
    renderHospitals(hospitals, `${hospitals.length} hospitals match your filters`);
    document.getElementById('hospitals').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    setApiStatus(err.message, true);
  } finally {
    showLoading(false);
  }
}

async function handleEmergencyType(spec) {
  $$('.emergency-type-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.emergency === spec);
  });
  showLoading(true);
  try {
    const params = { specialization: spec, emergency_service: 'true' };
    const hospitals = await fetchFiltered(params);
    renderHospitals(hospitals, `Emergency: ${spec} — ${hospitals.length} hospitals`);
    document.getElementById('hospitals').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    setApiStatus(err.message, true);
  } finally {
    showLoading(false);
  }
}

async function handleSearch() {
  const name = $('#search-input').value.trim();
  if (!name) return loadHospitals();
  showLoading(true);
  try {
    const hospitals = await searchHospitals(name);
    renderHospitals(hospitals, `Search results for "${name}"`);
    document.getElementById('hospitals').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    setApiStatus(err.message, true);
  } finally {
    showLoading(false);
  }
}

async function showEmergencyHospitals() {
  showLoading(true);
  try {
    const hospitals = await fetchEmergency();
    renderHospitals(hospitals, `${hospitals.length} emergency-ready hospitals`);
    document.getElementById('hospitals').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    setApiStatus(err.message, true);
  } finally {
    showLoading(false);
  }
}

function locateUser() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by your browser.');
    return;
  }
  showLoading(true);
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude: lat, longitude: lng } = pos.coords;
      $('#map-coords').textContent = `Your location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      try {
        const hospitals = await fetchNearby(lat, lng, 6);
        renderNearby(hospitals);
      } catch (err) {
        setApiStatus(err.message, true);
      } finally {
        showLoading(false);
      }
    },
    () => {
      showLoading(false);
      alert('Unable to get your location. Please allow location access.');
    }
  );
}

function openEmergencyModal() {
  const modal = $('#emergency-modal');
  modal.classList.add('open');
}

function closeEmergencyModal() {
  $('#emergency-modal').classList.remove('open');
}

function initNavbar() {
  const navbar = $('#navbar');
  window.addEventListener('scroll', () => {
    navbar.querySelector('.glass')?.classList.toggle('nav-scrolled', window.scrollY > 40);
  });

  $('#mobile-menu-btn')?.addEventListener('click', () => {
    $('#mobile-menu').classList.toggle('hidden');
  });
  $$('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => $('#mobile-menu').classList.add('hidden'));
  });
}

function initApp() {
  AOS.init({ duration: 700, once: true, offset: 60 });

  initNavbar();
  loadHospitals();

  $('#search-btn')?.addEventListener('click', handleSearch);
  $('#search-input')?.addEventListener('keydown', (e) => e.key === 'Enter' && handleSearch());
  $('#apply-filters')?.addEventListener('click', applyFilters);
  $('#reset-filters')?.addEventListener('click', () => {
    $('#filter-city').value = '';
    $('#filter-specialization').value = '';
    $('#filter-rating').value = '';
    $('#filter-emergency').value = '';
    $$('.emergency-type-btn').forEach((b) => b.classList.remove('active'));
    loadHospitals();
  });
  $('#refresh-hospitals')?.addEventListener('click', loadHospitals);
  $('#locate-btn')?.addEventListener('click', locateUser);

  $$('.emergency-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleEmergencyType(btn.dataset.emergency));
  });

  ['#fab-emergency', '#nav-cta', '#mobile-cta', '#hero-emergency-btn'].forEach((sel) => {
    $(sel)?.addEventListener('click', openEmergencyModal);
  });
  $('#close-emergency-modal')?.addEventListener('click', closeEmergencyModal);
  $('#modal-show-emergency')?.addEventListener('click', () => {
    closeEmergencyModal();
    showEmergencyHospitals();
  });
  $('#emergency-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'emergency-modal') closeEmergencyModal();
  });
}

document.addEventListener('DOMContentLoaded', initApp);
