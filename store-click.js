(function () {
  'use strict';

  var APP_BY_ID = {
    '6789962999': 'circuit_sort',
    '6794008104': 'whats4dinner',
    '6794476571': 'spectrum_sync',
    '6796806236': 'stimpad',
    '6803560086': 'taptico',
    '6805591903': 'oil_due',
    '6817437890': 'clickety',
    '6830324321': 'sewlens',
    '6846175102': 'cranklings',
    '6851462828': 'visual_timer',
    '6853718820': 'aidalens'
  };

  var APP_BY_PACKAGE = {
    'com.circuitsort.screwpuzzle': 'circuit_sort',
    'com.whats4dinner.whats4dinner': 'whats4dinner',
    'com.forkit.randomrestaurant': 'fork_it',
    'com.sensorfit.pushupcounter': 'sensorfit',
    'com.spectrumsync.keyboard': 'spectrum_sync',
    'com.stimpad.soundboard': 'stimpad',
    'com.taptico.fidgettoys': 'taptico',
    'com.sewlens.app': 'sewlens',
    'com.oildue.app': 'oil_due'
  };

  function storeFromHost(host) {
    host = String(host || '').replace(/\.$/, '').toLowerCase();
    if (host === 'apps.apple.com' || host === 'itunes.apple.com') return 'app_store';
    if (host === 'play.google.com') return 'google_play';
    return '';
  }

  function appFromUrl(url) {
    var idMatch = url.pathname.match(/\/id(\d+)/);
    if (idMatch && APP_BY_ID[idMatch[1]]) return APP_BY_ID[idMatch[1]];
    var pkg = url.searchParams.get('id');
    if (pkg && APP_BY_PACKAGE[pkg]) return APP_BY_PACKAGE[pkg];
    return '';
  }

  function dataAppSlug(anchor) {
    if (!anchor || !anchor.getAttribute) return '';
    var labeled = anchor.getAttribute('data-app');
    if (!labeled && anchor.closest) {
      var host = anchor.closest('[data-app]');
      if (host) labeled = host.getAttribute('data-app');
    }
    return labeled ? String(labeled).trim() : '';
  }

  function appSlug(anchor, url) {
    var labeled = dataAppSlug(anchor);
    if (labeled) return labeled;
    return appFromUrl(url) || 'unknown';
  }

  function debugModeEnabled() {
    try {
      return /(?:^|[?&])ga_debug=1(?:&|$)/.test(window.location.search || '');
    } catch (err) {
      return false;
    }
  }

  function send(store, app, linkUrl) {
    if (typeof gtag !== 'function') return;
    var params = {
      store: store,
      app: app,
      link_url: linkUrl,
      transport_type: 'beacon'
    };
    if (debugModeEnabled()) params.debug_mode = true;
    gtag('event', 'store_click', params);
  }

  function mapHref(href, base, dataApp) {
    var url;
    try {
      url = new URL(href, base || 'https://orehruoy.com/');
    } catch (err) {
      return { store: '', app: (dataApp && String(dataApp).trim()) || 'unknown', link_url: href };
    }
    var store = storeFromHost(url.hostname);
    var app = (dataApp && String(dataApp).trim()) || appFromUrl(url) || 'unknown';
    return { store: store, app: app, link_url: url.href };
  }

  function onActivate(event) {
    var anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!anchor) return;
    var url;
    try {
      url = new URL(anchor.href, document.baseURI);
    } catch (err) {
      return;
    }
    var store = storeFromHost(url.hostname);
    if (!store) return;
    send(store, appSlug(anchor, url), url.href);
  }

  var api = {
    APP_BY_ID: APP_BY_ID,
    APP_BY_PACKAGE: APP_BY_PACKAGE,
    storeFromHost: storeFromHost,
    appFromUrl: appFromUrl,
    appSlug: appSlug,
    mapHref: mapHref
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    document.addEventListener('click', onActivate, true);
    document.addEventListener('auxclick', onActivate, true);
  }
})();
