(function () {
  "use strict";
  if (window.__profileBusyNotice) return;
  window.__profileBusyNotice = true;
  var messages = {
    hu: "A rendszer jelenleg foglalt. Kérjük, próbálja újra rövidesen.",
    de: "Das System ist momentan ausgelastet. Bitte versuchen Sie es gleich erneut.",
    ro: "Sistemul este ocupat momentan. Încercați din nou în scurt timp.",
    pl: "System jest chwilowo zajęty. Spróbuj ponownie za chwilę.",
    hr: "Sustav je trenutačno zauzet. Pokušajte ponovno uskoro.",
    sr: "Sistem je trenutno zauzet. Pokušajte ponovo uskoro.",
    sl: "Sistem je trenutno zaseden. Poskusite znova kmalu.",
    nl: "Het systeem is momenteel druk. Probeer het binnenkort opnieuw.",
    it: "Il sistema è momentaneamente occupato. Riprova tra poco."
  };
  var original = window.fetch.bind(window), last = 0;
  function relevant(input) {
    try {
      var url = new URL(typeof input === "string" ? input : input.url || String(input), location.href);
      return /^\/(?:php\/(?:public-workers|map-master-search|country-public-listings|worker-quiz)\.php|api\/szakmester\/(?:masters|job-seekers)(?:\/|$)|data\/masters\.json)/.test(url.pathname);
    } catch (_) { return false; }
  }
  function notify() {
    if (!document.body || Date.now() - last < 5000) return;
    last = Date.now();
    var old = document.getElementById("profile-busy-notice");
    if (old) old.remove();
    var box = document.createElement("div");
    box.id = "profile-busy-notice";
    box.setAttribute("role", "alert");
    box.style.cssText = "position:fixed;bottom:20px;right:20px;left:auto;max-width:min(420px,calc(100vw - 40px));padding:16px 40px 16px 16px;background:#fff8e5;color:#292524;border:1px solid #b8860b;box-shadow:0 3px 12px #0002;z-index:9999;font:inherit";
    var nativeHosts = {"fachmeister.eu":"de","masterbun.ro":"ro","dobrymistrz.pl":"pl","mojmajstor.eu":"hr","werkbijons.eu":"nl","mastrolavoro.it":"it"};
    var host = location.hostname.replace(/^www\./, "");
    var lang = (document.documentElement.lang || nativeHosts[host] || "hu").toLowerCase().split("-")[0];
    if (lang === "hu" && nativeHosts[host]) lang = nativeHosts[host];
    box.appendChild(document.createTextNode(messages[lang] || messages.hu));
    var close = document.createElement("button");
    var closeLabels = {hu:"Bezárás",de:"Schließen",ro:"Închide",pl:"Zamknij",hr:"Zatvori",sr:"Zatvori",sl:"Zapri",nl:"Sluiten",it:"Chiudi"};
    close.type = "button"; close.textContent = "×"; close.setAttribute("aria-label", closeLabels[lang] || closeLabels.hu);
    close.style.cssText = "position:absolute;right:10px;top:8px;background:none;border:0;font-size:24px;cursor:pointer";
    close.onclick = function () { box.remove(); };
    box.appendChild(close); document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 12000);
  }
  // Keep the original response, credentials and errors. No automatic retries or redirects.
  window.fetch = async function (input, options) {
    try {
      var response = await original(input, options);
      if (relevant(input) && (response.status === 429 || response.status === 500 || response.status === 503)) notify();
      return response;
    } catch (error) {
      if (relevant(input)) notify();
      throw error;
    }
  };
})();
