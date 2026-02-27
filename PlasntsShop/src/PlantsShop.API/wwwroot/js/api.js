// PlantsShop API Configuration
const API_CONFIG = {
    // ?????? ???????????? backend API ?????????? ?? ????, ?????? ?????? ????
    baseURL: 'https://localhost:5001/api',
    timeout: 10000
};

// API Helper Functions
const API = {
    // ???????? ????? ?? localStorage
    getToken() {
        return localStorage.getItem('authToken');
    },

    // ????????? ?????
    setToken(token) {
        localStorage.setItem('authToken', token);
    },

    // ???????? ?????? ????????????
    getUserData() {
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    },

    // ????????? ?????? ????????????
    setUserData(data) {
        localStorage.setItem('userData', JSON.stringify(data));
    },

    // ??????? ??? ?????? ???????????
    clearAuth() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
    },

    // ????????? ???????????
    isAuthenticated() {
        return !!this.getToken();
    },

    // ????????? ???????? ?? ???????????? ???????
    isAdmin() {
        const userData = this.getUserData();
        return userData && userData.roles && userData.roles.includes('Admin');
    },

    // ??????? ????? ??? ????????
    async request(endpoint, options = {}) {
        const url = `${API_CONFIG.baseURL}${endpoint}`;
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // ????????? ????? ???? ????
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers,
            timeout: API_CONFIG.timeout
        };

        try {
            const response = await fetch(url, config);
            
            // ???? 401 - ????? ??????????, ??????? ? ?????????? ?? ?????
            if (response.status === 401) {
                this.clearAuth();
                if (window.location.pathname !== '/login.html') {
                    window.location.href = '/login.html';
                }
                throw new Error('Unauthorized - please login');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    },

    // AUTH ENDPOINTS
    async login(email, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        // ????????? ????? ? ?????? ????????????
        this.setToken(response.token);
        this.setUserData({
            email: response.email,
            roles: response.roles,
            expireAt: response.expireAt
        });

        return response;
    },

    async register(email, password) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        // ????? ??????????? ????? ????????? ?????
        this.setToken(response.token);
        this.setUserData({
            email: response.email,
            roles: response.roles,
            expireAt: response.expireAt
        });

        return response;
    },

    logout() {
        this.clearAuth();
        window.location.href = '/login.html';
    },

    // PRODUCTS ENDPOINTS
    async getProducts() {
        return await this.request('/products');
    },

    async getProduct(id) {
        return await this.request(`/products/${id}`);
    },

    async createProduct(productData) {
        return await this.request('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    },

    async updateProduct(id, productData) {
        return await this.request(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    },

    async deleteProduct(id) {
        return await this.request(`/products/${id}`, {
            method: 'DELETE'
        });
    },

    async getProductsPaged(pageNumber = 1, pageSize = 10, filters = {}) {
        const params = new URLSearchParams({
            pageNumber: pageNumber.toString(),
            pageSize: pageSize.toString(),
            ...filters
        });
        return await this.request(`/products/paged?${params}`);
    },

    // CATEGORIES ENDPOINTS
    async getCategories() {
        return await this.request('/categories');
    },

    async getCategory(id) {
        return await this.request(`/categories/${id}`);
    },

    async createCategory(categoryData) {
        return await this.request('/categories', {
            method: 'POST',
            body: JSON.stringify(categoryData)
        });
    },

    async updateCategory(id, categoryData) {
        return await this.request(`/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify(categoryData)
        });
    },

    async deleteCategory(id) {
        return await this.request(`/categories/${id}`, {
            method: 'DELETE'
        });
    },

    // CART ENDPOINTS
    async getCart() {
        return await this.request('/cart');
    },

    async addToCart(productId, quantity = 1) {
        return await this.request('/cart/items', {
            method: 'POST',
            body: JSON.stringify({ productId, quantity })
        });
    },

    async updateCartItem(cartItemId, quantity) {
        return await this.request(`/cart/items/${cartItemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity })
        });
    },

    async removeFromCart(cartItemId) {
        return await this.request(`/cart/items/${cartItemId}`, {
            method: 'DELETE'
        });
    },

    async clearCart() {
        return await this.request('/cart/clear', {
            method: 'DELETE'
        });
    },

    // ORDERS ENDPOINTS
    async getOrders() {
        return await this.request('/orders');
    },

    async getUserOrders() {
        return await this.request('/orders/user');
    },

    async getOrder(id) {
        return await this.request(`/orders/${id}`);
    },

    async createOrder(shippingAddress, phoneNumber) {
        return await this.request('/orders', {
            method: 'POST',
            body: JSON.stringify({ shippingAddress, phoneNumber })
        });
    },

    async updateOrderStatus(id, status) {
        return await this.request(`/orders/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },

    // WISHLIST ENDPOINTS
    async getWishlist() {
        const response = await this.request('/wishlist');
        // Transform API response to match frontend expectations
        if (response && response.items) {
            return response.items.map(item => ({
                id: item.productId,
                wishlistItemId: item.id,
                name: item.productName,
                description: item.productDescription,
                price: item.productPrice,
                image: item.productImageUrl || '/images/default-plant.jpg',
                imageUrl: item.productImageUrl || '/images/default-plant.jpg',
                category: item.categoryName,
                rating: 4.5,
                isAvailable: item.isAvailable
            }));
        }
        return [];
    },

    async addToWishlist(productId) {
        return await this.request(`/wishlist/add/${productId}`, {
            method: 'POST'
        });
    },

    async removeFromWishlist(wishlistItemId) {
        // If it's a product ID, we need to convert it
        return await this.request(`/wishlist/remove/${wishlistItemId}`, {
            method: 'DELETE'
        });
    },

    async clearWishlist() {
        return await this.request('/wishlist/clear', {
            method: 'DELETE'
        });
    },

    // CONTACT ENDPOINTS
    async sendContactMessage(name, email, subject, message) {
        return await this.request('/contact', {
            method: 'POST',
            body: JSON.stringify({ name, email, subject, message })
        });
    },

    async getContactMessages() {
        return await this.request('/contact');
    },

    async markMessageAsRead(id) {
        return await this.request(`/contact/${id}/read`, {
            method: 'PUT'
        });
    }
};

// Utility Functions
const Utils = {
    // ?????????????? ????
    formatPrice(price) {
        return `?${parseFloat(price).toFixed(2)}`;
    },

    // ?????????????? ????
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // ???????? ???????????
    showNotification(message, type = 'info') {
        // ???? ? ??? ???? ?????????? ??????????? (toastr, sweetalert ? ?.?.)
        // ??????????? ?? ?????
        console.log(`[${type.toUpperCase()}]:`, message);
        alert(message);
    },

    // ???????? ??????
    showError(error) {
        const message = error.message || 'An error occurred';
        this.showNotification(message, 'error');
    },

    // ???????? ?????
    showSuccess(message) {
        this.showNotification(message, 'success');
    }
};

// Auth Guard ??? ?????? ???????
function requireAuth() {
    if (!API.isAuthenticated()) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

// Admin Guard ??? ????????? ???????
function requireAdmin() {
    if (!API.isAuthenticated()) {
        window.location.href = '/login.html';
        return false;
    }
    
    if (!API.isAdmin()) {
        Utils.showError('Access denied. Admin privileges required.');
        window.location.href = '/index.html';
        return false;
    }
    
    return true;
}

// Export ??? ????????????? ? ?????? ??????
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API, Utils, requireAuth, requireAdmin };
}
