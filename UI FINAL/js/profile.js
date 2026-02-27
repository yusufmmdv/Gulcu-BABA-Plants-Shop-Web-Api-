// Profile Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('authToken');

  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  loadProfile();
  await loadOrders();
  setupEventListeners();
});

function loadProfile() {
  const userData = API.getUserData();
  if (!userData) return;

  const profileName = document.querySelector('[data-profile-name]');
  const profileEmail = document.querySelector('[data-profile-email]');
  const profileAvatar = document.querySelector('.profile-avatar');

  if (profileName) profileName.textContent = userData.name || userData.email || 'User';
  if (profileEmail) profileEmail.textContent = userData.email || '';
  if (profileAvatar) {
    const initial = (userData.name || userData.email || 'U').charAt(0).toUpperCase();
    profileAvatar.textContent = initial;
    profileAvatar.style.backgroundColor = generateColorFromEmail(userData.email || '');
  }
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

  ordersContainer.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-header">
        <span>Order #${order.id}</span>
        <span class="order-status status-${(order.status || '').toLowerCase()}">${order.status || 'Pending'}</span>
      </div>
      <div class="order-details">
        <p><strong>Date:</strong> ${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</p>
        <p><strong>Total:</strong> $${order.totalAmount != null ? order.totalAmount.toFixed(2) : '0.00'}</p>
        <p><strong>Address:</strong> ${order.shippingAddress || 'N/A'}</p>
      </div>
      <button class="btn btn-small" onclick="viewOrderDetails('${order.id}')">View Details</button>
    </div>
  `).join('');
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
              <p>Qty: ${item.quantity} | $${((item.price || item.priceAtOrder || 0) * item.quantity).toFixed(2)}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <p><strong>Total:</strong> $${order.totalAmount != null ? order.totalAmount.toFixed(2) : '0.00'}</p>
      <p><strong>Status:</strong> ${order.status}</p>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
}

function setupEventListeners() {
  const logoutBtn = document.querySelector('[data-logout-btn]');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      API.clearAuth();
      window.location.href = 'login.html';
    });
  }
}

function generateColorFromEmail(email) {
  const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'];
  const hash = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}
