// Products Page JavaScript
let allProducts = [];
let activeCategoryId = null;

function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadCategories();
  await loadProducts();
  setupEventListeners();
});

// ==================== DATA LOADING ====================

async function loadCategories() {
  const container = document.getElementById('category-filters');
  if (!container) return;
  try {
    const categories = await API.getCategories();
    if (!Array.isArray(categories) || categories.length === 0) return;
    categories.forEach(cat => {
      const label = document.createElement('label');
      label.innerHTML = `<input type="radio" name="category" value="${cat.id}"> ${cat.name}`;
      container.appendChild(label);
    });
  } catch (e) {
    console.error('Failed to load categories:', e);
  }
}

async function loadProducts() {
  setLoadingState(true);
  try {
    const products = await API.getProducts();
    allProducts = Array.isArray(products) ? products : (products.data || []);
    applyFilters();
  } catch (error) {
    console.error('Failed to load products:', error);
    const productsGrid = document.querySelector('[data-products-grid]');
    if (productsGrid) {
      productsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:#6b7280;">Could not connect to server. Please make sure the backend is running and try again.</p>';
    }
    const resultsCount = document.querySelector('[data-results-count]');
    if (resultsCount) resultsCount.textContent = 'Failed to load products';
  } finally {
    setLoadingState(false);
  }
}

// ==================== FILTERING ====================

function getSearchQuery() {
  const params = new URLSearchParams(window.location.search);
  return (params.get('search') || '').trim().toLowerCase();
}

function applyFilters() {
  // Category
  const categoryRadio = document.querySelector('input[name="category"]:checked');
  const categoryId = categoryRadio && categoryRadio.value ? parseInt(categoryRadio.value) : null;

  // Light checkboxes
  const checkedLights = [...document.querySelectorAll('input[name="light"]:checked')]
    .map(cb => cb.dataset.value.toLowerCase());

  // Price range
  const priceSlider = document.getElementById('price-range');
  const maxPrice = priceSlider ? parseFloat(priceSlider.value) : 150;

  // Size checkboxes
  const checkedSizes = [...document.querySelectorAll('input[name="size"]:checked')]
    .map(cb => cb.dataset.value);

  // Sort
  const sortSelect = document.querySelector('select[aria-label="Sort products"]');
  const sortVal = sortSelect ? sortSelect.value : '';

  // Search query from URL
  const searchQuery = getSearchQuery();

  let result = [...allProducts];

  // Filter: search
  if (searchQuery) {
    result = result.filter(p =>
      (p.name && p.name.toLowerCase().includes(searchQuery)) ||
      (p.description && p.description.toLowerCase().includes(searchQuery)) ||
      (p.category && p.category.toLowerCase().includes(searchQuery)) ||
      (p.categoryName && p.categoryName.toLowerCase().includes(searchQuery))
    );
  }

  // Filter: category
  if (categoryId) {
    result = result.filter(p => p.categoryId === categoryId);
  }

  // Filter: light
  if (checkedLights.length > 0) {
    result = result.filter(p => {
      if (!p.careLight) return false;
      const light = p.careLight.toLowerCase();
      return checkedLights.some(l => light.includes(l));
    });
  }

  // Filter: price
  result = result.filter(p => p.price <= maxPrice);

  // Filter: size
  if (checkedSizes.length > 0) {
    result = result.filter(p =>
      p.size && checkedSizes.some(s => p.size.toLowerCase() === s.toLowerCase())
    );
  }

  // Sort
  if (sortVal.includes('Low to High')) result.sort((a, b) => a.price - b.price);
  else if (sortVal.includes('High to Low')) result.sort((a, b) => b.price - a.price);
  else if (sortVal.includes('Newest')) result.sort((a, b) => (b.id || 0) - (a.id || 0));

  displayProducts(result);
  updateResultsCount(result.length, allProducts.length);

  // Show search banner if query present
  const searchQuery2 = getSearchQuery();
  if (searchQuery2) {
    const banner = document.querySelector('[data-banner-subtitle]');
    if (banner) banner.textContent = 'Search results for "' + searchQuery2 + '"';
  }
}

// ==================== DISPLAY ====================

function displayProducts(products) {
  const productsGrid = document.querySelector('[data-products-grid]') ||
                       document.querySelector('.products-grid') ||
                       document.querySelector('.grid');
  if (!productsGrid) return;

  if (!products || products.length === 0) {
    productsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;color:#6b7280;">No products match your filters.</p>';
    return;
  }

  productsGrid.innerHTML = products.map(product => {
    const imageUrl = resolveImageUrl(product.imageUrl || product.image) || 'assets/images/plant-1.jpg';
    const category = product.category || product.categoryName || 'Plant';
    const price = product.price != null ? product.price.toFixed(2) : '0.00';

    return `
      <div class="product-card" data-product-id="${product.id}">
        <a href="product.html?id=${product.id}">
          <div class="product-card-image">
            <img src="${imageUrl}" alt="${product.name}" loading="lazy" onerror="this.src='assets/images/plant-1.jpg'">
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
    if (productsGrid) productsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;">Loading...</p>';
  }
}

function updateResultsCount(visibleCount, totalCount) {
  const resultsCount = document.querySelector('[data-results-count]');
  if (!resultsCount) return;
  if (totalCount === 0) {
    resultsCount.textContent = 'Showing 0 results';
  } else if (visibleCount === totalCount) {
    resultsCount.textContent = `Showing ${visibleCount} results`;
  } else {
    resultsCount.textContent = `Showing ${visibleCount} of ${totalCount} results`;
  }
}

// ==================== EVENT LISTENERS ====================

function setupEventListeners() {
  // Category radios
  const categoryContainer = document.getElementById('category-filters');
  if (categoryContainer) {
    categoryContainer.addEventListener('change', applyFilters);
  }

  // Light checkboxes
  document.querySelectorAll('input[name="light"]').forEach(cb => {
    cb.addEventListener('change', applyFilters);
  });

  // Size checkboxes
  document.querySelectorAll('input[name="size"]').forEach(cb => {
    cb.addEventListener('change', applyFilters);
  });

  // Price range slider
  const priceSlider = document.getElementById('price-range');
  const priceLabel = document.getElementById('price-max-label');
  if (priceSlider) {
    priceSlider.addEventListener('input', () => {
      if (priceLabel) priceLabel.textContent = `$${priceSlider.value}`;
      applyFilters();
    });
  }

  // Sort
  const sortSelect = document.querySelector('select[aria-label="Sort products"]');
  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilters);
  }
}

// ==================== CART / WISHLIST ====================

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
    const isInWishlist = wishlist.some(item => item.id === productId || String(item.id) === String(productId));
    if (isInWishlist) {
      const item = wishlist.find(i => String(i.id) === String(productId));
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
  if (btn) btn.classList.toggle('active', isFavorite);
}

function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}
