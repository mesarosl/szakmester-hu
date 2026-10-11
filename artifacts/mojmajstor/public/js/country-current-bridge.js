/* Existing country UI integration. No registration activation or account writes. */
(() => {
  "use strict";
  if (window.CountryCurrentBridge) return;
  window.CountryCurrentBridge = true;
  const copy = {
    de: ["Registrierung vorerst nur per E-Mail. Google und Facebook kommen später.", "Google- und Facebook-Registrierung werden später verfügbar."],
    nl: ["Registratie voorlopig alleen via e-mail. Google en Facebook volgen later.", "Registratie via Google en Facebook komt later beschikbaar."],
    ro: ["Înregistrarea se face momentan doar prin e-mail. Google și Facebook vor fi adăugate ulterior.", "Înregistrarea prin Google și Facebook va fi disponibilă ulterior."],
    pl: ["Na razie rejestracja odbywa się wyłącznie przez e-mail. Google i Facebook dodamy później.", "Rejestracja przez Google i Facebook będzie dostępna później."],
    hr: ["Registracija je zasad moguća samo e-poštom. Google i Facebook dodat ćemo kasnije.", "Registracija putem Googlea i Facebooka bit će dostupna kasnije."],
    sl: ["Registracija je za zdaj mogoča samo po e-pošti. Google in Facebook bomo dodali pozneje.", "Registracija prek Googla in Facebooka bo na voljo pozneje."],
    bs: ["Registracija je zasad moguća samo putem e-pošte. Google i Facebook dodat ćemo kasnije.", "Registracija putem Googlea i Facebooka bit će dostupna kasnije."],
    sr: ["Registracija je za sada moguća samo putem e-pošte. Google i Facebook dodaćemo kasnije.", "Registracija putem Googlea i Facebooka biće dostupna kasnije."],
    "sr-Cyrl": ["Регистрација је за сада могућа само путем е-поште. Google и Facebook додаћемо касније.", "Регистрација путем Google-а и Facebook-а биће доступна касније."],
    mk: ["Регистрацијата засега е можна само преку е-пошта. Google и Facebook ќе ги додадеме подоцна.", "Регистрацијата преку Google и Facebook ќе биде достапна подоцна."],
  };
  function language() {
    const lang = document.documentElement.lang || "";
    const route = location.pathname + location.hash;
    if (/sr.*(?:Cyrl|Cyr)/i.test(lang) || /srbija/.test(route) && /[?&]script=cyr/.test(location.search + location.hash)) return "sr-Cyrl";
    if (/srbija|\/rs(?:\/|$)/.test(route)) return "sr";
    if (/slovenija|\/si(?:\/|$)/.test(route)) return "sl";
    if (/bosna|\/ba(?:\/|$)/.test(route)) return "bs";
    if (/makedonija|\/mk(?:\/|$)/.test(route)) return "mk";
    if (/crna-gora|\/me(?:\/|$)/.test(route)) return "sr";
    return lang.split("-")[0];
  }
  function registrationPanel() {
    const route = location.pathname + location.hash;
    if (!/registr|inregistr|înregistr|register|anmeld|prijav|rejestr/i.test(route)) return null;
    return document.querySelector("main form") || document.querySelector("main");
  }
  function apply() {
    if (document.querySelector("[data-country-registration-page]")) return;
    const panel = registrationPanel();
    const labels = copy[language()];
    if (!panel || !labels) return;
    if (!panel.querySelector("[data-email-only-registration]")) {
      const notice = document.createElement("p");
      notice.dataset.emailOnlyRegistration = "true";
      notice.className = "country-email-only-registration";
      notice.textContent = labels[0];
      notice.style.cssText = "padding:12px 16px;border-left:3px solid #ff7814;background:#fff7ed;color:#142846;font:500 14px/1.6 system-ui,sans-serif";
      panel.prepend(notice);
    }
    for (const control of panel.querySelectorAll("a,button,input[type=submit]")) {
      const text = (control.textContent || control.value || "").trim();
      const href = control.getAttribute("href") || "";
      // Do not disable ordinary social/profile links elsewhere on the site.
      if (!/google|facebook/i.test(text + " " + href) || !/regist|register|sign.?up|continue|folytat|fortfahren|continu|înreg|zarejest|prijav/i.test(text + " " + href)) continue;
      control.setAttribute("aria-disabled", "true");
      control.title = labels[1];
      if (control.tagName === "BUTTON" || control.tagName === "INPUT") control.disabled = true;
      if (!control.dataset.emailOnlyGuard) {
        control.dataset.emailOnlyGuard = "true";
        control.addEventListener("click", event => {event.preventDefault(); event.stopImmediatePropagation();}, true);
      }
    }
  }
  let timer;
  function schedule() { clearTimeout(timer); timer = setTimeout(apply, 100); }
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {childList:true, subtree:true});
  window.addEventListener("hashchange", schedule);
  window.addEventListener("popstate", schedule);
  apply();
})();
