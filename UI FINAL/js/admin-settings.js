(function () {
  const KEY = 'siteSettings';
  const MAX_SLIDES = 5;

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

  var currentSlides = [];
  var slideFiles = {};

  function getSettings() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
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

      // Reverse layout checkbox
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

  function loadForm() {
    var saved = getSettings();
    var s = deepMerge(DEFAULTS, saved);

    if (Array.isArray(saved.heroSlides) && saved.heroSlides.length) {
      currentSlides = saved.heroSlides.map(function (sl) {
        return { title: sl.title || '', subtitle: sl.subtitle || '', imageUrl: sl.imageUrl || '', reverse: !!sl.reverse };
      });
    } else {
      currentSlides = [{ title: 'Bring Nature Into Your Home', subtitle: 'Discover our curated collection of premium indoor plants', imageUrl: '', reverse: false }];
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

  async function saveSettings() {
    var saved = getSettings();
    var s = deepMerge(DEFAULTS, saved);
    var token = localStorage.getItem('authToken');

    var slides = currentSlides.map(function (sl, i) {
      var titleVal    = (document.getElementById('slide-' + i + '-title')    || {}).value || '';
      var subtitleVal = (document.getElementById('slide-' + i + '-subtitle') || {}).value || '';
      var reverseEl   = document.getElementById('slide-' + i + '-reverse');
      var reverseVal  = reverseEl ? reverseEl.checked : false;
      return { title: titleVal.trim(), subtitle: subtitleVal.trim(), imageUrl: sl.imageUrl || '', reverse: reverseVal };
    });

    for (var j = 0; j < slides.length; j++) {
      if (!slideFiles[j]) continue;
      try {
        var formData = new FormData();
        formData.append('file', slideFiles[j]);
        var resp = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          headers: token ? { 'Authorization': 'Bearer ' + token } : {},
          body: formData
        });
        if (resp.ok) {
          var data = await resp.json();
          var url = data.url || data.imageUrl || data.path || '';
          if (url && !url.startsWith('http')) url = 'http://localhost:5000' + url;
          if (url) slides[j].imageUrl = url;
        }
      } catch (err) {
        console.error('Slide image upload error:', err);
      }
    }

    s.heroSlides = slides;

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
      s.banners[page] = {
        title:    titleEl.value.trim()    || DEFAULTS.banners[page].title,
        subtitle: subtitleEl.value.trim() || DEFAULTS.banners[page].subtitle
      };
    });

    localStorage.setItem(KEY, JSON.stringify(s));
  }

  document.addEventListener('DOMContentLoaded', loadForm);

  window.saveAdminSettings = async function () {
    await saveSettings();
    showAdminToast('Settings saved successfully!', 'success');
  };

})();
