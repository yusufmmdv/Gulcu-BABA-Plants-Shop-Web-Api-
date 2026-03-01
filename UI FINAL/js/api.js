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
        return await this.request(`/contact/${id}/mark-read`, {
            method: 'PATCH'
        });
    },

    // BLOG
    async getBlogs() {
        return await this.request('/blog/published');
    },

    async getBlog(id) {
        return await this.request(`/blog/${id}`);
    },

    async createBlog(blogData) {
        return await this.request('/blog', {
            method: 'POST',
            body: JSON.stringify(blogData)
        });
    },

    async updateBlog(id, blogData) {
        return await this.request(`/blog/${id}`, {
            method: 'PUT',
            body: JSON.stringify(blogData)
        });
    },

    async deleteBlog(id) {
        return await this.request(`/blog/${id}`, {
            method: 'DELETE'
        });
    },

    // REVIEWS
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
        const formData = new FormData();
        formData.append('file', file);

        const token = this.getToken();
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(`${API_CONFIG.baseURL}/upload`, {
            method: 'POST',
            headers,
            body: formData
        });

        if (response.status === 401) {
            this.clearAuth();
            window.location.href = 'login.html';
            throw new Error('Unauthorized - please login');
        }

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || `Upload failed (${response.status})`);
        }

        return await response.json(); // { url: '...' }
    },

    // PROFILE
    async getProfile() {
        return await this.request('/auth/profile');
    },

    async updateProfile(profileData) {
        return await this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },

    handleAPIError(error) {
        console.error('API Error:', error);
        if (error && error.message) {
            if (error.message.includes('Unauthorized')) {
                this.clearAuth();
                window.location.href = 'login.html';
                return;
            }
            this.showNotification(error.message, 'error');
        } else {
            this.showNotification('Something went wrong. Please try again.', 'error');
        }
    },

    showNotification(message, type = 'info') {
        const icons = {
            success: 'Success',
            error: 'Error',
            warning: 'Warning',
            info: 'Info'
        };

        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-body">
                <p class="toast-title">${icons[type] || 'Info'}</p>
                <p class="toast-msg">${message}</p>
            </div>
            <button class="toast-close" onclick="this.closest('.toast').remove()">x</button>
            <div class="toast-progress"></div>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-hiding');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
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
