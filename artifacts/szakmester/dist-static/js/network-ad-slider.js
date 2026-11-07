(function () {
  "use strict";
  var ownScript = document.currentScript;
  if (!document.querySelector("script[data-community-forms],script[src*='community-forms.js?v=invite-52e39eed774d']") && ownScript) {
    var communityStyle = document.createElement("link");
    communityStyle.rel = "stylesheet";
    communityStyle.href = new URL("../css/community-forms.css?v=invite-52e39eed774d", ownScript.src).href;
    document.head.appendChild(communityStyle);
    var communityScript = document.createElement("script");
    communityScript.dataset.communityForms = "";
    communityScript.src = new URL("community-forms.js?v=invite-52e39eed774d", ownScript.src).href;
    document.head.appendChild(communityScript);
  }
  if (!document.querySelector("script[data-paid-ads]") && ownScript) {
    var paidScript = document.createElement("script");
    paidScript.dataset.paidAds = "";
    paidScript.src = new URL("paid-ads.js?v=5", ownScript.src).href;
    document.head.appendChild(paidScript);
  }
  if (!document.querySelector("script[data-package-panels]") && ownScript) {
    var packageScript = document.createElement("script");
    packageScript.dataset.packagePanels = "";
    packageScript.src = new URL("package-panels.js?v=hu-complete-entitlements-1", ownScript.src).href;
    document.head.appendChild(packageScript);
  }
  var api = ownScript && ownScript.dataset.api || "/php/ad-slider.php";
  // HU preview and production both use their own origin and artifact prefix.
  // Cross-origin live URLs can fail in the browser even when PHP is healthy.
  if (ownScript && (ownScript.dataset.site === "szakmester.hu" || /^(www\.)?szakmester\.hu$/i.test(location.hostname))) {
    api = new URL("../php/ad-slider.php", ownScript.src).href;
  }
  var mounted = null, activeMarket = "", record = null, loading = false, scheduled = false;
  var pathKey = "";
  var retryAt = 0, attemptedMarket = "";
  var surface = null, surfaceMounted = null, surfaceKey = "", surfaceRoute = "", hiddenSurfaceRegions = [];
  function resetSurface() {
    if (surfaceMounted) surfaceMounted.remove();
    surfaceMounted = null;
    hiddenSurfaceRegions.forEach(function(node) { node.hidden = false; });
    hiddenSurfaceRegions = [];
  }
  function surfaceUrl(value) {
    if (typeof value !== "string" || !value || value.indexOf("//") === 0 || /[\u0000-\u001f]/.test(value)) return null;
    try {
      var base = ownScript && ownScript.dataset.base || "/";
      var path = value[0] === "/" && base !== "/" ? base.replace(/\/$/, "") + value : value;
      var url = new URL(path, location.origin);
      return /^(http|https):$/.test(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }
  function placeSurface() {
    if (activeMarket === "hu" && document.querySelector('script[src*="banner-studio-live.js"]')) return;
    var route = location.hash.indexOf("#/") === 0 ? location.hash.slice(1).split("?")[0] : location.pathname;
    var base = ownScript && ownScript.dataset.base || "/";
    if (base !== "/" && route.indexOf(base) === 0) route = "/" + route.slice(base.length);
    var home = /^\/(?:de|at|si|hr|ba|me|rs|mk)?\/?$/.test(route);
    var routeKey = activeMarket + ":" + route;
    if (surfaceRoute !== routeKey) { resetSurface(); surfaceRoute = routeKey; }
    if (!surface || !home || location.pathname.indexOf("/admin") !== -1) { resetSurface(); return; }
    if (surfaceMounted && surfaceMounted.isConnected) return;
    resetSurface();
    var root = document.querySelector("main") || document.querySelector("#root");
    if (!root) return;
    var map = Array.from(root.querySelectorAll("section")).find(function(section) { return section.querySelectorAll("svg path").length > 10 && !section.closest("header,footer"); });
    if (!map) return; // Prelaunch pages must never acquire a new public section.
    var shell = document.createElement("aside");
    shell.className = "managed-banner-slot";
    shell.dataset.slotNumber = "2";
    shell.dataset.networkSurface = "true";
    var labels = {hu:"Reklám felület",de:"Werbefläche",at:"Werbefläche",si:"Oglaševalski prostor",hr:"Reklamni prostor",ba:"Reklamni prostor",me:"Reklamni prostor",rs:"Reklamni prostor","rs-cyr":"Рекламни простор",mk:"Рекламен простор",nl:"Advertentieruimte",ro:"Spațiu publicitar",pl:"Powierzchnia reklamowa",it:"Spazio pubblicitario"};
    shell.setAttribute("aria-label", labels[activeMarket]);
    var banner = document.createElement("div");
    banner.className = "managed-banner managed-banner--editorial";
    var image = surfaceUrl(surface.imageUrl);
    if (image) {
      var media = document.createElement("div"); media.className = "managed-banner__media";
      var img = document.createElement("img"); img.src = image; img.alt = surface.altText || surface.title || ""; img.loading = "eager";
      Object.assign(img.style, {width:"100%",height:"100%",objectFit:"cover"});
      media.appendChild(img); banner.appendChild(media);
    }
    var copy = document.createElement("div"); copy.className = "managed-banner__copy";
    [["h2","managed-banner__title",surface.title],["div","managed-banner__body",surface.body]].forEach(function(row) {
      if (!row[2]) return;
      var node = document.createElement(row[0]); node.className = row[1]; node.textContent = row[2]; copy.appendChild(node);
    });
    var href = surfaceUrl(surface.linkUrl);
    if (href) {
      var link = document.createElement("a"); link.className = "managed-banner__cta";
      link.href = href; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = surface.studioCta || labels[activeMarket]; copy.appendChild(link);
    }
    banner.appendChild(copy); shell.appendChild(banner);
    hiddenSurfaceRegions = Array.from(root.querySelectorAll(".banner-region--middle")).filter(function(node) { return !node.hidden; });
    hiddenSurfaceRegions.forEach(function(node) { node.hidden = true; });
    map.insertAdjacentElement("afterend", shell);
    surfaceMounted = shell;
  }
  function updateSlogan() {
    var code = market(), token = window.PlatformSlogan;
    var slogan = token && token.slogan, logoSlogan = token && token.logoSlogan;
    if (!slogan || !logoSlogan || location.pathname.indexOf("/admin") !== -1) return;
    var workflowRoute = location.hash.indexOf("#/") === 0 ? location.hash.slice(1).split("?")[0] : location.pathname;
    var workflowBase = ownScript && ownScript.dataset.base || "/";
    if (workflowBase !== "/" && workflowRoute.indexOf(workflowBase) === 0) workflowRoute = "/" + workflowRoute.slice(workflowBase.length);
    if (/^\/(?:de|at|si|hr|ba|me|rs|mk)?\/?$/.test(workflowRoute)) {
      document.querySelectorAll("h2").forEach(function(heading) {
        if (!/Hogyan működik a Munkabörze|3 lépés.*megrendel|3 Schritte|3 koraka|3 кораци|3 чекори|Zo is de Klussenmarkt|Hoe werkt.*Klussenmarkt/i.test(heading.textContent)) return;
        var section = heading.closest("section");
        if (section && !section.hasAttribute("data-home-workflow")) section.setAttribute("data-home-workflow", "");
      });
    }
    document.querySelectorAll('header [style*="Dancing Script"],header .country-slogan,header .header-slogan,header .mobile-slogan,[data-site-slogan]').forEach(function(node) {
      var logo = !!node.closest("header") || node.hasAttribute("data-logo-slogan");
      if (logo && !node.hasAttribute("data-logo-slogan")) node.setAttribute("data-logo-slogan", "");
      if (logo && !node.hasAttribute("data-platform-slogan-font")) node.setAttribute("data-platform-slogan-font", "");
      var display = logo ? logoSlogan : slogan;
      if (node.textContent !== display) node.textContent = display;
    });
    var topbar = document.querySelector("header.topbar");
    if (topbar && !topbar.querySelector("[data-site-slogan]")) {
      var brandSlogan = document.createElement("span");
      brandSlogan.dataset.siteSlogan = "true";
      brandSlogan.dataset.logoSlogan = "";
      brandSlogan.dataset.platformSloganFont = "";
      brandSlogan.textContent = logoSlogan;
      Object.assign(brandSlogan.style, {fontFamily:'"Szakmester Slogan Reference", cursive',fontSize:"20px",lineHeight:"28px",fontWeight:"700",textTransform:"none",textAlign:"center",minWidth:"0",color:"#f97316"});
      topbar.insertBefore(brandSlogan,topbar.lastElementChild);
    }
    if (code !== "hu" || document.querySelector("[data-finder-slogan]")) return;
    var label = Array.from(document.querySelectorAll("main span,main div,main p,main h1,main h2,main h3")).find(function(node) {
      if (node.closest("header,nav,footer")) return false;
      return node.textContent.replace(/[✦✧]/g,"").replace(/\s+/g," ").trim().toLowerCase() === "szakmester kereső";
    });
    var route = location.hash.indexOf("#/") === 0 ? location.hash.slice(1).split("?")[0] : location.pathname;
    if (!label && /\/(?:szakmesterek(?:_[^/]*)?|szakmester-kereso)\/?$/.test(route)) label = document.querySelector("main h1");
    if (!label) return;
    var oldSlogan = document.createElement("p");
    oldSlogan.dataset.finderSlogan = "true";
    oldSlogan.textContent = logoSlogan;
    Object.assign(oldSlogan.style,{fontFamily:"'Dancing Script', cursive",fontSize:"1.3rem",lineHeight:"1.3",margin:"0.4rem 0",fontWeight:"500",textTransform:"none",letterSpacing:"normal",color:"inherit"});
    var parent = label.tagName === "DIV" ? label : label.parentElement;
    if (/^H[1-6]$/.test(label.tagName)) label.insertAdjacentElement("afterend",oldSlogan);
    else if (parent.classList.contains("inline-flex")) parent.insertAdjacentElement("afterend",oldSlogan);
    else parent.appendChild(oldSlogan);
  }
  function market() {
    if (ownScript && ownScript.dataset.market) return ownScript.dataset.market;
    var host = ownScript && ownScript.dataset.site || location.hostname.replace(/^www\./, "");
    var path = location.hash.indexOf("#/") === 0 ? location.hash.slice(1) : location.pathname;
    var base = ownScript && ownScript.dataset.base || "/";
    if (base !== "/" && path.indexOf(base) === 0) path = "/" + path.slice(base.length);
    var code = path.split("/")[1];
    if (/fachmeister/.test(host)) return code === "at" ? "at" : "de";
    if (/mojmajstor/.test(host)) {
      if (!/^(si|hr|rs|me|ba|mk)$/.test(code)) return "hr";
      if (code === "rs") {
        try { if (document.documentElement.lang === "sr-Cyrl" || localStorage.getItem("mojmajstor:serbian-script") === "cyr") return "rs-cyr"; } catch (_) {}
      }
      return code;
    }
    return /werkbijons/.test(host) ? "nl" : /masterbun/.test(host) ? "ro" : /dobrymistrz/.test(host) ? "pl" : /mastrolavoro/.test(host) ? "it" : "hu";
  }
  function place() {
    scheduled = false;
    placeSurface();
    if (!record || !window.SzakmesterAdTrial) return;
    /* The existing HU placement controller retains its protected legacy records and other slots. */
    if (activeMarket === "hu" && document.querySelector('script[src*="banner-studio-live.js"]')) return;
    if (location.pathname.indexOf("/admin") !== -1) return;
    var route = location.pathname + location.hash;
    if (mounted && (pathKey !== route || !record.active)) { mounted.remove(); mounted = null; }
    pathKey = route;
    if (!record.active) return;
    if (mounted && mounted.isConnected) return;
    var root = document.querySelector("main") || document.querySelector("#root > div") || document.querySelector("#root");
    if (!root || !root.firstElementChild) return;
    mounted = window.SzakmesterAdTrial.build(record, 1);
    mounted.dataset.networkAdSlider = "true";
    /* Insert after the first substantial section; never remove menus, body copy or existing ads. */
    var anchor = root.querySelector(":scope > section") || root.querySelector("section");
    if (anchor && anchor.parentElement) anchor.insertAdjacentElement("afterend", mounted);
    else root.insertBefore(mounted, root.firstElementChild);
  }
  function schedule() { if (!scheduled) { scheduled = true; setTimeout(place, 140); } }
  async function refresh() {
    var next = market();
    if (!next) { if (mounted) mounted.remove(); mounted = null; record = null; activeMarket = ""; return; }
    if (loading) return;
    if (attemptedMarket !== next) { attemptedMarket = next; retryAt = 0; }
    if (Date.now() < retryAt) return;
    if (next !== activeMarket) {
      if (mounted) mounted.remove();
      mounted = null; record = null; resetSurface(); surface = null; surfaceKey = "";
      window.NetworkSurfaceRecord = null;
    }
    loading = true;
    try {
      var response = await fetch(api + (api.indexOf("?") === -1 ? "?" : "&") + "market=" + encodeURIComponent(next), {cache:"no-store"});
      if (!response.ok) throw Error("Advertisement configuration HTTP " + response.status);
      var data = await response.json();
      if (!data.record || !Array.isArray(data.record.slides) || data.record.slides.length !== 3) throw Error("Invalid advertisement configuration");
      if (market() !== next) return;
      var key = JSON.stringify(data.record);
      var changed = !record || record._key !== key;
      activeMarket = next;
      var surfaceResponse = await fetch(api.replace("ad-slider.php", "ad-surface.php") + (api.indexOf("?") === -1 ? "?" : "&") + "market=" + encodeURIComponent(next), {cache:"no-store"});
      if (!surfaceResponse.ok) throw Error("Advertising surface HTTP " + surfaceResponse.status);
      var surfaceData = await surfaceResponse.json();
      if (market() !== next) return;
      var nextSurfaceKey = JSON.stringify(surfaceData.record);
      if (surfaceKey !== nextSurfaceKey) {
        surfaceKey = nextSurfaceKey; resetSurface(); surface = surfaceData.record;
        window.NetworkSurfaceRecord = surface;
        window.dispatchEvent(new Event("network-ad-update"));
      }
      if (changed) {
        if (mounted) mounted.remove();
        mounted = null;
        record = data.record;
        record._key = key;
        window.NetworkAdRecord = record;
        window.dispatchEvent(new Event("network-ad-update"));
      }
      schedule();
    } catch (error) {
      retryAt = Date.now() + 30000;
      // Optional advertising must not trigger the application's fatal-error popup.
      // Retain the last valid record, keep retrying, and leave diagnostics available.
      console.warn("Advertisement temporarily unavailable; retry scheduled:", error.message);
    }
    finally { loading = false; if (market() && market() !== next) void refresh(); }
  }
  new MutationObserver(function(changes) {
    if (changes.some(function(change){ return !change.target.closest?.(".sza-trial-slot"); })) updateSlogan();
    if (market() !== activeMarket) { void refresh(); return; }
    if (changes.some(function(change) {
      return change.type === "attributes" || Array.from(change.addedNodes).concat(Array.from(change.removedNodes)).some(function(node) {
        return node.nodeType === 1 && !node.closest?.(".sza-trial-slot") && !node.matches?.(".sza-trial-slot");
      });
    })) schedule();
  }).observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:["lang"]});
  window.addEventListener("platform-slogan", updateSlogan);
  window.addEventListener("hashchange", function(){ void refresh(); schedule(); });
  window.addEventListener("popstate", function(){ void refresh(); schedule(); });
  window.addEventListener("pageshow", function(){ void refresh(); });
  window.addEventListener("focus", function(){ void refresh(); });
  setInterval(refresh, 30000);
  updateSlogan();
  void refresh();
})();