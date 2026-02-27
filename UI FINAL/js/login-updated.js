// ==================== LOGIN.JS - UPDATED VERSION ====================
// ????????? ??? ????????? role-based redirect

document.addEventListener('DOMContentLoaded', initLoginPage);

function initLoginPage() {
  // Handle login form
  const loginForm = document.querySelector('[data-login-form]') ||
                   document.querySelector('form[id*="login"]') ||
                   document.querySelector('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Handle register form
  const registerForm = document.querySelector('[data-register-form]') ||
                       document.querySelector('form[id*="register"]');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  // Toggle password visibility
  const togglePwdBtns = document.querySelectorAll('[data-toggle-password]');
  togglePwdBtns.forEach(btn => {
    btn.addEventListener('click', togglePasswordVisibility);
  });
}

async function handleLogin(e) {
  e.preventDefault();

  const email = document.querySelector('[data-email-input]')?.value ||
                document.querySelector('input[type="email"]')?.value ||
                document.querySelector('#email')?.value;
  const password = document.querySelector('[data-password-input]')?.value ||
                   document.querySelector('input[type="password"]')?.value ||
                   document.querySelector('#password')?.value;

  if (!email || !password) {
    API.showNotification('Lütf?n e-mail v? parolu daxil edin', 'warning');
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn?.textContent || 'Daxil ol';
  
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Yükl?nir...';
  }

  try {
    console.log('?? Attempting login for:', email);
    
    const response = await API.login(email, password);
    
    console.log('? Login successful:', response);

    // ????????? ?????? ????????????
    const userData = {
      email: response.email || email,
      roles: response.roles || [],
      expireAt: response.expireAt
    };
    localStorage.setItem('userData', JSON.stringify(userData));

    API.showNotification('U?urla daxil oldunuz!', 'success');
    
    // ???????? ? ??????????? ?? ????
    setTimeout(() => {
      redirectBasedOnRole(userData.roles);
    }, 800);

  } catch (error) {
    console.error('? Login error:', error);
    
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }

    if (error.status === 401) {
      API.showNotification('E-mail v? ya parol s?hvdir', 'error');
    } else if (error.message && error.message.includes('Failed to fetch')) {
      API.showNotification('Backend server? qo?ulmaq mümkün deyil. Lütf?n backend-in i?l?diyind?n ?min olun.', 'error');
    } else {
      API.handleAPIError(error);
    }
  }
}

/**
 * Redirect user based on their role
 */
function redirectBasedOnRole(roles) {
  console.log('?? Redirecting based on roles:', roles);

  // ????????? ???????? ?? ???????
  if (roles && Array.isArray(roles) && roles.includes('Admin')) {
    console.log('?? Admin detected - redirecting to admin dashboard');
    window.location.href = '/admin/dashboard.html';
  } else {
    console.log('?? Regular user - redirecting to profile');
    window.location.href = '/profile.html';
  }
}

async function handleRegister(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;

  // Get values directly from inputs
  const name = document.querySelector('#name')?.value?.trim();
  const email = document.querySelector('#reg-email')?.value?.trim() ||
                document.querySelector('#email')?.value?.trim();
  const password = document.querySelector('#reg-password')?.value ||
                   document.querySelector('#password')?.value;
  const confirmPassword = document.querySelector('#confirm-password')?.value;

  // Validation
  if (!email || !password || !name) {
    API.showNotification('Lütf?n bütün m?lumatlar? doldurun', 'warning');
    return;
  }

  if (password !== confirmPassword) {
    API.showNotification('Parollar uy?un g?lmir', 'error');
    return;
  }

  if (password.length < 6) {
    API.showNotification('Parol minimum 6 simvoldan ibar?t olmal?d?r', 'warning');
    return;
  }

  // Disable button and show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Gönd?rilir...';

  try {
    console.log('?? Sending registration request...', { name, email });
    
    const response = await API.apiCall('/auth/register', 'POST', {
      name: name,
      email: email,
      password: password,
    });

    console.log('? Registration response:', response);

    if (response.token) {
      API.setAuthToken(response.token);
      
      // ????????? ?????? ????????????
      const userData = {
        email: response.email || email,
        roles: response.roles || ['User'],
        expireAt: response.expireAt
      };
      localStorage.setItem('userData', JSON.stringify(userData));

      submitBtn.textContent = 'U?urlu!';
      API.showNotification('Qeydiyyat tamamland?!', 'success');
      
      setTimeout(() => {
        redirectBasedOnRole(userData.roles);
      }, 1500);
    } else {
      throw new Error('Token al?nmad?. Backend düzgün cavab vermir.');
    }
  } catch (error) {
    console.error('? Registration error:', error);
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
    
    if (error.status === 409 || (error.message && error.message.includes('already exists'))) {
      API.showNotification('Bu e-mail art?q istifad? olunur', 'error');
    } else if (error.message && error.message.includes('Failed to fetch')) {
      API.showNotification('Backend serveri i?l?mir. Z?hm?t olmasa backend-i yoxlay?n.', 'error');
    } else {
      API.showNotification(error.message || 'Qeydiyyat x?tas?', 'error');
    }
  }
}

function togglePasswordVisibility(e) {
  e.preventDefault();
  const input = e.target.closest('[data-toggle-password]').parentElement.querySelector('input[type="password"], input[type="text"]');
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  e.target.closest('button').classList.toggle('active');
}

// Helper function to check if user is admin
function isAdmin() {
  const userData = localStorage.getItem('userData');
  if (!userData) return false;
  
  try {
    const data = JSON.parse(userData);
    return data.roles && Array.isArray(data.roles) && data.roles.includes('Admin');
  } catch (e) {
    return false;
  }
}

// Export functions
if (typeof window !== 'undefined') {
  window.handleLogin = handleLogin;
  window.handleRegister = handleRegister;
  window.isAdmin = isAdmin;
  window.redirectBasedOnRole = redirectBasedOnRole;
}
