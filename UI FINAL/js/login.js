// Login handler
async function handleLogin(e) {
  e.preventDefault();

  const submitBtn = e.target?.querySelector('button[type="submit"]');
  const originalText = submitBtn?.textContent || 'Sign In';

  const email = document.querySelector('#email')?.value?.trim();
  const password = document.querySelector('#password')?.value;

  if (!email || !password) {
    alert('Please enter email and password');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';
  }

  try {
    const response = await API.login(email, password);

    const isAdmin = API.isAdmin();

    if (isAdmin) {
      window.location.href = 'admin/dashboard.html';
    } else {
      window.location.href = 'profile.html';
    }

  } catch (error) {
    console.error('Login error:', error);

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }

    alert(error.message || 'Login failed. Please try again.');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.querySelector('#login-form') || document.querySelector('form');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  } else {
    console.error('Login form not found!');
  }
});
