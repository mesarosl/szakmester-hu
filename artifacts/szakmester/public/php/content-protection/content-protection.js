(function () {
  "use strict";
  if (window.SiteContentProtection) return;
  var started = false;
  // Temporary owner-requested text review; image and server protections remain.
  var textCopyPaused = true;
  var observer = null;
  var editable = 'input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"]), [data-allow-copy], [data-content-protection-exempt], .selectable-contact, a[href^="tel:"], a[href^="mailto:"], a[href^="viber:"], a[href^="whatsapp:"], a[href^="https://wa.me/"], a[href^="https://api.whatsapp.com/"], a[href^="https://invite.viber.com/"]';
  var contactLinks = 'a[href^="tel:"], a[href^="mailto:"], a[href^="viber:"], a[href^="whatsapp:"], a[href^="https://wa.me/"], a[href^="https://api.whatsapp.com/"], a[href^="https://invite.viber.com/"]';
  var contactNames = '.company-name, [data-company-name], [data-contact-field="company"], [data-contact-field="name"], [itemprop="legalName"], [itemtype$="/Organization"] [itemprop="name"], .sm-product-contact strong';
  function enhanceContacts() {
    if (!document.querySelectorAll || exemptRoute()) return;
    var language = (document.documentElement.lang || 'hu').slice(0, 2);
    var call = { hu: 'Hívás:', de: 'Anrufen:', pl: 'Zadzwoń:', ro: 'Sună:', nl: 'Bellen:', it: 'Chiama:', sr: 'Poziv:', hr: 'Poziv:', es: 'Llamar:', tr: 'Ara:', pt: 'Ligar:', da: 'Ring:', bg: 'Позвъни:', el: 'Κλήση:', cs: 'Zavolat:', sk: 'Zavolať:', sl: 'Pokliči:', sv: 'Ring:', fi: 'Soita:', no: 'Ring:' }[language] || 'Call:';
    if (language === 'sr' && (/cyrl/i.test(document.documentElement.lang) || /[ЉЊЋЂЏА-Яа-я]/.test(document.querySelector('h1')?.textContent || ''))) call = 'Позив:';
    document.querySelectorAll(contactNames).forEach(function (node) { node.classList.add('selectable-contact'); });
    document.querySelectorAll(contactLinks).forEach(function (link) {
      if (link.closest('[hidden], [aria-hidden="true"]') || getComputedStyle(link).display === 'none') return;
      link.classList.add('selectable-contact');
      var group = link.closest('.space-y-4');
      var nameRow = group?.querySelector('.lucide-user')?.parentElement?.parentElement;
      nameRow?.querySelector('span.font-medium')?.classList.add('selectable-contact');
      var ad = link.matches('[data-testid^="link-email-ad-"], [data-testid^="link-phone-ad-"]') && link.closest('article');
      if (ad) ad.querySelectorAll('[data-contact-field="name"], span.block.text-sm.font-bold').forEach(function (name) {
        name.classList.add('selectable-contact');
      });
      // Keep navigation/header/footer appearance; style only existing detail contacts.
      if (link.closest('header, nav, footer') || !link.closest('main, article, [role="dialog"], .sm-product-contact')) return;
      link.classList.add('contact-intent');
      var href = link.getAttribute('href') || '';
      var kind = /^tel:/i.test(href) ? 'phone' : /^mailto:/i.test(href) ? 'email' : 'message';
      link.dataset.contactIntent = kind;
      link.dataset.contactLabel = kind === 'phone' ? '📞 ' + call : kind === 'email' ? '✉ E-mail:' : '';
      // Existing hrefs and child nodes stay untouched; no hidden data is queried.
    });
    // Published profile names: match only already-visible text against public
    // structured data, never extract contact details or bypass approval gates.
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
      try {
        var schema = JSON.parse(script.textContent);
        var rows = Array.isArray(schema) ? schema : [schema].concat(schema['@graph'] || []);
        rows.forEach(function (row) {
          if (!row || !/^(Person|Organization|LocalBusiness|ProfessionalService)$/.test(row['@type']) || typeof row.name !== 'string') return;
          document.querySelectorAll('main h1, main h2').forEach(function (heading) {
            if (heading.textContent.trim() === row.name.trim()) heading.classList.add('selectable-contact');
          });
        });
      } catch (_) { /* Other page-owned JSON-LD is outside this module's contract. */ }
    });
  }
  var excluded = /\/(?:admin[^/]*|moderator[^/]*|php|api|auth|login|logout|belepes|belépés|regisztracio|regisztráció|register|registration|account|fiok|fiók|preview|anmelden|registrieren|registrierung|konto|inloggen|registratie|autentificare|inregistrare|înregistrare|cont|logowanie|rejestracja|prijava|registracija|nalog|racun|račun|најава|регистрација)(?:[/._-]|$|[?#])/i;

  function exemptRoute() {
    var route = window.location.pathname + "/" + window.location.hash.replace(/^#/, "");
    try { route = decodeURIComponent(route); } catch (_) { /* Invalid escapes remain literal. */ }
    return excluded.test(route) || document.body?.hasAttribute("data-content-protection-exempt");
  }
  function sync() {
    document.documentElement.classList.toggle("site-content-protected", started && !textCopyPaused && !exemptRoute());
    if (started) enhanceContacts();
  }
  function selectionExempt() {
    var selection = typeof window.getSelection === 'function' ? window.getSelection() : null;
    if (!selection || selection.isCollapsed || !selection.anchorNode || !selection.focusNode) return false;
    var a = selection.anchorNode.nodeType === 1 ? selection.anchorNode : selection.anchorNode.parentElement;
    var b = selection.focusNode.nodeType === 1 ? selection.focusNode : selection.focusNode.parentElement;
    // Both endpoints must stay in the same explicitly exempt container.
    var container = a instanceof Element && a.closest(editable);
    return !!(container && b instanceof Element && container.contains(b));
  }
  function exemptEvent(event) {
    var nodes = typeof event.composedPath === "function" ? event.composedPath() : [event.target];
    return nodes.some(function (node) { return node instanceof Element && node.closest(editable); })
      || (['copy', 'cut', 'keydown'].includes(event.type) && selectionExempt());
  }
  function applies(event) {
    sync();
    return started && !exemptRoute() && !exemptEvent(event);
  }
  function keyboard(event) {
    sync();
    if (!started || exemptRoute()) return;
    var key = String(event.key).toLowerCase();
    if (key === "f12" || ((event.ctrlKey || event.metaKey) && key === "u")
        || (!textCopyPaused && (event.ctrlKey || event.metaKey) && ["c", "x"].includes(key) && !exemptEvent(event))) {
      event.preventDefault();
    }
  }
  function clipboard(event) { if (!textCopyPaused && applies(event)) event.preventDefault(); }
  function contextMenu(event) {
    if (!applies(event)) return;
    if (event.target instanceof Element && event.target.closest("img, picture, canvas, image")) event.preventDefault();
  }
  function activate(options) {
    // No activation by simply importing this file or passing an omitted/truthy flag.
    if (!options || options.enabled !== true) return false;
    if (started) return true;
    started = true;
    // An inaccessible, nofollow bait URL. Following it never bans the visitor's other pages.
    var source = typeof document.querySelector === 'function'
      ? document.querySelector('script[data-content-protection], script[src*="/content-protection/content-protection.js"]') : null;
    if (source && source.src && !document.getElementById('content-protection-trap')) {
      var bait = document.createElement('a');
      bait.id = 'content-protection-trap';
      bait.href = new URL('trap.php', source.src).href;
      bait.hidden = true;
      bait.tabIndex = -1;
      bait.setAttribute('aria-hidden', 'true');
      bait.rel = 'nofollow';
      bait.textContent = 'archive';
      document.body.appendChild(bait);
    }
    document.addEventListener("keydown", keyboard, true);
    document.addEventListener("copy", clipboard, true);
    document.addEventListener("cut", clipboard, true);
    document.addEventListener("selectstart", clipboard, true);
    document.addEventListener("contextmenu", contextMenu, true);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    // React/Wouter navigation changes the DOM without always emitting popstate.
    observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    sync();
    return true;
  }
  function deactivate() {
    started = false;
    document.removeEventListener("keydown", keyboard, true);
    document.removeEventListener("copy", clipboard, true);
    document.removeEventListener("cut", clipboard, true);
    document.removeEventListener("selectstart", clipboard, true);
    document.removeEventListener("contextmenu", contextMenu, true);
    window.removeEventListener("hashchange", sync);
    window.removeEventListener("popstate", sync);
    observer?.disconnect();
    observer = null;
    sync();
  }
  window.SiteContentProtection = Object.freeze({ activate: activate, deactivate: deactivate });
  if (document.currentScript?.dataset.enabled === "true") activate({ enabled: true });
})();
