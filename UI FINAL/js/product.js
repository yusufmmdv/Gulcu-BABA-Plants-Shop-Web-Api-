// Product Detail Page JavaScript
let currentProduct = null;
let currentProductId = null;

function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    showError('Product not found.');
    return;
  }

  currentProductId = parseInt(productId);
  await loadProduct(productId);
  await loadReviews(productId);
  initReviewForm();
});

async function loadProduct(productId) {
  try {
    const product = await API.getProduct(productId);
    currentProduct = product;
    renderProduct(product);
    await loadRelatedProducts(product.categoryId, product.id);
  } catch (error) {
    showError('Could not load product. Please try again.');
    console.error('Product load error:', error);
  }
}

function renderProduct(product) {
  const imageUrl = resolveImageUrl(product.imageUrl || product.image) || 'assets/images/plant-1.jpg';
  const categoryName = product.categoryName || product.category || 'Plant';
  const price = product.price != null ? product.price.toFixed(2) : '0.00';
  const stockText = product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock';

  // Page title & meta
  document.title = `${product.name} - GÜLÇÜ BABA`;

  // Breadcrumb
  const breadcrumb = document.querySelector('[data-product-breadcrumb]');
  if (breadcrumb) breadcrumb.textContent = product.name;

  // Image
  const img = document.querySelector('[data-product-image]');
  if (img) {
    img.src = imageUrl;
    img.alt = product.name;
    img.onerror = function() { this.src = 'assets/images/plant-1.jpg'; };
  }

  // Text fields
  const nameEl = document.querySelector('[data-product-name]');
  if (nameEl) nameEl.textContent = product.name;

  const priceEl = document.querySelector('[data-product-price]');
  if (priceEl) priceEl.textContent = `${window.CURRENCY_SYMBOL || '$'}${price}`;

  const catEl = document.querySelector('[data-product-category]');
  if (catEl) catEl.textContent = categoryName;

  const stockEl = document.querySelector('[data-product-stock]');
  if (stockEl) {
    stockEl.textContent = stockText;
    stockEl.style.color = product.stock > 0 ? '#16a34a' : '#dc2626';
  }

  const descEl = document.querySelector('[data-product-description]');
  if (descEl) descEl.textContent = product.description || 'No description available.';

  // Care Guide — update from API data if available
  renderCareItem('[data-care-light]', product.careLight);
  renderCareItem('[data-care-water]', product.careWater);
  renderCareItem('[data-care-temperature]', product.careTemperature);
  renderCareItem('[data-care-difficulty]', product.careDifficulty);

  // Disable Add to Cart if out of stock
  const cartBtn = document.getElementById('add-to-cart-btn');
  if (cartBtn && product.stock <= 0) {
    cartBtn.disabled = true;
    cartBtn.textContent = 'Out of Stock';
  }
}

function renderCareItem(selector, value) {
  const el = document.querySelector(selector);
  if (el && value) el.textContent = value;
}

async function loadRelatedProducts(categoryId, currentProductId) {
  const grid = document.getElementById('related-products-grid');
  if (!grid) return;

  try {
    const all = await API.getProducts();
    const related = (Array.isArray(all) ? all : [])
      .filter(p => p.categoryId === categoryId && p.id !== currentProductId)
      .slice(0, 4);

    if (related.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:20px;color:#6b7280;">No related products found.</p>';
      return;
    }

    grid.innerHTML = related.map(p => {
      const img = resolveImageUrl(p.imageUrl || p.image) || 'assets/images/plant-1.jpg';
      const cat = p.categoryName || p.category || 'Plant';
      const price = p.price != null ? p.price.toFixed(2) : '0.00';
      return `
        <div class="product-card">
          <a href="product.html?id=${p.id}">
            <div class="product-card-image">
              <img src="${img}" alt="${p.name}" loading="lazy">
            </div>
            <div class="product-card-body">
              <h3>${p.name}</h3>
              <div class="product-card-category">${cat}</div>
              <div class="product-card-footer">
                <span class="product-card-price">${window.CURRENCY_SYMBOL || '$'}${price}</span>
                <button class="btn btn-primary btn-sm" onclick="event.preventDefault(); relatedAddToCart(${p.id})">Add to Cart</button>
              </div>
            </div>
          </a>
        </div>
      `;
    }).join('');
  } catch (e) {
    grid.innerHTML = '';
    console.error('Related products error:', e);
  }
}

async function addToCartHandler() {
  if (!currentProduct) return;
  const btn = document.getElementById('add-to-cart-btn');
  try {
    btn.disabled = true;
    btn.textContent = 'Adding...';
    await API.addToCart(currentProduct.id, 1);
    API.showNotification('Added to cart!', 'success');
  } catch (error) {
    API.handleAPIError(error);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Add to Cart';
  }
}

