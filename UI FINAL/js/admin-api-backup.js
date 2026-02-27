// Admin API Functions
// Requires api.js to be loaded first

// ==================== PRODUCTS MANAGEMENT ====================

// Get all products with pagination and filters
async function adminGetProducts(page = 1, limit = 10, filters = {}) {
  const params = new URLSearchParams({
    page,
    limit,
    ...filters
  });
  return apiCall(`/admin/products?${params}`);
}

// Get single product by ID
async function adminGetProduct(productId) {
  return apiCall(`/admin/products/${productId}`);
}

// Create new product
async function adminCreateProduct(productData) {
  return apiCall('/admin/products', 'POST', productData);
}

// Update product
async function adminUpdateProduct(productId, productData) {
  return apiCall(`/admin/products/${productId}`, 'PUT', productData);
}

// Delete product
async function adminDeleteProduct(productId) {
  return apiCall(`/admin/products/${productId}`, 'DELETE');
}

// Upload product image
async function adminUploadProductImage(productId, imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}/image`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  
  if (!response.ok) {
    throw new Error('Image upload failed');
  }
  
  return response.json();
}

// ==================== ORDERS MANAGEMENT ====================

// Get all orders
async function adminGetOrders(page = 1, limit = 10, status = null) {
  const params = new URLSearchParams({ page, limit });
  if (status) params.append('status', status);
  return apiCall(`/admin/orders?${params}`);
}

// Get single order
async function adminGetOrder(orderId) {
  return apiCall(`/admin/orders/${orderId}`);
}

// Update order status
async function adminUpdateOrderStatus(orderId, status) {
  return apiCall(`/admin/orders/${orderId}/status`, 'PUT', { status });
}

// Delete order
async function adminDeleteOrder(orderId) {
  return apiCall(`/admin/orders/${orderId}`, 'DELETE');
}

// Get order statistics
async function adminGetOrderStats(startDate = null, endDate = null) {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  return apiCall(`/admin/orders/stats?${params}`);
}

// ==================== USERS MANAGEMENT ====================

// Get all users
async function adminGetUsers(page = 1, limit = 10, role = null) {
  const params = new URLSearchParams({ page, limit });
  if (role) params.append('role', role);
  return apiCall(`/admin/users?${params}`);
}

// Get single user
async function adminGetUser(userId) {
  return apiCall(`/admin/users/${userId}`);
}

// Create user
async function adminCreateUser(userData) {
  return apiCall('/admin/users', 'POST', userData);
}

// Update user
async function adminUpdateUser(userId, userData) {
  return apiCall(`/admin/users/${userId}`, 'PUT', userData);
}

// Delete user
async function adminDeleteUser(userId) {
  return apiCall(`/admin/users/${userId}`, 'DELETE');
}

// Change user role
async function adminChangeUserRole(userId, role) {
  return apiCall(`/admin/users/${userId}/role`, 'PUT', { role });
}

// Ban/Unban user
async function adminToggleUserBan(userId, banned) {
  return apiCall(`/admin/users/${userId}/ban`, 'PUT', { banned });
}

// ==================== BLOG MANAGEMENT ====================

// Get all blog posts
async function adminGetBlogPosts(page = 1, limit = 10, status = null) {
  const params = new URLSearchParams({ page, limit });
  if (status) params.append('status', status);
  return apiCall(`/admin/blog?${params}`);
}

// Get single blog post
async function adminGetBlogPost(postId) {
  return apiCall(`/admin/blog/${postId}`);
}

// Create blog post
async function adminCreateBlogPost(postData) {
  return apiCall('/admin/blog', 'POST', postData);
}

// Update blog post
async function adminUpdateBlogPost(postId, postData) {
  return apiCall(`/admin/blog/${postId}`, 'PUT', postData);
}

// Delete blog post
async function adminDeleteBlogPost(postId) {
  return apiCall(`/admin/blog/${postId}`, 'DELETE');
}

// Upload blog post image
async function adminUploadBlogImage(postId, imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/admin/blog/${postId}/image`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  
  if (!response.ok) {
    throw new Error('Image upload failed');
  }
  
  return response.json();
}

