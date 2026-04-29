// ============================================================
// CHECKOUT PAGE
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadCartSummary();
  setupPaymentTabs();
  setupCardInputs();
  setupCheckoutForm();
});

// ==================== CART SUMMARY ====================

async function loadCartSummary() {
  const itemsContainer  = document.querySelector('[data-checkout-items]');
  const subtotalEl      = document.querySelector('[data-subtotal]');
  const shippingEl      = document.querySelector('[data-shipping]');
  const taxEl           = document.querySelector('[data-tax]');
  const totalEl         = document.querySelector('[data-total]');

  if (!itemsContainer) return;

  try {
    const cart = await API.getCart();
    const items = cart?.items || cart || [];

    if (!Array.isArray(items) || items.length === 0) {
      itemsContainer.innerHTML = '<p style="text-align:center;padding:24px;color:#6b7280;">Your cart is empty.</p>';
      if (subtotalEl) subtotalEl.textContent = fmt(0);
      if (taxEl)      taxEl.textContent      = fmt(0);
      if (totalEl)    totalEl.textContent    = fmt(0);
      return;
    }

    const sym = window.CURRENCY_SYMBOL || '$';

    itemsContainer.innerHTML = items.map(item => {
      const img   = resolveImg(item.productImageUrl || item.imageUrl);
      const price = parseFloat(item.productPrice ?? item.price ?? 0);
      const qty   = item.quantity || 1;
      return `
        <div class="checkout-item">
          <div class="checkout-item-image">
            <img src="${img}" alt="${item.productName || item.name}" onerror="this.src='assets/images/plant-1.jpg'">
          </div>
          <div class="checkout-item-info">
            <h4>${item.productName || item.name}</h4>
            <p>Qty: ${qty}</p>
          </div>
          <div class="checkout-item-price">${sym}${(price * qty).toFixed(2)}</div>
        </div>`;
    }).join('');

    const subtotal = items.reduce((sum, i) => {
      const p = parseFloat(i.productPrice ?? i.price ?? 0);
      return sum + p * (i.quantity || 1);
    }, 0);

    const shipping = subtotal >= 50 ? 0 : 5.99;
    const tax      = subtotal * 0.1;
    const total    = subtotal + shipping + tax;

    if (subtotalEl) subtotalEl.textContent = fmt(subtotal);
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : fmt(shipping);
    if (taxEl)      taxEl.textContent      = fmt(tax);
    if (totalEl)    totalEl.textContent    = fmt(total);

  } catch (err) {
    console.error('Failed to load cart:', err);
    itemsContainer.innerHTML = '<p style="text-align:center;color:#999;">Could not load cart.</p>';
  }
}

function fmt(val) {
  const sym = window.CURRENCY_SYMBOL || '$';
  return sym + parseFloat(val).toFixed(2);
}

function resolveImg(url) {
  if (!url) return 'assets/images/plant-1.jpg';
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

// ==================== PAYMENT TABS ====================

let selectedPaymentMethod = 'card';

function setupPaymentTabs() {
  const tabs = document.querySelectorAll('.payment-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      selectedPaymentMethod = tab.dataset.tab;
      document.getElementById('panel-card').style.display = selectedPaymentMethod === 'card' ? 'block' : 'none';
      document.getElementById('panel-cash').style.display = selectedPaymentMethod === 'cash' ? 'block' : 'none';
    });
  });
}

// ==================== CARD INPUTS / LIVE PREVIEW ====================

function setupCardInputs() {
  const numberInput   = document.getElementById('cardNumber');
  const holderInput   = document.getElementById('cardHolder');
  const expiryInput   = document.getElementById('cardExpiry');
  const cvvInput      = document.getElementById('cardCvv');
  const numPreview    = document.getElementById('card-number-preview');
  const holderPreview = document.getElementById('card-holder-preview');
  const expiryPreview = document.getElementById('card-expiry-preview');

  if (!numberInput) return;

  numberInput.addEventListener('input', () => {
    let val = numberInput.value.replace(/\D/g, '').slice(0, 16);
    numberInput.value = val.match(/.{1,4}/g)?.join(' ') || val;
    const raw    = val.padEnd(16, '•');
    const masked = raw.slice(0, 12).replace(/\d/g, '•') + raw.slice(12);
    numPreview.textContent = (masked.match(/.{1,4}/g) || ['••••','••••','••••','••••']).join(' ');
    updateCardBrand(val);
  });

  holderInput.addEventListener('input', () => {
    holderPreview.textContent = (holderInput.value.trim().toUpperCase() || 'FULL NAME').slice(0, 22);
  });

  expiryInput.addEventListener('input', () => {
    let val = expiryInput.value.replace(/\D/g, '').slice(0, 4);
    if (val.length >= 3) val = val.slice(0, 2) + '/' + val.slice(2);
    expiryInput.value = val;
    expiryPreview.textContent = val || 'MM/YY';
  });

  cvvInput.addEventListener('input', () => {
    cvvInput.value = cvvInput.value.replace(/\D/g, '').slice(0, 4);
  });
}

