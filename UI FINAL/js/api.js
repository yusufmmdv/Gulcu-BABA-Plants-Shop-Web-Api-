const API_CONFIG = {
    baseURL: 'http://localhost:5000/api',
    timeout: 10000
};

const API = {
    getToken() {
        return localStorage.getItem('authToken');
    },

    setToken(token) {
        localStorage.setItem('authToken', token);
    },

    getUserData() {
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    },

    setUserData(data) {
        localStorage.setItem('userData', JSON.stringify(data));
    },

    clearAuth() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
    },

    isAuthenticated() {
        const token = this.getToken();
        if (!token) return false;

        const userData = this.getUserData();
        if (userData && userData.expireAt) {
            if (new Date(userData.expireAt) < new Date()) {
                this.clearAuth();
                return false;
            }
        }
        return true;
    },

    isAdmin() {
        const userData = this.getUserData();
        return userData && userData.roles && userData.roles.includes('Admin');
    },

    async request(endpoint, options = {}) {
        const url = `${API_CONFIG.baseURL}${endpoint}`;

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = { ...options, headers };

        try {
            const response = await fetch(url, config);

            if (response.status === 401) {
                this.clearAuth();
                if (!window.location.pathname.includes('login.html')) {
                    window.location.href = 'login.html';
                }
                throw new Error('Unauthorized - please login');
            }

            // 204 No Content and other empty responses � skip json parsing
            const contentLength = response.headers.get('content-length');
            const contentType = response.headers.get('content-type') || '';
            const hasBody = response.status !== 204
                && response.status !== 205
                && contentLength !== '0'
                && contentType.includes('application/json');

            if (!response.ok) {
                let errMsg = `Request failed with status ${response.status}`;
                try {
                    const errData = await response.json();
                    errMsg = errData.error || errData.message || errData.title || errMsg;
                } catch (_) {}
                throw new Error(errMsg);
            }

            if (!hasBody) return null;

            return await response.json();
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    },

    // AUTH
    async login(email, password) {
        this.clearAuth();
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        this.setToken(response.token);
        this.setUserData({
            email: response.email,
            roles: response.roles,
            expireAt: response.expireAt
        });

        return response;
    },

    async register(firstName, lastName, email, password) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        return response;
    },

    async googleLogin(idToken) {
        this.clearAuth();
        const response = await this.request('/auth/google', {
            method: 'POST',
            body: JSON.stringify({ idToken })
        });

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
        window.location.href = 'login.html';
    },

    // PRODUCTS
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

    async getProductsPaged(pageNumber = 1, pageSize = 12, filters = {}) {
        const params = new URLSearchParams({
            pageNumber: pageNumber.toString(),
            pageSize: pageSize.toString(),
            ...filters
        });
        return await this.request(`/products/paged?${params}`);
    },

    // CATEGORIES
    async getCategories() {
        return await this.request('/categories');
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

    // CART
    async getCart() {
        return await this.request('/cart');
    },

    async addToCart(productId, quantity = 1) {
        return await this.request('/cart/add', {
            method: 'POST',
            body: JSON.stringify({ productId, quantity })
        });
    },

    async updateCartItem(cartItemId, quantity) {
        return await this.request('/cart/update', {
            method: 'PUT',
            body: JSON.stringify({ productId: cartItemId, quantity })
        });
    },

    async removeFromCart(cartItemId) {
        return await this.request(`/cart/remove/${cartItemId}`, {
            method: 'DELETE'
        });
    },

    async clearCart() {
        return await this.request('/cart/clear', {
            method: 'DELETE'
        });
    },

    // ORDERS
    async getOrders() {
        return await this.request('/orders/all');
    },

    async getUserOrders() {
        return await this.request('/orders');
    },

    async getOrder(id) {
        return await this.request(`/orders/${id}`);
    },

    async createOrder(shippingAddress, contactPhone) {
        return await this.request('/orders', {
            method: 'POST',
            body: JSON.stringify({ shippingAddress, contactPhone })
        });
    },

    async updateOrderStatus(id, status) {
        return await this.request(`/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    },

    // WISHLIST
    async getWishlist() {
        const response = await this.request('/wishlist');
        if (response && response.items) {
            return response.items.map(item => ({
                id: item.productId,
                wishlistItemId: item.id,
                name: item.productName,
                description: item.productDescription,
                price: item.productPrice,
                imageUrl: item.productImageUrl || null,
                category: item.categoryName,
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
        return await this.request(`/wishlist/remove/${wishlistItemId}`, {
            method: 'DELETE'
        });
    },

    async clearWishlist() {
        return await this.request('/wishlist/clear', {
            method: 'DELETE'
        });
    },

    // CONTACT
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
    },

    // BANNER ENDPOINTS
    async getActiveBanner() {
        return await this.request('/banners/active');
    },

    async getAllBannersPublic() {
        return await this.request('/banners/all');
    },

    async getBanners() {
        return await this.request('/banners');
    },

    async createBanner(data) {
        return await this.request('/banners', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async updateBanner(id, data) {
        return await this.request(`/banners/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    async activateBanner(id) {
        return await this.request(`/banners/${id}/activate`, {
            method: 'PUT'
        });
    },

    async deactivateBanner(id) {
        return await this.request(`/banners/${id}/deactivate`, {
            method: 'PUT'
        });
    },

    async deleteBanner(id) {
        return await this.request(`/banners/${id}`, {
            method: 'DELETE'
        });
    },

    // BLOG ENDPOINTS
    async getBlogs() {
        return await this.request('/blog/published');
    },

    async getBlog(id) {
        return await this.request(`/blog/${id}`);
    },

    // PROFILE ENDPOINTS
    async getProfile() {
        return await this.request('/auth/profile');
    },

    async updateProfile(profileData) {
        return await this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },

    // REVIEWS ENDPOINTS
    async getProductReviews(productId) {
        return await this.request(`/reviews/product/${productId}`);
    },

    async createReview(productId, rating, comment) {
        return await this.request('/reviews', {
            method: 'POST',
            body: JSON.stringify({ productId, rating, comment })
        });
    },

    async deleteReview(reviewId) {
        return await this.request(`/reviews/${reviewId}`, {
            method: 'DELETE'
        });
    },

    // UPLOAD
    async uploadImage(file) {
        const token = this.getToken();
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${API_CONFIG.baseURL}/upload`, {
            method: 'POST',
            headers: token ? { 'Authorization': 'Bearer ' + token } : {}
            , body: formData
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'Upload failed');
        }
        return await res.json();
    },

    // HELPERS
    handleAPIError(error) {
        console.error('API Error:', error);
        if (error.message && error.message.includes('Unauthorized')) {
            this.clearAuth();
            window.location.href = 'login.html';
        }
    },

    showNotification(message, type = 'success') {
        const icons = {
            success: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
            error:   '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
            warning: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
            info:    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
        };
        const titles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };
        const closeIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

        const container = document.querySelector('.toast-container') || (() => {
            const c = document.createElement('div');
            c.className = 'toast-container';
            document.body.appendChild(c);
            return c;
        })();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <div class="toast-body">
                <p class="toast-title">${titles[type] || 'Notice'}</p>
                <p class="toast-msg">${message}</p>
            </div>
            <button class="toast-close" aria-label="Close">${closeIcon}</button>
            <div class="toast-progress"></div>
        `;

        container.appendChild(toast);

        const close = () => {
            toast.classList.add('toast-hiding');
            setTimeout(() => toast.remove(), 300);
        };

        toast.querySelector('.toast-close').addEventListener('click', close);
        setTimeout(close, 4000);
    },

};

function requireAuth() {
    if (!API.isAuthenticated()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function requireAdmin() {
    if (!API.isAuthenticated()) {
        window.location.href = 'login.html';
        return false;
    }
    if (!API.isAdmin()) {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}