async function toggleWishlistHandler() {
  if (!currentProduct) return;
  const btn = document.getElementById('wishlist-btn');
  try {
    btn.disabled = true;
    const wishlist = await API.getWishlist();
    const existing = wishlist.find(i => String(i.id) === String(currentProduct.id));
    if (existing) {
      await API.removeFromWishlist(existing.wishlistItemId || existing.id);
      API.showNotification('Removed from wishlist', 'info');
      btn.classList.remove('active');
    } else {
      await API.addToWishlist(currentProduct.id);
      API.showNotification('Added to wishlist!', 'success');
      btn.classList.add('active');
    }
  } catch (error) {
    API.handleAPIError(error);
  } finally {
    btn.disabled = false;
  }
}

async function relatedAddToCart(productId) {
  try {
    await API.addToCart(productId, 1);
    API.showNotification('Added to cart!', 'success');
  } catch (error) {
    API.handleAPIError(error);
  }
}

function showError(message) {
  const detail = document.querySelector('.product-detail');
  if (detail) {
    detail.innerHTML = `<div class="container" style="padding:60px 0;text-align:center;color:#dc2626;font-size:1.2rem;">${message} <a href="products.html" style="color:var(--color-green-dark);text-decoration:underline;">Back to shop</a></div>`;
  }
}

// ============================================================
// REVIEWS
// ============================================================

async function loadReviews(productId) {
  try {
    const reviews = await API.getProductReviews(productId);
    renderReviews(Array.isArray(reviews) ? reviews : []);
  } catch (e) {
    console.error('Reviews load error:', e);
    renderReviews([]);
  }
}

function renderReviews(reviews) {
  const list = document.getElementById('reviews-list');
  const avgEl = document.getElementById('reviews-avg');
  const avgStars = document.getElementById('reviews-avg-stars');
  const countEl = document.getElementById('reviews-count');
  if (!list) return;

  if (reviews.length === 0) {
    if (avgEl) avgEl.textContent = '—';
    if (countEl) countEl.textContent = 'No reviews yet';
    if (avgStars) avgStars.innerHTML = renderStars(0);
    list.innerHTML = '<div class="reviews-empty">Be the first to review this product!</div>';
    return;
  }

  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  if (avgEl) avgEl.textContent = avg.toFixed(1);
  if (countEl) countEl.textContent = `${reviews.length} review${reviews.length !== 1 ? 's' : ''}`;
  if (avgStars) avgStars.innerHTML = renderStars(avg);

  const currentUser = API.getUserData();
  const isAdmin = API.isAdmin();

  list.innerHTML = reviews.map(r => {
    const canDelete = currentUser && (isAdmin || r.userId === getCurrentUserId());
    const initials = r.userName ? r.userName.charAt(0).toUpperCase() : '?';
    const date = new Date(r.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    return `
      <div class="review-card" id="review-${r.id}">
        <div class="review-card-header">
          <div class="review-card-meta">
            <div class="review-avatar">${initials}</div>
            <div>
              <div class="review-author">${escapeHtml(r.userName)}</div>
              <div class="review-date">${date}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="stars">${renderStars(r.rating)}</div>
            ${canDelete ? `<button class="review-delete-btn" onclick="deleteReview(${r.id})" title="Delete review">?</button>` : ''}
          </div>
        </div>
        <div class="review-card-body">${escapeHtml(r.comment)}</div>
      </div>
    `;
  }).join('');
}

function renderStars(rating = 0) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="star ${i <= Math.round(rating) ? 'filled' : ''}">&#9733;</span>`;
  }
  return html;
}

function initReviewForm() {
  const formCard = document.getElementById('review-form-card');
  const loginNotice = document.getElementById('review-login-notice');
  if (!formCard || !loginNotice) return;

  if (API.isAuthenticated()) {
    formCard.style.display = 'block';
  } else {
    loginNotice.style.display = 'block';
  }
}

async function submitReview() {
  if (!currentProductId) return;

  const ratingInput = document.querySelector('input[name="rating"]:checked');
  const commentInput = document.getElementById('review-comment');
  const btn = document.querySelector('.review-form-actions .btn');

  if (!ratingInput) {
    API.showNotification('Please select a rating.', 'warning');
    return;
  }
  const comment = commentInput?.value?.trim() || '';
  if (comment.length < 3) {
    API.showNotification('Please write a comment (at least 3 characters).', 'warning');
    return;
  }

  try {
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }
    await API.createReview(currentProductId, parseInt(ratingInput.value), comment);
    API.showNotification('Review submitted!', 'success');
    if (commentInput) commentInput.value = '';
    if (ratingInput) ratingInput.checked = false;
    document.getElementById('review-form-card').style.display = 'none';
    await loadReviews(currentProductId);
  } catch (error) {
    API.handleAPIError(error);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Submit Review'; }
  }
}

async function deleteReview(reviewId) {
  if (!confirm('Delete this review?')) return;
  try {
    await API.deleteReview(reviewId);
    API.showNotification('Review deleted.', 'info');
    await loadReviews(currentProductId);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function getCurrentUserId() {
  const token = API.getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.sub || null;
  } catch { return null; }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
