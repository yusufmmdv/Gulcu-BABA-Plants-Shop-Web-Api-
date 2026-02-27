// Cart Page JavaScript
let cartData = null;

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
  try {
    cartData = await API.getCart();
    displayCart(cartData);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function displayCart(cart) {
  const cartContainer = document.querySelector('[data-cart-items]') || 
                        document.querySelector('.cart-items') ||
                        document.querySelector('.cart-content');

  if (!cartContainer) {
    console.error('Cart container not found');
    return;
  }

  const items = cart.items || [];

  if (items.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <p>Səbətiniz boşdur</p>
        <a href="/products.html" class="btn btn-primary">Alış-verişə Davam Et</a>
      </div>
    `;
    updateCartSummary(null);
    return;
  }

  cartContainer.innerHTML = items.map(item => `
    <div class="cart-item" data-item-id="${item.id}">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="cart-item-details">
        <h3>${item.name}</h3>
        <p class="item-price">₼${item.price?.toFixed(2) || '0.00'}</p>
      </div>
      <div class="cart-item-quantity">
        <button onclick="updateQuantity('${item.id}', ${Math.max(1, item.quantity - 1)})">−</button>
        <input type="number" value="${item.quantity}" min="1" 
               onchange="updateQuantity('${item.id}', parseInt(this.value))"
               aria-label="Miqdar">
        <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
      </div>
      <div class="cart-item-total">
        ₼${(item.price * item.quantity)?.toFixed(2) || '0.00'}
      </div>
      <button class="btn-remove" onclick="removeFromCartHandler('${item.id}')" 
              aria-label="Sil">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
      </button>
    </div>
  `).join('');

  updateCartSummary(cart);
}

function updateCartSummary(cart) {
  const subtotalEl = document.querySelector('[data-subtotal]');
  const shippingEl = document.querySelector('[data-shipping]');
  const taxEl = document.querySelector('[data-tax]');
  const totalEl = document.querySelector('[data-total]');

  if (!cart || !cart.items || cart.items.length === 0) {
    if (subtotalEl) subtotalEl.textContent = '₼0.00';
    if (shippingEl) shippingEl.textContent = '₼0.00';
    if (taxEl) taxEl.textContent = '₼0.00';
    if (totalEl) totalEl.textContent = '₼0.00';
    return;
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = cart.shippingCost || 0;
  const tax = (subtotal + shipping) * 0.18; // 18% VAT
  const total = subtotal + shipping + tax;

  if (subtotalEl) subtotalEl.textContent = `₼${subtotal.toFixed(2)}`;
  if (shippingEl) shippingEl.textContent = `₼${shipping.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `₼${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `₼${total.toFixed(2)}`;

  // Store for checkout
  window.cartTotal = total;
}

async function updateQuantity(itemId, quantity) {
  if (quantity < 1) {
    await removeFromCartHandler(itemId);
    return;
  }

  try {
    await API.updateCartItem(itemId, quantity);
    await loadCart();
    API.showNotification('Səbət yeniləndi', 'info');
  } catch (error) {
    API.handleAPIError(error);
  }
}

async function removeFromCartHandler(itemId) {
  try {
    await API.removeFromCart(itemId);
    await loadCart();
    API.showNotification('Məhsul səbətdən çıxarıldı', 'info');
  } catch (error) {
    API.handleAPIError(error);
  }
}

function setupEventListeners() {
  // Continue Shopping
  const continueShopping = document.querySelector('[data-continue-shopping]');
  if (continueShopping) {
    continueShopping.addEventListener('click', () => {
      window.location.href = 'products.html';
    });
  }

  // Clear Cart
  const clearCart = document.querySelector('[data-clear-cart]');
  if (clearCart) {
    clearCart.addEventListener('click', async () => {
      if (confirm('Səbətinizi boşaltmaq istəyirsiniz mi?')) {
        try {
          await API.clearCart();
          await loadCart();
          API.showNotification('Səbət boşaldıldı', 'info');
        } catch (error) {
          API.handleAPIError(error);
        }
      }
    });
  }

  // Checkout
  const checkoutBtn = document.querySelector('[data-checkout-btn]') ||
                      document.querySelector('.btn-checkout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', proceedToCheckout);
  }

  // Coupon Code
  const couponForm = document.querySelector('[data-coupon-form]');
  if (couponForm) {
    couponForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.querySelector('[data-coupon-input]').value;
      // TODO: Implement coupon validation with API
      API.showNotification('Kupon tətbiq edildi!', 'success');
    });
  }
}

async function proceedToCheckout() {
  if (!cartData || !cartData.items || cartData.items.length === 0) {
    API.showNotification('Səbətiniz boşdur', 'warning');
    return;
  }

  const shippingInfo = getShippingInfo();
  const billingInfo = getBillingInfo();

  if (!shippingInfo || !billingInfo) {
    API.showNotification('Lütfən bütün məlumatları doldurun', 'warning');
    return;
  }

  try {
    const order = {
      items: cartData.items,
      shippingAddress: shippingInfo.address,
      billingAddress: billingInfo.address,
      phone: shippingInfo.phone,
      email: shippingInfo.email,
      totalAmount: window.cartTotal || 0,
      paymentMethod: document.querySelector('[data-payment-method]')?.value || 'card'
    };

    const result = await API.createOrder(order);
    
    API.showNotification('Sifariş yaradıldı!', 'success');
    
    // Redirect to order confirmation or payment
    setTimeout(() => {
      window.location.href = `/order-confirmation.html?orderId=${result.id}`;
    }, 1500);
  } catch (error) {
    API.handleAPIError(error);
  }
}

function getShippingInfo() {
  return {
    address: document.querySelector('[data-shipping-address]')?.value,
    city: document.querySelector('[data-shipping-city]')?.value,
    phone: document.querySelector('[data-shipping-phone]')?.value,
    email: document.querySelector('[data-shipping-email]')?.value,
  };
}

function getBillingInfo() {
  const sameAsShipping = document.querySelector('[data-same-billing]')?.checked;
  
  if (sameAsShipping) {
    return getShippingInfo();
  }

  return {
    address: document.querySelector('[data-billing-address]')?.value,
    city: document.querySelector('[data-billing-city]')?.value,
  };
}
