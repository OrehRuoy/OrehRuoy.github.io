/*
 * orehruoy.com language suggestion banner.
 * Loaded only on the English homepage and the English Cranklings page.
 * If the visitor's preferred browser language is de, es, fr, ja or pt, offers a
 * one-click link to that language version. Never redirects.
 * A dismissal is remembered in localStorage.
 */
(function () {
  'use strict';
  var KEY = 'orehruoy_lang_banner_dismissed';
  var TEXT = {
    de: { msg: 'Diese Seite auf Deutsch ansehen →', close: 'Schließen' },
    es: { msg: 'Ver esta página en español →', close: 'Cerrar' },
    fr: { msg: 'Voir cette page en français →', close: 'Fermer' },
    ja: { msg: 'このページを日本語で見る →', close: '閉じる' },
    pt: { msg: 'Ver esta página em português →', close: 'Fechar' }
  };

  try { if (window.localStorage.getItem(KEY) === '1') return; } catch (e) {}

  var prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
  var lang = null;
  for (var i = 0; i < prefs.length; i++) {
    var code = String(prefs[i] || '').toLowerCase().split('-')[0];
    if (code === 'en') return;            // prefers English: no suggestion
    if (TEXT[code]) { lang = code; break; }
    // other languages: keep looking down the preference list
  }
  if (!lang) return;

  var onCranklings = /^\/Cranklings(\/|$)/i.test(location.pathname);
  var target = '/' + lang + '/' + (onCranklings ? 'Cranklings/' : '');

  function show() {
    if (document.getElementById('lang-banner')) return;
    var bar = document.createElement('div');
    bar.id = 'lang-banner';
    bar.className = 'lang-banner';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', TEXT[lang].msg.replace(/\s*→$/, ''));
    bar.lang = lang;

    var link = document.createElement('a');
    link.href = target;
    link.hreflang = lang;
    link.lang = lang;
    link.textContent = TEXT[lang].msg;

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'lang-banner-close';
    close.setAttribute('aria-label', TEXT[lang].close);
    close.innerHTML = '&times;';
    close.addEventListener('click', function () {
      try { window.localStorage.setItem(KEY, '1'); } catch (e) {}
      bar.remove();
    });

    bar.appendChild(link);
    bar.appendChild(close);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
