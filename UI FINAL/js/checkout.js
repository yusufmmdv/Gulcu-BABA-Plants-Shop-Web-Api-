let checkoutCart = null;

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

  setupPageInteractions();
  await loadCheckoutData();
  setupCheckoutSubmit();
});

function setupPageInteractions() {
  const mobileToggle = document.querySelector('.mobile-toggle');
  const headerNav = document.querySelector('.header-nav');
  if (mobileToggle && headerNav) {
    mobileToggle.addEventListener('click', function () {
      headerNav.classList.toggle('active');
      this.classList.toggle('active');
      document.body.style.overflow = headerNav.classList.contains('active') ? 'hidden' : '';
    });
  }

  const searchBtn = document.querySelector('.search-btn');
  const searchOverlay = document.querySelector('.search-overlay');
  const searchClose = document.querySelector('.search-modal-close');

  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      if (searchOverlay) {
        searchOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  }

  if (searchClose) {
    searchClose.addEventListener('click', () => {
      if (searchOverlay) {
        searchOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  if (searchOverlay) {
    searchOverlay.addEventListener('click', (event) => {
      if (event.target === searchOverlay) {
        searchOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchOverlay) {
      searchOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

async function loadCheckoutData() {
  const itemsContainer = document.querySelector('[data-checkout-items]');

  try {
    checkoutCart = await API.getCart();
    const items = checkoutCart && checkoutCart.items ? checkoutCart.items : [];

    if (items.length === 0) {
      if (itemsContainer) {
        itemsContainer.innerHTML = '<p style="text-align:center;padding:24px;color:#6b7280;">Your cart is empty.</p>';
      }
      API.showNotification('Your cart is empty', 'error');
      setTimeout(() => {
        window.location.href = 'cart.html';
      }, 800);
      return;
    }

    renderCheckoutItems(items);
    const subtotalVal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    updateSummary(checkoutCart.totalAmount != null ? checkoutCart.totalAmount : subtotalVal);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function renderCheckoutItems(items) {
  const itemsContainer = document.querySelector('[data-checkout-items]');
  if (!itemsContainer) return;

  itemsContainer.innerHTML = items.map(item => {
    const img = resolveImageUrl(item.productImageUrl) || 'assets/images/plant-1.jpg';
    return `
      <div class="checkout-item">
        <div class="checkout-item-image">
          <img src="${img}" alt="${item.productName}" loading="lazy" onerror="this.src='assets/images/plant-1.jpg'">
        </div>
        <div class="checkout-item-info">
          <h4>${item.productName}</h4>
          <p>Qty: ${item.quantity}</p>
        </div>
        <div class="checkout-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      </div>
    `;
  }).join('');
}

function updateSummary(subtotal) {
  const shipping = subtotal > 0 ? 8.00 : 0;
  const tax = subtotal * 0.085;
  const total = subtotal + shipping + tax;

  const sub = document.querySelector('[data-subtotal]');
  const ship = document.querySelector('[data-shipping]');
  const taxEl = document.querySelector('[data-tax]');
  const tot = document.querySelector('[data-total]');

  if (sub) sub.textContent = `$${subtotal.toFixed(2)}`;
  if (ship) ship.textContent = subtotal > 0 ? `$${shipping.toFixed(2)}` : 'Free';
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (tot) tot.textContent = `$${total.toFixed(2)}`;
}

function setupCheckoutSubmit() {
  const form = document.querySelector('[data-checkout-form]');
  const btn = document.querySelector('[data-place-order-btn]');
  if (!form || !btn) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!checkoutCart || !checkoutCart.items || checkoutCart.items.length === 0) {
      API.showNotification('Your cart is empty', 'error');
      return;
    }

    const shippingAddress = form.shippingAddress.value.trim();
    const contactPhone = form.contactPhone.value.trim();

    if (!shippingAddress || !contactPhone) {
      API.showNotification('Please fill all required fields', 'error');
      return;
    }

    try {
      btn.disabled = true;
      btn.textContent = 'Processing...';

      await API.createOrder(shippingAddress, contactPhone);

      try {
        await API.clearCart();
      } catch (clearError) {
        console.warn('Cart clear skipped:', clearError);
      }

      API.showNotification('Order placed successfully!', 'success');
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1400);
    } catch (error) {
      API.handleAPIError(error);
      btn.disabled = false;
      btn.textContent = 'Place Order';
    }
  });
}
