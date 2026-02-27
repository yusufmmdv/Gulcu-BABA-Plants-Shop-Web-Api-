// Profile Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('authToken');

  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadProfile();
  await loadOrders();
  setupEventListeners();
});

async function loadProfile() {
  try {
    const profile = await API.getProfile();
    renderProfile(profile);
  } catch (error) {
    const userData = API.getUserData();
    if (!userData) return;
    const profileName = document.querySelector('[data-profile-name]');
    const profileEmail = document.querySelector('[data-profile-email]');
    if (profileName) profileName.textContent = userData.email || 'User';
    if (profileEmail) profileEmail.textContent = userData.email || '';
  }
}

function renderProfile(profile) {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.email;

  const profileName = document.querySelector('[data-profile-name]');
  const profileEmail = document.querySelector('[data-profile-email]');
  const profileAvatar = document.querySelector('[data-profile-avatar], .profile-avatar');

  if (profileName) profileName.textContent = fullName;
  if (profileEmail) profileEmail.textContent = profile.email;
  if (profileAvatar) {
    profileAvatar.textContent = fullName.charAt(0).toUpperCase();
    profileAvatar.style.backgroundColor = generateColorFromEmail(profile.email);
  }

  const firstInput = document.getElementById('profile-first');
  const lastInput  = document.getElementById('profile-last');
  const emailInput = document.getElementById('profile-email');
  const phoneInput = document.getElementById('profile-phone');
  const addrInput  = document.getElementById('profile-address');

  if (firstInput) firstInput.value = profile.firstName || '';
  if (lastInput)  lastInput.value  = profile.lastName  || '';
  if (emailInput) emailInput.value = profile.email     || '';
  if (phoneInput) phoneInput.value = profile.phoneNumber || '';
  if (addrInput)  addrInput.value  = profile.address   || '';
}

async function loadOrders() {
  try {
    const orders = await API.getUserOrders();
    displayOrders(Array.isArray(orders) ? orders : []);
  } catch (error) {
    console.error('Orders load error:', error);
    displayOrders([]);
  }
}

function displayOrders(orders) {
  const ordersContainer = document.querySelector('[data-orders-list]');
  if (!ordersContainer) return;

  if (!orders || orders.length === 0) {
    ordersContainer.innerHTML = '<p>No orders yet.</p>';
    return;
  }

  const STATUS_NAMES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  ordersContainer.innerHTML = orders.map(order => {
    const statusStr = typeof order.status === 'string' ? order.status : (STATUS_NAMES[order.status] || 'Pending');
    const dateVal = order.orderDate || order.createdAt;
    return `
    <div class="order-card">
      <div class="order-header">
        <span>Order #${order.id}</span>
        <span class="order-status status-${statusStr.toLowerCase()}">${statusStr}</span>
      </div>
      <div class="order-details">
        <p><strong>Date:</strong> ${dateVal ? new Date(dateVal).toLocaleDateString() : 'N/A'}</p>
        <p><strong>Total:</strong> $${order.totalAmount != null ? order.totalAmount.toFixed(2) : '0.00'}</p>
        <p><strong>Address:</strong> ${order.shippingAddress || 'N/A'}</p>
      </div>
      <button class="btn btn-small" onclick="viewOrderDetails('${order.id}')">View Details</button>
    </div>
  `}).join('');
}

async function viewOrderDetails(orderId) {
  try {
    const order = await API.getOrder(orderId);
    showOrderModal(order);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function showOrderModal(order) {
  const existing = document.querySelector('.modal');
  if (existing) existing.remove();

  const STATUS_NAMES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const statusStr = typeof order.status === 'string' ? order.status : (STATUS_NAMES[order.status] || 'Pending');

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;';
  modal.innerHTML = `
    <div class="modal-content" style="background:white;padding:24px;border-radius:12px;max-width:500px;width:90%;max-height:80vh;overflow-y:auto;">
      <button class="modal-close" onclick="this.closest('.modal').remove()" style="float:right;border:none;background:none;font-size:1.2rem;cursor:pointer;">×</button>
      <h2>Order #${order.id}</h2>
      <div class="order-items">
        ${(order.items || []).map(item => `
          <div style="display:flex;gap:12px;margin-bottom:12px;align-items:center;">
            <img src="${item.productImageUrl || item.image || 'assets/images/plant-1.jpg'}" alt="${item.productName || item.name}" style="width:60px;height:60px;object-fit:cover;border-radius:4px;">
            <div>
              <strong>${item.productName || item.name}</strong>
              <p>Qty: ${item.quantity} | $${((item.unitPrice || item.price || 0) * item.quantity).toFixed(2)}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <p><strong>Total:</strong> $${order.totalAmount != null ? order.totalAmount.toFixed(2) : '0.00'}</p>
      <p><strong>Status:</strong> ${statusStr}</p>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
}

function setupEventListeners() {
  // Logout
  const logoutBtn = document.querySelector('[data-logout-btn]');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      API.clearAuth();
      window.location.href = 'login.html';
    });
  }

  // Toggle edit form visibility
  const editBtn = document.querySelector('[data-edit-profile-btn]');
  const profileForm = document.querySelector('.profile-section form');
  if (editBtn && profileForm) {
    editBtn.addEventListener('click', () => {
      const isHidden = profileForm.style.display === 'none' || profileForm.style.display === '';
      profileForm.style.display = isHidden ? 'block' : 'none';
      editBtn.textContent = isHidden ? 'Cancel' : 'Profili Redaktə Et';
    });
  }

  // Save profile
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = profileForm.querySelector('[type="submit"]');

      const email    = (document.getElementById('profile-email')?.value || '').trim();
      const firstName = (document.getElementById('profile-first')?.value || '').trim();
      const lastName  = (document.getElementById('profile-last')?.value  || '').trim();
      const phone     = (document.getElementById('profile-phone')?.value || '').trim();
      const address   = (document.getElementById('profile-address')?.value || '').trim();

      try {
        if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving...'; }
        const updated = await API.updateProfile({ email, firstName, lastName, phoneNumber: phone, address });
        renderProfile(updated);
        profileForm.style.display = 'none';
        if (editBtn) editBtn.textContent = 'Profili Redaktə Et';
        API.showNotification('Profile updated successfully!', 'success');
      } catch (err) {
        API.handleAPIError(err);
      } finally {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Save Changes'; }
      }
    });
  }
}

function generateColorFromEmail(email) {
  const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'];
  const hash = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}
