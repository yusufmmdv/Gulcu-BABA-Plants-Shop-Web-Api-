// Dashboard Page Logic
document.addEventListener('DOMContentLoaded', async function() {
  initAdminPage();
  await loadDashboardData();
});

// Load all dashboard data
async function loadDashboardData() {
  try {
    // Load statistics
    await loadStats();
    
    // Load recent orders
    await loadRecentOrders();
    
    // Load top products
    await loadTopProducts();
    
    // Load sales chart
    await loadSalesChart();
  } catch (error) {
    showError('Failed to load dashboard data: ' + error.message);
  }
}

// Load dashboard statistics
async function loadStats() {
  try {
    const stats = await adminGetDashboardStats();
    
    // Update stat cards
    document.querySelector('.stat-card:nth-child(1) .stat-value').textContent = 
      formatCurrency(stats.totalRevenue || 0);
    document.querySelector('.stat-card:nth-child(2) .stat-value').textContent = 
      formatNumber(stats.totalOrders || 0);
    document.querySelector('.stat-card:nth-child(3) .stat-value').textContent = 
      formatNumber(stats.totalCustomers || 0);
    document.querySelector('.stat-card:nth-child(4) .stat-value').textContent = 
      formatNumber(stats.totalProducts || 0);
    
    // Update percentages
    const percentageElements = document.querySelectorAll('.stat-change');
    if (stats.revenueChange) {
      percentageElements[0].textContent = `${stats.revenueChange > 0 ? '+' : ''}${stats.revenueChange}%`;
      percentageElements[0].className = stats.revenueChange >= 0 ? 'stat-change stat-up' : 'stat-change stat-down';
    }
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

// Load recent orders
async function loadRecentOrders() {
  try {
    const response = await adminGetOrders(1, 5);
    const orders = response.data || response;
    
    const tbody = document.querySelector('.recent-orders tbody');
    if (!tbody) return;
    
    if (!orders || orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No recent orders</td></tr>';
      return;
    }
    
    tbody.innerHTML = orders.map(order => `
      <tr>
        <td>#${order.id}</td>
        <td>${order.customerName || 'Unknown'}</td>
        <td>${formatCurrency(order.total)}</td>
        <td><span class="badge ${getStatusBadgeClass(order.status)}">${order.status}</span></td>
        <td>${formatDate(order.createdAt)}</td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Failed to load recent orders:', error);
  }
}

// Load top selling products
async function loadTopProducts() {
  try {
    const products = await adminGetTopProducts(5);
    
    const container = document.querySelector('.top-products-list');
    if (!container) return;
    
    if (!products || products.length === 0) {
      container.innerHTML = '<p>No product data available</p>';
      return;
    }
    
    container.innerHTML = products.map(product => `
      <div class="product-item">
        <img src="${product.imageUrl || 'https://via.placeholder.com/60'}" alt="${product.name}">
        <div class="product-info">
          <h4>${product.name}</h4>
          <p>${product.soldCount || 0} sold</p>
        </div>
        <div class="product-price">${formatCurrency(product.price)}</div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Failed to load top products:', error);
  }
}

// Load sales chart data
async function loadSalesChart() {
  try {
    const chartData = await adminGetSalesChart(7);
    
    // If you have Chart.js installed, render the chart
    // Otherwise, this will just log the data
    console.log('Sales chart data:', chartData);
    
    // TODO: Implement chart rendering with Chart.js or similar library
  } catch (error) {
    console.error('Failed to load sales chart:', error);
  }
}

// Helper function to get status badge class
function getStatusBadgeClass(status) {
  const statusMap = {
    'pending': 'badge-warning',
    'processing': 'badge-info',
    'shipped': 'badge-primary',
    'delivered': 'badge-success',
    'cancelled': 'badge-danger'
  };
  return statusMap[status?.toLowerCase()] || 'badge-secondary';
}
