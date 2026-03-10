// Checkout Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadCartSummary();
  setupCheckoutForm();
  setupPaymentTabs();
  setupCardInputs();
});

// ==================== PAYMENT TABS ====================

let selectedPaymentMethod = 'card'; // 'card' | 'cash'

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
  const numberInput  = document.getElementById('cardNumber');
  const holderInput  = document.getElementById('cardHolder');
  const expiryInput  = document.getElementById('cardExpiry');
  const cvvInput     = document.getElementById('cardCvv');

  const numPreview    = document.getElementById('card-number-preview');
  const holderPreview = document.getElementById('card-holder-preview');
  const expiryPreview = document.getElementById('card-expiry-preview');

  if (!numberInput) return;

  // Format card number: "1234 5678 9012 3456"
  numberInput.addEventListener('input', () => {
    let val = numberInput.value.replace(/\D/g, '').slice(0, 16);
    let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    numberInput.value = formatted;

    // Live preview — mask first 12 digits
    const raw = val.padEnd(16, '•');
    const masked = raw.slice(0, 12).replace(/\d/g, '•') + raw.slice(12);
    numPreview.textContent = (masked.match(/.{1,4}/g) || ['••••', '••••', '••••', '••••']).join(' ');

    updateCardBrand(val);
  });

  // Cardholder name live preview
  holderInput.addEventListener('input', () => {
    const val = holderInput.value.trim().toUpperCase() || 'FULL NAME';
    holderPreview.textContent = val.slice(0, 22);
  });

  // Expiry format: "MM/YY"
  expiryInput.addEventListener('input', () => {
    let val = expiryInput.value.replace(/\D/g, '').slice(0, 4);
    if (val.length >= 3) val = val.slice(0, 2) + '/' + val.slice(2);
    expiryInput.value = val;
    expiryPreview.textContent = val || 'MM/YY';
  });

  // CVV — digits only
  cvvInput.addEventListener('input', () => {
    cvvInput.value = cvvInput.value.replace(/\D/g, '').slice(0, 4);
  });
}

// Detect card brand by first digits
function updateCardBrand(digits) {
  const brandEl = document.getElementById('card-brand-preview');
  const iconEl  = document.getElementById('card-type-icon');
  if (!brandEl) return;

  let brandSvg = '';
  let iconSvg  = '';

  if (/^4/.test(digits)) {
    // Visa
    brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 20" width="54" height="18">
      <text x="0" y="16" font-family="Arial,sans-serif" font-size="18" font-weight="bold" fill="white" letter-spacing="1">VISA</text>
    </svg>`;
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 20" width="36" height="14">
      <text x="0" y="14" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#1a1f71">VISA</text>
    </svg>`;
  } else if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) {
    // Mastercard
    brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="30" viewBox="0 0 48 30">
      <circle cx="18" cy="15" r="12" fill="#eb001b" opacity="0.9"/>
      <circle cx="30" cy="15" r="12" fill="#f79e1b" opacity="0.9"/>
      <path d="M24 5.8a12 12 0 0 1 0 18.4A12 12 0 0 1 24 5.8z" fill="#ff5f00"/>
    </svg>`;
    iconSvg = brandSvg.replace('opacity="0.9"', 'opacity="1"');
  } else if (/^3[47]/.test(digits)) {
    // Amex
    brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 24" width="54" height="18">
      <rect width="72" height="24" rx="4" fill="white" opacity="0.15"/>
      <text x="4" y="17" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="white">AMEX</text>
    </svg>`;
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 24" width="40" height="16">
      <text x="0" y="14" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#007bc1">AMEX</text>
    </svg>`;
  } else {
    // Default
    brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="30" viewBox="0 0 48 30">
      <circle cx="18" cy="15" r="12" fill="#eb001b" opacity="0.9"/>
      <circle cx="30" cy="15" r="12" fill="#f79e1b" opacity="0.9"/>
      <path d="M24 5.8a12 12 0 0 1 0 18.4A12 12 0 0 1 24 5.8z" fill="#ff5f00"/>
    </svg>`;
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9A9E8A" stroke-width="1.5"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`;
  }

  brandEl.innerHTML = brandSvg;
  if (iconEl) iconEl.innerHTML = iconSvg;
}

// ==================== CARD VALIDATION ====================

function validateCardForm() {
  const number = document.getElementById('cardNumber')?.value.replace(/\s/g, '') || '';
  const holder = document.getElementById('cardHolder')?.value.trim() || '';
  const expiry = document.getElementById('cardExpiry')?.value || '';
  const cvv    = document.getElementById('cardCvv')?.value || '';

  if (number.length < 13 || number.length > 19) {
    API.showNotification('Please enter a valid card number.', 'error');
    return false;
  }
  if (!luhnCheck(number)) {
    API.showNotification('Card number is invalid.', 'error');
    return false;
  }
  if (holder.length < 2) {
    API.showNotification('Please enter the cardholder name.', 'error');
    return false;
  }
  const expiryMatch = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!expiryMatch) {
    API.showNotification('Please enter a valid expiry date (MM/YY).', 'error');
    return false;
  }
  const month = parseInt(expiryMatch[1]);
  const year  = parseInt('20' + expiryMatch[2]);
  const now   = new Date();
  if (month < 1 || month > 12 || year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
    API.showNotification('Your card has expired.', 'error');
    return false;
  }
  if (cvv.length < 3) {
    API.showNotification('Please enter a valid CVV.', 'error');
    return false;
  }

  return true;
}

