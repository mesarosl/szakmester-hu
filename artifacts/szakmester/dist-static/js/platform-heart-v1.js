(function () {
  'use strict';
  if (window.SzakmesterHeart) return;
  var script = document.currentScript;
  var base = new URL('../', script.src);
  var source = window.__SZAKMESTER_HEART_CONFIG__;
  if (!source || !source.registry || !source.language) {
    console.error('A központi vezérlő beállításai hiányoznak. A meglévő oldal működése változatlan.');
    return;
  }
  function freeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.keys(value).forEach(function (key) { freeze(value[key]); });
    return Object.freeze(value);
  }
  var config = freeze(source);
  var state = Object.freeze({ state: 'checking', checkedAt: null });
  var failures = 0;
  var pending = false;
  function moduleFor(key) {
    if (!Object.prototype.hasOwnProperty.call(config.registry.modules, key)) throw new Error('Ismeretlen modul: ' + key);
    return config.registry.modules[key];
  }
  function endpoint(key, action) {
    var paths = moduleFor(key).endpoints;
    if (!Object.prototype.hasOwnProperty.call(paths, action)) throw new Error('Ismeretlen kapcsolódás: ' + key + '/' + action);
    return new URL(paths[action], base).href;
  }
  function t(key) {
    var messages = config.language.messages;
    if (!Object.prototype.hasOwnProperty.call(messages, key)) throw new Error('Hiányzó fordítás: ' + key);
    return messages[key];
  }
  function diagnostics() {
    return (config.registry.layout.runtimeDiagnostics || []).map(function (rule) {
      var count = document.querySelectorAll(rule.selector).length;
      return { id: rule.id, count: count, okay: count <= rule.maxCount };
    });
  }
  async function check() {
    if (pending) return state;
    pending = true;
    try {
      var response = await fetch(endpoint('owner', 'status'), { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error('Ellenőrzés HTTP ' + response.status);
      var payload = await response.json();
      if (payload.schemaVersion !== 1 || payload.mode !== 'owner-approval') throw new Error('Hibás ellenőrzőválasz');
      state = freeze({ state: payload.state, checkedAt: payload.checkedAt, approvedVersion: payload.approvedVersion, protectedFiles: payload.protectedFiles });
      failures = 0;
      window.dispatchEvent(new CustomEvent('szakmester:heart-status', { detail: state }));
      if (payload.state === 'drift') console.warn('Rendszervédelem: a védett fájlok eltérnek a jóváhagyott változattól. Főadmin → Rendszervédelem.');
    } catch (error) {
      failures++;
      state = Object.freeze({ state: 'check-error', checkedAt: null });
      window.dispatchEvent(new CustomEvent('szakmester:heart-status', { detail: state }));
      if (failures === 1) console.warn('Rendszervédelem: az ellenőrzés átmenetileg nem elérhető; a meglévő oldal működése változatlan.');
    } finally {
      pending = false;
    }
    return state;
  }
  var api = {
    schemaVersion: 1,
    siteId: config.registry.siteId,
    locale: config.registry.locale,
    module: moduleFor,
    route: function (key) { return new URL(moduleFor(key).route.replace(/^\//, ''), base).href; },
    admin: function (key) { return new URL('admin/?tab=' + encodeURIComponent(moduleFor(key).adminTab), base).href; },
    endpoint: endpoint,
    t: t,
    check: check,
    diagnostics: diagnostics,
    getStatus: function () { return state; },
    registry: config.registry
  };
  Object.defineProperty(window, 'SzakmesterHeart', { value: Object.freeze(api), writable: false, configurable: false });
  delete window.__SZAKMESTER_HEART_CONFIG__;
  window.setTimeout(check, 1500);
  window.setInterval(function () { if (!document.hidden) check(); }, 300000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
