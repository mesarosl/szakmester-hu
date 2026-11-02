(function () {
  "use strict";
  if (window.__szakmesterMasterAdvertisers) return;
  window.__szakmesterMasterAdvertisers = true;

  var script = document.currentScript;
  var base = script && script.src ? new URL("../", script.src) : null;
  if (location.hostname.replace(/^www\./, "") !== "szakmester.hu" && (!base || base.pathname !== "/szakmester/")) return;
  var activityUrl = new URL("../php/map-activity.php", script && script.src ? script.src : location.href);
  activityUrl.searchParams.set("view", "master-stats");
  var mountId = "hu-master-new-advertisers";
  var lastValue = null;
  var busy = false;

  function privateRoute() {
    var path = (location.hash.indexOf("#/") === 0 ? location.hash.slice(1) : location.pathname).toLowerCase();
    return /(^|\/)(admin|moderator|account|fiok|dashboard|private)([-_.\/]|$)/.test(path) ||
      /\/(account-|fiok-|admin-|moderator-)/.test(path) ||
      document.body.matches("[data-admin],.admin-panel,[data-private-account]");
  }

  function ensureField() {
    var existing = document.getElementById(mountId);
    if (privateRoute()) {
      if (existing) existing.remove();
      return null;
    }
    var target = document.querySelector("[data-hu-master-map-summary]");
    if (!target || target.hasAttribute("data-hu-master-summary-compact")) {
      if (existing) existing.remove();
      return null;
    }
    if (existing) {
      if (existing.parentNode !== target) target.prepend(existing);
      return existing;
    }

    var field = document.createElement("div");
    field.id = mountId;
    field.className = "hu-map-new-advertisers";
    field.setAttribute("aria-label", "Új hirdetők");
    field.innerHTML = '<span class="hu-map-new-advertisers__label">Új hirdetők száma · elmúlt 24 óra</span><strong class="hu-map-new-advertisers__value" role="status" aria-live="polite">Betöltés…</strong><span class="hu-map-new-advertisers__note" hidden></span>';
    target.prepend(field);
    return field;
  }

  function style() {
    if (document.getElementById("hu-master-new-advertisers-style")) return;
    var node = document.createElement("style");
    var registrationNonce = document.querySelector('meta[name="registration-style-nonce"]');
    if (registrationNonce) node.nonce = registrationNonce.content;
    node.id = "hu-master-new-advertisers-style";
    node.textContent = "#hu-master-new-advertisers{box-sizing:border-box;display:flex;align-items:center;gap:9px;width:100%;min-height:34px;padding:5px max(16px,calc((100% - 1504px)/2));background:#f5f7fa;border-bottom:1px solid #e1e7ef;color:#163253;font:600 12px/1.3 system-ui,sans-serif}#hu-master-new-advertisers .hu-map-new-advertisers__label{color:#435a71}#hu-master-new-advertisers .hu-map-new-advertisers__value{font-weight:800;color:#e46f19;font-variant-numeric:tabular-nums}#hu-master-new-advertisers .hu-map-new-advertisers__value[data-stale=true]{color:#657586}#hu-master-new-advertisers .hu-map-new-advertisers__value[data-unavailable=true]{color:#657586;font-weight:600}#hu-master-new-advertisers .hu-map-new-advertisers__note{color:#657586;font-weight:500}@media(max-width:600px){#hu-master-new-advertisers{flex-wrap:wrap;padding:6px 14px}}";
    document.head.appendChild(node);
  }

  function present(value, stale, unavailable) {
    var field = ensureField();
    if (!field) return;
    var number = field.querySelector(".hu-map-new-advertisers__value");
    var note = field.querySelector(".hu-map-new-advertisers__note");
    number.textContent = value === null ? "Nem elérhető" : Number(value).toLocaleString("hu-HU");
    number.dataset.stale = stale ? "true" : "false";
    number.dataset.unavailable = unavailable ? "true" : "false";
    number.setAttribute("aria-label", value === null ? "Az adat jelenleg nem érhető el" : Number(value).toLocaleString("hu-HU") + (stale ? ", elavult adat" : ""));
    note.hidden = !stale;
    note.textContent = stale ? "utolsó elérhető adat" : "";
  }

  function refresh() {
    if (document.hidden || busy) return;
    var field = ensureField();
    if (!field) return;
    busy = true;
    fetch(activityUrl.href, {cache:"no-store",credentials:"same-origin"})
      .then(function (response) {
        if (!response.ok) throw new Error("Activity unavailable");
        return response.json();
      })
      .then(function (payload) {
        var stats = payload && payload.masterStats;
        if (!stats || !Number.isSafeInteger(stats.new24h) || stats.new24h < 0) throw new Error("New advertiser count unavailable");
        lastValue = stats.new24h;
        present(lastValue, false, false);
      })
      .catch(function () {
        present(lastValue, lastValue !== null, lastValue === null);
      })
      .finally(function () { busy = false; });
  }

  style();
  ensureField();
  refresh();
  window.setInterval(refresh, 60000);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  var queued = false;
  function rescan() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () {
      queued = false;
      var missing = !document.getElementById(mountId);
      if (ensureField() && missing) refresh();
    });
  }
  new MutationObserver(rescan).observe(document.documentElement, {childList:true,subtree:true});
  window.addEventListener("hashchange", function () { ensureField(); refresh(); });
  window.addEventListener("popstate", function () { ensureField(); refresh(); });
})();
