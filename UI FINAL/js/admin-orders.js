// Orders Management Page Logic
let ordersCurrentPage = 1;
let ordersTotalPages = 1;
const ordersPageSize = 10;
let ordersStatusFilter = '';

const ORDER_STATUS_NAMES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

function getOrderStatusName(val) {
  if (typeof val === 'number') return ORDER_STATUS_NAMES[val] || 'Unknown';
  return val || 'Unknown';
}

function getOrderStatusBadge(val) {
  const name = getOrderStatusName(val).toLowerCase();
  const map = { pending: 'badge-pending', processing: 'badge-processing', shipped: 'badge-shipped', delivered: 'badge-delivered', cancelled: 'badge-cancelled' };
  return map[name] || 'badge-pending';
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

document.addEventListener('DOMContentLoaded', function () {
  initAdminPage();

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const txt = this.textContent.trim();
      ordersStatusFilter = txt === 'All Orders' ? '' : txt;
      ordersCurrentPage = 1;
      loadOrders();
    });
  });

  // Search
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(function () {
      ordersCurrentPage = 1;
      loadOrders();
    }, 400));
  }

  loadOrders();
  startAdminOrdersHub();
});

async function loadOrders() {
  const tbody = document.getElementById('orders-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px">Loading...</td></tr>';

  try {
    const searchInput = document.querySelector('.search-box input');
    const searchVal = searchInput ? searchInput.value.trim() : '';
    const filters = {};
    if (searchVal) filters.search = searchVal;
    if (ordersStatusFilter) filters.status = ordersStatusFilter;

    const result = await adminGetOrders(ordersCurrentPage, ordersPageSize, filters);
    const orders = result.data || [];
    ordersTotalPages = result.totalPages || 1;

    updateOrdersPagination(result.totalCount || orders.length);

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--muted-fg)">No orders found</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map((o, index) => {
      const statusName = o.statusName || getOrderStatusName(o.status);
      const badgeClass = getOrderStatusBadge(o.status !== undefined ? o.status : statusName);
      return `
        <tr>
          <td class="td-bold">#${o.id}</td>
          <td>${o.customerEmail || o.userEmail || o.userId || '—'}</td>
          <td class="hide-md td-muted">${formatDate(o.orderDate || o.createdAt)}</td>
          <td class="hide-sm td-muted">${(o.items || []).length || '—'}</td>
          <td class="td-bold">$${parseFloat(o.totalAmount || 0).toFixed(2)}</td>
          <td class="hide-sm"><span class="payment-paid">Paid</span></td>
          <td>
            <select class="form-select" style="height:2rem;font-size:0.75rem;" onchange="updateOrderStatus(${o.id}, this.value)">
              ${ORDER_STATUS_NAMES.map((s, i) => `<option value="${i}" ${(typeof o.status === 'number' ? o.status === i : statusName === s) ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>
          <td style="text-align:right">
            <div class="actions-row">
              <button class="btn-icon" title="View" onclick="viewOrderDetails(${o.id})">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="btn-icon btn-icon-danger" title="Delete" onclick="deleteOrderHandler(${o.id})">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--destructive)">Error: ${e.message}</td></tr>`;
  }
}

function updateOrdersPagination(total) {
  let bar = document.getElementById('orders-page-bar');
  if (!bar) {
    const card = document.querySelector('.card');
    if (card) {
      bar = document.createElement('div');
      bar.id = 'orders-page-bar';
      bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-top:1px solid var(--border);font-size:0.875rem;color:var(--muted-fg);';
      bar.innerHTML = `
        <span id="orders-page-info"></span>
        <div style="display:flex;gap:0.5rem;">
          <button id="orders-prev-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeOrdersPage(-1)">Previous</button>
          <button id="orders-next-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeOrdersPage(1)">Next</button>
        </div>
      `;
      card.appendChild(bar);
    }
  }
  const info = document.getElementById('orders-page-info');
  if (info) info.textContent = `Page ${ordersCurrentPage} of ${ordersTotalPages} (${total} total)`;
  const prev = document.getElementById('orders-prev-btn');
  const next = document.getElementById('orders-next-btn');
  if (prev) prev.disabled = ordersCurrentPage <= 1;
  if (next) next.disabled = ordersCurrentPage >= ordersTotalPages;
}

function changeOrdersPage(dir) {
  const next = ordersCurrentPage + dir;
  if (next < 1 || next > ordersTotalPages) return;
  ordersCurrentPage = next;
  loadOrders();
}

