const API_URL = '/api';

/* ── Auth helpers ── */
function getToken() { return localStorage.getItem('token'); }
function getUser()  { return JSON.parse(localStorage.getItem('user') || 'null'); }

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/';
}

function requireAuth() {
  if (!getToken()) { window.location.href = '/'; return false; }
  return true;
}

/* ── Fetch wrapper with auth ── */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (res.status === 401 || res.status === 403) { logout(); }
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
}

/* ── Toast ── */
function toast(msg, type = 'default') {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className   = `show toast-${type}`;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.classList.remove('show'); }, 3200);
}

/* ── Resource type helpers ── */
const TYPE_ICONS  = { room: '🏫', lab: '💻', equipment: '🎛️' };
const TYPE_LABELS = { room: 'Salle', lab: 'Laboratoire', equipment: 'Équipement' };
const TYPE_BADGE  = { room: 'badge-blue', lab: 'badge-purple', equipment: 'badge-yellow' };

const STATUS_BADGE = { confirmed: 'badge-green', cancelled: 'badge-red', completed: 'badge-gray' };
const STATUS_LABEL = { confirmed: 'Confirmée', cancelled: 'Annulée', completed: 'Terminée' };

/* ── Render navbar ── */
function renderNavbar(activePage) {
  const user = getUser();
  if (!user) return;

  const initial = user.name.charAt(0).toUpperCase();
  const isAdmin = user.role === 'admin';

  const nav = document.getElementById('navbar');
  if (!nav) return;

  nav.innerHTML = `
    <span class="navbar-brand">📚 Student Booking Hub</span>
    <ul class="navbar-nav">
      <li><a href="/dashboard.html" class="${activePage === 'dashboard' ? 'active' : ''}">🏠 Accueil</a></li>
      <li><a href="/bookings.html"  class="${activePage === 'bookings'  ? 'active' : ''}">📋 Mes réservations</a></li>
      ${isAdmin ? `<li><a href="/admin.html" class="${activePage === 'admin' ? 'active' : ''}">⚙️ Administration</a></li>` : ''}
    </ul>
    <div class="navbar-user">
      <div class="navbar-avatar" title="${user.name}">${initial}</div>
      <span style="font-size:.85rem;">${user.name}</span>
      <button class="btn btn-outline btn-sm" onclick="logout()" style="border-color:rgba(255,255,255,.4);color:#fff;font-size:.8rem;">
        Déconnexion
      </button>
    </div>
  `;
}

/* ── Format helpers ── */
function formatDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('fr-FR', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}
function formatTime(t) { return t.slice(0, 5); }
