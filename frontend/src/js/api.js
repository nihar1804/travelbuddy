// ===================================================================
//  Travel Buddy — Centralized API client + Auth helpers + Theme
// ===================================================================

const API_BASE = '/api';

// ── HTTP helpers ──────────────────────────────────────────────────
const getToken = () => localStorage.getItem('tb_token');
const getUser = () => JSON.parse(localStorage.getItem('tb_user') || 'null');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

async function apiRequest(method, path, body = null) {
  const options = { method, headers: authHeaders() };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  get: (path) => apiRequest('GET', path),
  post: (path, body) => apiRequest('POST', path, body),
  put: (path, body) => apiRequest('PUT', path, body),
  delete: (path) => apiRequest('DELETE', path),
};

// ── Auth ──────────────────────────────────────────────────────────
export function logout() {
  localStorage.removeItem('tb_token');
  localStorage.removeItem('tb_user');
  window.location.href = '/src/pages/auth.html';
}

export function saveAuth({ token, user }) {
  localStorage.setItem('tb_token', token);
  localStorage.setItem('tb_user', JSON.stringify(user));
}

export function isLoggedIn() {
  return !!getToken();
}

/**
 * Call this on any page that requires login.
 * If not logged in, redirects to /src/pages/auth.html?redirect=<current page>
 * Returns true if logged in (safe to continue), false if redirecting.
 */
export function requireAuth() {
  if (!getToken()) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    window.location.href = `/src/pages/auth.html?redirect=${redirect}`;
    return false;
  }
  return true;
}


// ── Theme ─────────────────────────────────────────────────────────
export function initTheme() {
  const saved = localStorage.getItem('tb_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  return saved;
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('tb_theme', next);
  return next;
}

// ── Toast Notifications ───────────────────────────────────────────
export function showToast(message, type = 'info', duration = 3500) {
  const icons = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span> <span>${message}</span>`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.classList.add('show'); });
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ── Scroll animations ──────────────────────────────────────────────
export function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-reveal]').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    observer.observe(el);
  });
}

// ── Navbar scroll effect + hamburger ──────────────────────────────
export function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
  const ham = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links-mobile');
  if (ham && links) {
    ham.addEventListener('click', () => links.classList.toggle('open'));
  }
}

// ── Update nav auth state ──────────────────────────────────────────
export function updateNavAuth() {
  const user = getUser();
  const authBtn = document.getElementById('nav-auth-btn');
  const userMenu = document.getElementById('nav-user-menu');
  const userName = document.getElementById('nav-user-name');
  if (user && authBtn) {
    authBtn.style.display = 'none';
    if (userMenu) userMenu.style.display = 'flex';
    if (userName) userName.textContent = user.name.split(' ')[0];
  }
}

// ── Format currency ─────────────────────────────────────────────
export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

// ── PDF Download ──────────────────────────────────────────────────
export async function downloadTripPDF(trip) {
  // Uses browser's print API to generate PDF
  const win = window.open('', '_blank');
  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Trip to ${trip.destination} — Travel Buddy</title>
      <meta charset="utf-8">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #1e293b; }
        h1 { font-size: 2rem; color: #6366f1; margin-bottom: 8px; }
        h2 { font-size: 1.2rem; color: #4f46e5; margin: 24px 0 12px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
        .summary { background: #f8fafc; padding: 16px; border-radius: 8px; border-left: 4px solid #6366f1; margin: 16px 0; }
        .day-block { background: #f8fafc; padding: 16px; border-radius: 8px; margin-bottom: 16px; }
        .cost-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 12px; }
        .cost-item { background: #e0e7ff; padding: 12px; border-radius: 8px; text-align: center; }
        .cost-value { font-size: 1.4rem; font-weight: 700; color: #4f46e5; }
        .tag { display: inline-block; background: #e0e7ff; color: #4f46e5; padding: 2px 8px; border-radius: 20px; font-size: 0.8rem; margin: 2px; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <h1>🌏 ${trip.source} → ${trip.destination}</h1>
      <p style="color: #64748b; margin-bottom: 16px;">${trip.duration} · ${trip.travelMode} · ${trip.groupSize} person(s) · Budget ₹${trip.budget?.toLocaleString('en-IN')}</p>
      <div class="summary">${trip.summary}</div>
      <h2>📅 Day-wise Itinerary</h2>
      ${(trip.itinerary || []).map(d => `
        <div class="day-block">
          <strong>Day ${d.day}</strong><br/>
          🌅 <em>Morning:</em> ${d.morning}<br/>
          ☀️ <em>Afternoon:</em> ${d.afternoon}<br/>
          🌙 <em>Evening:</em> ${d.evening}<br/>
          🍽️ <em>Food:</em> ${(d.food || []).join(', ')}<br/>
          💡 <em>Tip:</em> ${d.tips}
        </div>`).join('')}
      <h2>💰 Cost Breakdown</h2>
      <div class="cost-grid">
        ${Object.entries(trip.costBreakdown || {}).map(([k, v]) => `
          <div class="cost-item"><div class="cost-value">₹${(v || 0).toLocaleString('en-IN')}</div><small>${k}</small></div>`).join('')}
      </div>
      <h2>📍 Scenic Spots</h2>
      <p>${(trip.scenicSpots || []).map(s => `<span class="tag">${s}</span>`).join(' ')}</p>
      <h2>🍛 Food Spots</h2>
      <p>${(trip.foodSpots || []).map(s => `<span class="tag">${s}</span>`).join(' ')}</p>
      <h2>💎 Hidden Gems</h2>
      <p>${(trip.hiddenGems || []).map(s => `<span class="tag">${s}</span>`).join(' ')}</p>
      <div style="margin-top:40px; text-align:center; color:#94a3b8; font-size:0.8rem;">Generated by Travel Buddy — Your AI-powered travel planner</div>
      <script>window.onload = function() { window.print(); }<\/script>
    </body>
    </html>
  `);
  win.document.close();
}
