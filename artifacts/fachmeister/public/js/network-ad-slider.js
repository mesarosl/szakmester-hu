(function () {
  "use strict";
  var ownScript = document.currentScript;
  var api = ownScript && ownScript.dataset.api || "/php/ad-slider.php";
  var mounted = null, activeMarket = "", record = null, loading = false, scheduled = false;
  var pathKey = "";
  var retryAt = 0, attemptedMarket = "";
  var slogans = {
    hu:"Dolgozzunk együtt!",de:"Arbeiten wir zusammen!",at:"Arbeiten wir zusammen!",
    si:"Delajmo skupaj!",hr:"Radimo zajedno!",ba:"Radimo zajedno!",me:"Radimo zajedno!",
    rs:"Radimo zajedno!","rs-cyr":"Радимо заједно!",mk:"Да работиме заедно!",
    nl:"Laten we samenwerken!",ro:"Să lucrăm împreună!",pl:"Pracujmy razem!",it:"Lavoriamo insieme!"
  };
  function updateSlogan() {
    var code = market(), slogan = slogans[code];
    if (!slogan || location.pathname.indexOf("/admin") !== -1) return;
    document.querySelectorAll('header [style*="Dancing Script"],header .country-slogan,header .header-slogan,header .mobile-slogan,[data-site-slogan]').forEach(function(node) {
      if (node.textContent !== slogan) node.textContent = slogan;
    });
    var topbar = document.querySelector("header.topbar");
    if (topbar && !topbar.querySelector("[data-site-slogan]")) {
      var brandSlogan = document.createElement("span");
      brandSlogan.dataset.siteSlogan = "true";
      brandSlogan.textContent = slogan;
      Object.assign(brandSlogan.style, {fontSize:"clamp(.85rem,1.5vw,1.1rem)",fontWeight:"600",textAlign:"center",minWidth:"0",color:"#f97316"});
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
    oldSlogan.textContent = "Ide egy szakmester kell!";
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
    if (next !== activeMarket && mounted) { mounted.remove(); mounted = null; record = null; }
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
      if (changed) {
        if (mounted) mounted.remove();
        mounted = null;
        record = data.record;
        record._key = key;
        window.NetworkAdRecord = record;
        window.dispatchEvent(new Event("network-ad-update"));
      }
      schedule();
    } catch (error) { retryAt = Date.now() + 30000; console.error("Advertisement could not be loaded:", error.message); }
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
  window.addEventListener("hashchange", function(){ void refresh(); schedule(); });
  window.addEventListener("popstate", function(){ void refresh(); schedule(); });
  window.addEventListener("pageshow", function(){ void refresh(); });
  window.addEventListener("focus", function(){ void refresh(); });
  setInterval(refresh, 30000);
  updateSlogan();
  void refresh();
})();