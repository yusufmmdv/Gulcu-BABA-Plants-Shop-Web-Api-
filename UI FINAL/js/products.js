// Products Page JavaScript
let allProducts = [];
let currentFilters = {};

document.addEventListener('DOMContentLoaded', async () => {
  await loadProducts();
  setupEventListeners();
});

async function loadProducts(filters = {}) {
  setLoadingState(true);
  try {
    const products = await API.getProducts();
    allProducts = Array.isArray(products) ? products : (products.data || []);
    const totalItems = typeof products?.totalItems === 'number'
      ? products.totalItems
      : allProducts.length;

    displayProducts(allProducts);
    updateResultsCount(allProducts.length, totalItems);
    currentFilters = filters;
  } catch (error) {
    API.handleAPIError(error);
  } finally {
    setLoadingState(false);
  }
}

function displayProducts(products) {
  const productsGrid = document.querySelector('[data-products-grid]') ||
                       document.querySelector('.products-grid') ||
                       document.querySelector('.grid');

  if (!productsGrid) {
    console.error('Products grid container not found');
    return;
  }

  if (!products || products.length === 0) {
    productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No products found</p>';
    updateResultsCount(0, 0);
    return;
  }

  productsGrid.innerHTML = products.map(product => {
    const imageUrl = product.imageUrl || product.image || 'assets/images/plant-1.jpg';
    const category = product.category || product.categoryName || 'Plant';
    const price = product.price != null ? product.price.toFixed(2) : '0.00';

    return `
      <div class="product-card" data-product-id="${product.id}">
        <a href="product.html?id=${product.id}">
          <div class="product-card-image">
            <img src="${imageUrl}" alt="${product.name}" loading="lazy">
            <button class="product-card-wishlist" aria-label="Add to wishlist" type="button" data-wishlist-btn="${product.id}" onclick="event.preventDefault(); toggleWishlist('${product.id}')">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>
          <div class="product-card-body">
            <h3>${product.name}</h3>
            <div class="product-card-category">${category}</div>
            <div class="product-card-footer">
              <span class="product-card-price">$${price}</span>
              <button class="btn btn-primary btn-sm" onclick="event.preventDefault(); addToCartHandler('${product.id}')">Add to Cart</button>
            </div>
          </div>
        </a>
      </div>
    `;
  }).join('');
}

function setLoadingState(isLoading) {
  const productsGrid = document.querySelector('[data-products-grid]') ||
                       document.querySelector('.products-grid') ||
                       document.querySelector('.grid');
  const resultsCount = document.querySelector('[data-results-count]');

  if (isLoading) {
    if (resultsCount) resultsCount.textContent = 'Loading products...';
    if (productsGrid) productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">Loading...</p>';
  }
}

function updateResultsCount(visibleCount, totalCount) {
  const resultsCount = document.querySelector('[data-results-count]');
  if (!resultsCount) return;
  resultsCount.textContent = totalCount === 0 ? 'Showing 0 results' : `Showing ${visibleCount} of ${totalCount} results`;
}

async function addToCartHandler(productId) {
  try {
    await API.addToCart(productId, 1);
    API.showNotification('Product added to cart!', 'success');
  } catch (error) {
    API.handleAPIError(error);
  }
}

async function toggleWishlist(productId) {
  try {
    const wishlist = await API.getWishlist();
    const isInWishlist = wishlist.some(item => item.id === productId);

    if (isInWishlist) {
      const item = wishlist.find(i => i.id === productId);
      await API.removeFromWishlist(item.wishlistItemId || item.id);
      API.showNotification('Removed from wishlist', 'info');
    } else {
      await API.addToWishlist(productId);
      API.showNotification('Added to wishlist!', 'success');
    }

    updateWishlistButton(productId, !isInWishlist);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function updateWishlistButton(productId, isFavorite) {
  const btn = document.querySelector(`[data-wishlist-btn="${productId}"]`);
  if (btn) {
    btn.classList.toggle('active', isFavorite);
  }
}

function setupEventListeners() {
  const sortSelect = document.querySelector('select[aria-label="Sort products"]') ||
                     document.querySelector('[data-sort-filter]');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const val = sortSelect.value;
      let sorted = [...allProducts];
      if (val.includes('Low to High')) sorted.sort((a, b) => a.price - b.price);
      else if (val.includes('High to Low')) sorted.sort((a, b) => b.price - a.price);
      displayProducts(sorted);
    });
  }
}

function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}
