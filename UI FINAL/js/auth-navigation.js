// ============================================
// AUTH NAVIGATION - Dynamic User Menu
// ============================================

(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    updateAuthNavigation();
  });

  function updateAuthNavigation() {
    const isAuthenticated = API && API.isAuthenticated();
    const isAdmin = API && API.isAdmin();
    const userData = API && API.getUserData();

    updateAccountIcon(isAuthenticated, isAdmin);
    updateHeaderNav(isAuthenticated, isAdmin);
    updateFooterNav(isAuthenticated, isAdmin);
    updateMobileMenu(isAuthenticated, isAdmin);
  }

  function updateAccountIcon(isAuthenticated, isAdmin) {
    const accountLink = document.querySelector('a[aria-label="Account"]') ||
                        document.querySelector('a[href="login.html"]') ||
                        document.querySelector('.btn-icon[href*="login"]');

    if (!accountLink) return;

    // ??????? ?????? ????????
    const oldDropdown = document.getElementById('account-dropdown');
    if (oldDropdown) oldDropdown.remove();

    if (isAuthenticated) {
      // ?????? ?????? ???????? ????? ???? ?? ???????/???????
      accountLink.href = isAdmin ? 'admin/dashboard.html' : 'profile.html';
    } else {
      accountLink.href = 'login.html';
    }
  }

  function updateHeaderNav(isAuthenticated, isAdmin) {
    const headerNav = document.querySelector('.header-nav');
    if (!headerNav) return;

    headerNav.querySelectorAll('[data-auth-link]').forEach(l => l.remove());
  }

  function updateFooterNav(isAuthenticated, isAdmin) {
    const accountList = document.querySelector('.footer-nav-account ul') ||
                        document.querySelector('footer ul');
    if (!accountList) return;

    if (isAuthenticated) {
      accountList.innerHTML = `
        <li><a href="${isAdmin ? 'admin/dashboard.html' : 'profile.html'}">${isAdmin ? 'Dashboard' : 'My Profile'}</a></li>
        <li><a href="wishlist.html">Wishlist</a></li>
        <li><a href="cart.html">Cart</a></li>
        <li><a href="#" onclick="handleLogout(event)">Logout</a></li>
      `;
    } else {
      accountList.innerHTML = `
        <li><a href="login.html">Login</a></li>
        <li><a href="register.html">Register</a></li>
        <li><a href="wishlist.html">Wishlist</a></li>
        <li><a href="cart.html">Cart</a></li>
      `;
    }
  }

  function updateMobileMenu(isAuthenticated, isAdmin) {
    const mobileMenu = document.querySelector('.mobile-menu') ||
                       document.querySelector('.mobile-nav');
    if (!mobileMenu) return;

    mobileMenu.querySelectorAll('[data-auth-link]').forEach(l => l.remove());

    if (isAuthenticated) {
      const profileLink = document.createElement('a');
      profileLink.setAttribute('data-auth-link', 'true');
      profileLink.href = isAdmin ? 'admin/dashboard.html' : 'profile.html';
      profileLink.textContent = isAdmin ? 'Dashboard' : 'Profile';

      const logoutLink = document.createElement('a');
      logoutLink.setAttribute('data-auth-link', 'true');
      logoutLink.href = '#';
      logoutLink.textContent = 'Logout';
      logoutLink.addEventListener('click', function(e) {
        e.preventDefault();
        API.clearAuth();
        window.location.href = 'login.html';
      });

      mobileMenu.appendChild(profileLink);
      mobileMenu.appendChild(logoutLink);
    } else {
      const loginLink = document.createElement('a');
      loginLink.setAttribute('data-auth-link', 'true');
      loginLink.href = 'login.html';
      loginLink.textContent = 'Login';

      const registerLink = document.createElement('a');
      registerLink.setAttribute('data-auth-link', 'true');
      registerLink.href = 'register.html';
      registerLink.textContent = 'Register';

      mobileMenu.appendChild(loginLink);
      mobileMenu.appendChild(registerLink);
    }
  }

  window.handleLogout = function(event) {
    if (event) event.preventDefault();
    API.clearAuth();
    window.location.href = 'login.html';
  };

  window.updateAuthNavigation = updateAuthNavigation;

})();