// Luhn algorithm — basic card number validation
function luhnCheck(num) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = parseInt(num[i]);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

// ==================== CART SUMMARY ====================

async function loadCartSummary() {
  const itemsContainer = document.querySelector('[data-checkout-items]');
  try {
    const cart = await API.getCart();
    const items = cart && cart.items ? cart.items : [];

    if (items.length === 0) {
      if (itemsContainer) {
        itemsContainer.innerHTML = '<p style="text-align:center;padding:24px;color:#6b7280;">Your cart is empty.</p>';
      }
      updateSummary(0);
      disablePlaceOrderBtn('Your cart is empty.');
      return;
    }

    const outOfStockItems = items.filter(i => i.productStock !== undefined && i.quantity > i.productStock);

    if (itemsContainer) {
      itemsContainer.innerHTML = items.map(item => {
        const img = resolveImg(item.productImageUrl);
        const stockWarning = (item.productStock !== undefined && item.quantity > item.productStock)
          ? `<p style="color:#e53e3e;font-size:0.75rem;margin-top:4px;">Only ${item.productStock} in stock (you have ${item.quantity})</p>`
          : '';
        return `
          <div class="checkout-item">
            <div class="checkout-item-image">
              <img src="${img}" alt="${item.productName}" onerror="this.src='assets/images/plant-1.jpg'">
            </div>
            <div class="checkout-item-info">
              <h4>${item.productName}</h4>
              <p>Qty: ${item.quantity}</p>
              ${stockWarning}
            </div>
            <div class="checkout-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
          </div>
        `;
      }).join('');
    }

    if (outOfStockItems.length > 0) {
      const names = outOfStockItems.map(i => `${i.productName} (available: ${i.productStock})`).join(', ');
      disablePlaceOrderBtn(`Insufficient stock for: ${names}. Please update your cart.`);
    }

    const subtotal = cart.totalAmount != null
      ? cart.totalAmount
      : items.reduce((s, i) => s + i.price * i.quantity, 0);
    updateSummary(subtotal);
  } catch (error) {
    if (itemsContainer) {
      itemsContainer.innerHTML = '<p style="text-align:center;padding:24px;color:#6b7280;">Could not load cart.</p>';
    }
  }
}

function disablePlaceOrderBtn(reason) {
  const btn = document.querySelector('[data-place-order-btn]');
  if (!btn) return;
  btn.disabled = true;
  btn.title = reason;
  btn.style.opacity = '0.5';
  btn.style.cursor = 'not-allowed';
  const notice = document.createElement('p');
  notice.style.cssText = 'color:#e53e3e;font-size:0.875rem;margin-top:0.75rem;text-align:center;';
  notice.textContent = reason;
  btn.parentElement.insertAdjacentElement('afterend', notice);
}

function resolveImg(url) {
  if (!url) return 'assets/images/plant-1.jpg';
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

function updateSummary(subtotal) {
  const shipping = subtotal > 0 ? 8.00 : 0;
  const tax = subtotal * 0.085;
  const total = subtotal + shipping + tax;

  const sub   = document.querySelector('[data-subtotal]');
  const ship  = document.querySelector('[data-shipping]');
  const taxEl = document.querySelector('[data-tax]');
  const tot   = document.querySelector('[data-total]');

  if (sub)   sub.textContent   = `$${subtotal.toFixed(2)}`;
  if (ship)  ship.textContent  = subtotal > 0 ? `$${shipping.toFixed(2)}` : 'Free';
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (tot)   tot.textContent   = `$${total.toFixed(2)}`;
}

// ==================== CHECKOUT FORM ====================

function setupCheckoutForm() {
  const form = document.querySelector('[data-checkout-form]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const shippingAddress = (document.getElementById('shippingAddress')?.value || '').trim();
    const contactPhone    = (document.getElementById('contactPhone')?.value    || '').trim();
    const btn = form.querySelector('[data-place-order-btn]');

    if (!shippingAddress) {
      API.showNotification('Please enter your shipping address.', 'error');
      return;
    }
    if (shippingAddress.length < 3) {
      API.showNotification('Shipping address must be at least 3 characters long.', 'error');
      return;
    }
    if (!contactPhone) {
      API.showNotification('Please enter your contact phone.', 'error');
      return;
    }

    // Validate card if card payment selected
    if (selectedPaymentMethod === 'card') {
      if (!validateCardForm()) return;
    }

    try {
      if (btn) { btn.disabled = true; btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Processing...'; }

      await API.createOrder(shippingAddress, contactPhone);

      API.showNotification('Order placed successfully! ??', 'success');
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1500);
    } catch (error) {
      API.showNotification(error.message || 'Failed to place order. Please try again.', 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Place Order'; }
    }
  });
}
