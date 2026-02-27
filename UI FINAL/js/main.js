// ============================================
// VERDANT - Plant Shop
// Minimal JavaScript for interactions
// ============================================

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
        var img = p.imageUrl ? p.imageUrl : 'assets/images/plant-1.jpg';
        var price = p.price != null ? '$' + parseFloat(p.price).toFixed(2) : '';
        html += '<a href="product.html?id=' + p.id + '" class="search-result-item">' +
          '<img src="' + img + '" alt="' + p.name + '" onerror="this.src=\'assets/images/plant-1.jpg\'">' +
          '<div><span>' + p.name + '</span><small>' + price + '</small></div>' +
          '</a>';
      });
    }

    if (blogs.length) {
      html += '<p style="margin-top:12px;">Blog</p>';
      blogs.slice(0, 3).forEach(function (b) {
        var img = b.imageUrl ? b.imageUrl : 'assets/images/blog-1.jpg';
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
  const API_URL = 'https://localhost:5001/api/products';
  const featuredContainer = document.getElementById('featuredProducts');

  // Если контейнера нет, выходим
  if (!featuredContainer) {
    console.log('Featured products container not found');
    return;
  }

  // Выполняем GET запрос к API
  fetch(API_URL)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(products => {
      // Проверяем, что получили массив
      if (!Array.isArray(products)) {
        throw new Error('API response is not an array');
      }

      // Берем первые 4 продукта
      const featured = products.slice(0, 4);

      // Очищаем контейнер
      featuredContainer.innerHTML = '';

      // Создаем карточки для каждого продукта
      featured.forEach(product => {
        // Используем изображение по умолчанию если нет imageUrl
        const imageUrl = product.imageUrl || 'assets/images/plant-1.jpg';
        
        // Создаем HTML структуру карточки
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
          <a href="product.html?id=${product.id}">
            <div class="product-card-image">
              <img src="${imageUrl}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-card-body">
              <h3>${product.name}</h3>
              <div class="product-card-category">${product.category || 'Product'}</div>
              <div class="product-card-footer">
                <span class="product-card-price">$${product.price?.toFixed(2) || '0.00'}</span>
                <span class="btn btn-primary btn-sm">Add to Cart</span>
              </div>
            </div>
          </a>
        `;

        // Добавляем карточку в контейнер
        featuredContainer.appendChild(productCard);
      });

      console.log(`Successfully loaded ${featured.length} featured products`);
    })
    .catch(error => {
      console.error('Error loading products:', error);
      // Показываем сообщение об ошибке в контейнере
      if (featuredContainer) {
        featuredContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #999;">Failed to load products. Please try again later.</p>`;
      }
    });
}
