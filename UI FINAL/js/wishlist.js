// Wishlist Page JavaScript
let wishlistItems = [];

document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadWishlist();
  setupEventListeners();
});

async function loadWishlist() {
  try {
    wishlistItems = await API.getWishlist();
    displayWishlist(wishlistItems);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function displayWishlist(items) {
  const wishlistContainer = document.querySelector('[data-wishlist-items]') ||
                            document.querySelector('.wishlist-items') ||
                            document.querySelector('.grid');

  if (!wishlistContainer) {
    console.error('Wishlist container not found');
    return;
  }

  if (!items || items.length === 0) {
    wishlistContainer.innerHTML = `
      <div class="empty-wishlist" style="grid-column: 1/-1; text-align: center; padding: 40px 20px;">
        <p>Your wishlist is empty</p>
        <a href="products.html" class="btn btn-primary">Browse Plants</a>
      </div>
    `;
    return;
  }

  wishlistContainer.innerHTML = items.map(item => `
    <div class="product-card" data-product-id="${item.id}">
      <div class="product-image">
        <img src="${item.image || 'assets/images/placeholder.jpg'}" alt="${item.name}" loading="lazy">
      </div>
      <div class="product-info">
        <h3>${item.name}</h3>
        <p class="product-description">${item.description || ''}</p>
        <div class="product-price">
          <span class="price">$${item.price != null ? item.price.toFixed(2) : '0.00'}</span>
        </div>
        <div class="product-actions">
          <button class="btn btn-primary" onclick="addToCartHandler('${item.id}')">Add to Cart</button>
          <button class="btn btn-secondary" onclick="removeFromWishlistHandler('${item.id}')">Remove</button>
        </div>
      </div>
    </div>
  `).join('');
}

async function addToCartHandler(productId) {
  try {
    await API.addToCart(productId, 1);
    API.showNotification('Product added to cart!', 'success');
  } catch (error) {
    API.handleAPIError(error);
  }
}

async function removeFromWishlistHandler(productId) {
  try {
    const item = wishlistItems.find(i => i.id === productId);
    const removeId = item ? (item.wishlistItemId || item.id) : productId;
    await API.removeFromWishlist(removeId);
    wishlistItems = wishlistItems.filter(item => item.id !== productId);
    displayWishlist(wishlistItems);
    API.showNotification('Removed from wishlist', 'info');
  } catch (error) {
    API.handleAPIError(error);
  }
}

function setupEventListeners() {
  const continueShopping = document.querySelector('[data-continue-shopping]');
  if (continueShopping) {
    continueShopping.addEventListener('click', () => {
      window.location.href = 'products.html';
    });
  }

  const clearWishlist = document.querySelector('[data-clear-wishlist]');
  if (clearWishlist) {
    clearWishlist.addEventListener('click', async () => {
      if (confirm('Clear your entire wishlist?')) {
        try {
          await API.clearWishlist();
          wishlistItems = [];
          displayWishlist([]);
          API.showNotification('Wishlist cleared', 'info');
        } catch (error) {
          API.handleAPIError(error);
        }
      }
    });
  }
}
