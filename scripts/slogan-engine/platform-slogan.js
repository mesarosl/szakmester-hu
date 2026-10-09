/* Shared server-selected slogans. Text updates never reparent React nodes. */
(function () {
  'use strict';
  if (window.__platformSloganEngine) return;
  window.__platformSloganEngine = true;
  var script = document.currentScript;
  var root = new URL('../', script.src);
  var current, pending = false, revision = 0;
  var oldTokens = [
    'Dolgozzunk össze!', 'Dolgozzunk együtt!', 'Da radimo zajedno',
    'Radimo zajedno!', 'Arbeiten wir zusammen!', 'Laten we samenwerken.',
    'Laten we samenwerken!', 'Să lucrăm împreună!', 'Pracujmy razem!',
    'Lavoriamo insieme!', 'Birlikte çalışalım!', '¡Trabajemos juntos!'
  ];
  function normalized(text) { return text.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase(); }
  oldTokens = oldTokens.map(normalized);
  function route() {
    var hash = location.hash.replace(/^#/, '');
    return hash.charAt(0) === '/' ? hash.split('?')[0] : location.pathname;
  }
  function patch() {
    if (!current || !document.body) return;
    document.querySelectorAll('[data-site-slogan],[data-platform-slogan],[data-logo-slogan],header .country-slogan,header .header-slogan,header .mobile-slogan,footer .footer-slogan,header [style*="Dancing Script"],.transparent-logo .slogan,[data-transparent-logo] [data-slogan]').forEach(function (node) {
      // Preserve owned element identities, descendants and event handlers.
      var textNodes = Array.prototype.filter.call(node.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
      if (node.children.length === 0) {
        if (node.childNodes.length === 1 && node.firstChild.nodeType === 3) {
          if (node.firstChild.nodeValue !== current.slogan) node.firstChild.nodeValue = current.slogan;
        } else if (!node.childNodes.length) {
          node.appendChild(document.createTextNode(current.slogan));
        }
      } else if (textNodes.length === 1 && textNodes[0].textContent.trim() !== current.slogan) {
        textNodes[0].textContent = current.slogan;
      }
      if (node.getAttribute('lang') !== current.language) node.setAttribute('lang', current.language);
    });
    document.querySelectorAll('header,nav,footer,[data-transparent-logo],.transparent-logo,[data-site-logo],[data-logo-text-wrapper],.logo-text-wrapper').forEach(function (scope) {
      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT), node;
      while ((node = walker.nextNode())) {
        if (!node.parentElement || node.parentElement.closest('script,style,textarea,input,[contenteditable]')) continue;
        if (oldTokens.indexOf(normalized(node.textContent)) !== -1) {
          if (!node.parentElement.hasAttribute('data-platform-slogan')) node.parentElement.setAttribute('data-platform-slogan', '');
          if (node.textContent.trim() !== current.slogan) node.textContent = current.slogan;
        }
      }
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; patch(); });
  }
  async function load() {
    var request = ++revision, value;
    try {
      if (/\.replit\.dev$/.test(location.hostname) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
        // Explicit development preview only; production is always PHP HTTP_HOST.
        var configResponse = await fetch(new URL('services/platform-slogans.json', root), { cache: 'no-store' });
        if (!configResponse.ok) throw Error('Missing preview slogan config');
        var config = await configResponse.json();
        var artifact = root.pathname.split('/').filter(Boolean)[0] || 'szakmester';
        var domain = config.preview_domains[artifact];
        var token = config.domains[config.aliases[domain] || domain];
        if (!token) throw Error('Unknown preview artifact');
        if (config.austrian_parent_hosts.indexOf(domain) !== -1 && config.austrian_routes.indexOf(route().split('/').filter(Boolean)[0]) !== -1) token = config.austrian;
        value = { host: domain, language: token[0], slogan: token[1], version: config.version };
      } else {
        var url = new URL('php/platform-slogan.php', root);
        url.searchParams.set('route', route());
        var response = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
        if (!response.ok) throw Error('Slogan endpoint failed: ' + response.status);
        value = await response.json();
      }
      if (request !== revision) return;
      if (!value || typeof value.slogan !== 'string' || !value.slogan || typeof value.language !== 'string') throw Error('Invalid slogan token');
      current = value;
      window.PlatformSlogan = value;
      document.documentElement.setAttribute('data-slogan-status', 'ready');
      window.dispatchEvent(new CustomEvent('platform-slogan', { detail: value }));
      patch();
    } catch (error) {
      if (request !== revision) return;
      document.documentElement.setAttribute('data-slogan-status', 'failed');
      console.error('Localized slogan engine: ' + error.message);
    }
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  window.addEventListener('hashchange', load);
  window.addEventListener('popstate', load);
  var push = history.pushState;
  history.pushState = function () { var result = push.apply(this, arguments); load(); return result; };
  load();
})();
