// GULCU BABA Admin Panel

const ADMIN_API_BASE = 'http://localhost:5000/api';

// ==================== apiCall ====================
async function apiCall(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('authToken');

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

  if (response.status === 204 || response.status === 205) return null;

  const contentType = response.headers.get('content-type') || '';
  const hasJson = contentType.includes('application/json');

  if (!response.ok) {
    let errMsg = `Error ${response.status}`;
    if (hasJson) {
      try {
        const errData = await response.json();
        errMsg = errData.message || errData.error || errData.title || errMsg;
      } catch (_) {}
    }
    throw new Error(errMsg);
  }

  if (!hasJson) return null;
  return response.json();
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
    showAdminToast('Access denied. Admin only.', 'error');
    setTimeout(() => { window.location.href = '../login.html'; }, 1500);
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
    showAdminToast(message, 'error');
  }
}

function showSuccess(message) {
  showAdminToast(message, 'success');
}

function showWarning(message) {
  showAdminToast(message, 'warning');
}

function showInfo(message) {
  showAdminToast(message, 'info');
}

function showAdminToast(message, type = 'success') {
  const icons = {
    success: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    error:   '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    warning: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info:    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  };
  const titles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };
  const closeIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  let container = document.getElementById('admin-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'admin-toast-container';
    container.className = 'admin-toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `admin-toast admin-toast-${type}`;
  toast.innerHTML = `
    <span class="admin-toast-icon">${icons[type] || icons.info}</span>
    <div class="admin-toast-body">
      <p class="admin-toast-title">${titles[type]}</p>
      <p class="admin-toast-msg">${message}</p>
    </div>
    <button class="admin-toast-close" aria-label="Close">${closeIcon}</button>
    <div class="admin-toast-progress"></div>
  `;

  container.appendChild(toast);

  const close = () => {
    toast.classList.add('admin-toast-hiding');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  toast.querySelector('.admin-toast-close').addEventListener('click', close);
  setTimeout(close, 4000);
}

function adminConfirm(title, message, confirmText = 'Delete', type = 'danger') {
  return new Promise((resolve) => {
    const existing = document.getElementById('admin-confirm-overlay');
    if (existing) existing.remove();

    const isDanger = type === 'danger';
    const iconSvg = isDanger
      ? '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>'
      : '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

    const overlay = document.createElement('div');
    overlay.id = 'admin-confirm-overlay';
    overlay.className = 'admin-confirm-overlay';
    overlay.innerHTML = `
      <div class="admin-confirm-modal" role="dialog" aria-modal="true">
        <div class="admin-confirm-icon ${isDanger ? 'admin-confirm-icon-danger' : 'admin-confirm-icon-warning'}">
          ${iconSvg}
        </div>
        <h3 class="admin-confirm-title">${title}</h3>
        <p class="admin-confirm-msg">${message}</p>
        <div class="admin-confirm-actions">
          <button class="admin-confirm-btn-cancel" id="admin-confirm-cancel">Cancel</button>
          <button class="admin-confirm-btn-confirm ${isDanger ? 'admin-confirm-btn-danger' : 'admin-confirm-btn-warning'}" id="admin-confirm-ok">${confirmText}</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Animate in
    requestAnimationFrame(() => overlay.classList.add('admin-confirm-visible'));

    const close = (result) => {
      overlay.classList.remove('admin-confirm-visible');
      overlay.classList.add('admin-confirm-hiding');
      overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
      resolve(result);
    };

    document.getElementById('admin-confirm-cancel').addEventListener('click', () => close(false));
    document.getElementById('admin-confirm-ok').addEventListener('click', () => close(true));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(false); });

    document.getElementById('admin-confirm-cancel').focus();
  });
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

  // Notifications bell
  initAdminNotifications();
});

// ==================== Admin Notifications ====================
let _adminNotifList = [];
let _adminNotifUnread = 0;
let _adminNotifHubConn = null;

function initAdminNotifications() {
  const token = localStorage.getItem('authToken');
  if (!token) return;

  if (typeof signalR === 'undefined') {
    console.warn('SignalR not loaded');
    return;
  }

  _adminNotifHubConn = new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5000/hubs/orders', { accessTokenFactory: () => token })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  _adminNotifHubConn.on('NewOrderCreated', function (data) {
    const notif = {
      id: Date.now(),
      type: 'order',
      title: 'New Order Received',
      msg: `Order #${data.orderId} — ${data.customerEmail || 'Customer'} — $${parseFloat(data.totalAmount || 0).toFixed(2)}`,
      time: new Date(),
      read: false,
      link: 'manage-orders.html'
    };
    _adminNotifList.unshift(notif);
    if (_adminNotifList.length > 20) _adminNotifList.pop();
    _adminNotifUnread++;
    _renderNotifBadge();
    _renderNotifDropdown();
    showAdminToast(`New order #${data.orderId} — $${parseFloat(data.totalAmount || 0).toFixed(2)}`, 'info');
  });

  _adminNotifHubConn.start()
    .then(() => console.log('Notifications connected'))
    .catch(err => console.warn('Notif hub error:', err.message));

  _buildNotifBell();
}

function _buildNotifBell() {
  const btn = document.querySelector('.notif-btn');
  if (!btn) return;

  // Replace static button content with controlled markup
  btn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
    <span class="notif-badge" id="admin-notif-badge" style="display:none;position:absolute;top:4px;right:4px;min-width:16px;height:16px;border-radius:9999px;background:var(--destructive);color:#fff;font-size:0.625rem;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 3px;line-height:1;"></span>
  `;
  btn.style.position = 'relative';
  btn.setAttribute('aria-label', 'Notifications');

  // Dropdown container
  const dropdown = document.createElement('div');
  dropdown.id = 'admin-notif-dropdown';
  dropdown.className = 'admin-notif-dropdown';
  dropdown.style.display = 'none';
  btn.parentElement.style.position = 'relative';
  btn.parentElement.appendChild(dropdown);

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    const isOpen = dropdown.style.display !== 'none';
    dropdown.style.display = isOpen ? 'none' : 'block';
    if (!isOpen) {
      _markAllRead();
      _renderNotifDropdown();
    }
  });

  document.addEventListener('click', function (e) {
    if (!btn.parentElement.contains(e.target)) {
      dropdown.style.display = 'none';
    }
  });

  _renderNotifDropdown();
}

function _renderNotifBadge() {
  const badge = document.getElementById('admin-notif-badge');
  if (!badge) return;
  if (_adminNotifUnread > 0) {
    badge.textContent = _adminNotifUnread > 9 ? '9+' : _adminNotifUnread;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

function _markAllRead() {
  _adminNotifUnread = 0;
  _adminNotifList.forEach(n => n.read = true);
  _renderNotifBadge();
}

function _timeAgo(date) {
  const secs = Math.floor((new Date() - date) / 1000);
  if (secs < 60) return 'just now';
  if (secs < 3600) return Math.floor(secs / 60) + 'm ago';
  if (secs < 86400) return Math.floor(secs / 3600) + 'h ago';
  return Math.floor(secs / 86400) + 'd ago';
}

function _renderNotifDropdown() {
  const dropdown = document.getElementById('admin-notif-dropdown');
  if (!dropdown) return;

  const orderIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';

  if (_adminNotifList.length === 0) {
    dropdown.innerHTML = `
      <div class="admin-notif-header">
        <span>Notifications</span>
      </div>
      <div class="admin-notif-empty">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <p>No notifications yet</p>
      </div>
    `;
    return;
  }

  dropdown.innerHTML = `
    <div class="admin-notif-header">
      <span>Notifications</span>
      <button onclick="_clearAllNotifs()" class="admin-notif-clear">Clear all</button>
    </div>
    <div class="admin-notif-list">
      ${_adminNotifList.map(n => `
        <a href="${n.link || '#'}" class="admin-notif-item ${n.read ? '' : 'admin-notif-item-unread'}" onclick="_markAllRead()">
          <div class="admin-notif-item-icon admin-notif-icon-order">${orderIcon}</div>
          <div class="admin-notif-item-body">
            <div class="admin-notif-item-title">${n.title}</div>
            <div class="admin-notif-item-msg">${n.msg}</div>
            <div class="admin-notif-item-time">${_timeAgo(n.time)}</div>
          </div>
          ${n.read ? '' : '<div class="admin-notif-item-dot"></div>'}
        </a>
      `).join('')}
    </div>
  `;
}

function _clearAllNotifs() {
  _adminNotifList = [];
  _adminNotifUnread = 0;
  _renderNotifBadge();
  _renderNotifDropdown();
  const dropdown = document.getElementById('admin-notif-dropdown');
  if (dropdown) dropdown.style.display = 'none';
}

