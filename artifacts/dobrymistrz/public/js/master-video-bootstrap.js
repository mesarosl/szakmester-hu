(function () {
  "use strict";
  var script = document.currentScript;
  var base = new URL("../", script.src);
  var bootstrapKey = base.href;
  window.MasterVideoBootstraps = window.MasterVideoBootstraps || {};
  if (window.MasterVideoBootstraps[bootstrapKey]) return;
  window.MasterVideoBootstraps[bootstrapKey] = true;
  var hostMarkets = {"szakmester.hu":"hu", "fachmeister.eu":"de", "mojmajstor.eu":"hr",
    "werkbijons.eu":"nl", "masterbun.ro":"ro", "dobrymistrz.pl":"pl"};
  var previewMarket = base.pathname.match(/\/(szakmester|fachmeister|mojmajstor|werkbijons|masterbun|dobrymistrz)(?:\/|$)/);
  var previewMarkets = {szakmester:"hu", fachmeister:"de", mojmajstor:"hr", werkbijons:"nl", masterbun:"ro", dobrymistrz:"pl"};
  var market = script.dataset.market || hostMarkets[location.hostname.replace(/^www\./, "")]
    || (previewMarket && previewMarkets[previewMarket[1]]);
  if (!market) return;
  var originalFetch = window.fetch;
  var configuredMarket = "";
  var countryCodes = {
    hu:"HU", de:"DE", at:"AT", nl:"NL", ro:"RO", pl:"PL", it:"IT",
    rs:"RS", hr:"HR", si:"SI", ba:"BA", me:"ME", mk:"MK"
  };
  var messages = { hu: "A videó kéréséhez engedélyezd az adatok és képek felhasználását.", de: "Bitte erlaube die Nutzung deiner Profildaten und Bilder für das Video.", nl: "Geef toestemming voor het gebruik van je profielgegevens en foto's.", hr: "Dopusti korištenje podataka i fotografija za video.", sr: "Dozvoli korišćenje podataka i fotografija za video.", "sr-Cyrl": "Дозволи коришћење података и фотографија за видео.", bs: "Dozvoli korištenje podataka i fotografija za video.", sl: "Dovoli uporabo podatkov in fotografij za video.", cnr: "Dozvoli korišćenje podataka i fotografija za video.", mk: "Дозволи користење на податоците и фотографиите за видеото.", ro: "Permite utilizarea datelor și fotografiilor pentru videoclip.", pl: "Zezwól na użycie danych i zdjęć w filmie.", it: "Autorizza l'utilizzo dei dati e delle foto per il video." };
  function context() {
    var route = location.pathname + location.hash.split("?")[0];
    var country = route.match(/(?:^|\/)(hr|rs|si|ba|me|mk|at|de|hrvatska|srbija|slovenija|bosna|crna-gora|makedonija)(?:\/|$)/);
    if (country) country[1] = {hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","crna-gora":"me",makedonija:"mk"}[country[1]] || country[1];
    var language = country ? {hr:"hr",rs:"sr",si:"sl",ba:"bs",me:"cnr",mk:"mk",at:"de",de:"de"}[country[1]] : document.documentElement.lang || market;
    if (country && country[1] === "rs" && (location.search + location.hash).includes("script=cyr")) language = "sr-Cyrl";
    return { market: country ? country[1] : market, locale: language };
  }
  function masterRoute() {
    return /(?:regisztracio\/mester|registracija\/majstor|registratie\/vakm(?:an|ens)|registrierung\/(?:handwerker|meister)|handwerker-registrierung|meister-registrierung|inscriere\/meserias|rejestracja\/fachowiec|registrazione\/artigiano)/i.test(location.pathname + location.hash);
  }
  var queued = false;
  function mount() {
    queued = false;
    if (!window.MasterVideoRegistration) return;
    observer.disconnect();
    if (!masterRoute()) document.querySelectorAll('[data-master-video-registration="legacy"]').forEach(function (anchor) { anchor.remove(); });
    var ctx = context();
    fetchPrivateVideoConfig(ctx);
    if (market === "hu") {
      var registerForm = Array.from(document.querySelectorAll("main form")).find(function (form) {
        return form.querySelector('input[name="firstName"]') && form.querySelector('input[name="passwordConfirm"]')
          && !form.hidden && !form.closest("[hidden]") && form.getClientRects().length > 0;
      });
      if (!registerForm) document.querySelectorAll('[data-master-video-registration="legacy"]').forEach(function (anchor) { anchor.remove(); });
    }
    if (document.querySelector('[data-master-video-registration]:not([data-master-video-registration="legacy"])'))
      document.querySelectorAll('[data-master-video-registration="legacy"]').forEach(function (anchor) { anchor.remove(); });
    var anchors = document.querySelectorAll("[data-master-video-registration]");
    if (!anchors.length && masterRoute()) {
      var target = document.querySelector(".nl-registration form, main form, main .max-w-3xl, main .max-w-2xl, main");
      if (market === "hu") target = registerForm || null;
      if (market === "hu" && target && (!target.querySelector('input[name="firstName"]') || !target.querySelector('input[name="passwordConfirm"]'))) target = null;
      if (target) {
        var anchor = document.createElement("div");
        anchor.dataset.masterVideoRegistration = "legacy";
        target.appendChild(anchor);
        anchors = [anchor];
      }
    }
    anchors.forEach(function (anchor) {
      if (anchor.dataset.videoMarket && anchor.dataset.videoMarket !== ctx.market) anchor.replaceChildren();
      anchor.dataset.videoMarket = ctx.market;
      window.MasterVideoRegistration.mount(anchor, ctx);
    });
    observer.observe(document.documentElement, {childList:true,subtree:true});
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(mount); } }
  function fetchPrivateVideoConfig(ctx) {
    var currentMarket = String(ctx.market || "").toLowerCase();
    var country = countryCodes[currentMarket];
    if (!country || configuredMarket === currentMarket) return;
    configuredMarket = currentMarket;
    var configUrl = new URL("/php/video/preview.php", location.origin);
    configUrl.searchParams.set("action", "config");
    configUrl.searchParams.set("country", country);
    originalFetch.call(window, configUrl.href, {cache:"no-store",credentials:"same-origin",headers:{Accept:"application/json"}})
      .then(function (res) { if (!res.ok) throw new Error("Video configuration unavailable"); return res.json(); })
      .then(function (config) {
        if (!config || typeof config !== "object") return;
        if (window.MasterVideoRegistration && Array.isArray(config.styles))
          window.MasterVideoRegistration.setStyleCatalog(config.styles);
        if (window.MasterVideoRegistration && config.labels && typeof config.labels === "object")
          window.MasterVideoRegistration.setConfigLabels(config.labels);
      })
      .catch(function () { /* Preserve the localized private notice and empty styles until config is available. */ });
  }
  // Existing PHP registration stores this normalized metadata in its private
  // pending queue. Do not intercept workers, clients, logins, or arbitrary API calls.
  window.fetch = function (input, options) {
    var url;
    try { url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, location.href); } catch (_) { return originalFetch.call(window, input, options); }
    var isMasterSubmission = url.pathname.endsWith("/php/submit.php") && url.searchParams.get("type") === "register-master";
    var isMasterAccount = url.pathname.endsWith("/php/worker-account.php") && url.searchParams.get("action") === "register" && url.searchParams.get("role") === "master";
    if (url.origin === location.origin && (isMasterSubmission || isMasterAccount) && options?.method?.toUpperCase() === "POST"
      && typeof options.body === "string" && window.MasterVideoRegistration) {
      var prefs = window.MasterVideoRegistration.getValue(context().market);
      try {
        var body = JSON.parse(options.body);
        if (prefs.requested && !prefs.mediaConsent) {
          var anchor = document.querySelector("[data-master-video-registration]");
          if (anchor) {
            var error = anchor.querySelector('[data-video-error]');
            if (error) { error.textContent = messages[context().locale] || messages.hr; error.hidden = false; error.focus(); }
          }
          return Promise.resolve(new Response(JSON.stringify({error: messages[context().locale] || messages.hr}), {status:422,headers:{"Content-Type":"application/json"}}));
        }
        body.videoPreferences = prefs;
        options = Object.assign({}, options, {body:JSON.stringify(body)});
      } catch (_) { return originalFetch.call(window, input, options); }
    }
    return originalFetch.call(window, input, options);
  };
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = new URL("css/master-video-registration.css", base).href; document.head.appendChild(css);
  var ui = document.createElement("script"); ui.src = new URL("js/master-video-registration.js", base).href;
  ui.onload = function () {
    schedule();
    originalFetch.call(window, new URL("php/master-video-status.php", base).href, {cache:"no-store"})
      .then(function (res) { if (!res.ok) throw new Error("Video configuration not available"); return res.json(); })
      .then(function (config) { if (Array.isArray(config.music)) window.MasterVideoRegistration.setMusicCatalog(config.music); })
      .catch(function () { /* No configured service: keep the explicit empty, disabled catalogue. */ });
  };
  document.head.appendChild(ui);
  var observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {childList:true,subtree:true});
  window.addEventListener("hashchange", schedule); window.addEventListener("popstate", schedule);
})();