function updateCardBrand(digits) {
  const icon = document.getElementById('card-type-icon');
  const brandPreview = document.getElementById('card-brand-preview');
  if (!icon) return;

  let brand = '';
  if (/^4/.test(digits))       brand = 'visa';
  else if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) brand = 'mastercard';
  else if (/^3[47]/.test(digits))  brand = 'amex';

  const brandSvgs = {
    visa: `<svg viewBox="0 0 48 30" width="48" height="30"><rect width="48" height="30" rx="4" fill="#1a1f71"/><text x="8" y="22" font-family="Arial" font-weight="bold" font-size="14" fill="white">VISA</text></svg>`,
    mastercard: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="30" viewBox="0 0 48 30"><circle cx="18" cy="15" r="12" fill="#eb001b" opacity="0.9"/><circle cx="30" cy="15" r="12" fill="#f79e1b" opacity="0.9"/><path d="M24 5.8a12 12 0 0 1 0 18.4A12 12 0 0 1 24 5.8z" fill="#ff5f00"/></svg>`,
    amex: `<svg viewBox="0 0 48 30" width="48" height="30"><rect width="48" height="30" rx="4" fill="#007bc1"/><text x="6" y="22" font-family="Arial" font-weight="bold" font-size="11" fill="white">AMEX</text></svg>`
  };

  if (brandPreview) brandPreview.innerHTML = brandSvgs[brand] || brandSvgs.mastercard;
}

// ==================== FORM VALIDATION ====================

function validateCardFields() {
  const num    = document.getElementById('cardNumber')?.value.replace(/\s/g, '') || '';
  const holder = document.getElementById('cardHolder')?.value.trim() || '';
  const expiry = document.getElementById('cardExpiry')?.value.trim() || '';
  const cvv    = document.getElementById('cardCvv')?.value.trim() || '';

  if (num.length < 13 || num.length > 16)     { API.showNotification('Please enter a valid card number (13–16 digits).', 'error'); return false; }
  if (holder.length < 2)                       { API.showNotification('Please enter the cardholder name.', 'error'); return false; }
  if (!/^\d{2}\/\d{2}$/.test(expiry))         { API.showNotification('Please enter expiry in MM/YY format.', 'error'); return false; }
  if (cvv.length < 3)                         { API.showNotification('Please enter a valid CVV (3–4 digits).', 'error'); return false; }

  const [mm, yy] = expiry.split('/').map(Number);
  const now  = new Date();
  const exp  = new Date(2000 + yy, mm - 1, 1);
  if (mm < 1 || mm > 12 || exp < new Date(now.getFullYear(), now.getMonth(), 1)) {
    API.showNotification('Your card has expired or the date is invalid.', 'error');
    return false;
  }

  return true;
}

// ==================== CHECKOUT FORM ====================

function setupCheckoutForm() {
  const form = document.querySelector('[data-checkout-form]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const shippingAddress = document.getElementById('shippingAddress')?.value.trim();
    const contactPhone    = document.getElementById('contactPhone')?.value.trim();

    if (!shippingAddress) { API.showNotification('Please enter a shipping address.', 'error'); return; }
    if (!contactPhone)    { API.showNotification('Please enter a contact phone number.', 'error'); return; }

    if (selectedPaymentMethod === 'card') {
      if (!validateCardFields()) return;
    }

    const btn = form.querySelector('[data-place-order-btn]');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        Placing Order...`;
    }

    try {
      const order = await API.createOrder(shippingAddress, contactPhone);

      API.showNotification('Order placed successfully! Redirecting…', 'success');

      setTimeout(() => {
        window.location.href = `profile.html?order=${order.id}`;
      }, 1800);

    } catch (err) {
      console.error('Order error:', err);
      API.showNotification(err.message || 'Failed to place order. Please try again.', 'error');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Place Order`;
      }
    }
  });
}
