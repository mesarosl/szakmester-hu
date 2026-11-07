/* HU public-only new advertiser counter also covers standalone shared shells. */
(() => {
  const script = document.currentScript;
  if (!script?.src || document.querySelector('script[data-master-new-advertisers]')) return;
  const host = location.hostname.replace(/^www\./, "");
  const base = new URL("../", script.src);
  if (host !== "szakmester.hu" && base.pathname !== "/szakmester/") return;
  const loader = document.createElement("script");
  loader.src = new URL("js/master-new-advertisers.js?v=master-stats-20261021", base).href;
  loader.defer = true;
  loader.dataset.masterNewAdvertisers = "";
  document.head.appendChild(loader);
})();
/* HU active navigation: the current page alone owns the orange menu colour. */
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script?.src || window.__huActiveNavigation) return;
  const base = new URL("../", script.src);
  const host = location.hostname.replace(/^www\./, "");
  if (host !== "szakmester.hu" && !(base.pathname === "/szakmester/" && /(?:replit\.dev$|localhost$|^127\.)/.test(host))) return;
  window.__huActiveNavigation = true;
  const groups = [
    ["/", "home"], ["/index.html", "home"], ["/index.php", "home"],
    ["/szakember-kategoria-mester-kategoriak-mestersegek-leirasai", "categories"], ["/mesterségek", "categories"],
    ["/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester", "masters"], ["/szakmesterek", "masters"],
    ["/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok", "jobs"], ["/munkaborze", "jobs"], ["/munka-feladas.php", "jobs"],
    ["/allasborze-allashirdetesek-allas-kereses", "workers"], ["/tippek-trukkok", "tips"],
    ["/rolunk", "about"], ["/kontakt", "contact"], ["/kapcsolat", "contact"],
    ["/szakember-hirdetesek", "ads"], ["/mesterek-hirdetesei", "ads"], ["/webshop", "shop"], ["/premium-shop", "shop"],
    ["/sos-mentoszolgalat.php", "sos"]
  ].sort((a, b) => b[0].length - a[0].length);
  function group(value) {
    try {
      const url = new URL(value, location.href);
      if (url.origin !== location.origin) return null;
      let path = decodeURIComponent(url.hash.startsWith("#/") ? url.hash.slice(1).split("?")[0] : url.pathname);
      if (base.pathname !== "/" && path.startsWith(base.pathname)) path = "/" + path.slice(base.pathname.length);
      path = path.replace(/\/$/, "") || "/";
      return groups.find(([prefix]) => path === prefix || (prefix !== "/" && path.startsWith(prefix + "/")))?.[1]
        || "page:" + path + (path.endsWith(".php") ? url.search : "");
    } catch { return null; }
  }
  const observed = new WeakSet();
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  function update() {
    queued = false;
    const active = group(location.href);
    const roots = [document, document.getElementById("platform-mobile-navigation")?.shadowRoot].filter(Boolean);
    for (const root of roots) {
      if (!observed.has(root)) {
        new MutationObserver(schedule).observe(root === document ? document.body : root, {
          subtree: true, childList: true, attributes: true,
          attributeFilter: ["href", "aria-current", "data-tip-title-orange"]
        });
        observed.add(root);
      }
      const selector = root === document
        ? ".site-desktop-navigation a[href], .site-mobile-navigation a[href], header nav a[href], footer ul a[href], footer nav a[href], footer .master-suite-footer-links"
        : "nav a[href]";
      for (const link of root.querySelectorAll(selector)) {
        const destination = group(link.getAttribute("href"));
        if (!destination) continue;
        const selected = !!active && destination === active;
        if (selected && link.getAttribute("aria-current") !== "page") link.setAttribute("aria-current", "page");
        if (!selected && link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
        const colour = selected ? "#f97316" : "#ffffff";
        for (const node of [link, ...link.querySelectorAll("span,strong,b")]) {
          if (node.hasAttribute("data-tip-title-orange")) node.removeAttribute("data-tip-title-orange");
          if (node.style.getPropertyValue("--tips-title-orange")) node.style.removeProperty("--tips-title-orange");
          for (const property of ["color", "-webkit-text-fill-color"]) {
            if (node.style.getPropertyValue(property) !== colour || node.style.getPropertyPriority?.(property) !== "important")
              node.style.setProperty(property, colour, "important");
          }
        }
      }
    }
    // These are informational headings, not current-page navigation.
    for (const heading of document.querySelectorAll("footer .master-suite-footer-explainer h2")) {
      for (const property of ["color", "-webkit-text-fill-color"]) {
        if (heading.style.getPropertyValue(property) !== "#ffffff" || heading.style.getPropertyPriority?.(property) !== "important")
          heading.style.setProperty(property, "#ffffff", "important");
      }
    }
  }
  function start() {
    addEventListener("hashchange", schedule);
    addEventListener("popstate", schedule);
    document.addEventListener("click", schedule, true);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
/* Approved shared mobile navigation repair */
(()=>{
  if(document.querySelector("script[data-platform-mobile-navigation]"))return;
  const script=document.createElement("script");
  const base=new URL(document.currentScript.src).pathname.split("/js/platform-shell-v1.js")[0];
  script.src=base+"/services/platform-category-ads/ui/mobile-navigation.js?v=3";
  script.dataset.platformMobileNavigation="1";script.defer=true;document.head.append(script);
})();
/* HU-only audit corrections; sister-site behavior is unchanged. */
(() => {
  const current = document.currentScript;
  if (!current || location.hostname.replace(/^www\./, "") !== "szakmester.hu" || document.querySelector("script[data-hu-audit-fixes]")) return;
  const node = document.createElement("script");
  node.src = new URL("hu-audit-fixes.js?v=20261017-1", current.src).href;
  node.dataset.huAuditFixes = ""; node.defer = true; document.head.append(node);
})();
/* Idempotent shell repair. Never reparent a React-owned node or change an action. */
(function () {
  'use strict';
  if (window.__platformShellV1) return;
  window.__platformShellV1 = true;
  var script = document.currentScript;
  if (!document.querySelector('script[data-platform-slogan-engine]')) {
    var sloganEngine = document.createElement('script');
    sloganEngine.src = new URL('platform-slogan.js?v=uppercase-branding-2', script.src).href;
    sloganEngine.setAttribute('data-platform-slogan-engine', '');
    sloganEngine.defer = true;
    document.head.appendChild(sloganEngine);
  }
   var css = new URL('../css/platform-shell-v1.css?v=public-frame-1360-1', script.src);
  if (!document.querySelector('link[data-platform-shell-style]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = css.href;
    link.setAttribute('data-platform-shell-style', '');
    document.head.appendChild(link);
  }
  var pattern = /^(Szak)(Mester)(\.hu)?$|^(Fach)(Meister)(\.eu)?$|^(Moj)(Majstor)(\.(?:eu|rs|hr))?$|^(Master)(Bun)(\.ro)?$|^(Dobry)(Mistrz)(\.pl)?$|^(Werk)(BijOns)(\.eu)?$|^(Wer)(Bijon)(\.eu)?$|^(Mastro)(Lavoro)(\.it)?$/i;
  function owned(node) {
    return Object.keys(node).some(function (k) { return /^__react(?:Fiber|Props)\$/.test(k); });
  }
  function identify(node) {
    if (node.querySelector('[data-brand-part]')) return;
    var text = node.textContent.replace(/[®™\s]/g, '');
    var match = text.match(pattern);
    if (!match) return;
    var parts = match.slice(1).filter(Boolean);
    var first, second;
    Array.prototype.forEach.call(node.querySelectorAll('span,b,strong,small'), function (child) {
      var value = child.textContent.trim();
      if (!first && value.toLowerCase() === parts[0].toLowerCase()) first = child;
      if (!second && value.toLowerCase() === parts[1].toLowerCase()) second = child;
      if (/^\.(hu|eu|ro|pl|it)$/i.test(value)) child.setAttribute('data-brand-domain', '');
    });
    if (!first && !owned(node)) {
      Array.prototype.forEach.call(node.childNodes, function (child) {
        if (child.nodeType === 3 && child.textContent.trim().toLowerCase() === parts[0].toLowerCase()) {
          first = document.createElement('span');
          child.replaceWith(first); first.appendChild(child);
        }
      });
    }
    if ((!first || !second) && !owned(node)) {
      var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      var texts = [], current;
      while ((current = walker.nextNode())) texts.push(current);
      texts.forEach(function (child) {
        if (owned(child.parentElement)) return;
        var value = child.textContent.trim().toLowerCase();
        if ((!first && value === parts[0].toLowerCase()) || (!second && value === parts[1].toLowerCase())) {
          var span = document.createElement('span');
          child.replaceWith(span); span.appendChild(child);
          if (value === parts[0].toLowerCase()) first = span;
          else second = span;
        }
      });
    }
    if (!first && !second && !owned(node) && Array.prototype.every.call(node.childNodes, function (child) { return child.nodeType === 3; })) {
      first = document.createElement('span'); first.textContent = parts[0];
      second = document.createElement('span'); second.textContent = parts[1];
      node.replaceChildren(first, second);
      if (parts[2]) {
        var domain = document.createElement('span');
        domain.textContent = parts[2]; domain.setAttribute('data-brand-domain', '');
        node.appendChild(domain);
      }
    }
    if (first && !second) {
      var readWalker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), raw;
      while ((raw = readWalker.nextNode())) {
        if (raw.textContent.trim().toLowerCase() === parts[1].toLowerCase() && raw.parentElement.contains(first)) {
          first.setAttribute('data-brand-part', 'first');
          raw.parentElement.setAttribute('data-platform-unsplit-second', parts[1]);
          break;
        }
      }
    }
    if (first && second) {
      first.setAttribute('data-brand-part', 'first');
      second.setAttribute('data-brand-part', 'second');
    }
  }
  function repair() {
    scheduled = false;
    document.querySelectorAll('header a, footer a, .sos-brand-name, .sm-brand, [data-site-logo], .site-logo, .logo').forEach(identify);
    document.querySelectorAll('[data-brand-part="first"]').forEach(function (first) {
      var word = first.parentElement;
      if (!word || (!word.querySelector('[data-brand-part="second"]') && !word.hasAttribute('data-platform-unsplit-second'))) return;
      if (word.tagName === 'FIGCAPTION' && !owned(word)) {
        var inner = document.createElement('span');
        while (word.firstChild) inner.appendChild(word.firstChild);
        word.appendChild(inner);
        word = inner;
      }
      word.setAttribute('data-platform-wordmark', '');
      if (!word.querySelector('[data-platform-trademark]')) {
        var mark = document.createElement('span');
        mark.textContent = '®'; mark.setAttribute('data-platform-trademark', '');
        mark.setAttribute('aria-hidden', 'true');
        word.appendChild(mark);
      }
    });
    var standalone = document.querySelector('.sm-shell');
    if (standalone && !document.querySelector('footer') && !document.body.classList.contains('sos-master-embedded')) {
      var source = document.querySelector('header [data-platform-wordmark]');
      if (source) {
        var final = document.createElement('footer');
        final.className = 'platform-site-footer';
        final.appendChild(source.cloneNode(true));
        var copyright = document.createElement('p');
        copyright.textContent = '© ' + new Date().getFullYear() + ' ' + location.hostname.replace(/^www\./, '');
        final.appendChild(copyright);
        standalone.appendChild(final);
      }
    }
    document.querySelectorAll('footer,[data-site-footer],.site-footer,.sos-footer').forEach(function (footer) {
      if (footer.closest('dialog,[role="dialog"],.jst-modal')) return;
      var parent = footer.parentElement;
      if (!parent) return;
      footer.setAttribute('data-platform-final-footer', '');
      if (!/flex|grid/.test(getComputedStyle(parent).display)) parent.setAttribute('data-platform-footer-flow', '');
      footer.querySelectorAll('.master-suite-footer-explainer,[data-jst-footer-marketing]').forEach(function (block) {
        if (!owned(block)) footer.before(block);
        // React-owned explainers keep their parent and are ordered above navigation.
      });
    });
  }
  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(repair);
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  repair();
})();
/* COUNTRY_CURRENT_LOADER: also covers independently generated deep-link shells. */
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script?.src) return;
  const base = new URL("../", script.src);
  const version = new URL(script.src).searchParams.get("v") || "country-current-20261011";
  const hosts = ["fachmeister.eu","mojmajstor.eu","werkbijons.eu","masterbun.ro","dobrymistrz.pl"];
  const previews = /\/(?:fachmeister|mojmajstor|werkbijons|masterbun|dobrymistrz)(?:\/|$)/;
  if (!hosts.includes(location.hostname.replace(/^www\./, "")) && !previews.test(base.pathname)) return;
  if (window.CountryCurrentLoaders) return;
  window.CountryCurrentLoaders = true;
  if (!document.querySelector('link[data-country-surface-parity]')) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL("css/country-surface-parity.css?v=" + encodeURIComponent(version), base).href;
    css.dataset.countrySurfaceParity = "true";
    document.head.appendChild(css);
  }
  const present = file => [...document.querySelectorAll("script[src]")].some(node => {
    try { return new URL(node.src).pathname === new URL(file, base).pathname; } catch { return false; }
  });
  for (const file of [
    "js/platform-slogan.js", "js/master-video-bootstrap.js",
    "js/online-market-identity.js", "js/community-forms.js",
    "js/package-modern.js", "js/profile-busy-notice-v1.js", "js/country-current-bridge.js",
    "js/country-surface-parity.js", "js/registration-loader.js",
  ]) {
    if (present(file)) continue;
    const node = document.createElement("script");
    node.async = false;
    node.src = new URL(file + "?v=" + encodeURIComponent(version), base).href;
    node.dataset.countryCurrentLoader = "true";
    if (file === "js/community-forms.js") node.dataset.base = base.pathname.replace(/\/$/, "");
    document.head.appendChild(node);
  }
})();

/* SLOGAN_TYPEFACE_BEGIN */
(function(){var s=document.currentScript;if(!s||window.__sloganReferenceTypeface||document.querySelector("[data-slogan-typeface-loader]"))return;var n=document.createElement("script");n.dataset.sloganTypefaceLoader="";n.src=new URL("platform-slogan-typography.js?v=b32ae088dbd9",s.src).href;document.head.appendChild(n)})();
/* SLOGAN_TYPEFACE_END */
