(function () {
  var API_URL = 'http://localhost:5000/api/site-settings';
  var MAX_SLIDES = 5;

  var DEFAULTS = {
    currency: 'USD',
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

  var currentSlides = [];
  var slideFiles = {};
  var logoFile = null;
  var currentLogoUrl = '';

  function getToken() {
    return localStorage.getItem('adminToken') || localStorage.getItem('authToken') || '';
  }

  function renderSlides() {
    var list = document.getElementById('hero-slides-list');
    var addBtn = document.getElementById('add-slide-btn');
    if (!list) return;
    list.innerHTML = '';
    slideFiles = {};

    currentSlides.forEach(function (slide, i) {
      var card = document.createElement('div');
      card.style.cssText = 'background:var(--bg-secondary,#f9fafb);border:1px solid var(--border,#e5e7eb);border-radius:8px;padding:14px;position:relative;';

      var label = document.createElement('div');
      label.style.cssText = 'font-weight:600;font-size:0.85rem;margin-bottom:10px;color:var(--color-text-muted,#6b7280);text-transform:uppercase;letter-spacing:.05em;';
      label.textContent = 'Slide ' + (i + 1);

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.innerHTML = '&times;';
      removeBtn.setAttribute('aria-label', 'Remove slide');
      removeBtn.style.cssText = 'position:absolute;top:10px;right:10px;background:none;border:none;font-size:1.4rem;cursor:pointer;color:var(--color-text-muted,#9ca3af);line-height:1;';
      removeBtn.onclick = (function (idx) {
        return function () {
          currentSlides.splice(idx, 1);
          renderSlides();
        };
      })(i);

      var grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;';

      function inputGroup(lbl, id, val, placeholder) {
        var wrap = document.createElement('div');
        var l = document.createElement('label');
        l.htmlFor = id; l.textContent = lbl;
        l.style.cssText = 'font-size:0.8rem;font-weight:500;display:block;margin-bottom:4px;';
        var inp = document.createElement('input');
        inp.className = 'form-input form-input-sm';
        inp.type = 'text'; inp.id = id; inp.value = val || ''; inp.placeholder = placeholder || '';
        wrap.appendChild(l); wrap.appendChild(inp);
        return wrap;
      }

      grid.appendChild(inputGroup('Title', 'slide-' + i + '-title', slide.title, 'Slide title'));
      grid.appendChild(inputGroup('Subtitle', 'slide-' + i + '-subtitle', slide.subtitle, 'Slide subtitle'));

      var imgWrap = document.createElement('div');
      imgWrap.style.cssText = 'grid-column:1/-1;';

      var imgLabel = document.createElement('label');
      imgLabel.htmlFor = 'slide-' + i + '-file';
      imgLabel.textContent = 'Slide Image';
      imgLabel.style.cssText = 'font-size:0.8rem;font-weight:500;display:block;margin-bottom:4px;';

      var fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.id = 'slide-' + i + '-file';
      fileInput.accept = 'image/png,image/jpeg,image/webp';
      fileInput.style.cssText = 'display:block;width:100%;font-size:0.82rem;margin-bottom:6px;';

      var preview = document.createElement('img');
      preview.style.cssText = 'width:100%;max-height:140px;object-fit:cover;border-radius:6px;border:1px solid var(--border,#e5e7eb);' + (slide.imageUrl ? '' : 'display:none;');
      if (slide.imageUrl) preview.src = slide.imageUrl;

      fileInput.addEventListener('change', (function (idx, prev) {
        return function () {
          var file = this.files[0];
          if (!file) return;
          slideFiles[idx] = file;
          var reader = new FileReader();
          reader.onload = function (e) { prev.src = e.target.result; prev.style.display = 'block'; };
          reader.readAsDataURL(file);
        };
      })(i, preview));

      imgWrap.appendChild(imgLabel);
      imgWrap.appendChild(fileInput);
      imgWrap.appendChild(preview);
      grid.appendChild(imgWrap);

      var reverseWrap = document.createElement('div');
      reverseWrap.style.cssText = 'grid-column:1/-1;display:flex;align-items:center;gap:8px;margin-top:4px;';
      var reverseChk = document.createElement('input');
      reverseChk.type = 'checkbox';
      reverseChk.id = 'slide-' + i + '-reverse';
      reverseChk.checked = !!slide.reverse;
      reverseChk.style.cssText = 'width:15px;height:15px;cursor:pointer;accent-color:var(--primary,#3a8f5c);';
      var reverseLabel = document.createElement('label');
      reverseLabel.htmlFor = 'slide-' + i + '-reverse';
      reverseLabel.textContent = 'Reverse layout (image left, text right)';
      reverseLabel.style.cssText = 'font-size:0.82rem;cursor:pointer;user-select:none;';
      reverseWrap.appendChild(reverseChk);
      reverseWrap.appendChild(reverseLabel);
      grid.appendChild(reverseWrap);

      card.appendChild(label);
      card.appendChild(removeBtn);
      card.appendChild(grid);
      list.appendChild(card);
    });

    if (addBtn) addBtn.style.display = currentSlides.length >= MAX_SLIDES ? 'none' : '';
  }

  function renderLogoPreview(url) {
    var wrap     = document.getElementById('logo-preview-wrap');
    var img      = document.getElementById('logo-preview');
    var removeBtn = document.getElementById('logo-remove-btn');
    if (!wrap || !img) return;
    if (url) {
      img.src = url.startsWith('http') ? url : 'http://localhost:5000' + url;
      wrap.style.display = 'block';
      if (removeBtn) removeBtn.style.display = '';
    } else {
      wrap.style.display = 'none';
      if (removeBtn) removeBtn.style.display = 'none';
    }
  }

  function initLogoInput() {
    var fileInput = document.getElementById('logo-file-input');
    if (!fileInput) return;
    fileInput.addEventListener('change', function () {
      var file = this.files[0];
      if (!file) return;
      logoFile = file;
      var nameEl = document.getElementById('logo-file-name');
      if (nameEl) nameEl.textContent = file.name;
      var reader = new FileReader();
      reader.onload = function (e) { renderLogoPreview(e.target.result); };
      reader.readAsDataURL(file);
    });
  }

  window.removeLogo = function () {
    logoFile = null;
    currentLogoUrl = '';
    var fileInput = document.getElementById('logo-file-input');
    if (fileInput) fileInput.value = '';
    var nameEl = document.getElementById('logo-file-name');
    if (nameEl) nameEl.textContent = '';
    renderLogoPreview('');
  };

  // Convert flat DTO from API into the form-friendly shape
  function dtoToForm(dto) {
    var slides = [];
    try { slides = JSON.parse(dto.heroSlidesJson || '[]'); } catch (e) { slides = []; }
    return {
      logoUrl: dto.logoUrl || '',
      currency: dto.currency || 'USD',
      heroSlides: slides,
      contact: {
        address: dto.contactAddress || DEFAULTS.contact.address,
        phone:   dto.contactPhone   || DEFAULTS.contact.phone,
        email1:  dto.contactEmail1  || DEFAULTS.contact.email1,
        email2:  dto.contactEmail2  || DEFAULTS.contact.email2,
        hours:   dto.contactHours   || DEFAULTS.contact.hours
      },
      banners: {
        home:     { title: dto.bannerHomeTitle     || DEFAULTS.banners.home.title,     subtitle: dto.bannerHomeSubtitle     || DEFAULTS.banners.home.subtitle     },
        products: { title: dto.bannerProductsTitle || DEFAULTS.banners.products.title, subtitle: dto.bannerProductsSubtitle || DEFAULTS.banners.products.subtitle },
        blog:     { title: dto.bannerBlogTitle     || DEFAULTS.banners.blog.title,     subtitle: dto.bannerBlogSubtitle     || DEFAULTS.banners.blog.subtitle     },
        contact:  { title: dto.bannerContactTitle  || DEFAULTS.banners.contact.title,  subtitle: dto.bannerContactSubtitle  || DEFAULTS.banners.contact.subtitle  },
        profile:  { title: dto.bannerProfileTitle  || DEFAULTS.banners.profile.title,  subtitle: dto.bannerProfileSubtitle  || DEFAULTS.banners.profile.subtitle  },
        wishlist: { title: dto.bannerWishlistTitle || DEFAULTS.banners.wishlist.title, subtitle: dto.bannerWishlistSubtitle || DEFAULTS.banners.wishlist.subtitle },
        cart:     { title: dto.bannerCartTitle     || DEFAULTS.banners.cart.title,     subtitle: dto.bannerCartSubtitle     || DEFAULTS.banners.cart.subtitle     }
      }
    };
  }

  function populateForm(s) {
    // Logo
    currentLogoUrl = s.logoUrl || '';
    renderLogoPreview(currentLogoUrl);

    if (Array.isArray(s.heroSlides) && s.heroSlides.length) {
      currentSlides = s.heroSlides.map(function (sl) {
        return { title: sl.title || '', subtitle: sl.subtitle || '', imageUrl: sl.imageUrl || '', reverse: !!sl.reverse };
      });
    } else {
      currentSlides = [{ title: DEFAULTS.banners.home.title, subtitle: DEFAULTS.banners.home.subtitle, imageUrl: '', reverse: false }];
    }

    renderSlides();

    var addBtn = document.getElementById('add-slide-btn');
    if (addBtn) {
      addBtn.onclick = function () {
        if (currentSlides.length >= MAX_SLIDES) return;
        currentSlides.push({ title: '', subtitle: '', imageUrl: '', reverse: false });
        renderSlides();
      };
    }

    document.getElementById('contact-address').value = s.contact.address;
    document.getElementById('contact-phone').value   = s.contact.phone;
    document.getElementById('contact-email1').value  = s.contact.email1;
    document.getElementById('contact-email2').value  = s.contact.email2;
    document.getElementById('contact-hours').value   = s.contact.hours;

    ['home', 'products', 'blog', 'contact', 'profile', 'wishlist', 'cart'].forEach(function (page) {
      var titleEl    = document.getElementById('banner-' + page + '-title');
      var subtitleEl = document.getElementById('banner-' + page + '-subtitle');
      if (titleEl)    titleEl.value    = s.banners[page] ? s.banners[page].title    : '';
      if (subtitleEl) subtitleEl.value = s.banners[page] ? s.banners[page].subtitle : '';
    });

    var currencyEl = document.getElementById('currency');
    if (currencyEl) currencyEl.value = s.currency || 'USD';
  }

  async function loadForm() {
    try {
      var resp = await fetch(API_URL);
      if (!resp.ok) throw new Error('API error');
      var dto = await resp.json();
      populateForm(dtoToForm(dto));
    } catch (e) {
      populateForm(DEFAULTS);
    }
  }

  async function saveSettings() {
    var token = getToken();

    // Upload logo if a new file was selected
    var resolvedLogoUrl = currentLogoUrl;
    if (logoFile) {
      try {
        var logoForm = new FormData();
        logoForm.append('file', logoFile);
        var logoResp = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          headers: token ? { 'Authorization': 'Bearer ' + token } : {},
          body: logoForm
        });
        if (logoResp.ok) {
          var logoData = await logoResp.json();
          var logoUrl = logoData.url || logoData.imageUrl || logoData.path || '';
          if (logoUrl && !logoUrl.startsWith('http')) logoUrl = 'http://localhost:5000' + logoUrl;
          if (logoUrl) resolvedLogoUrl = logoUrl;
        }
      } catch (err) {
        console.error('Logo upload error:', err);
      }
    }

    // Collect slides with uploaded images
    var slides = currentSlides.map(function (sl, i) {
      var titleVal    = (document.getElementById('slide-' + i + '-title')    || {}).value || '';
      var subtitleVal = (document.getElementById('slide-' + i + '-subtitle') || {}).value || '';
      var reverseEl   = document.getElementById('slide-' + i + '-reverse');
      return { title: titleVal.trim(), subtitle: subtitleVal.trim(), imageUrl: sl.imageUrl || '', reverse: reverseEl ? reverseEl.checked : false };
    });

    for (var j = 0; j < slides.length; j++) {
      if (!slideFiles[j]) continue;
      try {
        var formData = new FormData();
        formData.append('file', slideFiles[j]);
        var uploadResp = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          headers: token ? { 'Authorization': 'Bearer ' + token } : {},
          body: formData
        });
        if (uploadResp.ok) {
          var data = await uploadResp.json();
          var url = data.url || data.imageUrl || data.path || '';
          if (url && !url.startsWith('http')) url = 'http://localhost:5000' + url;
          if (url) slides[j].imageUrl = url;
        }
      } catch (err) {
        console.error('Slide image upload error:', err);
      }
    }

    // Build flat DTO matching SiteSettingsDto
    var dto = {
      logoUrl:               resolvedLogoUrl,
      currency:              (document.getElementById('currency') || {}).value || 'USD',
      heroSlidesJson:        JSON.stringify(slides),
      contactAddress:        (document.getElementById('contact-address') || {}).value || '',
      contactPhone:          (document.getElementById('contact-phone')   || {}).value || '',
      contactEmail1:         (document.getElementById('contact-email1')  || {}).value || '',
      contactEmail2:         (document.getElementById('contact-email2')  || {}).value || '',
      contactHours:          (document.getElementById('contact-hours')   || {}).value || '',
      bannerHomeTitle:       (document.getElementById('banner-home-title')         || {}).value || '',
      bannerHomeSubtitle:    (document.getElementById('banner-home-subtitle')      || {}).value || '',
      bannerProductsTitle:   (document.getElementById('banner-products-title')     || {}).value || '',
      bannerProductsSubtitle:(document.getElementById('banner-products-subtitle')  || {}).value || '',
      bannerBlogTitle:       (document.getElementById('banner-blog-title')         || {}).value || '',
      bannerBlogSubtitle:    (document.getElementById('banner-blog-subtitle')      || {}).value || '',
      bannerContactTitle:    (document.getElementById('banner-contact-title')      || {}).value || '',
      bannerContactSubtitle: (document.getElementById('banner-contact-subtitle')   || {}).value || '',
      bannerProfileTitle:    (document.getElementById('banner-profile-title')      || {}).value || '',
      bannerProfileSubtitle: (document.getElementById('banner-profile-subtitle')   || {}).value || '',
      bannerWishlistTitle:   (document.getElementById('banner-wishlist-title')     || {}).value || '',
      bannerWishlistSubtitle:(document.getElementById('banner-wishlist-subtitle')  || {}).value || '',
      bannerCartTitle:       (document.getElementById('banner-cart-title')         || {}).value || '',
      bannerCartSubtitle:    (document.getElementById('banner-cart-subtitle')      || {}).value || ''
    };

    var resp = await fetch(API_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify(dto)
    });

    if (!resp.ok) {
      var err = await resp.text();
      throw new Error('Save failed: ' + err);
    }

    var saved = await resp.json();
    currentLogoUrl = saved.logoUrl || resolvedLogoUrl;
    logoFile = null;
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLogoInput();
    loadForm();
  });

  window.saveAdminSettings = async function () {
    try {
      await saveSettings();
      showAdminToast('Settings saved successfully!', 'success');
    } catch (err) {
      showAdminToast('Error: ' + err.message, 'error');
    }
  };

})();
