// Language switcher via Google Translate
(function () {

  // Hidden container required by Google Translate
  function injectGoogleTranslate() {
    var gtDiv = document.createElement('div');
    gtDiv.id = 'google_translate_element';
    gtDiv.style.display = 'none';
    document.body.appendChild(gtDiv);

    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: 'en,ru,az',
        autoDisplay: false
      }, 'google_translate_element');
    };

    var s = document.createElement('script');
    s.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async = true;
    document.head.appendChild(s);
  }

  // Get currently active language from Google cookie
  function getCurrentLang() {
    var m = document.cookie.match(/googtrans=\/en\/([a-z]+)/);
    return m ? m[1] : 'en';
  }

  // Switch to a language
  window.switchLanguage = function (lang) {
    if (lang === 'en') {
      // Clear Google Translate cookie ? restore original
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=' + location.hostname;
    } else {
      var pair = '/en/' + lang;
      document.cookie = 'googtrans=' + pair + '; path=/';
      document.cookie = 'googtrans=' + pair + '; path=/; domain=' + location.hostname;
    }
    location.reload();
  };

  // Build EN | RU | AZ buttons in .header-actions
  function buildButtons() {
    if (document.getElementById('lang-switcher')) return;

    var current = getCurrentLang();
    var wrapper = document.createElement('div');
    wrapper.id = 'lang-switcher';

    ['en', 'ru', 'az'].forEach(function (lang) {
      var btn = document.createElement('button');
      btn.className = 'lang-switch-btn' + (lang === current ? ' lang-active' : '');
      btn.dataset.lang = lang;
      btn.textContent = lang.toUpperCase();
      btn.addEventListener('click', function () { window.switchLanguage(lang); });
      wrapper.appendChild(btn);
    });

    var actions = document.querySelector('.header-actions');
    if (actions) actions.insertBefore(wrapper, actions.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      injectGoogleTranslate();
      buildButtons();
    });
  } else {
    injectGoogleTranslate();
    buildButtons();
  }
})();
