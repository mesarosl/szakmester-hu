/* Shared server-selected slogans. Text updates never reparent React nodes. */
(function () {
  'use strict';
  if (window.__platformSloganEngine) return;
  window.__platformSloganEngine = true;
  var script = document.currentScript;
  var root = new URL('../', script.src);
  var referenceFamily = '"Szakmester Slogan Reference", cursive';
  var referenceStyle = document.createElement('style');
  referenceStyle.setAttribute('data-platform-slogan-typeface', '');
  referenceStyle.textContent = '@font-face{font-family:"Szakmester Slogan Reference";font-style:normal;font-weight:700;font-display:swap;src:url("'
    + new URL('fonts/DancingScript-Bold.ttf', root).href
    + '") format("truetype")} [data-platform-slogan-font]{font-family:' + referenceFamily
    + '!important;font-weight:700!important;font-style:normal!important;font-size:20px!important;line-height:28px!important;letter-spacing:normal!important;font-synthesis:none!important}';
  document.head.appendChild(referenceStyle);
  var current, pending = false, revision = 0;
  var oldTokens = [
    'Dolgozzunk össze!', 'Dolgozzunk együtt!', 'Da radimo zajedno',
    'Radimo zajedno!', 'Arbeiten wir zusammen!', 'Laten we samenwerken.',
    'Laten we samenwerken!', 'Să lucrăm împreună!', 'Pracujmy razem!',
    'Lavoriamo insieme!', 'Birlikte çalışalım!', '¡Trabajemos juntos!',
    'Da, radimo zajedno!', 'Da, radimo skupa!', 'Hai să lucrăm împreună!',
    'Pracujme razem!', 'Pracujmę razem!', 'Beraber çalışalım!', "Packen wir's gemeinsam an!"
  ];
  function normalized(text, language) {
    var value = text.normalize('NFC').replace(/\s+/g, ' ').trim();
    try { return value.toLocaleLowerCase(language || undefined); }
    catch (_) { return value.toLowerCase(); }
  }
  function isOldToken(text, language) {
    var value = normalized(text, language);
    return oldTokens.some(function (token) { return normalized(token, language) === value; });
  }
  function logoSentenceCase(text, language) {
    var lower;
    try { lower = text.toLocaleLowerCase(language || undefined); }
    catch (_) { lower = text.toLowerCase(); }
    var letter = /\p{L}/u.exec(lower);
    if (!letter) return lower;
    var capital;
    if (/^tr(?:-|$)/i.test(language || '')) capital = letter[0] === 'i' ? 'İ' : (letter[0] === 'ı' ? 'I' : letter[0].toLocaleUpperCase(language));
    else {
      try { capital = letter[0].toLocaleUpperCase(language || undefined); }
      catch (_) { capital = letter[0].toUpperCase(); }
    }
    return lower.slice(0, letter.index) + capital + lower.slice(letter.index + letter[0].length);
  }
  function logoCaption(node) {
    return node.matches('[data-logo-slogan],.transparent-logo .slogan,[data-transparent-logo] .slogan,[data-transparent-logo] [data-slogan],'
      + 'header .country-slogan,header .header-slogan,header .mobile-slogan,header .mb-slogan,header .slogan,header [style*="Dancing Script"],'
      + '[data-site-logo] .slogan,[data-site-logo] [data-slogan],[data-logo-text-wrapper] .slogan,'
      + '[data-logo-text-wrapper] [data-slogan],.logo-text-wrapper .slogan,.logo-text-wrapper [data-slogan]');
  }
  function footerAdjacentLogoCaption(node) {
    var footer = node.closest('footer');
    if (!footer) return false;
    function containsWordmark(element) {
      return !!(element && (element.matches('[data-platform-wordmark]')
        || element.querySelector('[data-platform-wordmark]')));
    }
    var previous = node.previousElementSibling;
    if (containsWordmark(previous)) return true;
    var parent = node.parentElement;
    if (!parent || parent === footer) return false;
    previous = parent && parent.previousElementSibling;
    return containsWordmark(previous);
  }
  function isLogoCaption(node) { return logoCaption(node) || footerAdjacentLogoCaption(node); }
  function setDisplay(node, value) {
    if (isLogoCaption(node) && !node.hasAttribute('data-logo-slogan')) node.setAttribute('data-logo-slogan', '');
    node.setAttribute('data-platform-slogan-font', '');
    if (node.textContent !== value) {
      var textNodes = Array.prototype.filter.call(node.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
      if (node.children.length === 0 && node.childNodes.length === 1 && node.firstChild.nodeType === 3) node.firstChild.nodeValue = value;
      else if (!node.childNodes.length) node.appendChild(document.createTextNode(value));
      else if (textNodes.length === 1) textNodes[0].nodeValue = value;
    }
    if (node.getAttribute('lang') !== current.language) node.setAttribute('lang', current.language);
    if ((isLogoCaption(node) || footerAdjacentLogoCaption(node))
        && node.style && node.style.textTransform !== 'none') node.style.textTransform = 'none';
  }
  function route() {
    var hash = location.hash.replace(/^#/, '');
    return hash.charAt(0) === '/' ? hash.split('?')[0] : location.pathname;
  }
  function patch() {
    if (!document.body) return;
    // This runs even if the token service is still loading: old public shells
    // must not briefly keep unrelated serif or condensed slogan lettering.
    var slogans = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (slogans.nextNode()) {
      var candidate = slogans.currentNode, parent = candidate.parentElement;
      if (!parent || parent.closest('script,style,textarea,input,[contenteditable],svg')) continue;
      if (isOldToken(candidate.textContent, current && current.language)) {
        if (isLogoCaption(parent) && !parent.hasAttribute('data-logo-slogan')) parent.setAttribute('data-logo-slogan', '');
        if (!parent.hasAttribute('data-platform-slogan-font')) parent.setAttribute('data-platform-slogan-font', '');
      }
    }
    if (!current) return;
    document.querySelectorAll('header [data-platform-wordmark],nav [data-platform-wordmark],footer [data-platform-wordmark],[data-transparent-logo] [data-platform-wordmark]').forEach(function (logo) {
      var first = logo.querySelector('[data-brand-part="first"]');
      var second = logo.querySelector('[data-brand-part="second"]');
      if (!first || !second || !current.brandParts) return;
      var original = (first.textContent + second.textContent).toUpperCase();
      if (original !== current.brand && (current.brandAliases || []).indexOf(original) === -1) return;
      [[first, current.brandParts[0]], [second, current.brandParts[1]]].forEach(function (item) {
        var node = item[0];
        if (!node.children.length && node.firstChild && node.firstChild.nodeType === 3
            && node.firstChild.nodeValue !== item[1]) node.firstChild.nodeValue = item[1];
      });
      var suffix = logo.querySelector('[data-brand-domain]');
      if (suffix && !suffix.children.length && suffix.firstChild && suffix.firstChild.nodeType === 3
          && suffix.firstChild.nodeValue !== current.domainLabel) suffix.firstChild.nodeValue = current.domainLabel;
    });
    document.querySelectorAll('[data-platform-slogan],[data-logo-slogan],.transparent-logo .slogan,[data-transparent-logo] .slogan,[data-transparent-logo] [data-slogan],header .country-slogan,header .header-slogan,header .mobile-slogan,header .mb-slogan,header .slogan,header [style*="Dancing Script"],[data-site-logo] .slogan,[data-site-logo] [data-slogan],[data-logo-text-wrapper] .slogan,[data-logo-text-wrapper] [data-slogan],.logo-text-wrapper .slogan,.logo-text-wrapper [data-slogan]').forEach(function (node) {
      setDisplay(node, isLogoCaption(node) ? current.logoSlogan : current.slogan);
    });
    document.querySelectorAll('footer [data-platform-wordmark],footer [data-site-logo] [data-platform-wordmark],footer .site-logo [data-platform-wordmark]').forEach(function (wordmark) {
      var sibling = wordmark.nextElementSibling;
      if (sibling && isOldToken(sibling.textContent, current.language)) {
        if (!sibling.hasAttribute('data-logo-slogan')) sibling.setAttribute('data-logo-slogan', '');
        setDisplay(sibling, current.logoSlogan);
      }
    });
    document.querySelectorAll('header,nav,footer,[data-transparent-logo],.transparent-logo,[data-site-logo],[data-logo-text-wrapper],.logo-text-wrapper').forEach(function (scope) {
      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT), node;
      while ((node = walker.nextNode())) {
        if (!node.parentElement || node.parentElement.closest('script,style,textarea,input,[contenteditable]')) continue;
        if (node.parentElement.closest('[data-site-slogan]') && !isLogoCaption(node.parentElement)) continue;
        if (isOldToken(node.textContent, current.language)) {
          if (!node.parentElement.hasAttribute('data-platform-slogan')) node.parentElement.setAttribute('data-platform-slogan', '');
          var display = isLogoCaption(node.parentElement) || footerAdjacentLogoCaption(node.parentElement)
            ? current.logoSlogan : current.slogan;
          if (node.textContent !== display) node.textContent = display;
          if (display === current.logoSlogan && node.parentElement.style
              && node.parentElement.style.textTransform !== 'none') node.parentElement.style.textTransform = 'none';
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
        var parts = config.brands[config.aliases[domain] || domain];
        var brand = parts[0] + parts[1];
        value = { host: domain, language: token[0], slogan: token[1],
          logoSlogan: logoSentenceCase(token[1], token[0]), brand: brand,
          brandParts: parts.slice(0, 2), domainLabel: domain === 'mojmajstor.eu' ? '.EU' : parts[2],
          brandAliases: config.brand_aliases[brand] || [], symbol: '®', version: config.version };
      } else {
        var url = new URL('php/platform-slogan.php', root);
        url.searchParams.set('route', route());
        var response = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
        if (!response.ok) throw Error('Slogan endpoint failed: ' + response.status);
        value = await response.json();
      }
      if (request !== revision) return;
      if (!value || typeof value.slogan !== 'string' || !value.slogan || typeof value.language !== 'string'
          || /\p{Ll}/u.test(value.slogan) || typeof value.brand !== 'string' || /\p{Ll}/u.test(value.brand)) throw Error('Invalid uppercase branding token');
      if (typeof value.logoSlogan !== 'string' || !value.logoSlogan) value.logoSlogan = logoSentenceCase(value.slogan, value.language);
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
