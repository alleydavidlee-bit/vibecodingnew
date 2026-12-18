(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja'];
  var dict = window.I18N || {};
  var current = 'ko';

  // ----- 이메일: 스크래핑 방지를 위해 런타임에 조립 -----
  var EMAIL = ['alleydavidlee', 'gmail.com'].join('@');
  var emailLink = document.getElementById('email-link');
  var emailText = document.getElementById('email-text');
  emailText.textContent = EMAIL;
  emailLink.href = 'mailto:' + EMAIL;

  // ----- 다국어 -----
  function t(key) {
    return (dict[current] && dict[current][key]) || (dict.ko && dict.ko[key]) || key;
  }

  function setLang(lang) {
    if (LANGS.indexOf(lang) === -1) lang = 'ko';
    current = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
    });
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  function initialLang() {
    var saved = null;
    try { saved = localStorage.getItem('lang'); } catch (e) {}
    if (saved) return saved;
    var nav = (navigator.language || 'ko').slice(0, 2).toLowerCase();
    return LANGS.indexOf(nav) !== -1 ? nav : 'en';
  }

  document.querySelectorAll('[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () { setLang(btn.getAttribute('data-lang')); });
  });
  setLang(initialLang());

  // ----- 토스트 -----
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  // ----- 이메일 복사 -----
  document.getElementById('copy-email').addEventListener('click', function () {
    var done = function () { showToast(t('contact.copied')); };
    var fail = function () { showToast(t('contact.copyFail')); };
    // 구형 방식: 클립보드 API가 없거나 권한이 막혔을 때
    var legacyCopy = function () {
      var ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      ok ? done() : fail();
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(EMAIL).then(done, legacyCopy);
    } else {
      legacyCopy();
    }
  });

  // ----- 다크 모드 -----
  var root = document.documentElement;
  document.querySelector('.theme-toggle').addEventListener('click', function () {
    var attr = root.getAttribute('data-theme');
    var isDark = attr ? attr === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var next = isDark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // ----- 모바일 메뉴 -----
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
