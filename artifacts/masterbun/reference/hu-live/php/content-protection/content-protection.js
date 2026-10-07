(function () {
  "use strict";
  if (window.SiteContentProtection) return;
  var started = false;
  var observer = null;
  var editable = 'input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"]), [data-allow-copy], [data-content-protection-exempt]';
  var excluded = /\/(?:admin[^/]*|moderator[^/]*|php|api|auth|login|logout|belepes|belépés|regisztracio|regisztráció|register|registration|account|fiok|fiók|preview|anmelden|registrieren|registrierung|konto|inloggen|registratie|autentificare|inregistrare|înregistrare|cont|logowanie|rejestracja|prijava|registracija|nalog|racun|račun|најава|регистрација)(?:[/._-]|$|[?#])/i;

  function exemptRoute() {
    var route = window.location.pathname + "/" + window.location.hash.replace(/^#/, "");
    try { route = decodeURIComponent(route); } catch (_) { /* Invalid escapes remain literal. */ }
    return excluded.test(route) || document.body?.hasAttribute("data-content-protection-exempt");
  }
  function sync() {
    document.documentElement.classList.toggle("site-content-protected", started && !exemptRoute());
  }
  function exemptEvent(event) {
    var nodes = typeof event.composedPath === "function" ? event.composedPath() : [event.target];
    return nodes.some(function (node) { return node instanceof Element && node.closest(editable); });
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
        || ((event.ctrlKey || event.metaKey) && ["c", "x"].includes(key) && !exemptEvent(event))) {
      event.preventDefault();
    }
  }
  function clipboard(event) { if (applies(event)) event.preventDefault(); }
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
