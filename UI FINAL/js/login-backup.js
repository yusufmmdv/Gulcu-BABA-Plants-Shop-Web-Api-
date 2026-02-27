// API Configuration
const API_BASE_URL = 'https://localhost:5001/api';

// Create fetch options with CORS headers
function createFetchOptions(method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  return options;
}

// Get auth token from localStorage
function getAuthToken() {
  return localStorage.getItem('authToken');
}

// Set auth token to localStorage
function setAuthToken(token) {
  localStorage.setItem('authToken', token);
}

// Add auth header if token exists
function addAuthHeader(options) {
  const token = getAuthToken();
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }
  return options;
}

// API Error Handler
class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

// Generic API call function
async function apiCall(endpoint, method = 'GET', body = null) {
  try {
    let options = createFetchOptions(method, body);
    options = addAuthHeader(options);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new APIError(
        errorData?.message || `HTTP ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ==================== AUTH ====================
async function login(email, password) {
  const response = await apiCall('/auth/login', 'POST', { email, password });
  const token = response?.token || response?.accessToken || response?.jwt || response?.data?.token;
  if (token) {
    setAuthToken(token);
    return response;
  }

  throw new APIError('Token alınmadı. Backend düzgün cavab vermir.', 401, response);
}

async function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
}

async function getProfile() {
  return apiCall('/auth/profile');
}

async function updateProfile(profileData) {
  return apiCall('/auth/profile', 'PUT', profileData);
}

// ==================== PRODUCTS ====================
async function getProducts(filters = {}) {
  const queryParams = new URLSearchParams(filters).toString();
  const endpoint = queryParams ? `/products?${queryParams}` : '/products';
  return apiCall(endpoint);
}

async function getProduct(id) {
  return apiCall(`/products/${id}`);
}

async function searchProducts(query) {
  return apiCall(`/products/search?q=${encodeURIComponent(query)}`);
}

// ==================== CART ====================
async function getCart() {
  return apiCall('/cart');
}

async function addToCart(productId, quantity = 1) {
  return apiCall('/cart', 'POST', { productId, quantity });
}

async function updateCartItem(productId, quantity) {
  return apiCall(`/cart/${productId}`, 'PUT', { quantity });
}

async function removeFromCart(productId) {
  return apiCall(`/cart/${productId}`, 'DELETE');
}

async function clearCart() {
  return apiCall('/cart', 'DELETE');
}

// ==================== ORDERS ====================
async function getOrders() {
  return apiCall('/orders');
}

async function getOrder(id) {
  return apiCall(`/orders/${id}`);
}

async function createOrder(orderData) {
  return apiCall('/orders', 'POST', orderData);
}

// ==================== WISHLIST ====================
async function getWishlist() {
  return apiCall('/wishlist');
}

async function addToWishlist(productId) {
  return apiCall('/wishlist', 'POST', { productId });
}

async function removeFromWishlist(productId) {
  return apiCall(`/wishlist/${productId}`, 'DELETE');
}

// ==================== CONTACT ====================
async function sendContactMessage(formData) {
  return apiCall('/contact', 'POST', formData);
}

// ==================== UTILITY FUNCTIONS ====================
function showNotification(message, type = 'info') {
  // toast or alert
  const bgColor = {
    success: '#10b981',
    error: '#ef4444',
    info: '#3b82f6',
    warning: '#f59e0b'
  }[type] || '#3b82f6';

  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    z-index: 9999;
    animation: slideIn 0.3s ease-in;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => notification.remove(), 3000);
}

function handleAPIError(error) {
  console.error('Error:', error);
  if (error instanceof APIError) {
    if (error.status === 401) {
      logout();
      window.location.href = 'login.html';
    } else if (error.status === 403) {
      showNotification('Sizin bu əməliyyatı etmək icazəniz yoxdur', 'error');
    } else {
      showNotification(error.message, 'error');
    }
  } else {
    showNotification('Bir xəta baş verdi. Lütfən təkrar cəhd edin.', 'error');
  }
}

// Export functions
window.API = {
  // Auth
  login,
  logout,
  getProfile,
  updateProfile,
  getAuthToken,
  setAuthToken,
  // Products
  getProducts,
  getProduct,
  searchProducts,
  // Cart
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  // Orders
  getOrders,
  getOrder,
  createOrder,
  // Wishlist
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  // Contact
  sendContactMessage,
  // Utilities
  showNotification,
  handleAPIError,
  apiCall,
};

