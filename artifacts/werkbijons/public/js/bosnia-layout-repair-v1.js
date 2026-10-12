/* Correct only the stale Hungarian launch notice on Bosnian routes; preserve all existing layout and controls. */
(() => {
  "use strict";
  if (window.__bosniaNoticeRepairV1) return;
  window.__bosniaNoticeRepairV1 = true;
  const ownScript = document.currentScript;

  const notices={
    hu:"Novemberben kezdünk. E-mailes regisztráció már elérhető; a nyilvános profilokhoz és hirdetésekhez külön jóváhagyás szükséges.",
    ro:"Începem în noiembrie. Înregistrarea prin e-mail este disponibilă; profilurile și anunțurile publice necesită aprobare separată.",
    pl:"Zaczynamy w listopadzie. Rejestracja przez e-mail jest dostępna; publiczne profile i ogłoszenia wymagają osobnego zatwierdzenia.",
    nl:"We starten in november. Registratie via e-mail is beschikbaar; openbare profielen en advertenties vereisen aparte goedkeuring.",
    at:"Wir starten im November. Die Registrierung per E-Mail ist verfügbar; öffentliche Profile und Anzeigen benötigen eine separate Freigabe.",
    de:"Wir starten im November. Die Registrierung per E-Mail ist verfügbar; öffentliche Profile und Anzeigen benötigen eine separate Freigabe.",
    hr:"Počinjemo u studenome. Registracija e-poštom je dostupna; javni profili i oglasi zahtijevaju zasebno odobrenje.",
    rs:"Počinjemo u novembru. Registracija putem e-pošte je dostupna; javni profili i oglasi zahtevaju zasebno odobrenje.",
    rsCyr:"Почињемо у новембру. Регистрација путем е-поште је доступна; јавни профили и огласи захтевају засебно одобрење.",
    si:"Začnemo novembra. Registracija po e-pošti je na voljo; javni profili in oglasi zahtevajo ločeno odobritev.",
    ba:"Počinjemo u novembru. Registracija putem e-pošte je dostupna; javni profili i oglasi zahtijevaju zasebno odobrenje.",
    me:"Počinjemo u novembru. Registracija putem e-pošte je dostupna; javni profili i oglasi zahtijevaju zasebno odobrenje.",
    mk:"Почнуваме во ноември. Регистрацијата преку е-пошта е достапна; јавните профили и огласи бараат посебно одобрение."
  };
  const originals=new WeakMap();
  const route = () => (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname)
    .split("?")[0].toLowerCase();
  function locale() {
    const aliases={hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","crna-gora":"me",crnagora:"me",makedonija:"mk"};
    const prefix=route().split("/").filter(Boolean)[0];
    const host=location.hostname.replace(/^www\./,"");
    let country=aliases[prefix]||(notices[prefix]?prefix:({"szakmester.hu":"hu","masterbun.ro":"ro","dobrymistrz.pl":"pl","werkbijons.eu":"nl","fachmeister.eu":"at","mojmajstor.eu":"hr"})[host]);
    if(country==="rs"&&(/[?&]script=cyr(?:&|$)/.test(location.search+location.hash)||document.documentElement.lang.toLowerCase().includes("cyrl")))country="rsCyr";
    return country;
  }
  function markBosniaLayout() {
    const page = document.querySelector(".country-page");
    if (!page) return;
    if (["hr","rs","rsCyr","si","ba","me","mk"].includes(locale())) {
      page.setAttribute("data-bosnia-layout-repair", "");
      if (/\/(?:trazim-posao|iscem-delo|baram-rabota)\/?$/.test(route())) page.setAttribute("data-bosnia-worker-repair", "");
      else page.removeAttribute("data-bosnia-worker-repair");
      if (!document.querySelector('link[data-bosnia-layout-repair-style]')) {
        const link = document.createElement("link");
        const base = ownScript?.src ? new URL("../css/bosnia-layout-repair-v1.css", ownScript.src) : null;
        if (base) {
          link.rel = "stylesheet";
          link.href = base.href;
          link.dataset.bosniaLayoutRepairStyle = "";
          document.head.append(link);
        }
      }
    } else {
      page.removeAttribute("data-bosnia-layout-repair");
      page.removeAttribute("data-bosnia-worker-repair");
    }
  }
  function repair() {
    markBosniaLayout();
    const text=notices[locale()];
    if (!text||/(^|\/)(?:admin|registration\.php)(?:\/|$)/.test(route())) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if(node.parentElement?.closest("script,style"))continue;
      if (/Novemberben kezdünk/i.test(node.nodeValue || "")||originals.has(node)) {
        if(!originals.has(node))originals.set(node,node.nodeValue);
        if(node.nodeValue!==text)node.nodeValue = text;
      }
    }
  }
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      repair();
    });
  }
  const root = document.getElementById("root") || document.body;
  if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true, characterData: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule, { once: true });
  else schedule();
})();
