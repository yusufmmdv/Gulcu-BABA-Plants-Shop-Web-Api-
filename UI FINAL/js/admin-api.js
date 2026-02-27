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

/** Upload product image */
async function adminUploadProductImage(productId, file) {
  const formData = new FormData();
  formData.append('file', file);

  const token = localStorage.getItem('authToken');

  const response = await fetch(`${API_CONFIG.baseURL}/products/${productId}/image`, {
    method: 'POST',
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
      // Content-Type ?? ?????? — browser ??? ????????? multipart/form-data
    },
    body: formData
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Image upload failed');
  }

  return response.json();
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
async function adminGetOrders(page = 1, pageSize = 10, filters = {}) {
  try {
    const response = await apiCall('/orders/all');
    let orders = Array.isArray(response) ? response : (response.items || response.data || []);

    if (filters && filters.search) {
      const q = filters.search.toLowerCase();
      orders = orders.filter(o =>
        String(o.id).includes(q) ||
        (o.customerName && o.customerName.toLowerCase().includes(q))
      );
    }

    if (filters && filters.status) {
      orders = orders.filter(o => o.status === filters.status);
    }

    const start = (page - 1) * pageSize;
    return {
      data: orders.slice(start, start + pageSize),
      totalPages: Math.ceil(orders.length / pageSize) || 1,
      totalCount: orders.length
    };
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw error;
  }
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
  return apiCall(`/orders/${orderId}/status`, 'PATCH', { status });
}

/**
 * Delete order
 */
async function adminDeleteOrder(orderId) {
  return apiCall(`/orders/${orderId}`, 'DELETE');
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

    const status = typeof order.status === 'string' ? order.status : getOrderStatusName(order.status);
    switch (status) {
      case 'Pending':    stats.pendingOrders++;    break;
      case 'Processing': stats.processingOrders++; break;
      case 'Shipped':    stats.shippedOrders++;    break;
      case 'Delivered':  stats.deliveredOrders++; stats.completedOrders++; break;
      case 'Cancelled':  stats.cancelledOrders++;  break;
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
  return apiCall(`/contact/${messageId}/mark-read`, 'PATCH');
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
    isActive: productData.isActive !== false,
    careLight: productData.careLight || '',
    careWater: productData.careWater || '',
    careTemperature: productData.careTemperature || '',
    careDifficulty: productData.careDifficulty || '',
    size: productData.size || ''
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
      apiCall('/orders/all').catch(() => []),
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

// ==================== BLOG MANAGEMENT ====================

async function adminGetBlogPosts(page = 1, pageSize = 10) {
  try {
    const response = await apiCall('/blog');
    const posts = Array.isArray(response) ? response : (response.items || response.data || []);
    const start = (page - 1) * pageSize;
    const paginated = posts.slice(start, start + pageSize);
    return {
      data: paginated,
      totalPages: Math.ceil(posts.length / pageSize) || 1,
      totalCount: posts.length
    };
  } catch (error) {
    console.error('Error fetching blogs:', error);
    throw error;
  }
}

async function adminGetBlogPost(blogId) {
  return apiCall(`/blog/${blogId}`);
}

async function adminCreateBlogPost(blogData) {
  return apiCall('/blog', 'POST', blogData);
}

async function adminUpdateBlogPost(blogId, blogData) {
  return apiCall(`/blog/${blogId}`, 'PUT', blogData);
}

async function adminDeleteBlogPost(blogId) {
  return apiCall(`/blog/${blogId}`, 'DELETE');
}

// ==================== USERS MANAGEMENT ====================

async function adminGetUsers(page = 1, pageSize = 10, filters = {}) {
  try {
    const response = await apiCall('/auth/users');
    let users = Array.isArray(response) ? response : [];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      users = users.filter(u =>
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.firstName && u.firstName.toLowerCase().includes(q)) ||
        (u.lastName && u.lastName.toLowerCase().includes(q))
      );
    }

    if (filters.role) {
      if (filters.role === 'admin') users = users.filter(u => u.roles && u.roles.includes('Admin'));
      else if (filters.role === 'user') users = users.filter(u => !u.roles || !u.roles.includes('Admin'));
    }

    const start = (page - 1) * pageSize;
    return {
      data: users.slice(start, start + pageSize).map(u => ({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        phoneNumber: u.phoneNumber,
        address: u.address,
        createdAt: u.createdAt,
        emailConfirmed: u.emailConfirmed,
        role: u.roles && u.roles.includes('Admin') ? 'Admin' : 'User',
        roles: u.roles
      })),
      totalPages: Math.ceil(users.length / pageSize) || 1,
      totalCount: users.length
    };
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

async function adminChangeUserRole(userId, newRole) {
  // Role change not supported via current API — show message
  throw new Error('Role change not supported via API');
}

async function adminDeleteUser(userId) {
  throw new Error('User deletion not supported via API');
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
    formatOrderStatus,
    adminGetBlogPosts,
    adminGetBlogPost,
    adminCreateBlogPost,
    adminUpdateBlogPost,
    adminDeleteBlogPost,
    adminGetUsers,
    adminChangeUserRole,
    adminDeleteUser
  };
}
