// ============================================
// VERDANT - Plant Shop
// Minimal JavaScript for interactions
// ============================================

function resolveImageUrl(url, fallback) {
  fallback = fallback || 'assets/images/plant-1.jpg';
  if (!url) return fallback;
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

document.addEventListener('DOMContentLoaded', function () {

  // --- Load Featured Products from API ---
  loadFeaturedProducts();

  // --- Mobile Navigation Toggle ---
  const mobileToggle = document.querySelector('.mobile-toggle');
  const headerNav = document.querySelector('.header-nav');

  if (mobileToggle && headerNav) {
    mobileToggle.addEventListener('click', function () {
      headerNav.classList.toggle('active');
      this.classList.toggle('active');
      document.body.style.overflow = headerNav.classList.contains('active') ? 'hidden' : '';
    });
  }

  // --- Search Modal ---
  const searchBtn = document.querySelector('.search-btn');
  const searchOverlay = document.querySelector('.search-overlay');
  const searchClose = document.querySelector('.search-modal-close');
  const searchInput = document.querySelector('.search-modal-header input');
  const searchResults = document.querySelector('.search-results');

  function openSearch() {
    if (searchOverlay) {
      searchOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (searchInput) searchInput.focus();
    }
  }

  function closeSearch() {
    if (searchOverlay) {
      searchOverlay.classList.remove('active');
      document.body.style.overflow = '';
      if (searchInput) searchInput.value = '';
      renderDefaultResults();
    }
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);

  if (searchOverlay) {
    searchOverlay.addEventListener('click', function (e) {
      if (e.target === searchOverlay) closeSearch();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSearch();
  });

  function renderDefaultResults() {
    if (!searchResults) return;
    searchResults.innerHTML = '<p>Popular Searches</p>';
  }

  function renderSearchResults(products, blogs, query) {
    if (!searchResults) return;

    if (!products.length && !blogs.length) {
      searchResults.innerHTML = '<p style="color:#6b7280;padding:8px 0;">No results found for "' + query + '"</p>';
      return;
    }

    let html = '';

    if (products.length) {
      html += '<p>Plants</p>';
      products.slice(0, 4).forEach(function (p) {
        var img = resolveImageUrl(p.imageUrl || p.image);
        var price = p.price != null ? (window.CURRENCY_SYMBOL || '$') + parseFloat(p.price).toFixed(2) : '';
        html += '<a href="product.html?id=' + p.id + '" class="search-result-item">' +
          '<img src="' + img + '" alt="' + p.name + '" onerror="this.src=\'assets/images/plant-1.jpg\'">' +
          '<div><span>' + p.name + '</span><small>' + price + '</small></div>' +
          '</a>';
      });
    }

    if (blogs.length) {
      html += '<p style="margin-top:12px;">Blog</p>';
      blogs.slice(0, 3).forEach(function (b) {
        var img = resolveImageUrl(b.imageUrl, 'assets/images/blog-1.jpg');
        html += '<a href="blog-post.html?id=' + b.id + '" class="search-result-item">' +
          '<img src="' + img + '" alt="' + b.title + '" onerror="this.src=\'assets/images/blog-1.jpg\'">' +
          '<div><span>' + b.title + '</span><small>Blog</small></div>' +
          '</a>';
      });
    }

    searchResults.innerHTML = html;
  }

  function renderSearchLoading() {
    if (!searchResults) return;
    searchResults.innerHTML = '<p style="color:#6b7280;padding:8px 0;">Searching...</p>';
  }

  var searchTimer = null;

  function doSearch(query) {
    query = query.trim();
    if (query.length < 2) {
      renderDefaultResults();
      return;
    }

    renderSearchLoading();

    var q = query.toLowerCase();

    Promise.allSettled([
      API.getProducts(),
      API.getBlogs()
    ]).then(function (results) {
      var products = [];
      var blogs = [];

      if (results[0].status === 'fulfilled' && Array.isArray(results[0].value)) {
        products = results[0].value.filter(function (p) {
          return p.name && p.name.toLowerCase().includes(q) ||
            p.description && p.description.toLowerCase().includes(q) ||
            p.category && p.category.toLowerCase().includes(q);
        });
      }

      if (results[1].status === 'fulfilled' && Array.isArray(results[1].value)) {
        blogs = results[1].value.filter(function (b) {
          return b.title && b.title.toLowerCase().includes(q) ||
            b.content && b.content.toLowerCase().includes(q);
        });
      }

      renderSearchResults(products, blogs, query);
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      var val = this.value;
      searchTimer = setTimeout(function () { doSearch(val); }, 300);
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        clearTimeout(searchTimer);
        var val = this.value.trim();
        if (val.length >= 2) {
          closeSearch();
          window.location.href = 'products.html?search=' + encodeURIComponent(val);
        }
      }
    });
  }

  renderDefaultResults();
});

// --- Load Featured Products from API ---
function loadFeaturedProducts() {
  const featuredContainer = document.getElementById('featuredProducts');

  if (!featuredContainer) return;

  if (typeof API === 'undefined') return;

  API.getProducts()
    .then(function (products) {
      if (!Array.isArray(products) || products.length === 0) {
        featuredContainer.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#999;">No products yet.</p>';
        return;
      }

      const featured = products.slice(0, 4);
      featuredContainer.innerHTML = '';

      featured.forEach(function (product) {
        const imageUrl = resolveImageUrl(product.imageUrl || product.image);
        const price = product.price != null ? parseFloat(product.price) : 0;
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
          <a href="product.html?id=${product.id}">
            <div class="product-card-image">
              <img src="${imageUrl}" alt="${product.name}" loading="lazy" onerror="this.src='assets/images/plant-1.jpg'">
            </div>
            <div class="product-card-body">
              <h3>${product.name}</h3>
              <div class="product-card-category">${product.categoryName || product.category || ''}</div>
              <div class="product-card-footer">
                <span class="product-card-price" data-price="${price}">${window.CURRENCY_SYMBOL || '$'}${price.toFixed(2)}</span>
                <span class="btn btn-primary btn-sm">Add to Cart</span>
              </div>
            </div>
          </a>
        `;
        featuredContainer.appendChild(productCard);
      });
    })
    .catch(function (error) {
      console.error('Error loading featured products:', error);
      if (featuredContainer) {
        featuredContainer.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#999;">Could not connect to server. Please make sure the backend is running.</p>';
      }
    });
}
