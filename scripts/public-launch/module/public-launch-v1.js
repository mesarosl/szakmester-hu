/* Published build injects the shared, locally translated copy below. */
(function () {
  'use strict';
  var marketing = __PUBLIC_LAUNCH_COPY__;
  var pause = __PUBLIC_LAUNCH_PAUSE__;
  var cleanText = __PUBLIC_LAUNCH_CLEAN__;
  var script = document.currentScript;
  var base = script ? new URL('../', script.src) : new URL('./', document.baseURI);
  var endpoint = new URL('php/registration-access.php', base);
  // HU is open. Keep the former prelaunch gate only on unchanged sister sites.
  var huRegistrationOpen = /^(?:www\.)?szakmester\.hu$/i.test(location.hostname) ||
    base.pathname === '/szakmester/';
  var queued = false;
  var modal = null;
  var previousFocus = null;
  var registrationPath = /(?:regisztraci[oó]|registrierung|registratie|registracija|registraci[jy]|registrazione|inregistrare|rejestracja|signup|register|регистраци|munkakereso-jelentkezes\.php|account-jelentkezes\.php)/i;

  function locale() {
    var lang = document.documentElement.lang || 'hu';
    var route = location.hash || location.pathname;
    if (/\/sr(?:\/|$)/i.test(route)) return /sr-Cyrl/i.test(lang) ? 'sr-Cyrl' : 'sr';
    if (/\/hr(?:\/|$)/i.test(route)) return 'hr';
    return marketing[lang] ? lang : marketing[lang.split('-')[0]] ? lang.split('-')[0] : 'hu';
  }
  function copy() {
    var context = window.CountryRegistrationContext && window.CountryRegistrationContext.resolve(location, base);
    var local = context && window.CountryRegistrationGateCopy && window.CountryRegistrationGateCopy[context.locale];
    return local ? Object.assign({}, marketing[locale()], local) : marketing[locale()];
  }
  function isRegistrationRoute() {
    if (huRegistrationOpen) return false;
    var route = (location.hash.indexOf('#/') === 0 ? location.hash.slice(1) : location.pathname);
    try { route = decodeURIComponent(route); } catch (_) {}
    return registrationPath.test(route) && !/[?&](?:mode|action)=login(?:&|$)/i.test(route + location.search);
  }
  function element(tag, text) {
    var item = document.createElement(tag);
    if (text) item.textContent = text;
    return item;
  }
  function makeGate(dialog) {
    var c = copy();
    var root = element(dialog ? 'dialog' : 'section');
    root.className = 'registration-access-gate';
    root.setAttribute('data-registration-access-gate', '');
    var heading = element(dialog ? 'h2' : 'h1', c.title);
    heading.id = dialog ? 'registration-access-modal-heading' : 'registration-access-heading';
    root.setAttribute('aria-labelledby', heading.id);
    root.appendChild(heading);
    root.appendChild(element('p', c.intro));
    var form = element('form');
    var input = element('input');
    input.id = dialog ? 'registration-access-modal-code' : 'registration-access-code';
    input.name = 'registrationCode';
    input.type = 'text';
    input.required = true;
    input.maxLength = 128;
    input.autocomplete = 'off';
    input.spellcheck = false;
    var label = element('label', c.label);
    label.htmlFor = input.id;
    form.appendChild(label);
    form.appendChild(input);
    var submit = element('button', c.submit);
    submit.type = 'submit';
    form.appendChild(submit);
    var error = element('p');
    error.setAttribute('role', 'alert');
    error.setAttribute('aria-live', 'assertive');
    root.appendChild(form);
    root.appendChild(error);
    var back = element(dialog ? 'button' : 'a', c.close);
    back.className = 'registration-access-back';
    if (dialog) {
      back.type = 'button';
      back.addEventListener('click', function () { root.close(); });
      root.addEventListener('close', function () {
        input.value = '';
        if (previousFocus && previousFocus.isConnected) previousFocus.focus();
        previousFocus = null;
      });
    } else back.href = base.pathname + (location.hash.indexOf('#/') === 0 ? '#/' : '');
    root.appendChild(back);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submit.disabled || !form.reportValidity()) return;
      submit.disabled = true;
      error.textContent = '';
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, 10000);
      fetch(endpoint.href, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationCode: input.value })
      }).then(function (response) {
        // No success path: no codes have been issued.
        error.textContent = response.status === 403 ? copy().error : copy().unavailable;
      }).catch(function () { error.textContent = copy().unavailable; }).finally(function () {
        clearTimeout(timeout);
        submit.disabled = false;
      });
    });
    return root;
  }
  function openGate() {
    previousFocus = document.activeElement;
    if (modal) modal.remove();
    modal = makeGate(true);
    document.body.appendChild(modal);
    modal.showModal();
    modal.querySelector('input').focus();
  }
  function sanitize(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 9)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent || parent.closest('script, style, textarea, [data-registration-access-gate], [data-country-registration-page], [data-public-start-info], [data-demo-notice]'))
          return NodeFilter.FILTER_REJECT;
        return (pause.test(node.nodeValue) || (huRegistrationOpen && /^\s*A regisztráció átmenetileg\s*\.?\s*$/i.test(node.nodeValue))) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var items = [];
    while (walker.nextNode()) items.push(walker.currentNode);
    items.forEach(function (item) {
      var cleaned = huRegistrationOpen && /^\s*A regisztráció átmenetileg\s*\.?\s*$/i.test(item.nodeValue)
        ? copy().registration : cleanText(item.nodeValue, locale());
      if (cleaned !== item.nodeValue) item.nodeValue = cleaned;
    });
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(function (meta) {
      if (pause.test(meta.content)) meta.content = cleanText(meta.content, locale());
    });
  }
  function renderInfo() {
    // INFO is a site control, not an advertisement. Keep its React parent.
    var badge = Array.prototype.find.call(document.querySelectorAll('span'), function (item) {
      return item.textContent.trim() === 'INFO' && item.parentElement.querySelector('p') &&
        !item.closest('[data-public-info-fallback]');
    });
    var fallback = document.querySelector('[data-public-info-fallback]');
    if (!badge) {
      var main = document.querySelector('main');
      if (!main || !main.parentElement) return;
      if (!fallback) {
        fallback = element('aside');
        fallback.className = 'public-info-fallback';
        fallback.setAttribute('data-public-info-fallback', '');
        fallback.setAttribute('data-public-start-info', '');
        fallback.appendChild(element('span', 'INFO'));
        fallback.appendChild(element('p', copy().notice));
        main.parentElement.insertBefore(fallback, main);
      }
      if (fallback.querySelector('p').textContent !== copy().notice) fallback.querySelector('p').textContent = copy().notice;
      return;
    }
    if (fallback) fallback.remove();
    var paragraph = badge.parentElement.querySelector('p');
    paragraph.removeAttribute('data-public-start-info');
    var strip = badge.parentElement.parentElement;
    var notice = strip.querySelector('#public-start-info-message');
    if (!notice) {
      notice = element('p');
      notice.id = 'public-start-info-message';
      notice.className = 'container mx-auto px-4 public-start-info-message';
      notice.setAttribute('data-public-start-info', '');
      strip.insertBefore(notice, badge.parentElement);
    }
    if (notice.textContent !== copy().notice) notice.textContent = copy().notice;
    // The existing rotating INFO messages and their buttons stay available.
    // This is the only availability announcement; let phones wrap it completely.
    paragraph.style.whiteSpace = 'normal';
    paragraph.style.overflow = 'visible';
    paragraph.style.textOverflow = 'clip';
    paragraph.style.minWidth = '0';
  }
  function renderRouteGate() {
    var existing = document.getElementById('registration-access-inline');
    if (!isRegistrationRoute()) {
      if (existing) existing.remove();
      document.querySelectorAll('[data-registration-gated-source]').forEach(function (item) {
        item.removeAttribute('data-registration-gated-source');
      });
      return;
    }
    // Preserve the full presentation. Only the requested registration form is gated.
    document.querySelectorAll('main form, szakmester-registration-form').forEach(function (item) {
      if (!item.closest('[data-registration-access-gate], [data-country-registration-page]')) item.setAttribute('data-registration-gated-source', '');
    });
    if (!existing) {
      var main = document.querySelector('main') || document.getElementById('root');
      if (!main) return;
      existing = makeGate(false);
      existing.id = 'registration-access-inline';
      var info = document.getElementById('public-start-info-message');
      if (main.id === 'root' && info && info.parentElement.parentElement)
        info.parentElement.parentElement.insertBefore(existing, info.parentElement.nextSibling);
      else main.insertBefore(existing, main.firstChild);
    }
  }
  function refresh() {
    queued = false;
    if (!document.body) return;
    var route = location.hash.indexOf('#/') === 0 ? location.hash.slice(1) : location.pathname;
    if (/\/(?:admin[^/]*|moderator[^/]*|fiok|fiók|account|konto|nalog|racun|teszteredmenyek)(?:\/|[?#]|$)/i.test(route)) return;
    renderInfo();
    sanitize(document.body);
    sanitize(document.head);
    renderRouteGate();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(refresh);
  }
  document.addEventListener('click', function (event) {
    if (huRegistrationOpen) return;
    if (!(event.target instanceof Element)) return;
    var control = event.target.closest('a, button');
    if (control && control.closest('[data-country-registration-page]')) return;
    if (control && control.tagName === 'A' && window.CountryRegistrationContext) {
      var navigation = new URL(control.href, location.href);
      if (navigation.origin === location.origin && window.CountryRegistrationContext.resolve(navigation, base)) return;
    }
    if (!control || control.closest('[data-registration-access-gate], nav[aria-label*="admin"], [data-admin-panel]')) return;
    if (/\/(?:admin[^/]*|moderator[^/]*)(?:\/|[?#]|$)/i.test(location.hash || location.pathname)) return;
    var destination = control.getAttribute('href') || '';
    var registrationMode = (control.getAttribute('data-action') === 'auth-mode' && control.getAttribute('data-mode') === 'register') ||
      control.getAttribute('data-auth-mode') === 'register';
    var registrationCta = !control.hasAttribute('aria-expanded') && !control.hasAttribute('aria-controls') &&
      registrationPath.test(control.textContent);
    if (!registrationPath.test(destination) && !registrationMode && !registrationCta) return;
    // A route to a private login is not a new registration.
    if (/[?&](?:mode|action)=login(?:&|$)/i.test(destination)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openGate();
  }, true);
  document.addEventListener('submit', function (event) {
    if (huRegistrationOpen) return;
    if (event.target.closest('[data-registration-access-gate], [data-country-registration-page]')) return;
    if (isRegistrationRoute()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openGate();
    }
  }, true);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule, { once: true });
  else schedule();
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['content', 'lang']
  });
}());
