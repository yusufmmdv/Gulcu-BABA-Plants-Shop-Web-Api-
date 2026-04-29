// Cart Page JavaScript
let cartData = null;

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
  await loadCart();
  setupEventListeners();
});

async function loadCart() {
  const container = document.querySelector('[data-cart-items]');
  if (container) container.innerHTML = '<p style="text-align:center;padding:40px;color:#6b7280;">Loading...</p>';
  try {
    cartData = await API.getCart();
    displayCart(cartData);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function displayCart(cart) {
  const container = document.querySelector('[data-cart-items]');
  if (!container) return;

  const items = cart && cart.items ? cart.items : [];

  if (items.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px 20px;">
        <p style="color:#6b7280;margin-bottom:1rem;">Your cart is empty</p>
        <a href="products.html" class="btn btn-primary">Browse Plants</a>
      </div>
    `;
    updateSummary(0);
    return;
  }

  container.innerHTML = items.map(item => {
    const img = resolveImageUrl(item.productImageUrl) || 'assets/images/plant-1.jpg';
    const subtotal = (item.price * item.quantity).toFixed(2);
    return `
      <div class="cart-item" data-cart-item-id="${item.productId}">
        <div class="cart-item-image">
          <img src="${img}" alt="${item.productName}" loading="lazy" onerror="this.src='assets/images/plant-1.jpg'">
        </div>
        <div class="cart-item-info">
          <h3><a href="product.html?id=${item.productId}">${item.productName}</a></h3>
        </div>
        <div class="cart-item-qty">
          <button class="qty-minus" aria-label="Decrease quantity" onclick="changeQty(${item.productId}, ${item.quantity - 1})">-</button>
          <span class="qty-value">${item.quantity}</span>
          <button class="qty-plus" aria-label="Increase quantity" onclick="changeQty(${item.productId}, ${item.quantity + 1})">+</button>
        </div>
        <div class="cart-item-price">${window.CURRENCY_SYMBOL || '$'}${subtotal}</div>
        <button class="cart-item-remove" aria-label="Remove item" onclick="removeFromCartHandler(${item.productId})">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `;
  }).join('');

  const subtotalVal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  updateSummary(cart.totalAmount != null ? cart.totalAmount : subtotalVal);
}

function updateSummary(subtotal) {
  const shipping = subtotal > 0 ? 8.00 : 0;
  const tax = subtotal * 0.085;
  const total = subtotal + shipping + tax;

  const sub = document.querySelector('[data-subtotal]');
  const ship = document.querySelector('[data-shipping]');
  const taxEl = document.querySelector('[data-tax]');
  const tot = document.querySelector('[data-total]');
  const sym = window.CURRENCY_SYMBOL || '$';

  if (sub) sub.textContent = `${sym}${subtotal.toFixed(2)}`;
  if (ship) ship.textContent = subtotal > 0 ? `${sym}${shipping.toFixed(2)}` : 'Free';
  if (taxEl) taxEl.textContent = `${sym}${tax.toFixed(2)}`;
  if (tot) tot.textContent = `${sym}${total.toFixed(2)}`;

  window.cartTotal = total;
}

async function changeQty(productId, newQty) {
  if (newQty < 1) {
    await removeFromCartHandler(productId);
    return;
  }
  try {
    cartData = await API.updateCartItem(productId, newQty);
    displayCart(cartData);
  } catch (error) {
    API.handleAPIError(error);
  }
}

async function removeFromCartHandler(productId) {
  try {
    await API.removeFromCart(productId);
    await loadCart();
    API.showNotification('Item removed from cart', 'info');
  } catch (error) {
    API.handleAPIError(error);
  }
}

function setupEventListeners() {
  const continueShopping = document.querySelector('[data-continue-shopping]');
  if (continueShopping) {
    continueShopping.addEventListener('click', () => {
      window.location.href = 'products.html';
    });
  }

  const clearCart = document.querySelector('[data-clear-cart]');
  if (clearCart) {
    clearCart.addEventListener('click', async () => {
      if (confirm('Clear your entire cart?')) {
        try {
          await API.clearCart();
          await loadCart();
          API.showNotification('Cart cleared', 'info');
        } catch (error) {
          API.handleAPIError(error);
        }
      }
    });
  }

  const checkoutBtn = document.querySelector('[data-checkout-btn]');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (!cartData || !cartData.items || cartData.items.length === 0) {
        API.showNotification('Your cart is empty', 'error');
        return;
      }
      window.location.href = 'checkout.html';
    });
  }
}