async function updateOrderStatus(orderId, statusValue) {
  try {
    await adminUpdateOrderStatus(orderId, parseInt(statusValue));
    showSuccess('Order status updated');
    loadOrders();
  } catch (e) {
    showAdminToast('Failed to update status: ' + e.message, 'error');
    loadOrders();
  }
}

async function viewOrderDetails(orderId) {
  try {
    const order = await adminGetOrder(orderId);
    const existing = document.getElementById('order-detail-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'order-detail-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;';
    modal.innerHTML = `
      <div style="background:var(--card);border-radius:var(--radius);padding:1.5rem;width:90%;max-width:540px;max-height:85vh;overflow-y:auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
          <h2 style="font-size:1.125rem;font-weight:600;">Order #${order.id}</h2>
          <button onclick="document.getElementById('order-detail-modal').remove()" class="btn-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <p style="font-size:0.875rem;color:var(--muted-fg);margin-bottom:0.5rem;"><strong>Status:</strong> ${order.statusName || getOrderStatusName(order.status)}</p>
        <p style="font-size:0.875rem;color:var(--muted-fg);margin-bottom:0.5rem;"><strong>Date:</strong> ${formatDate(order.orderDate || order.createdAt)}</p>
        <p style="font-size:0.875rem;color:var(--muted-fg);margin-bottom:0.5rem;"><strong>Shipping:</strong> ${order.shippingAddress || '—'}</p>
        <p style="font-size:0.875rem;color:var(--muted-fg);margin-bottom:1rem;"><strong>Phone:</strong> ${order.contactPhone || order.phoneNumber || '—'}</p>
        <div style="border-top:1px solid var(--border);padding-top:1rem;">
          <h3 style="font-size:0.875rem;font-weight:600;margin-bottom:0.75rem;">Items</h3>
          ${(order.items || []).map(item => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--border);">
              <div>
                <div style="font-size:0.875rem;font-weight:500;">${item.productName || item.name || '—'}</div>
                <div style="font-size:0.75rem;color:var(--muted-fg);">Qty: ${item.quantity} &nbsp;&middot;&nbsp; $${parseFloat(item.unitPrice || 0).toFixed(2)} each</div>
              </div>
              <div style="font-size:0.875rem;font-weight:600;">$${parseFloat(item.totalPrice || (item.unitPrice * item.quantity) || 0).toFixed(2)}</div>
            </div>
          `).join('')}
          <div style="display:flex;justify-content:space-between;margin-top:1rem;font-weight:600;">
            <span>Total</span>
            <span>$${parseFloat(order.totalAmount || 0).toFixed(2)}</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', function(e) { if (e.target === modal) modal.remove(); });
  } catch (e) {
    showAdminToast('Failed to load order: ' + e.message, 'error');
  }
}

function startAdminOrdersHub() {
  if (typeof signalR === 'undefined') return;

  const token = localStorage.getItem('authToken');
  if (!token) return;

  const connection = new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5000/hubs/orders', {
      accessTokenFactory: () => token
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  connection.on('NewOrderCreated', function (data) {
    showAdminToast(`New order #${data.orderId} — $${parseFloat(data.totalAmount || 0).toFixed(2)}`, 'info');
    if (ordersCurrentPage === 1 && !ordersStatusFilter) {
      loadOrders();
    }
  });

  connection.on('AdminOrderUpdated', function (data) {
    updateAdminOrderStatusInDOM(data.orderId, data.status);
  });

  connection.start().catch(function (err) {
    console.warn('Admin SignalR connection failed:', err.message);
  });
}

function updateAdminOrderStatusInDOM(orderId, statusStr) {
  const select = document.querySelector(`tr td select[onchange="updateOrderStatus(${orderId}, this.value)"]`);
  if (!select) return;

  const statusIndex = ORDER_STATUS_NAMES.indexOf(statusStr);
  if (statusIndex !== -1) select.value = String(statusIndex);

  const row = select.closest('tr');
  if (row) {
    row.style.transition = 'background 0.4s';
    row.style.background = 'rgba(16,185,129,0.08)';
    setTimeout(function () { row.style.background = ''; }, 1500);
  }
}

async function deleteOrderHandler(orderId) {
  const confirmed = await adminConfirm('Delete Order', 'Delete this order? This cannot be undone.', 'Delete');
  if (!confirmed) return;
  try {
    await adminDeleteOrder(orderId);
    showSuccess('Order deleted');
    if (ordersCurrentPage > 1 && document.querySelectorAll('#orders-table-body tr').length === 1) {
      ordersCurrentPage--;
    }
    loadOrders();
  } catch (e) {
    showAdminToast('Failed to delete order: ' + e.message, 'error');
  }
}
