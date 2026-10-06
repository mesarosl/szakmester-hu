/* Shared public-footer presentation. No owner data, forms or votes are modified. */
(() => {
  "use strict";
  if (window.NetworkFooterLayoutActive) return;
  window.NetworkFooterLayoutActive = true;
  const flags = window.NetworkPartnerFlags;
  const source = document.currentScript?.src || "";
  const origin = location.hostname + new URL(source || location.href).pathname;
  const sites = [
    ["hu", "szakmester.hu", "https://www.szakmester.hu/"],
    ["at", "fachmeister.eu/at", "https://www.fachmeister.eu/#/at"],
    ["de", "fachmeister.eu/de", "https://www.fachmeister.eu/#/de"],
    ["nl", "werkbijons.eu", "https://www.werkbijons.eu/"],
    ["hr", "mojmajstor.eu/hrvatska", "https://www.mojmajstor.eu/#/hrvatska"],
    ["rs", "mojmajstor.eu/srbija", "https://www.mojmajstor.eu/#/srbija"],
    ["si", "mojmajstor.eu/slovenija", "https://www.mojmajstor.eu/#/slovenija"],
    ["ba", "mojmajstor.eu/bosna", "https://www.mojmajstor.eu/#/bosna"],
    ["me", "mojmajstor.eu/crna-gora", "https://www.mojmajstor.eu/#/crna-gora"],
    ["mk", "mojmajstor.eu/makedonija", "https://www.mojmajstor.eu/#/makedonija"],
    ["ro", "masterbun.ro", "https://www.masterbun.ro/"],
    ["pl", "dobrymistrz.pl", "https://www.dobrymistrz.pl/"],
    ["it", "mastrolavoro.it", "https://mastrolavoro.it/"]
  ];
  const copy = {
    hu: ["Testvérplatformok", "Oldalaink a környező országokban", "Itt vagy", "Indulás előtt", "Országválasztók", "Magyarország|Ausztria|Németország|Hollandia|Horvátország|Szerbia|Szlovénia|Bosznia-Hercegovina|Montenegró|Észak-Macedónia|Románia|Lengyelország|Olaszország"],
    de: ["Partnerplattformen", "Unsere Plattformen in anderen Ländern", "Sie sind hier", "Demnächst", "Länderauswahl", "Ungarn|Österreich|Deutschland|Niederlande|Kroatien|Serbien|Slowenien|Bosnien und Herzegowina|Montenegro|Nordmazedonien|Rumänien|Polen|Italien"],
    nl: ["Partnerplatforms", "Onze platforms in andere landen", "Je bent hier", "Binnenkort", "Landkeuze", "Hongarije|Oostenrijk|Duitsland|Nederland|Kroatië|Servië|Slovenië|Bosnië en Herzegovina|Montenegro|Noord-Macedonië|Roemenië|Polen|Italië"],
    hr: ["Partnerske platforme", "Naše platforme u drugim državama", "Ovdje ste", "Uskoro", "Odabir države", "Mađarska|Austrija|Njemačka|Nizozemska|Hrvatska|Srbija|Slovenija|Bosna i Hercegovina|Crna Gora|Sjeverna Makedonija|Rumunjska|Poljska|Italija"],
    sr: ["Partnerske platforme", "Naše platforme u drugim državama", "Ovde ste", "Uskoro", "Izbor države", "Mađarska|Austrija|Nemačka|Holandija|Hrvatska|Srbija|Slovenija|Bosna i Hercegovina|Crna Gora|Severna Makedonija|Rumunija|Poljska|Italija"],
    "sr-Cyrl": ["Партнерске платформе", "Наше платформе у другим државама", "Овде сте", "Ускоро", "Избор државе", "Мађарска|Аустрија|Немачка|Холандија|Хрватска|Србија|Словенија|Босна и Херцеговина|Црна Гора|Северна Македонија|Румунија|Пољска|Италија"],
    sl: ["Partnerske platforme", "Naše platforme v drugih državah", "Tukaj ste", "Kmalu", "Izbira države", "Madžarska|Avstrija|Nemčija|Nizozemska|Hrvaška|Srbija|Slovenija|Bosna in Hercegovina|Črna gora|Severna Makedonija|Romunija|Poljska|Italija"],
    bs: ["Partnerske platforme", "Naše platforme u drugim državama", "Ovdje ste", "Uskoro", "Izbor države", "Mađarska|Austrija|Njemačka|Nizozemska|Hrvatska|Srbija|Slovenija|Bosna i Hercegovina|Crna Gora|Sjeverna Makedonija|Rumunija|Poljska|Italija"],
    mk: ["Партнерски платформи", "Нашите платформи во други држави", "Вие сте тука", "Наскоро", "Избор на држава", "Унгарија|Австрија|Германија|Холандија|Хрватска|Србија|Словенија|Босна и Херцеговина|Црна Гора|Северна Македонија|Романија|Полска|Италија"],
    ro: ["Platforme partenere", "Platformele noastre în alte țări", "Sunteți aici", "În curând", "Selectarea țării", "Ungaria|Austria|Germania|Țările de Jos|Croația|Serbia|Slovenia|Bosnia și Herțegovina|Muntenegru|Macedonia de Nord|România|Polonia|Italia"],
    pl: ["Platformy partnerskie", "Nasze platformy w innych krajach", "Jesteś tutaj", "Wkrótce", "Wybór kraju", "Węgry|Austria|Niemcy|Holandia|Chorwacja|Serbia|Słowenia|Bośnia i Hercegowina|Czarnogóra|Macedonia Północna|Rumunia|Polska|Włochy"],
    it: ["Piattaforme partner", "Le nostre piattaforme negli altri paesi", "Sei qui", "Prossimamente", "Scelta del paese", "Ungheria|Austria|Germania|Paesi Bassi|Croazia|Serbia|Slovenia|Bosnia ed Erzegovina|Montenegro|Macedonia del Nord|Romania|Polonia|Italia"]
  };
  const countries = { at: "at", de: "de", hrvatska: "hr", hr: "hr", srbija: "rs", rs: "rs", slovenija: "si", si: "si", bosna: "ba", ba: "ba", "crna-gora": "me", me: "me", makedonija: "mk", mk: "mk" };
  function context() {
    const route = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split(/[?#]/)[0];
    if (/(?:^|\/)admin(?:\/|$)/.test(route)) return null;
    let country = null, locale = document.documentElement.lang.split("-")[0] || "hu";
    const part = route.split("/").filter(Boolean).find(p => countries[p]);
    if (origin.includes("szakmester")) { country = "hu"; locale = "hu"; }
    else if (origin.includes("fachmeister")) { country = countries[part] || null; locale = "de"; }
    else if (origin.includes("mojmajstor")) {
      country = countries[part] || null;
      locale = { hr: "hr", rs: "sr", si: "sl", ba: "bs", me: "bs", mk: "mk" }[country] || "hr";
      if (country === "rs" && (document.querySelector('[lang="sr-Cyrl"]') || /script=cyr/.test(location.href))) locale = "sr-Cyrl";
    } else for (const [site, code] of [["werkbijons", "nl"], ["masterbun", "ro"], ["dobrymistrz", "pl"], ["mastrolavoro", "it"]]) {
      if (origin.includes(site)) { country = code; locale = code; break; }
    }
    if (!copy[locale]) return null;
    return { country, locale, route };
  }
  function node(tag, marker, text) {
    const n = document.createElement(tag); n.dataset[marker] = "true";
    if (text) n.textContent = text;
    return n;
  }
  function flag(code) {
    const img = document.createElement("img");
    img.src = flags[code]; img.width = 36; img.height = 24; img.alt = ""; img.loading = "eager";
    img.dataset.partnerFlag = code; img.setAttribute("aria-hidden", "true");
    return img;
  }
  function build(current, native) {
    const words = copy[current.locale], names = words[5].split("|");
    const section = node("section", "networkFooterSection");
    section.lang = current.locale; section.dataset.networkFooterKey = current.locale + ":" + (current.country || "portal");
    const inner = node("div", "networkFooterInner");
    const title = node("h2", "networkFooterTitle", words[1]);
    title.id = "network-footer-title"; section.setAttribute("aria-labelledby", title.id);
    inner.append(node("p", "networkFooterEyebrow", words[0]), title);
    const grid = node("div", "networkFooterGrid");
    sites.forEach(([code, domain, href], index) => {
      const card = node("a", "networkFooterCard");
      card.dataset.networkFooterCountryCode = code;
      card.href = href; card.target = "_blank"; card.rel = "noopener noreferrer";
      if (code === "rs" && current.locale === "sr-Cyrl") card.href = "https://www.mojmajstor.eu/?script=cyr#/srbija";
      card.setAttribute("aria-label", names[index] + " – " + domain);
      const wrap = node("span", "networkFooterFlag"); wrap.append(flag(code));
      card.append(wrap, node("strong", "networkFooterCountry", names[index]), node("small", "networkFooterDomain", domain));
      if (current.country === code) {
        card.setAttribute("aria-current", "page");
        card.append(node("span", "networkFooterCurrent", words[2]));
      } else if (["ro", "pl", "it"].includes(code)) card.append(node("span", "networkFooterStatus", words[3]));
      grid.append(card);
    });
    // Keep access to the original combined country-picker destinations as well.
    const portals = node("p", "networkFooterPortals", words[4] + ": ");
    for (const domain of ["fachmeister.eu", "mojmajstor.eu"]) {
      const a = document.createElement("a"); a.href = "https://www." + domain + "/";
      a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = domain;
      portals.append(a, document.createTextNode(" "));
    }
    inner.append(grid, portals); section.append(inner);
    const originalNotes = [...new Set(native.flatMap(n => [...n.querySelectorAll("p")].map(p => p.textContent.trim())).filter(Boolean))];
    // Keep explanatory/status copy from the replaced partner rows visible.
    if (originalNotes.length) inner.append(node("p", "networkFooterOriginalNotes", originalNotes.join(" · ")));
    return section;
  }
  function nativeListings() {
    const result = [...document.querySelectorAll(".international-sisters,section[aria-labelledby='sister-platforms-heading'],.country-sister-platforms")];
    // German partner panels precede the semantic footer and include live waving canvases.
    const footer = document.querySelector("footer");
    if (origin.includes("fachmeister") && footer) {
      const card = [...document.querySelectorAll('a[href*="szakmester.hu"]')].find(a => a.querySelector("canvas"));
      const outer = card?.parentElement?.parentElement?.parentElement;
      if (outer && outer !== document.body && !outer.contains(footer)) result.push(outer);
    }
    return [...new Set(result)].filter(n => !n.closest("[data-network-footer-section]"));
  }
  function fixVoteFlags() {
    // Only replace a flag-only text span inside an existing button. Its handler,
    // name, count, storage and request stay on the original React control.
    document.querySelectorAll("button img").forEach(img => {
      const code = img.dataset.partnerFlag || img.src.match(/\/([a-z]{2})\.svg(?:[?#]|$)/)?.[1];
      if (!flags[code]) return;
      if (img.src !== flags[code]) img.src = flags[code];
      img.loading = "eager";
      img.dataset.partnerFlag = code;
    });
    document.querySelectorAll("button span").forEach(span => {
      if (span.dataset.networkFooterVoteFlag) return;
      const text = span.textContent.trim();
      if (!/^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(text)) return;
      const code = [...text].map(c => String.fromCharCode(c.codePointAt(0) - 0x1F1E6 + 97)).join("");
      if (!flags[code]) return;
      span.dataset.networkFooterVoteFlag = "true"; span.setAttribute("aria-hidden", "true");
      span.replaceChildren(flag(code));
    });
  }
  let scheduled = false, anchor = null;
  function scan() {
    scheduled = false;
    const current = context();
    if (!current) {
      document.querySelector("[data-network-footer-section]")?.remove();
      document.querySelectorAll("[data-network-footer-native]").forEach(n => { delete n.dataset.networkFooterNative; });
      return;
    }
    const bases = [...document.querySelectorAll("footer")].filter(f => !f.closest("[data-network-footer-section],article,dialog,[role='dialog']"));
    bases.forEach(f => { f.dataset.networkFooterBase = "true"; });
    const native = nativeListings();
    // The requested partner-picker replacement is presentation-only: its
    // equivalent destinations are all in the shared grid/portal links. Keep the
    // framework-owned original DOM intact so country rerenders remain safe.
    // Main footer copy, legal/navigation/contact links and vote controls stay.
    native.forEach(n => { n.dataset.networkFooterNative = "true"; });
    let section = document.querySelector("[data-network-footer-section]");
    const target = native[0] || bases[0];
    if (!target || (!native.length && !bases.length)) return;
    if (section && (!anchor?.isConnected || section.dataset.networkFooterKey !== current.locale + ":" + (current.country || "portal"))) {
      section.remove(); section = null;
    }
    if (!section) {
      section = build(current, native); target.before(section); anchor = target;
    }
    // On the prelaunch pages the framework puts its footer inside <main>.
    // Keep foreign-owned informational notes above the footer, not below it.
    document.querySelectorAll("[data-country-home-created]").forEach(notes => {
      if (notes.compareDocumentPosition(section) & 2) section.before(notes);
    });
    fixVoteFlags();
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(scan); } }
  function start() {
    new MutationObserver(changes => {
      if (changes.some(c => c.addedNodes.length || c.removedNodes.length || c.type === "characterData")) schedule();
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
    addEventListener("hashchange", schedule); addEventListener("popstate", schedule); schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
