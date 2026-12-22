/*
 * orehruoy.com consent bar (Google Consent Mode v2). Self-hosted, no third-party tool.
 * The page's gtag snippet sets the regional defaults and re-applies a saved choice
 * before the config call; this file shows the bar and records new choices.
 */
(function () {
  'use strict';

  var KEY = 'orehruoy_consent';
  var PRIVACY_URL = 'https://orehruoy.com/privacy.html';
  var ID = 'orehruoy-consent';

  window.dataLayer = window.dataLayer || [];
  function gtagFn() { window.dataLayer.push(arguments); }
  var gt = typeof window.gtag === 'function' ? window.gtag : gtagFn;

  function readChoice() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === 'granted' || v === 'denied' ? v : '';
    } catch (err) {
      return '';
    }
  }

  function saveChoice(v) {
    try { window.localStorage.setItem(KEY, v); } catch (err) { /* storage blocked: choice lasts for this page only */ }
  }

  function applyChoice(v) {
    gt('consent', 'update', {
      analytics_storage: v,
      ad_storage: v,
      ad_user_data: v,
      ad_personalization: v
    });
  }

  function injectStyle() {
    if (document.getElementById(ID + '-style')) return;
    var css =
      '#' + ID + '{position:fixed;z-index:2147483000;left:16px;bottom:16px;max-width:380px;box-sizing:border-box;' +
      'padding:16px 18px;border-radius:14px;background:#161412;color:#f5efe6;border:1px solid rgba(255,248,235,.18);' +
      'box-shadow:0 12px 40px rgba(0,0,0,.45);font:400 14px/1.5 "DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}' +
      '#' + ID + ' *{box-sizing:border-box}' +
      '#' + ID + ' p{margin:0 0 12px;color:#f5efe6;font:inherit}' +
      '#' + ID + ' a{color:#e0b15a;text-decoration:underline}' +
      '#' + ID + ' a:hover{color:#f5efe6}' +
      '#' + ID + ' .oc-row{display:flex;gap:10px}' +
      '#' + ID + ' button{flex:1 1 0;min-height:44px;padding:10px 14px;border-radius:10px;font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;cursor:pointer;' +
      'border:1px solid #c9a227;background:transparent;color:#f5efe6}' +
      '#' + ID + ' button.oc-accept{background:#c9a227;color:#161412}' +
      '#' + ID + ' button:hover{filter:brightness(1.12)}' +
      '#' + ID + ' button:focus-visible,#' + ID + ' a:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '@media (max-width:520px){#' + ID + '{left:10px;right:10px;bottom:10px;max-width:none;padding:14px;' +
      'bottom:calc(10px + env(safe-area-inset-bottom,0px))}}' +
      '@media (prefers-reduced-motion:no-preference){#' + ID + '{animation:oc-in .25s ease-out}' +
      '@keyframes oc-in{from{opacity:0}to{opacity:1}}}';
    var style = document.createElement('style');
    style.id = ID + '-style';
    style.appendChild(document.createTextNode(css));
    document.head.appendChild(style);
  }

  // Banner text by the page's <html lang>. English pages keep the original wording.
  var STRINGS = {
    en: { label: 'Analytics choice', text: 'This site uses Google Analytics to count visits and store-button clicks. Accept to allow it, or decline and the site works the same. ', link: 'Privacy details', end: '.', decline: 'Decline', accept: 'Accept' },
    de: { label: 'Auswahl zu Analytics', text: 'Diese Website verwendet Google Analytics, um Besuche und Klicks auf Store-Buttons zu zählen. Mit „Akzeptieren“ erlaubst du das; bei „Ablehnen“ funktioniert die Website genauso. ', link: 'Datenschutzdetails', end: '.', decline: 'Ablehnen', accept: 'Akzeptieren' },
    es: { label: 'Opción de analítica', text: 'Este sitio usa Google Analytics para contar las visitas y los clics en los botones de las tiendas. Acepta para permitirlo, o recházalo y el sitio funcionará igual. ', link: 'Detalles de privacidad', end: '.', decline: 'Rechazar', accept: 'Aceptar' },
    fr: { label: 'Choix concernant les statistiques', text: "Ce site utilise Google Analytics pour compter les visites et les clics sur les boutons des boutiques. Acceptez pour l'autoriser, ou refusez : le site fonctionne de la même manière. ", link: 'Détails de confidentialité', end: '.', decline: 'Refuser', accept: 'Accepter' },
    ja: { label: 'アクセス解析の選択', text: 'このサイトでは、訪問数とストアボタンのクリック数を計測するために Google アナリティクスを使用しています。許可する場合は「同意する」を選んでください。拒否してもサイトは同じように利用できます。', link: 'プライバシーの詳細', end: '', decline: '拒否する', accept: '同意する' },
    pt: { label: 'Escolha sobre análise', text: 'Este site usa o Google Analytics para contar visitas e cliques nos botões das lojas. Aceite para permitir, ou recuse e o site funciona do mesmo jeito. ', link: 'Detalhes de privacidade', end: '.', decline: 'Recusar', accept: 'Aceitar' }
  };

  function pageStrings() {
    var lang = '';
    try { lang = String(document.documentElement.getAttribute('lang') || '').toLowerCase().split('-')[0]; } catch (err) { lang = ''; }
    return Object.prototype.hasOwnProperty.call(STRINGS, lang) ? STRINGS[lang] : STRINGS.en;
  }

  var returnFocus = null;

  function hide() {
    var el = document.getElementById(ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (returnFocus && typeof returnFocus.focus === 'function' && document.contains(returnFocus)) {
      try { returnFocus.focus(); } catch (err) { /* ignore */ }
    }
    returnFocus = null;
  }

  function choose(v) {
    saveChoice(v);
    applyChoice(v);
    hide();
  }

  function show(fromUser) {
    if (document.getElementById(ID) || !document.body) return;
    returnFocus = fromUser ? document.activeElement : null;
    injectStyle();
    var t = pageStrings();

    var box = document.createElement('div');
    box.id = ID;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', t.label);

    var p = document.createElement('p');
    p.appendChild(document.createTextNode(t.text));
    var a = document.createElement('a');
    a.href = PRIVACY_URL;
    a.textContent = t.link;
    p.appendChild(a);
    if (t.end) p.appendChild(document.createTextNode(t.end));

    var row = document.createElement('div');
    row.className = 'oc-row';
    var decline = document.createElement('button');
    decline.type = 'button';
    decline.className = 'oc-decline';
    decline.textContent = t.decline;
    decline.addEventListener('click', function () { choose('denied'); });
    var accept = document.createElement('button');
    accept.type = 'button';
    accept.className = 'oc-accept';
    accept.textContent = t.accept;
    accept.addEventListener('click', function () { choose('granted'); });
    row.appendChild(decline);
    row.appendChild(accept);

    box.appendChild(p);
    box.appendChild(row);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hide();
    });
    // First in the document so keyboard and screen-reader users reach it right away; it is fixed-position, so it never shifts the layout.
    document.body.insertBefore(box, document.body.firstChild);
    if (fromUser) accept.focus();
  }

  function init() {
    if (!readChoice()) show(false);
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-consent-open]') : null;
      if (!t) return;
      e.preventDefault();
      show(true);
    });
  }

  window.orehruoyConsent = { open: function () { show(true); }, get: readChoice };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
