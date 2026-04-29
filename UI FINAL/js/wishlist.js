// Wishlist Page JavaScript
let wishlistItems = [];

function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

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
  const container = document.querySelector('[data-wishlist-items]');
  if (container) container.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:#6b7280;">Loading...</p>';
  try {
    wishlistItems = await API.getWishlist();
    displayWishlist(wishlistItems);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function displayWishlist(items) {
  const wishlistContainer = document.querySelector('[data-wishlist-items]');

  if (!wishlistContainer) {
    console.error('Wishlist container not found');
    return;
  }

  if (!items || items.length === 0) {
    wishlistContainer.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
        <p style="color:#6b7280;margin-bottom:1rem;">Your wishlist is empty</p>
        <a href="products.html" class="btn btn-primary">Browse Plants</a>
      </div>
    `;
    return;
  }

  wishlistContainer.innerHTML = items.map(item => {
    const img = resolveImageUrl(item.imageUrl || item.image) || 'assets/images/plant-1.jpg';
    const price = item.price != null ? parseFloat(item.price).toFixed(2) : '0.00';
    const cat = item.category || item.categoryName || 'Plant';
    return `
      <div class="product-card wishlist-card" data-wishlist-product-id="${item.id}">
        <button class="wishlist-remove" aria-label="Remove from wishlist" onclick="removeFromWishlistHandler(${item.id})" style="position:absolute;top:8px;right:8px;z-index:2;background:white;border:none;border-radius:50%;width:28px;height:28px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,0.15);">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <a href="product.html?id=${item.id}">
          <div class="product-card-image">
            <img src="${img}" alt="${item.name}" loading="lazy" onerror="this.src='assets/images/plant-1.jpg'">
          </div>
          <div class="product-card-body">
            <h3>${item.name}</h3>
            <div class="product-card-category">${cat}</div>
            <div class="product-card-footer">
              <span class="product-card-price">${window.CURRENCY_SYMBOL || '$'}${price}</span>
              <button class="btn btn-primary btn-sm" onclick="event.preventDefault(); addToCartHandler(${item.id})">Add to Cart</button>
            </div>
          </div>
        </a>
      </div>
    `;
  }).join('');
}

async function addToCartHandler(productId) {
  try {
    await API.addToCart(productId, 1);
    API.showNotification('Added to cart!', 'success');
  } catch (error) {
    API.handleAPIError(error);
  }
}

async function removeFromWishlistHandler(productId) {
  try {
    await API.removeFromWishlist(productId);
    wishlistItems = wishlistItems.filter(item => item.id !== productId);
    displayWishlist(wishlistItems);
    API.showNotification('Removed from wishlist', 'info');
  } catch (error) {
    API.handleAPIError(error);
  }
}

function setupEventListeners() {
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
