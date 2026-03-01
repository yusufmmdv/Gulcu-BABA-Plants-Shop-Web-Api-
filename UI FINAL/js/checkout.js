// Checkout Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadCartSummary();
  setupCheckoutForm();
});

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
      return;
    }

    if (itemsContainer) {
      itemsContainer.innerHTML = items.map(item => {
        const img = resolveImg(item.productImageUrl);
        return `
          <div class="checkout-item">
            <div class="checkout-item-image">
              <img src="${img}" alt="${item.productName}" onerror="this.src='assets/images/plant-1.jpg'">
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

    try {
      if (btn) { btn.disabled = true; btn.textContent = 'Placing Order...'; }

      await API.createOrder(shippingAddress, contactPhone);

      API.showNotification('Order placed successfully!', 'success');
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1500);
    } catch (error) {
      API.handleAPIError(error);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Place Order'; }
    }
  });
}
