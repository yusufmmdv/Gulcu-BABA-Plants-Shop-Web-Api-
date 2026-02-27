(function () {
  var KEY = 'siteSettings';
  var s;
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  if (!s.banners && !s.contact) return;

  var page = document.body.getAttribute('data-page');

  // Apply banner
  if (page && s.banners && s.banners[page]) {
    var titleEl    = document.querySelector('[data-banner-title]');
    var subtitleEl = document.querySelector('[data-banner-subtitle]');
    if (titleEl    && s.banners[page].title)    titleEl.textContent    = s.banners[page].title;
    if (subtitleEl && s.banners[page].subtitle) subtitleEl.textContent = s.banners[page].subtitle;
  }

  // Apply contact info (only on contact page)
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
})();
