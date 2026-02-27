// ============================================
// AUTH NAVIGATION - Dynamic User Menu
// Automatically updates navigation based on login status
// ============================================

(function() {
  'use strict';

  // Initialize on DOM load
  document.addEventListener('DOMContentLoaded', function() {
    console.log('?? Auth Navigation initialized');
    updateAuthNavigation();
  });

  /**
   * Update all navigation elements based on authentication status
   */
  function updateAuthNavigation() {
    const isAuthenticated = API && API.isAuthenticated();
    const isAdmin = API && API.isAdmin();
    const userData = API && API.getUserData();

    console.log('?? Auth Status:', { isAuthenticated, isAdmin, userData });

    // Update account icon link
    updateAccountIcon(isAuthenticated, isAdmin);

    // Update header navigation menu
    updateHeaderNav(isAuthenticated, isAdmin);

    // Update footer navigation
    updateFooterNav(isAuthenticated, isAdmin);

    // Update mobile menu
    updateMobileMenu(isAuthenticated, isAdmin);

    // Show user info if logged in
    if (isAuthenticated && userData) {
      showUserInfo(userData, isAdmin);
    }
  }

  /**
   * Update account icon in header
   */
  function updateAccountIcon(isAuthenticated, isAdmin) {
    // Find account icon link
    const accountLink = document.querySelector('a[aria-label="Account"]') ||
                       document.querySelector('a[href="login.html"]') ||
                       document.querySelector('.btn-icon[href*="login"]');

    if (accountLink) {
      if (isAuthenticated) {
        if (isAdmin) {
          // Admin ? go to admin dashboard
          accountLink.href = '/admin/dashboard.html';
          accountLink.title = 'Admin Dashboard';
          console.log('? Account link updated: Admin Dashboard');
        } else {
          // Regular user ? go to profile
          accountLink.href = '/profile.html';
          accountLink.title = 'My Profile';
          console.log('? Account link updated: Profile');
        }
      } else {
        // Not logged in ? go to login
        accountLink.href = '/login.html';
        accountLink.title = 'Login';
        console.log('? Account link updated: Login');
      }
    }
  }

  /**
   * Update header navigation menu
   */
  function updateHeaderNav(isAuthenticated, isAdmin) {
    const headerNav = document.querySelector('.header-nav ul') ||
                     document.querySelector('nav ul');

    if (!headerNav) return;

    // Remove existing auth links
    const existingAuthLinks = headerNav.querySelectorAll('[data-auth-link]');
    existingAuthLinks.forEach(link => link.remove());

    // Add appropriate links
    if (isAuthenticated) {
      // Show profile/dashboard and logout
      const profileLi = document.createElement('li');
      profileLi.setAttribute('data-auth-link', 'true');
      
      if (isAdmin) {
        profileLi.innerHTML = '<a href="/admin/dashboard.html">Dashboard</a>';
      } else {
        profileLi.innerHTML = '<a href="/profile.html">Profile</a>';
      }
      
      const logoutLi = document.createElement('li');
      logoutLi.setAttribute('data-auth-link', 'true');
      logoutLi.innerHTML = '<a href="#" onclick="handleLogout(event)">Logout</a>';
      
      headerNav.appendChild(profileLi);
      headerNav.appendChild(logoutLi);
    } else {
      // Show login/register
      const loginLi = document.createElement('li');
      loginLi.setAttribute('data-auth-link', 'true');
      loginLi.innerHTML = '<a href="/login.html">Login</a>';
      
      const registerLi = document.createElement('li');
      registerLi.setAttribute('data-auth-link', 'true');
      registerLi.innerHTML = '<a href="/register.html">Register</a>';
      
      headerNav.appendChild(loginLi);
      headerNav.appendChild(registerLi);
    }
  }

  /**
   * Update footer navigation
   */
  function updateFooterNav(isAuthenticated, isAdmin) {
    // Find footer account section
    const footerAccountSection = document.querySelector('.footer-section h4');
    
    if (footerAccountSection && footerAccountSection.textContent.includes('Account')) {
      const accountList = footerAccountSection.nextElementSibling;
      
      if (accountList && accountList.tagName === 'UL') {
        // Clear existing links
        accountList.innerHTML = '';
        
        if (isAuthenticated) {
          accountList.innerHTML = `
            <li><a href="${isAdmin ? '/admin/dashboard.html' : '/profile.html'}">${isAdmin ? 'Dashboard' : 'My Profile'}</a></li>
            <li><a href="/wishlist.html">Wishlist</a></li>
            <li><a href="/cart.html">Cart</a></li>
            <li><a href="#" onclick="handleLogout(event)">Logout</a></li>
          `;
        } else {
          accountList.innerHTML = `
            <li><a href="/login.html">Login</a></li>
            <li><a href="/register.html">Register</a></li>
            <li><a href="/wishlist.html">Wishlist</a></li>
            <li><a href="/cart.html">Cart</a></li>
          `;
        }
      }
    }
  }

  /**
   * Update mobile menu
   */
  function updateMobileMenu(isAuthenticated, isAdmin) {
    const mobileMenu = document.querySelector('.mobile-menu') ||
                      document.querySelector('.mobile-nav');
    
    if (!mobileMenu) return;

    // Similar logic as header nav
    const existingAuthLinks = mobileMenu.querySelectorAll('[data-auth-link]');
    existingAuthLinks.forEach(link => link.remove());

    if (isAuthenticated) {
      const profileLink = document.createElement('a');
      profileLink.setAttribute('data-auth-link', 'true');
      profileLink.href = isAdmin ? '/admin/dashboard.html' : '/profile.html';
      profileLink.textContent = isAdmin ? 'Dashboard' : 'Profile';
      
      const logoutLink = document.createElement('a');
      logoutLink.setAttribute('data-auth-link', 'true');
      logoutLink.href = '#';
      logoutLink.textContent = 'Logout';
      logoutLink.onclick = handleLogout;
      
      mobileMenu.appendChild(profileLink);
      mobileMenu.appendChild(logoutLink);
    } else {
      const loginLink = document.createElement('a');
      loginLink.setAttribute('data-auth-link', 'true');
      loginLink.href = '/login.html';
      loginLink.textContent = 'Login';
      
      const registerLink = document.createElement('a');
      registerLink.setAttribute('data-auth-link', 'true');
      registerLink.href = '/register.html';
      registerLink.textContent = 'Register';
      
      mobileMenu.appendChild(loginLink);
      mobileMenu.appendChild(registerLink);
    }
  }

  /**
   * Show user info in header
   */
  function showUserInfo(userData, isAdmin) {
    // Find or create user info display
    let userInfo = document.querySelector('.user-info');
    
    if (!userInfo) {
      const header = document.querySelector('header') || 
                    document.querySelector('.header');
      
      if (header) {
        userInfo = document.createElement('div');
        userInfo.className = 'user-info';
        userInfo.style.cssText = 'position: absolute; top: 10px; right: 100px; font-size: 12px; color: #666;';
        header.appendChild(userInfo);
      }
    }

    if (userInfo) {
      const email = userData.email || 'User';
      const role = isAdmin ? 'Admin' : 'User';
      userInfo.innerHTML = `
        <span style="margin-right: 10px;">?? ${email}</span>
        <span style="padding: 2px 8px; background: ${isAdmin ? '#ff6b6b' : '#4CAF50'}; color: white; border-radius: 12px; font-size: 10px;">${role}</span>
      `;
    }
  }

  /**
   * Handle logout
   */
  window.handleLogout = function(event) {
    if (event) event.preventDefault();
    
    if (confirm('Are you sure you want to logout?')) {
      console.log('?? Logging out...');
      
      if (API && API.logout) {
        API.logout();
      } else {
        // Fallback manual logout
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        window.location.href = '/login.html';
      }
    }
  };

  // Make function globally available
  window.updateAuthNavigation = updateAuthNavigation;

})();
