// GULCU BABA Admin Panel

const ADMIN_API_BASE = 'http://localhost:5000/api';

// ==================== apiCall ====================
async function apiCall(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('authToken');

  // Check token expiry before sending request
  const userData = JSON.parse(localStorage.getItem('userData') || 'null');
  if (!token || (userData && userData.expireAt && new Date(userData.expireAt) < new Date())) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    window.location.href = '../login.html';
    throw new Error('Session expired. Please login again.');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body && method !== 'GET') options.body = JSON.stringify(body);

  const response = await fetch(`${ADMIN_API_BASE}${endpoint}`, options);

  if (response.status === 401) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    window.location.href = '../login.html';
    throw new Error('Unauthorized');
  }

  if (response.status === 204) return null;

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || `Error ${response.status}`);
  return data;
}

// ==================== Auth helpers ====================
function initAdminPage() {
  const token = localStorage.getItem('authToken');
  const userData = JSON.parse(localStorage.getItem('userData') || 'null');

  if (!token || !userData) {
    window.location.href = '../login.html';
    return;
  }

  if (!userData.roles || !userData.roles.includes('Admin')) {
    alert('Access denied. Admin only.');
    window.location.href = '../login.html';
    return;
  }

  // Show user info in header
  const userNameEl = document.querySelector('.user-text p:first-child');
  const userEmailEl = document.querySelector('.user-text p:last-child');
  if (userNameEl) userNameEl.textContent = 'Admin';
  if (userEmailEl) userEmailEl.textContent = userData.email || '';
}

function handleLogout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
  window.location.href = '../login.html';
}

// ==================== Utility ====================
function showLoading(containerId) {
  const el = document.getElementById(containerId) || document.querySelector('tbody');
  if (el) el.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px">Loading...</td></tr>';
}

function showError(message, containerId) {
  const el = containerId ? (document.getElementById(containerId) || document.querySelector('tbody')) : null;
  if (el) {
    el.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:20px;color:#e53e3e">${message}</td></tr>`;
  } else {
    alert('Error: ' + message);
  }
}

function showSuccess(message) {
  const el = document.getElementById('success-toast') || (() => {
    const t = document.createElement('div');
    t.id = 'success-toast';
    t.style.cssText = 'position:fixed;top:20px;right:20px;background:#38a169;color:white;padding:12px 20px;border-radius:8px;z-index:9999;font-size:14px;';
    document.body.appendChild(t);
    return t;
  })();
  el.textContent = message;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

function confirmDelete(name) {
  return confirm(`Are you sure you want to delete "${name}"?`);
}

function formatCurrency(amount) {
  return '$' + parseFloat(amount || 0).toFixed(2);
}

function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ==================== DOM ready ====================
document.addEventListener('DOMContentLoaded', function () {
  // Sidebar toggle
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const menuBtn = document.getElementById('menu-btn');
  const closeBtn = document.getElementById('sidebar-close');

  if (menuBtn) menuBtn.addEventListener('click', () => {
    sidebar && sidebar.classList.add('open');
    overlay && overlay.classList.add('active');
  });
  if (closeBtn) closeBtn.addEventListener('click', () => {
    sidebar && sidebar.classList.remove('open');
    overlay && overlay.classList.remove('active');
  });
  if (overlay) overlay.addEventListener('click', () => {
    sidebar && sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });

  // Password toggle (login page)
  const pwToggle = document.getElementById('pw-toggle');
  const pwInput = document.getElementById('password');
  if (pwToggle && pwInput) {
    pwToggle.addEventListener('click', function () {
      const isPassword = pwInput.type === 'password';
      pwInput.type = isPassword ? 'text' : 'password';
      pwToggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      pwToggle.innerHTML = isPassword
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    });
  }

  // Login form (admin/login.html)
  const loginForm = document.getElementById('login-form');
  const loginBtn = document.getElementById('login-btn');
  if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || !password) { showLoginError('Please enter email and password'); return; }

      if (loginBtn) { loginBtn.disabled = true; loginBtn.textContent = 'Signing in...'; }

      try {
        const response = await fetch(`${ADMIN_API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || data.error || 'Invalid credentials');

        const roles = data.roles || [];
        if (!roles.includes('Admin')) throw new Error('Access denied. Admin only.');

        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userData', JSON.stringify({ email: data.email, roles: data.roles, expireAt: data.expireAt }));

        window.location.href = 'dashboard.html';
      } catch (error) {
        showLoginError(error.message);
        if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = 'Sign In'; }
      }
    });
  }

  function showLoginError(msg) {
    let el = document.getElementById('login-error');
    if (!el) {
      el = document.createElement('p');
      el.id = 'login-error';
      el.style.cssText = 'color:#e53e3e;font-size:0.875rem;margin-top:8px;text-align:center;';
      if (loginForm) loginForm.appendChild(el);
    }
    el.textContent = msg;
  }

  // Settings toggles
  document.querySelectorAll('.toggle').forEach(t => t.addEventListener('click', function () {
    this.classList.toggle('active');
  }));
});
