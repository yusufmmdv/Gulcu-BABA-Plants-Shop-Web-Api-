document.addEventListener('DOMContentLoaded', function () {
  var KEY = 'siteSettings';
  var s;
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }

  var page = document.body.getAttribute('data-page');

  // ?? Hero Slider (home only) ????????????????????????????????
  if (page === 'home') {
    var heroSection = document.getElementById('hero-slider');
    var wrap        = document.getElementById('hero-slides-wrap');
    if (!heroSection || !wrap) return;

    // Build slides array from localStorage or defaults
    var slides = (Array.isArray(s.heroSlides) && s.heroSlides.length)
      ? s.heroSlides
      : [{ title: 'Bring Nature Into Your Home', subtitle: 'Discover our curated collection of premium indoor plants', imageUrl: '' }];

    // Build slide HTML
    wrap.innerHTML = slides.map(function (sl) {
      var imgSrc = sl.imageUrl || 'assets/images/hero-plant.jpg';
      var content = '<div class="hero-content">'
        + '<h1>' + (sl.title || '') + '</h1>'
        + '<p>' + (sl.subtitle || '') + '</p>'
        + '<div class="hero-actions">'
        + '<a href="products.html" class="btn btn-primary btn-lg">Shop All Plants</a>'
        + '<a href="blog.html" class="btn btn-secondary btn-lg">Plant Care Guide</a>'
        + '</div></div>';
      var image = '<div class="hero-image"><img src="' + imgSrc + '" alt="Hero plant" onerror="this.src=\'assets/images/hero-plant.jpg\'"></div>';
      return '<div class="hero-slide" style="min-width:100%;flex-shrink:0;">'
        + '<div class="container hero-inner">'
        + (sl.reverse ? image + content : content + image)
        + '</div></div>';
    }).join('');

    if (slides.length <= 1) return; // no controls needed for single slide

    var current = 0;
    var timer = null;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      wrap.style.transform = 'translateX(-' + (current * 100) + '%)';
      document.querySelectorAll('[data-dot]').forEach(function (d) {
        d.style.background = parseInt(d.getAttribute('data-dot')) === current ? 'white' : 'transparent';
      });
      restartTimer();
    }

    function restartTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { goTo(current + 1); }, 5000);
    }

    // Dots
    var dotsWrap = document.createElement('div');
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

    // Arrows
    var btnBase = 'position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.2);border:none;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:22px;color:white;z-index:10;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);transition:background .2s;';

    var prev = document.createElement('button');
    prev.innerHTML = '&#8249;';
    prev.style.cssText = btnBase + 'left:16px;';
    prev.onmouseover = function () { this.style.background = 'rgba(255,255,255,0.4)'; };
    prev.onmouseout  = function () { this.style.background = 'rgba(255,255,255,0.2)'; };
    prev.onclick = function () { goTo(current - 1); };

    var next = document.createElement('button');
    next.innerHTML = '&#8250;';
    next.style.cssText = btnBase + 'right:16px;';
    next.onmouseover = function () { this.style.background = 'rgba(255,255,255,0.4)'; };
    next.onmouseout  = function () { this.style.background = 'rgba(255,255,255,0.2)'; };
    next.onclick = function () { goTo(current + 1); };

    heroSection.appendChild(prev);
    heroSection.appendChild(next);

    restartTimer();
    return;
  }

  // ?? Other pages: banner text ???????????????????????????????
  if (page && s.banners && s.banners[page]) {
    var t = document.querySelector('[data-banner-title]');
    var u = document.querySelector('[data-banner-subtitle]');
    if (t && s.banners[page].title)    t.textContent = s.banners[page].title;
    if (u && s.banners[page].subtitle) u.textContent = s.banners[page].subtitle;
  }

  // ?? Contact page ???????????????????????????????????????????
  if (page === 'contact' && s.contact) {
    var c = s.contact;
    var addr   = document.querySelector('[data-contact-address]');
    var phone  = document.querySelector('[data-contact-phone]');
    var email1 = document.querySelector('[data-contact-email1]');
    var email2 = document.querySelector('[data-contact-email2]');
    var hours  = document.querySelector('[data-contact-hours]');
    if (addr   && c.address) addr.textContent   = c.address;
    if (phone  && c.phone)   phone.textContent  = c.phone;
    if (email1 && c.email1)  email1.textContent = c.email1;
    if (email2 && c.email2)  email2.textContent = c.email2;
    if (hours  && c.hours)   hours.textContent  = c.hours;
  }
});
