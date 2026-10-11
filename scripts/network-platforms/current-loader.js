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
