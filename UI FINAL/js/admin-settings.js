(function () {
  const KEY = 'siteSettings';

  const DEFAULTS = {
    contact: {
      address: '123 Botanical Lane, Portland, OR 97205',
      phone: '(503) 555-0142',
      email1: 'hello@verdant.com',
      email2: 'support@verdant.com',
      hours: 'Monday - Saturday: 9am - 6pm'
    },
    banners: {
      home:     { title: 'Bring Nature Into Your Home',          subtitle: 'Discover our curated collection of premium indoor plants' },
      products: { title: 'All Plants',                           subtitle: 'Discover our full collection of hand-picked indoor plants' },
      blog:     { title: 'The Gulcu baba Journal',               subtitle: 'Plant care tips, styling ideas, and green inspiration' },
      contact:  { title: 'Get in Touch',                         subtitle: "Have a question? We'd love to hear from you." },
      profile:  { title: 'My Account',                           subtitle: 'Manage your profile, orders, and preferences' },
      wishlist: { title: 'Your Wishlist',                        subtitle: 'Plants you love, saved for later' },
      cart:     { title: 'Your Cart',                            subtitle: 'Review your items before checkout' }
    }
  };

  function getSettings() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function deepMerge(defaults, saved) {
    const result = Object.assign({}, defaults);
    for (const k in saved) {
      if (saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) {
        result[k] = deepMerge(defaults[k] || {}, saved[k]);
      } else {
        result[k] = saved[k];
      }
    }
    return result;
  }

  function loadForm() {
    const s = deepMerge(DEFAULTS, getSettings());

    // Contact
    document.getElementById('contact-address').value = s.contact.address;
    document.getElementById('contact-phone').value   = s.contact.phone;
    document.getElementById('contact-email1').value  = s.contact.email1;
    document.getElementById('contact-email2').value  = s.contact.email2;
    document.getElementById('contact-hours').value   = s.contact.hours;

    // Banners
    ['home', 'products', 'blog', 'contact', 'profile', 'wishlist', 'cart'].forEach(function (page) {
      var titleEl    = document.getElementById('banner-' + page + '-title');
      var subtitleEl = document.getElementById('banner-' + page + '-subtitle');
      if (titleEl)    titleEl.value    = s.banners[page] ? s.banners[page].title    : '';
      if (subtitleEl) subtitleEl.value = s.banners[page] ? s.banners[page].subtitle : '';
    });
  }

  function saveSettings() {
    const s = deepMerge(DEFAULTS, getSettings());

    // Contact
    s.contact.address = document.getElementById('contact-address').value.trim() || DEFAULTS.contact.address;
    s.contact.phone   = document.getElementById('contact-phone').value.trim()   || DEFAULTS.contact.phone;
    s.contact.email1  = document.getElementById('contact-email1').value.trim()  || DEFAULTS.contact.email1;
    s.contact.email2  = document.getElementById('contact-email2').value.trim()  || DEFAULTS.contact.email2;
    s.contact.hours   = document.getElementById('contact-hours').value.trim()   || DEFAULTS.contact.hours;

    // Banners
    ['home', 'products', 'blog', 'contact', 'profile', 'wishlist', 'cart'].forEach(function (page) {
      var titleEl    = document.getElementById('banner-' + page + '-title');
      var subtitleEl = document.getElementById('banner-' + page + '-subtitle');
      if (!s.banners[page]) s.banners[page] = {};
      if (titleEl)    s.banners[page].title    = titleEl.value.trim()    || DEFAULTS.banners[page].title;
      if (subtitleEl) s.banners[page].subtitle = subtitleEl.value.trim() || DEFAULTS.banners[page].subtitle;
    });

    localStorage.setItem(KEY, JSON.stringify(s));

    // Show success notification if admin.js showSuccess is available
    if (typeof showSuccess === 'function') {
      showSuccess('Settings saved successfully!');
    } else {
      showToast();
    }
  }

  function showToast() {
    var toast = document.createElement('div');
    toast.textContent = '? Settings saved!';
    toast.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#3a8f5c;color:#fff;padding:12px 20px;border-radius:8px;font-size:0.9rem;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.15);';
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 3000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadForm();

    // Wire the Save Settings button
    var saveBtns = document.querySelectorAll('.btn-primary');
    saveBtns.forEach(function (btn) {
      if (btn.textContent.trim().indexOf('Save') !== -1) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          saveSettings();
        });
      }
    });
  });
})();
