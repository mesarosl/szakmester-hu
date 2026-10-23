(() => {
  "use strict";
  if (window.__fachmeisterAtParityRuntime) return;
  window.__fachmeisterAtParityRuntime = true;
  const source = document.currentScript;
  if (!source?.src) return;
  const base = new URL("../", source.src);
  const originalOrders = new Map();
  const ownLinks = new Set();
  let queued = false;
  const localPath = url => {
    const parsed = new URL(url, location.href);
    const pathname = parsed.hash.startsWith("#/")
      ? new URL(parsed.hash.slice(1), parsed.origin).pathname
      : parsed.pathname;
    return pathname.startsWith(base.pathname)
      ? "/" + pathname.slice(base.pathname.length).replace(/^\/+/, "")
      : pathname;
  };
  const navOrder = [
    "/at", "/at/fachbetriebssuche", "/at/auftraege", "/at/arbeitssuchende",
    "/at/tipps-tricks", "/at/ueber-uns", "/at/kontakt", "/at/meisteranzeigen",
    "/at/webshop", "/sos-notdienst.php", "/at/gewerke",
  ];
  function reconcile() {
    queued = false;
    const path = localPath(location.href).replace(/\/+$/, "");
    if (!/^\/at(?:\/|$)/.test(path)) {
      for (const [element, order] of originalOrders) element.style.order = order;
      originalOrders.clear();
      for (const link of ownLinks) link.remove();
      ownLinks.clear();
      return;
    }
    // Trial-card placement belongs exclusively to proba-test-ads.js.
    // A second observer must not move its native section to the page tail.
    const header = document.querySelector("header.country-site-header");
    if (!header) return;
    for (const menu of header.querySelectorAll("nav ul, #main-mobile-navigation nav")) {
      if (!menu.querySelector('a[href*="sos-notdienst.php"],a[href*="sos-mentoszolgalat.php"]')) {
        const anchor = document.createElement("a");
        anchor.href = new URL("sos-notdienst.php?country=AT", base).href;
        anchor.textContent = "SOS 0–24";
        anchor.className = "flex min-h-11 items-center px-3 py-3 text-xs font-semibold whitespace-nowrap text-white";
        anchor.dataset.atParitySos = "1";
        const wrapper = menu.tagName === "UL" ? document.createElement("li") : anchor;
        if (wrapper !== anchor) wrapper.append(anchor);
        menu.append(wrapper);
        ownLinks.add(wrapper);
      }
      for (const child of menu.children) {
        const anchor = child.matches("a") ? child : child.querySelector("a");
        if (!anchor?.href) continue;
        const order = navOrder.indexOf(localPath(anchor.href).replace(/\/+$/, ""));
        if (order < 0) continue;
        if (!originalOrders.has(child)) originalOrders.set(child, child.style.order);
        child.style.order = String(order);
      }
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(reconcile);
  }
  function start() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("popstate", schedule);
    window.addEventListener("hashchange", schedule);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
