// Promise that resolves once real settings arrive from API
(function () {
  var CURRENCY_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', AZN: '₼' };
  window.CURRENCY_SYMBOL = '$';
  window.CURRENCY_CODE   = 'USD';

  var _resolve;
  window.CURRENCY_READY = new Promise(function (res) { _resolve = res; });
  window._resolveCurrencyReady = _resolve;
})();

// Fetch real settings from DB and apply — no localStorage at all
(function () {
  var CURRENCY_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', AZN: '₼' };
  var API_URL = 'http://localhost:5000/api/site-settings';

  function applySettings(s) {
    var cur = s.currency || 'USD';
    var newSymbol = CURRENCY_SYMBOLS[cur] || '$';
    var symbolChanged = window.CURRENCY_SYMBOL !== newSymbol;

    window.CURRENCY_SYMBOL = newSymbol;
    window.CURRENCY_CODE   = cur;

    // Apply logo to all header logo images
    if (s.logoUrl) {
      var logoUrl = s.logoUrl.startsWith('http') ? s.logoUrl : 'http://localhost:5000' + s.logoUrl;
      document.querySelectorAll('.header-logo img').forEach(function (img) {
        img.src = logoUrl;
      });
    }

    // Notify other scripts that real currency symbol is ready
    if (window._resolveCurrencyReady) {
      window._resolveCurrencyReady(newSymbol);
      window._resolveCurrencyReady = null;
    }

    // Re-render any prices already on the page if symbol changed
    if (symbolChanged) {
      document.querySelectorAll('[data-price]').forEach(function (el) {
        var val = parseFloat(el.getAttribute('data-price'));
        if (!isNaN(val)) el.textContent = newSymbol + val.toFixed(2);
      });
    }

    var page = document.body && document.body.getAttribute('data-page');

    // Banner text for non-home pages
    var bannerMap = {
      products: { title: s.bannerProductsTitle, subtitle: s.bannerProductsSubtitle },
      blog:     { title: s.bannerBlogTitle,     subtitle: s.bannerBlogSubtitle     },
      contact:  { title: s.bannerContactTitle,  subtitle: s.bannerContactSubtitle  },
      profile:  { title: s.bannerProfileTitle,  subtitle: s.bannerProfileSubtitle  },
      wishlist: { title: s.bannerWishlistTitle, subtitle: s.bannerWishlistSubtitle },
      cart:     { title: s.bannerCartTitle,     subtitle: s.bannerCartSubtitle     }
    };

    if (page && bannerMap[page]) {
      var bt = document.querySelector('[data-banner-title]');
      var bs = document.querySelector('[data-banner-subtitle]');
      if (bt && bannerMap[page].title)    bt.textContent = bannerMap[page].title;
      if (bs && bannerMap[page].subtitle) bs.textContent = bannerMap[page].subtitle;
    }

    // Contact page fields
    if (page === 'contact') {
      var fields = {
        '[data-contact-address]': s.contactAddress,
        '[data-contact-phone]':   s.contactPhone,
        '[data-contact-email1]':  s.contactEmail1,
        '[data-contact-email2]':  s.contactEmail2,
        '[data-contact-hours]':   s.contactHours
      };
      Object.keys(fields).forEach(function (sel) {
        var el = document.querySelector(sel);
        if (el && fields[sel]) el.textContent = fields[sel];
      });
    }
  }

  function loadFromAPI() {
    fetch(API_URL)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (data) { applySettings(data); })
      .catch(function () {
        // API unavailable — resolve the promise with default so pages don't hang
        if (window._resolveCurrencyReady) {
          window._resolveCurrencyReady(window.CURRENCY_SYMBOL);
          window._resolveCurrencyReady = null;
        }
      });
  }

  // Hero slider (home only) — slides come from SiteSettings.HeroSlidesJson in DB
  function buildHomeSlider() {
    var heroSection = document.getElementById('hero-slider');
    var wrap        = document.getElementById('hero-slides-wrap');
    if (!heroSection || !wrap) return;

    function buildSlider(slides) {
      heroSection.querySelectorAll('[data-dot],[data-slider-nav]').forEach(function (el) { el.remove(); });

      wrap.style.maxWidth = '100%';
      wrap.style.width = heroSection.offsetWidth + 'px';

      wrap.innerHTML = slides.map(function (sl) {
        var imgSrc = sl.imageUrl || 'assets/images/hero-plant.jpg';
        if (imgSrc && !imgSrc.startsWith('http') && !imgSrc.startsWith('assets')) {
          imgSrc = 'http://localhost:5000' + imgSrc;
        }
        var content = '<div class="hero-content">'
          + '<h1>' + (sl.title || '') + '</h1>'
          + '<p>' + (sl.subtitle || '') + '</p>'
          + '<div class="hero-actions">'
          + '<a href="products.html" class="btn btn-primary btn-lg">Shop All Plants</a>'
          + '<a href="blog.html" class="btn btn-secondary btn-lg">Plant Care Guide</a>'
          + '</div></div>';
        var image = '<div class="hero-image"><img src="' + imgSrc + '" alt="Hero plant" onerror="this.src=\'assets/images/hero-plant.jpg\'"></div>';
        return '<div class="hero-slide" style="min-width:100%;flex-shrink:0;padding:60px 0 80px;">'
          + '<div class="container hero-inner">'
          + (sl.reverse ? image + content : content + image)
          + '</div></div>';
      }).join('');

      if (slides.length <= 1) return;

      var current = 0;
      var timer = null;

      function goTo(index) {
        current = (index + slides.length) % slides.length;
        var slideWidth = heroSection.offsetWidth;
        wrap.style.transform = 'translateX(-' + (current * slideWidth) + 'px)';
        heroSection.querySelectorAll('[data-dot]').forEach(function (d) {
          d.style.background = parseInt(d.getAttribute('data-dot')) === current ? 'white' : 'transparent';
        });
        restartTimer();
      }

      function restartTimer() {
        if (timer) clearInterval(timer);
        timer = setInterval(function () { goTo(current + 1); }, 5000);
      }

      var dotsWrap = document.createElement('div');
      dotsWrap.setAttribute('data-slider-nav', 'dots');
      dotsWrap.style.cssText = 'position:absolute;bottom:20px;left:50%;transform:translateX(-50%);display:flex;gap:8px;z-index:10;';
      slides.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.setAttribute('data-dot', i);
        dot.setAttribute('aria-label', 'Slide ' + (i + 1));
        dot.style.cssText = 'width:10px;height:10px;border-radius:50%;border:2px solid white;background:' + (i === 0 ? 'white' : 'transparent') + ';cursor:pointer;padding:0;transition:background .3s;';
        dot.onclick = function () { goTo(i); };
        dotsWrap.appendChild(dot);
      });
      heroSection.appendChild(dotsWrap);

      var btnBase = 'position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.2);border:none;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:22px;color:white;z-index:10;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);transition:background .2s;';

      var prev = document.createElement('button');
      prev.setAttribute('data-slider-nav', 'prev');
      prev.innerHTML = '&#8249;';
      prev.style.cssText = btnBase + 'left:16px;';
      prev.onmouseover = function () { this.style.background = 'rgba(255,255,255,0.4)'; };
      prev.onmouseout  = function () { this.style.background = 'rgba(255,255,255,0.2)'; };
      prev.onclick = function () { goTo(current - 1); };

      var next = document.createElement('button');
      next.setAttribute('data-slider-nav', 'next');
      next.innerHTML = '&#8250;';
      next.style.cssText = btnBase + 'right:16px;';
      next.onmouseover = function () { this.style.background = 'rgba(255,255,255,0.4)'; };
      next.onmouseout  = function () { this.style.background = 'rgba(255,255,255,0.2)'; };
      next.onclick = function () { goTo(current + 1); };

      heroSection.appendChild(prev);
      heroSection.appendChild(next);

      window.addEventListener('resize', function () {
        wrap.style.width = heroSection.offsetWidth + 'px';
        var slideWidth = heroSection.offsetWidth;
        wrap.style.transition = 'none';
        wrap.style.transform = 'translateX(-' + (current * slideWidth) + 'px)';
        setTimeout(function () { wrap.style.transition = 'transform 0.5s ease'; }, 50);
      });

      restartTimer();
    }

    var defaultSlides = [{ title: 'Bring Nature Into Your Home', subtitle: 'Discover our curated collection of premium indoor plants', imageUrl: '', reverse: false }];

    fetch(API_URL)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (data) {
        applySettings(data);
        var slides = [];
        try { slides = JSON.parse(data.heroSlidesJson || '[]'); } catch (e) { slides = []; }
        buildSlider(slides.length > 0 ? slides : defaultSlides);
      })
      .catch(function () {
        if (window._resolveCurrencyReady) {
          window._resolveCurrencyReady(window.CURRENCY_SYMBOL);
          window._resolveCurrencyReady = null;
        }
        buildSlider(defaultSlides);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body && document.body.getAttribute('data-page');
    if (page === 'home') {
      buildHomeSlider();
    } else {
      loadFromAPI();
    }
  });

  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    var page = document.body && document.body.getAttribute('data-page');
    if (page !== 'home') loadFromAPI();
  }
})();
