// Orders Management Page Logic
let currentPage = 1;
let totalPages = 1;
const itemsPerPage = 10;
let currentFilter = null;

document.addEventListener('DOMContentLoaded', function() {
  initAdminPage();
  loadOrders();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // Search functionality
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(handleSearch, 500));
  }
  
  // Status filter buttons (if you add them)
  document.querySelectorAll('[data-status-filter]').forEach(btn => {
    btn.addEventListener('click', function() {
      currentFilter = this.dataset.statusFilter;
      currentPage = 1;
      loadOrders();
    });
  });
  
  // Pagination
  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  
  if (prevBtn) prevBtn.addEventListener('click', () => changePage(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => changePage(1));
}

// Load orders from API
async function loadOrders() {
  try {
    showLoading('orders-table-body');
    
    const response = await adminGetOrders(currentPage, itemsPerPage, currentFilter);
    const orders = response.data || response;
    totalPages = response.totalPages || 1;
    
    renderOrders(orders);
    updatePaginationButtons();
  } catch (error) {
    showError('Failed to load orders: ' + error.message, 'orders-table-body');
  }
}

// Render orders table
function renderOrders(orders) {
  const tbody = document.querySelector('tbody');
  if (!tbody) return;
  
  if (!orders || orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">No orders found</td></tr>';
    return;
  }
  
  tbody.innerHTML = orders.map(order => `
    <tr data-order-id="${order.id}">
      <td class="td-bold">#${order.id}</td>
      <td>${order.customerName || 'Unknown'}</td>
      <td class="hide-md">${formatDate(order.createdAt)}</td>
      <td>${formatCurrency(order.total)}</td>
      <td>
        <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
          <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
          <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
          <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
      <td class="td-actions">
        <button class="btn-icon" onclick="viewOrder(${order.id})" aria-label="View">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
        <button class="btn-icon" onclick="deleteOrder(${order.id})" aria-label="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </button>
      </td>
    </tr>
  `).join('');
}

// Update order status
async function updateOrderStatus(orderId, newStatus) {
  try {
    await adminUpdateOrderStatus(orderId, newStatus);
    showSuccess('Order status updated successfully');
  } catch (error) {
    showError('Failed to update order status: ' + error.message);
    loadOrders(); // Reload to reset the select
  }
}

// View order details
function viewOrder(orderId) {
  // You can implement a modal or redirect to order details page
  alert('View order details for Order #' + orderId);
  // window.location.href = `order-details.html?id=${orderId}`;
}

// Delete order
async function deleteOrder(orderId) {
  if (!confirmDelete('Order #' + orderId)) return;
  
  try {
    await adminDeleteOrder(orderId);
    showSuccess('Order deleted successfully');
    loadOrders();
  } catch (error) {
    showError('Failed to delete order: ' + error.message);
  }
}

// Handle search
function handleSearch(event) {
  const query = event.target.value;
  loadOrders({ search: query });
}

// Change page
function changePage(direction) {
  const newPage = currentPage + direction;
  if (newPage < 1 || newPage > totalPages) return;
  
  currentPage = newPage;
  loadOrders();
}

// Update pagination buttons
function updatePaginationButtons() {
  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  const pageNums = document.querySelectorAll('.pagination-num');
  
  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages;
  
  pageNums.forEach((btn, index) => {
    btn.textContent = index + 1;
    btn.classList.toggle('active', index + 1 === currentPage);
  });
}
