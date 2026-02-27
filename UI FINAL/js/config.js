// API Configuration
// Bu faylı backend-ə qoşulmaq üçün dəyişdir

// ========== API SETTINGS ==========

// Production environment
const ENVIRONMENTS = {
  development: {
    apiUrl: 'https://localhost:5001/api',
    timeout: 10000,
    debug: true
  },
  production: {
    apiUrl: 'https://your-api-domain.com/api',
    timeout: 5000,
    debug: false
  },
  staging: {
    apiUrl: 'https://staging-api.your-domain.com/api',
    timeout: 8000,
    debug: true
  }
};

// Mevcut environment seç
const CURRENT_ENV = 'development'; // 'development', 'production', 'staging'

const CONFIG = ENVIRONMENTS[CURRENT_ENV];

// ========== API CONFIGURATION ==========
const API_CONFIG = {
  baseUrl: CONFIG.apiUrl,
  timeout: CONFIG.timeout,
  debug: CONFIG.debug,
  
  // Endpoints
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      profile: '/auth/profile',
      logout: '/auth/logout',
      verifyToken: '/auth/verify'
    },
    products: {
      list: '/products',
      search: '/products/search',
      detail: (id) => `/products/${id}`,
      categories: '/products/categories'
    },
    cart: {
      get: '/cart',
      add: '/cart',
      update: (id) => `/cart/${id}`,
      remove: (id) => `/cart/${id}`,
      clear: '/cart'
    },
    orders: {
      list: '/orders',
      detail: (id) => `/orders/${id}`,
      create: '/orders',
      cancel: (id) => `/orders/${id}/cancel`
    },
    wishlist: {
      get: '/wishlist',
      add: '/wishlist',
      remove: (id) => `/wishlist/${id}`
    },
    contact: {
      send: '/contact'
    }
  },
  
  // HTTP Headers
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  
  // Retry settings
  retry: {
    maxAttempts: 3,
    delayMs: 1000
  },
  
  // Cache settings
  cache: {
    enabled: true,
    ttl: 5 * 60 * 1000 // 5 minutes
  }
};

// ========== UI CONFIGURATION ==========
const UI_CONFIG = {
  // Notification settings
  notification: {
    duration: 3000, // milliseconds
    position: 'top-right', // 'top-left', 'top-right', 'bottom-left', 'bottom-right'
    maxVisible: 3
  },
  
  // Pagination
  pagination: {
    itemsPerPage: 12,
    maxPages: 5
  },
  
  // Form settings
  form: {
    debounceDelay: 300, // for search input
    validationDelay: 100
  }
};

// ========== FEATURE FLAGS ==========
const FEATURES = {
  enableCartPersistence: true,
  enableWishlistSync: true,
  enableOfflineMode: false,
  enablePaymentGateway: false,
  enableRecommendations: true,
  enableReviews: true,
  enableLiveChat: false
};

// ========== LOCAL STORAGE KEYS ==========
const STORAGE_KEYS = {
  authToken: 'verdant_auth_token',
  refreshToken: 'verdant_refresh_token',
  userData: 'verdant_user_data',
  cart: 'verdant_cart',
  wishlist: 'verdant_wishlist',
  preferences: 'verdant_preferences',
  theme: 'verdant_theme'
};

// ========== ERROR MESSAGES ==========
const ERROR_MESSAGES = {
  network: 'Şəbəkə xətası. Lütfən bağlantınızı yoxlayın.',
  timeout: 'Sorğu vaxt sınırına çatdı. Lütfən təkrar cəhd edin.',
  unauthorized: 'Yenidən daxil olmalısız.',
  forbidden: 'Bu əməliyyata icazəniz yoxdur.',
  notFound: 'Axtarılan məhsul tapılmadı.',
  serverError: 'Serverdə xəta baş verdi. Lütfən sonra cəhd edin.',
  validationError: 'Lütfən məlumatlarınızı yoxlayın.',
  unknown: 'Bilinməyən xəta baş verdi.'
};

// ========== SUCCESS MESSAGES ==========
const SUCCESS_MESSAGES = {
  loginSuccess: 'Uğurla daxil oldunuz!',
  logoutSuccess: 'Çıxdınız.',
  profileUpdated: 'Profil uğurla yeniləndi!',
  productAdded: 'Məhsul səbətə əlavə edildi!',
  productRemoved: 'Məhsul səbətdən çıxarıldı.',
  wishlistAdded: 'Məhsul buraya əlavə edildi!',
  wishlistRemoved: 'Məhsul buradan çıxarıldı.',
  orderCreated: 'Sifariş yaradıldı!',
  messageSent: 'Mesajınız göndərildi!'
};

// ========== VALIDATION RULES ==========
const VALIDATION_RULES = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  password: {
    minLength: 6,
    requireUppercase: true,
    requireNumbers: true,
    requireSpecialChar: false
  },
  phone: /^(\+994|0)[0-9]{9,10}$/,
  zipCode: /^[0-9]{4,5}$/
};

// ========== API RATE LIMITING ==========
const RATE_LIMIT = {
  enabled: true,
  requestsPerMinute: 60,
  requestsPerHour: 1000
};

// ========== HELPER FUNCTIONS ==========

/**
 * Get full API endpoint URL
 */
function getApiUrl(endpoint) {
  return `${API_CONFIG.baseUrl}${endpoint}`;
}

/**
 * Get error message by code
 */
function getErrorMessage(code) {
  return ERROR_MESSAGES[code] || ERROR_MESSAGES.unknown;
}

/**
 * Get success message by code
 */
function getSuccessMessage(code) {
  return SUCCESS_MESSAGES[code] || 'Uğurlu!';
}

/**
 * Check if running in development
 */
function isDevelopment() {
  return CURRENT_ENV === 'development';
}

/**
 * Log if debug enabled
 */
function debugLog(...args) {
  if (API_CONFIG.debug) {
    console.log('[VERDANT DEBUG]', ...args);
  }
}

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CONFIG,
    API_CONFIG,
    UI_CONFIG,
    FEATURES,
    STORAGE_KEYS,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    VALIDATION_RULES,
    RATE_LIMIT,
    getApiUrl,
    getErrorMessage,
    getSuccessMessage,
    isDevelopment,
    debugLog
  };
}
