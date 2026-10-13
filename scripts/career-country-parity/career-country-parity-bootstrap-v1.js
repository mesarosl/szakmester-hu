/* Shared route/config adapter. Load before localized toolkit, layout and test UI. */
(function () {
  'use strict';
  if (window.CareerCountryParity) return;

  var workerRoutes = {
    hu: ['munkat-keresok'],
    at: ['arbeitssuchende'], de: ['arbeitssuchende'],
    hr: ['trazim-posao'], si: ['iscem-delo'], ba: ['trazim-posao'],
    me: ['trazim-posao'], mk: ['baram-rabota'],
    rs: ['trazim-posao'], ro: ['caut-loc-de-munca', 'caut-de-lucru', 'persoane-in-cautarea-unui-loc-de-munca'],
    pl: ['szukam-pracy'], nl: ['werkzoekenden']
  };
  var aliases = {
    hu: 'hu', at: 'at', austria: 'at', de: 'de', germany: 'de',
    hr: 'hr', si: 'si', ba: 'ba', me: 'me', mk: 'mk', rs: 'rs',
    ro: 'ro', pl: 'pl', nl: 'nl', hrvatska: 'hr', srbija: 'rs', slovenija: 'si',
    bosna: 'ba', 'crna-gora': 'me', makedonija: 'mk', 'rs-lat': 'rs', 'sr-lat': 'rs', 'sr-latn': 'rs',
    'sr-cyrl': 'rsCyr', rscyr: 'rsCyr'
  };
  var hosts = {
    'szakmester.hu': 'hu', 'fachmeister.eu': 'at', 'mojmajstor.eu': 'hr',
    'masterbun.ro': 'ro', 'dobrymistrz.pl': 'pl', 'werkbijons.eu': 'nl'
  };
  function activePath() {
    var raw = location.hash.indexOf('#/') === 0 ? location.hash.slice(1) : location.pathname;
    return String(raw || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  }
  function parts() {
    return activePath().split('/').filter(Boolean).map(function (part) {
      try { return decodeURIComponent(part).toLowerCase(); } catch (_) { return part.toLowerCase(); }
    });
  }
  function detectCountry() {
    var p = parts();
    var host = location.hostname.toLowerCase().replace(/^www\./, '');
    var country = hosts[host] || null;
    if (host === 'fachmeister.eu' || host.endsWith('.fachmeister.eu')) {
      country = p[0] === 'de' ? 'de' : 'at';
    } else if (host === 'mojmajstor.eu' || host.endsWith('.mojmajstor.eu')) {
      country = p.map(function (part) { return aliases[part]; }).find(Boolean) || 'hr';
    }
    if (!country) country = p.map(function (part) { return aliases[part]; }).find(Boolean);
    if (country === 'rs' && (/cyr|sr-cyrl/i.test(location.search + location.hash) ||
        (document.documentElement.lang || '').toLowerCase().indexOf('cyrl') !== -1)) country = 'rsCyr';
    return country;
  }
  function normalizeCountry(country) {
    var key = String(country || '').toLowerCase();
    return aliases[key] || key;
  }
  var supplied = window.__careerCountryParity || {};
  var inferred = detectCountry();
  var config = Object.assign({}, supplied);
  config.country = normalizeCountry(config.country || inferred || '');
  config.locale = config.locale || (config.country === 'rsCyr' ? 'sr-Cyrl' : config.country);
  config.script = config.script || (config.country === 'rsCyr' ? 'cyr' : 'lat');
  config.domain = config.domain || location.hostname;
  config.brand = config.brand || document.querySelector('header [data-brand-domain]')?.textContent || location.hostname;
  config.workerPath = config.workerPath || '';
  config.basePath = config.basePath || '/';
  config.registrationUrl = config.registrationUrl || '';
  config.resourcesManifest = config.resourcesManifest || 'job-seeker-resources/manifest.json?v=matching-cvs-3';
  config.testsManifest = config.testsManifest || 'job-seeker-tests/manifest.json?v=logic-list-20261008';
  window.__careerCountryParity = config;

  function isWorkerRoute() {
    var current = activePath();
    var currentParts = parts();
    var routeCountry = config.country === 'rsCyr' ? 'rs' : config.country;
    var pathCountry = currentParts.length > 1 ? aliases[currentParts[0]] : null;
    if (pathCountry && (pathCountry === 'at' || pathCountry === 'de' || pathCountry === 'hr' ||
        pathCountry === 'si' || pathCountry === 'ba' || pathCountry === 'me' ||
        pathCountry === 'mk' || pathCountry === 'ro' || pathCountry === 'pl' ||
        pathCountry === 'nl' || pathCountry === 'hu') && pathCountry !== routeCountry) return false;
    if (config.workerPath) {
      var configured = String(config.workerPath).split('?')[0].replace(/\/+$/, '') || '/';
      if (current === configured || current.endsWith(configured)) return true;
    }
    var last = currentParts.slice(-1)[0];
    return Boolean(routeCountry && (workerRoutes[routeCountry] || []).indexOf(last) !== -1);
  }
  function assetBase(script, fallback) {
    if (config.baseUrl) return new URL(config.baseUrl, location.href);
    if (config.basePath && config.basePath !== '/') {
      var basePath = String(config.basePath);
      return new URL(basePath.replace(/\/?$/, '/') , location.origin);
    }
    var baseValue = script && script.getAttribute('data-base');
    try { return new URL(baseValue || fallback || '../', script && script.src ? script.src : location.href); }
    catch (_) { return new URL('../', location.href); }
  }
  if (!String(config.country || '').match(/^(hu|at|de|hr|si|ba|me|mk|rs|rsCyr|ro|pl|nl)$/)) {
    config.country = inferred || '';
  }
  window.CareerCountryParity = Object.freeze({
    config: config,
    isWorkerRoute: isWorkerRoute,
    assetBase: assetBase,
    registrationUrl: function () {
      try {
        var url = new URL(config.registrationUrl, location.href);
        return /^(https?:)$/.test(url.protocol) ? url.href : '';
      } catch (_) { return ''; }
    },
    onRoute: function (callback) {
      window.addEventListener('hashchange', callback);
      window.addEventListener('popstate', callback);
      window.addEventListener('career-country-route-change', callback);
      return function () {
        window.removeEventListener('hashchange', callback);
        window.removeEventListener('popstate', callback);
        window.removeEventListener('career-country-route-change', callback);
      };
    }
  });

  /* history changes do not consistently emit popstate in legacy deployments. */
  ['pushState', 'replaceState'].forEach(function (method) {
    var original = history[method];
    if (typeof original !== 'function') return;
    history[method] = function () {
      var result = original.apply(this, arguments);
      window.dispatchEvent(new Event('career-country-route-change'));
      return result;
    };
  });
}());
