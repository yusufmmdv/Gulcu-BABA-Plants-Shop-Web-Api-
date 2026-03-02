// ==================== Toast System ====================
function showToast(message, type = 'error', title = '') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    error:   '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    warning: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info:    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  };
  const titles = { error: 'Error', success: 'Success', warning: 'Warning', info: 'Info' };
  const closeIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <div class="toast-body">
      <p class="toast-title">${title || titles[type] || ''}</p>
      <p class="toast-msg">${message}</p>
    </div>
    <button class="toast-close" aria-label="Close">${closeIcon}</button>
    <div class="toast-progress"></div>
  `;

  container.appendChild(toast);

  const close = () => {
    toast.classList.add('toast-hiding');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  toast.querySelector('.toast-close').addEventListener('click', close);
  setTimeout(close, 4000);
}

// ==================== Login ====================
async function handleLogin(e) {
  e.preventDefault();

  const submitBtn = e.target?.querySelector('button[type="submit"]');
  const originalText = submitBtn?.textContent || 'Sign In';

  const email = document.querySelector('#email')?.value?.trim();
  const password = document.querySelector('#password')?.value;

  if (!email || !password) {
    showToast('Please enter your email and password.', 'warning');
    return;
  }

  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Logging in...'; }

  try {
    await API.login(email, password);
    showToast('Welcome back!', 'success', 'Logged in');
    setTimeout(() => {
      window.location.href = API.isAdmin() ? 'admin/dashboard.html' : 'profile.html';
    }, 600);
  } catch (error) {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }

    if (error.message === 'EMAIL_NOT_CONFIRMED') {
      showUnconfirmedEmailMessage(email);
    } else {
      showToast(error.message || 'Login failed. Please try again.', 'error');
    }
  }
}

function showUnconfirmedEmailMessage(email) {
  const existing = document.getElementById('email-confirm-notice');
  if (existing) existing.remove();

  const form = document.querySelector('#login-form') || document.querySelector('form');
  if (!form) return;

  const notice = document.createElement('div');
  notice.id = 'email-confirm-notice';
  notice.style.cssText = `background:#fffbeb;border:1px solid #fbbf24;border-radius:8px;padding:14px 16px;margin-top:16px;font-size:0.9rem;color:#92400e;line-height:1.5;`;
  notice.innerHTML = `<strong>Email not confirmed.</strong> Please check your inbox.
    <br><a href="#" id="resend-link" style="color:#2d6a4f;font-weight:600;text-decoration:underline;">Resend confirmation email</a>`;
  form.after(notice);

  document.getElementById('resend-link').addEventListener('click', async (e) => {
    e.preventDefault();
    const link = e.target;
    link.textContent = 'Sending...';
    try {
      await API.request('/auth/resend-confirmation', { method: 'POST', body: JSON.stringify({ email }) });
      notice.innerHTML = `<strong>Confirmation email sent</strong> to <strong>${email}</strong>. Please check your inbox.`;
      notice.style.background = '#f0fdf4';
      notice.style.borderColor = '#86efac';
      notice.style.color = '#166534';
    } catch (err) {
      link.textContent = 'Resend confirmation email';
      showToast(err.message || 'Failed to resend. Please try again.', 'error');
    }
  });
}

// ==================== Register ====================
async function handleRegister(e) {
  e.preventDefault();

  const submitBtn = e.target?.querySelector('button[type="submit"]');
  const originalText = submitBtn?.textContent || 'Create Account';

  const name = document.querySelector('#name')?.value?.trim() || '';
  const email = document.querySelector('#reg-email')?.value?.trim();
  const password = document.querySelector('#reg-password')?.value;
  const confirmPassword = document.querySelector('#confirm-password')?.value;

  if (!name) { showToast('Please enter your full name.', 'warning'); return; }
  if (!email) { showToast('Please enter your email address.', 'warning'); return; }
  if (!password) { showToast('Please enter a password.', 'warning'); return; }
  if (password !== confirmPassword) { showToast('Passwords do not match.', 'error'); return; }

  const nameParts = name.split(' ').filter(p => p.length > 0);
  const firstName = nameParts[0] || 'User';
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Creating account...'; }

  try {
    await API.register(firstName, lastName, email, password);
    showEmailOverlay(email);
  } catch (error) {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
    const msg = error.message || '';
    if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('taken') || msg.toLowerCase().includes('in use')) {
      showToast('This email is already registered. Please log in.', 'warning', 'Email Taken');
    } else if (msg.toLowerCase().includes('password')) {
      showToast('Password must be at least 6 characters with uppercase, lowercase and a digit.', 'warning', 'Weak Password');
    } else {
      showToast(msg || 'Registration failed. Please try again.', 'error');
    }
  }
}

function showEmailOverlay(email) {
  const overlay = document.getElementById('email-overlay');
  const emailEl = document.getElementById('overlay-email');
  if (!overlay) return;
  if (emailEl) emailEl.textContent = email;
  overlay.style.display = 'flex';
  overlay._email = email;
}

window.resendConfirmation = async function () {
  const overlay = document.getElementById('email-overlay');
  const email = overlay?._email;
  const btn = document.getElementById('resend-btn');
  if (!email || !btn) return;
  btn.disabled = true;
  btn.textContent = 'Sending...';
  try {
    await API.request('/auth/resend-confirmation', { method: 'POST', body: JSON.stringify({ email }) });
    btn.textContent = 'Sent! Check your inbox.';
    btn.style.borderColor = '#86efac';
    btn.style.color = '#166534';
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'Resend email';
    showToast(err.message || 'Failed to resend. Try again.', 'error');
  }
};

// ==================== Init ====================
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.querySelector('#login-form') || document.querySelector('[data-login-form]');
  const registerForm = document.querySelector('[data-register-form]');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (registerForm) registerForm.addEventListener('submit', handleRegister);
  if (!loginForm && !registerForm) {
    const form = document.querySelector('form');
    if (form) form.addEventListener('submit', handleLogin);
  }

  initGoogleSignIn();
});

// ==================== Google Sign-In ====================
function initGoogleSignIn() {
  if (typeof google === 'undefined' || !google.accounts) {
    setTimeout(initGoogleSignIn, 100);
    return;
  }

  google.accounts.id.initialize({
    client_id: '884308281435-kat673ddbgaeus5v9c9sjhhclevchmm7.apps.googleusercontent.com',
    callback: handleGoogleCredential
  });

  const container = document.getElementById('google-signin-btn');
  if (container) {
    google.accounts.id.renderButton(container, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'signin_with'
    });
  }
}

async function handleGoogleCredential(response) {
  try {
    const result = await API.googleLogin(response.credential);
    showToast('Signed in with Google!', 'success');
    setTimeout(() => {
      if (result.roles && result.roles.includes('Admin')) {
        window.location.href = 'admin/dashboard.html';
      } else {
        window.location.href = 'profile.html';
      }
    }, 800);
  } catch (error) {
    showToast(error.message || 'Google sign-in failed. Please try again.', 'error');
  }
}
