// ==================== ADMIN API - UPDATED FOR PLANTSSHOP ====================
// This file contains all admin-specific API calls
// Requires api.js and config.js to be loaded first

// ==================== PRODUCTS MANAGEMENT ====================

/**
 * Get all products with pagination and filters
 */
async function adminGetProducts(page = 1, pageSize = 10, filters = {}) {
  try {
    const params = new URLSearchParams({
      pageNumber: page,
      pageSize: pageSize,
      ...filters
    });
    
    // Use /products/paged endpoint
    const response = await apiCall(`/products/paged?${params}`);
    return {
      data: response.items || response.data || response,
      totalPages: response.totalPages || 1,
      totalCount: response.totalCount || 0,
      currentPage: response.pageNumber || page
    };
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

/**
 * Get single product by ID
 */
async function adminGetProduct(productId) {
  return apiCall(`/products/${productId}`);
}

/**
 * Create new product
 */
async function adminCreateProduct(productData) {
  return apiCall('/products', 'POST', productData);
}

/**
 * Update product
 */
async function adminUpdateProduct(productId, productData) {
  return apiCall(`/products/${productId}`, 'PUT', productData);
}

/**
 * Delete product
 */
async function adminDeleteProduct(productId) {
  return apiCall(`/products/${productId}`, 'DELETE');
}

// ==================== CATEGORIES MANAGEMENT ====================

/**
 * Get all categories
 */
async function adminGetCategories() {
  return apiCall('/categories');
}

/**
 * Get single category by ID
 */
async function adminGetCategory(categoryId) {
  return apiCall(`/categories/${categoryId}`);
}

/**
 * Create new category
 */
async function adminCreateCategory(categoryData) {
  return apiCall('/categories', 'POST', categoryData);
}

/**
 * Update category
 */
async function adminUpdateCategory(categoryId, categoryData) {
  return apiCall(`/categories/${categoryId}`, 'PUT', categoryData);
}

/**
 * Delete category
 */
async function adminDeleteCategory(categoryId) {
  return apiCall(`/categories/${categoryId}`, 'DELETE');
}

// ==================== ORDERS MANAGEMENT ====================

/**
 * Get all orders (Admin only)
 */
async function adminGetOrders() {
  return apiCall('/orders');
}

/**
 * Get single order by ID
 */
async function adminGetOrder(orderId) {
  return apiCall(`/orders/${orderId}`);
}

/**
 * Update order status
 */
async function adminUpdateOrderStatus(orderId, status) {
  return apiCall(`/orders/${orderId}/status`, 'PUT', { status });
}

/**
 * Get order statistics (if implemented)
 */
async function adminGetOrderStats() {
  // This would need to be implemented in backend
  // For now, calculate from orders
  try {
    const orders = await adminGetOrders();
    return calculateOrderStats(orders);
  } catch (error) {
    console.error('Error getting order stats:', error);
    return {
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      completedOrders: 0
    };
  }
}

/**
 * Calculate order statistics from orders array
 */
function calculateOrderStats(orders) {
  if (!orders || !Array.isArray(orders)) {
    return {
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      completedOrders: 0,
      processingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0
    };
  }

  const stats = {
    totalOrders: orders.length,
    totalRevenue: 0,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    completedOrders: 0
  };

  orders.forEach(order => {
    stats.totalRevenue += order.totalAmount || 0;
    
    switch(order.status) {
      case 0: // Pending
        stats.pendingOrders++;
        break;
      case 1: // Processing
        stats.processingOrders++;
        break;
      case 2: // Shipped
        stats.shippedOrders++;
        break;
      case 3: // Delivered
        stats.deliveredOrders++;
        stats.completedOrders++;
        break;
      case 4: // Cancelled
        stats.cancelledOrders++;
        break;
    }
  });

  return stats;
}

// ==================== CONTACT MESSAGES ====================

/**
 * Get all contact messages
 */
async function adminGetContactMessages() {
  return apiCall('/contact');
}

/**
 * Mark message as read
 */
async function adminMarkMessageAsRead(messageId) {
  return apiCall(`/contact/${messageId}/read`, 'PUT');
}

// ==================== WISHLIST (for viewing user wishlists) ====================

/**
 * Get user's wishlist (requires user ID)
 */
async function adminGetUserWishlist(userId) {
  // This would need authentication as that user or admin endpoint
  return apiCall('/wishlist');
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Format product data for API
 */
function formatProductForApi(productData) {
  return {
    name: productData.name,
    description: productData.description || '',
    price: parseFloat(productData.price),
    categoryId: parseInt(productData.categoryId),
    imageUrl: productData.imageUrl || '',
    stock: parseInt(productData.stock) || 0,
    isActive: productData.isActive !== false // default true
  };
}

/**
 * Format category data for API
 */
function formatCategoryForApi(categoryData) {
  return {
    name: categoryData.name,
    description: categoryData.description || ''
  };
}

/**
 * Format order status for API
 */
function formatOrderStatus(status) {
  // Map string status to enum values
  const statusMap = {
    'Pending': 0,
    'Processing': 1,
    'Shipped': 2,
    'Delivered': 3,
    'Cancelled': 4
  };
  
  return typeof status === 'number' ? status : (statusMap[status] || 0);
}

/**
 * Get order status name from enum value
 */
function getOrderStatusName(statusValue) {
  const statusNames = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  return statusNames[statusValue] || 'Unknown';
}

/**
 * Validate product data before sending to API
 */
function validateProductData(productData) {
  const errors = [];
  
  if (!productData.name || productData.name.trim().length === 0) {
    errors.push('Product name is required');
  }
  
  if (!productData.price || isNaN(productData.price) || productData.price <= 0) {
    errors.push('Valid price is required');
  }
  
  if (!productData.categoryId || isNaN(productData.categoryId)) {
    errors.push('Category is required');
  }
  
  if (productData.stock && (isNaN(productData.stock) || productData.stock < 0)) {
    errors.push('Stock must be a positive number');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Validate category data before sending to API
 */
function validateCategoryData(categoryData) {
  const errors = [];
  
  if (!categoryData.name || categoryData.name.trim().length === 0) {
    errors.push('Category name is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

// ==================== DASHBOARD STATS ====================

/**
 * Get dashboard statistics
 */
async function adminGetDashboardStats() {
  try {
    const [products, orders, categories, messages] = await Promise.all([
      apiCall('/products').catch(() => []),
      apiCall('/orders').catch(() => []),
      apiCall('/categories').catch(() => []),
      apiCall('/contact').catch(() => [])
    ]);

    const orderStats = calculateOrderStats(orders);

    return {
      totalProducts: products.length || 0,
      totalCategories: categories.length || 0,
      totalOrders: orderStats.totalOrders,
      totalRevenue: orderStats.totalRevenue,
      pendingOrders: orderStats.pendingOrders,
      completedOrders: orderStats.completedOrders,
      unreadMessages: messages.filter(m => !m.isRead).length || 0,
      recentOrders: orders.slice(0, 5),
      lowStockProducts: products.filter(p => p.stock < 10).length || 0
    };
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    return {
      totalProducts: 0,
      totalCategories: 0,
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      completedOrders: 0,
      unreadMessages: 0,
      recentOrders: [],
      lowStockProducts: 0
    };
  }
}

// ==================== BLOG MANAGEMENT (PLACEHOLDER) ====================
// Note: Blog functionality is not implemented in backend yet

async function adminGetBlogs() {
  console.warn('Blog functionality not implemented in backend');
  return [];
}

async function adminCreateBlog(blogData) {
  console.warn('Blog functionality not implemented in backend');
  throw new Error('Blog functionality not available');
}

async function adminUpdateBlog(blogId, blogData) {
  console.warn('Blog functionality not implemented in backend');
  throw new Error('Blog functionality not available');
}

async function adminDeleteBlog(blogId) {
  console.warn('Blog functionality not implemented in backend');
  throw new Error('Blog functionality not available');
}

// Export functions if using modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    adminGetProducts,
    adminGetProduct,
    adminCreateProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminGetCategories,
    adminGetCategory,
    adminCreateCategory,
    adminUpdateCategory,
    adminDeleteCategory,
    adminGetOrders,
    adminGetOrder,
    adminUpdateOrderStatus,
    adminGetOrderStats,
    adminGetContactMessages,
    adminMarkMessageAsRead,
    adminGetDashboardStats,
    formatProductForApi,
    formatCategoryForApi,
    validateProductData,
    validateCategoryData,
    getOrderStatusName,
    formatOrderStatus
  };
}
