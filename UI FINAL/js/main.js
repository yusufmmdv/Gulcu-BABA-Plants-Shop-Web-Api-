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

  // --- Cart Quantity UI ---
  document.querySelectorAll('.cart-item-qty').forEach(function (qtyWrap) {
    const minusBtn = qtyWrap.querySelector('.qty-minus');
    const plusBtn = qtyWrap.querySelector('.qty-plus');
    const qtySpan = qtyWrap.querySelector('.qty-value');

    if (minusBtn && plusBtn && qtySpan) {
      minusBtn.addEventListener('click', function () {
        let val = parseInt(qtySpan.textContent, 10);
        if (val > 1) qtySpan.textContent = val - 1;
      });

      plusBtn.addEventListener('click', function () {
        let val = parseInt(qtySpan.textContent, 10);
        qtySpan.textContent = val + 1;
      });
    }
  });

  // --- Blog Filter UI ---
  document.querySelectorAll('.blog-filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.blog-filter-btn').forEach(function (b) {
        b.classList.remove('active');
      });
      this.classList.add('active');
    });
  });

  // --- Form Submission Feedback ---
  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sent!';
        submitBtn.style.background = 'var(--color-success)';
        submitBtn.style.color = 'var(--color-white)';
        setTimeout(function () {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
          submitBtn.style.color = '';
        }, 2000);
      }
    });
  });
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