// ==================== DASHBOARD STATISTICS ====================

// Get dashboard overview stats
async function adminGetDashboardStats() {
  return apiCall('/admin/dashboard/stats');
}

// Get revenue statistics
async function adminGetRevenueStats(period = 'month') {
  return apiCall(`/admin/dashboard/revenue?period=${period}`);
}

// Get sales chart data
async function adminGetSalesChart(days = 7) {
  return apiCall(`/admin/dashboard/sales-chart?days=${days}`);
}

// Get top selling products
async function adminGetTopProducts(limit = 5) {
  return apiCall(`/admin/dashboard/top-products?limit=${limit}`);
}

// ==================== SETTINGS MANAGEMENT ====================

// Get store settings
async function adminGetSettings() {
  return apiCall('/admin/settings');
}

// Update store settings
async function adminUpdateSettings(settings) {
  return apiCall('/admin/settings', 'PUT', settings);
}

// ==================== CATEGORIES MANAGEMENT ====================

// Get all categories
async function adminGetCategories() {
  return apiCall('/admin/categories');
}

// Create category
async function adminCreateCategory(categoryData) {
  return apiCall('/admin/categories', 'POST', categoryData);
}

// Update category
async function adminUpdateCategory(categoryId, categoryData) {
  return apiCall(`/admin/categories/${categoryId}`, 'PUT', categoryData);
}

// Delete category
async function adminDeleteCategory(categoryId) {
  return apiCall(`/admin/categories/${categoryId}`, 'DELETE');
}

// ==================== HELPER FUNCTIONS ====================

// Show loading state
function showLoading(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = '<div class="loading-spinner">Loading...</div>';
  }
}

// Show error message
function showError(message, elementId = null) {
  if (elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = `<div class="error-message">${message}</div>`;
    }
  } else {
    alert(`Error: ${message}`);
  }
  console.error('Admin Error:', message);
}

// Show success message
function showSuccess(message) {
  // You can implement toast notification here
  alert(message);
}

// Confirm delete action
function confirmDelete(itemName) {
  return confirm(`Are you sure you want to delete ${itemName}? This action cannot be undone.`);
}

// Format date for display
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Format number with commas
function formatNumber(number) {
  return new Intl.NumberFormat('en-US').format(number);
}

// Debounce function for search
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Check if user is admin
function checkAdminAccess() {
  const token = getAuthToken();
  if (!token) {
    window.location.href = '../login.html';
    return false;
  }
  return true;
}

// Initialize admin page
function initAdminPage() {
  checkAdminAccess();
  
  // Add global error handler
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled error:', event.reason);
    if (event.reason instanceof APIError && event.reason.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '../login.html';
    }
  });
}

// Export functions if using modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Products
    adminGetProducts,
    adminGetProduct,
    adminCreateProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminUploadProductImage,
    
    // Orders
    adminGetOrders,
    adminGetOrder,
    adminUpdateOrderStatus,
    adminDeleteOrder,
    adminGetOrderStats,
    
    // Users
    adminGetUsers,
    adminGetUser,
    adminCreateUser,
    adminUpdateUser,
    adminDeleteUser,
    adminChangeUserRole,
    adminToggleUserBan,
    
    // Blog
    adminGetBlogPosts,
    adminGetBlogPost,
    adminCreateBlogPost,
    adminUpdateBlogPost,
    adminDeleteBlogPost,
    adminUploadBlogImage,
    
    // Dashboard
    adminGetDashboardStats,
    adminGetRevenueStats,
    adminGetSalesChart,
    adminGetTopProducts,
    
    // Settings
    adminGetSettings,
    adminUpdateSettings,
    
    // Categories
    adminGetCategories,
    adminCreateCategory,
    adminUpdateCategory,
    adminDeleteCategory,
    
    // Helpers
    showLoading,
    showError,
    showSuccess,
    confirmDelete,
    formatDate,
    formatCurrency,
    formatNumber,
    checkAdminAccess,
    initAdminPage
  };
}
