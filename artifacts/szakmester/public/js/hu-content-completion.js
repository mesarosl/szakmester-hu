/* HU CRITICAL UI REPAIRS */
(()=>{const s=document.currentScript;if(!s||document.querySelector("[data-hu-critical-ui-loader]"))return;const e=document.createElement("script");e.src=new URL("hu-critical-ui-repairs.js?v=20261102",s.src).href;e.dataset.huCriticalUiLoader="";document.head.append(e);})();
(()=>{const current=document.currentScript;if(!current||document.querySelector("[data-hu-contact-address]"))return;const script=document.createElement("script");script.src=new URL("hu-contact-address.js?v=1",current.src).href;script.dataset.huContactAddress="";document.head.append(script);})();
(() => {
  "use strict";
  if (window.__huContentCompletion) return;
  window.__huContentCompletion = true;
  const source = document.currentScript?.src || new URL("js/hu-content-completion.js", location.href).href;
  const base = new URL("../", source);
  const path = value => new URL(value.replace(/^\//, ""), base).href;
  const data = {
    "/arjegyzek": {
      heading: "Csomagválasztás előtt",
      items: [
        ["Mi ingyenes a platformon?", "A munkakeresői megjelenés és a munkahirdetés feladása díjmentes. Ettől külön szolgáltatás a szakemberek csomaghoz kötött bemutatkozó adatlapja. A regisztráció, a beküldés és a nyilvános megjelenés nem ugyanaz a lépés."],
        ["Mikor jelenik meg a mester adatlapja?", "Az e-mailes azonosítás és a szakmai adatok kitöltése után külön jóváhagyás szükséges. A piszkozat mentése még nem teszi nyilvánossá az adatokat. Csak a megjelenésre szánt és jóváhagyott információk kerülhetnek ki az oldalra."],
        ["Mit jelent az ajándékidőszak?", "Az ajándék Profi lehetőség külön ajánlat, nem automatikusan fizetős előfizetés. A keretből az aktivált megjelenés számít, nem pusztán az e-mailes regisztráció. Az ajándék lejárata önmagában nem jelent visszamenőleges számlázást."],
        ["A regisztrációval már fizetek?", "Nem: az e-mailes fióklétrehozás nem bankkártyás terhelés és nem számlakiállítás. Fizetős megjelenés vállalása előtt a konkrét csomag díját, időtartamát és feltételeit külön ellenőrizni kell."]
      ],
      link: ["Regisztráció és belépés", "registration.php?country=hu&role=master"]
    },
    "/allasborze-allashirdetesek-allas-kereses": {
      heading: "Tudnivalók a munkakeresői adatlapról",
      items: [
        ["Hogyan kezdhetem el?", "Hozzon létre munkakeresői fiókot, és igazolja e-mail-címét. Saját fiókjából a teljes jelentkezési űrlapot is megnyithatja. Adja meg a valós tapasztalatait, a keresett munkát és azt, hol tud munkát vállalni."],
        ["Ki látja a piszkozatot?", "A privát mentés nem nyilvános hirdetés. A beküldött jelentkezés először ellenőrzésre kerül; a megjelenéshez jóváhagyás szükséges. A kapcsolati adatoknál tudatosan válassza ki, mit szeretne nyilvánossá tenni."],
        ["Garantál munkát a megjelenés?", "Nem. Az adatlap bemutatkozási és kapcsolatfelvételi lehetőség, nem állásajánlat vagy munkaszerződés. A munkakörről, a díjazásról, a helyszínről és a feltételekről mindig a munkát kínáló féllel kell megállapodni."]
      ],
      link: ["Munkakeresői regisztráció", "registration.php?country=hu&role=worker"]
    },
    "/hirdetes-feladasa": {
      heading: "Mire szolgál ez az érdeklődés?",
      items: [
        ["Ezzel már megjelenik a hirdetésem?", "Nem. Ez az űrlap hirdetési érdeklődés és visszahívási kérés elküldésére szolgál. Nem hoz létre nyilvános mesterprofilt, termékhirdetést vagy munkahirdetést."],
        ["Mit írjak az üzenetbe?", "Röviden mutassa be a vállalkozását, a hirdetni kívánt szolgáltatást és a megcélzott területet. Olyan telefonszámot vagy e-mail-címet adjon meg, amelyen valóban elérhető. Jelszót, bankkártyaadatot vagy személyazonosító okmányt ne küldjön."],
        ["Mikor tekinthető elküldöttnek?", "A beküldés eredményét az űrlap visszajelzése mutatja. Hiba esetén őrizze meg a szöveget és próbálja újra. A sikeres visszajelzés nem hirdetésjóváhagyás, nem vásárlás és nem kiállított számla."]
      ],
      link: ["Munkát szeretnék meghirdetni", "munka-feladas.php"]
    },
    "/kontakt": {
      heading: "Így tudunk pontosabban segíteni",
      items: [
        ["Mit érdemes megadni egy hibajelzésben?", "Írja meg, melyik oldalon, melyik gomb vagy mező használatakor jelentkezett a probléma. Adja meg az eszköz és a böngésző típusát, valamint a megjelenő hiba szövegét. Képernyőkép esetén takarja ki a magánjellegű adatokat."],
        ["Fiókügyben milyen adat szükséges?", "Elég a fiókhoz tartozó e-mail-cím és a kérdés rövid leírása. Jelszavát, belépési vagy e-mailes megerősítő hivatkozását ne küldje el. A privát ügyet ne nyilvános hirdetésben vagy értékelésben intézze."],
        ["Sürgős javítást keresek: ez segélyhívó?", "A kapcsolati űrlap nem segélyhívó és nem garantál azonnali választ vagy kiszállást. Közvetlen életveszély, tűz vagy baleset esetén hívja a 112-es segélyhívót; szakipari segítségkérésre az SOS-felület szolgál."]
      ],
      link: ["SOS szakipari segítségkérés", "sos-mentoszolgalat.php"]
    },
    "/szakember-hirdetesek": {
      heading: "Hirdetés és kapcsolatfelvétel",
      items: [
        ["Mi a különbség az adatlap és a saját hirdetés között?", "A mester adatlapja a szakember bemutatkozása. A saját hirdetés egy külön szolgáltatás, termék vagy ajánlat megjelenítése. A hirdetés feladásának lehetősége a fiókban rögzített csomagjogosultságtól függ; egyik megjelenés sem helyettesíti a másikat."],
        ["Mit ellenőrizzek érdeklődés előtt?", "Olvassa el a teljes leírást, és egyeztessen a hirdetővel a pontos tartalomról, helyszínről, időpontról és díjról. A képen látható termék vagy referencia önmagában nem helyettesíti az írásos megállapodást."],
        ["Mit jelent a Próba megjelölés?", "A Próba-megjelenések az oldal működését és a megjelenés formáját szemléltetik. Nem igazolnak valódi regisztrációt, készletet vagy teljesült megrendelést; próbaadatlap alapján ne fizessen és ne várjon szolgáltatást."]
      ],
      link: ["Szakemberek keresése", "szakmesterek"]
    }
  };
  const jobs = {
    heading: "Munkafeladás lépésről lépésre",
    items: [
      ["Mit írjak a munkáról?", "Adja meg az elvégzendő feladatot, a települést, a tervezett időpontot és a szükséges szakmát. A pontos helyszínhez és a munkafeltételekhez kapcsolódó részleteket egyeztesse a kiválasztott szakemberrel."],
      ["A beküldés után azonnal nyilvános lesz?", "Nem. Az e-mailben igazolt fiókból beküldött munka először ellenőrzésre kerül. A visszajelzés a beküldés átvételét jelenti, nem nyilvános közzétételt vagy szakember vállalását."],
      ["Mit jelent az országos megjelenés?", "Az országos megjelenés a feladó külön választása; enélkül a beküldésből nem következik országos terjesztés. A kapcsolati adatok közzétételéről is külön, tudatos döntés szükséges."],
      ["Mikor jön létre megállapodás?", "A feladat részleteit, az árat, az anyagköltséget, a határidőt és a teljesítés feltételeit közvetlenül a szakemberrel kell egyeztetni. A hirdetés feladása vagy egy érdeklődés önmagában még nem munkavállalás és nem fizetés."]
    ],
    link: ["Munka feladása", "munka-feladas.php"]
  };
  const add = (tag, text, parent) => {
    const el = document.createElement(tag); el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  };
  function route() {
    let value = location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname;
    if (value.startsWith(base.pathname) && base.pathname !== "/") value = "/" + value.slice(base.pathname.length);
    return value.split("?")[0].replace(/\/$/, "") || "/";
  }
  function contentRoot() {
    const heading = document.querySelector("h1");
    if (!heading) return null;
    const main = heading.closest("main");
    if (main) return main;
    // Legacy pages can consist entirely of divs. Find their existing content
    // branch without moving React-owned elements or placing anything after footer.
    const footer = document.querySelector("footer");
    if (!footer) return null;
    let root = heading;
    while (root.parentElement && !root.parentElement.contains(footer)) root = root.parentElement;
    return root === heading ? heading.parentElement : root;
  }
  function apply() {
    const current = route();
    clarifyPublicDetails(current);
    const content = data[current] || (/^\/munkaborze(?:-|$)/.test(current) ? jobs : null);
    const main = contentRoot();
    const previous = document.querySelector("[data-hu-service-guide]");
    if (previous && previous.dataset.huServiceGuide !== current) previous.remove();
    if (!content || !main || main.querySelector("[data-hu-service-guide]")) return;
    // Wait for the SPA's real route content, not the outgoing page.
    if (!main.querySelector("h1,h2")) return;
    const section = document.createElement("section");
    section.dataset.huServiceGuide = current;
    section.className = "hu-service-guide";
    section.setAttribute("aria-label", content.heading);
    add("h2", content.heading, section);
    for (const [question, answer] of content.items) {
      const details = document.createElement("details");
      add("summary", question, details); add("p", answer, details);
      section.appendChild(details);
    }
    const link = add("a", content.link[0], section);
    link.href = path(content.link[1]);
    const footer = main.querySelector("footer");
    if (footer) footer.before(section);
    else main.appendChild(section);
  }
  function clarifyPublicDetails(current) {
    const main = contentRoot();
    if (current === "/kontakt") {
      const form = main?.querySelector("form");
      if (form && !form.classList.contains("hu-contact-readable")) form.classList.add("hu-contact-readable");
    }
    for (const heading of document.querySelectorAll("[data-community-suggestions] h2")) {
      if (/Tegyük együtt jobbá/i.test(heading.textContent) && !heading.classList.contains("hu-community-readable")) {
        heading.classList.add("hu-community-readable");
        heading.style.setProperty("color", "#fff", "important");
        const subtitle = heading.nextElementSibling;
        if (subtitle?.tagName === "P") subtitle.style.setProperty("color", "#dbeafe", "important");
      }
    }
    if (current === "/impresszum" && main) {
      const walker = document.createTreeWalker(main, 4);
      let text;
      while ((text = walker.nextNode())) {
        if (text.nodeValue.includes("Replit, Inc.")) text.nodeValue = text.nodeValue.replace("Replit, Inc.", "Loopia – az éles weboldal tárhelye");
        if (text.nodeValue.includes("155 Constitution Dr")) text.nodeValue = "A szerződés szerinti szolgáltatói cégnév és cím hitelesítése még szükséges.";
        if (text.nodeValue.trim() === "www.replit.com") {
          text.nodeValue = "www.loopia.rs";
          text.parentElement.closest("a")?.setAttribute("href", "https://www.loopia.rs/");
        }
      }
    }
    for (const root of [main, document.querySelector("footer")].filter(Boolean)) {
      const walker = document.createTreeWalker(root, 4);
      const parents = new Set();
      let text;
      while ((text = walker.nextNode())) {
        if (text.nodeValue.includes("1111 Budapest")) parents.add(text.parentElement);
      }
      for (const parent of parents) {
        if (parent.querySelector("[data-hu-address-note]")) continue;
        const note = add("small", "Nem hitelesített mintaadat; postai kapcsolattartásra ne használja.", parent);
        note.dataset.huAddressNote = "";
        note.style.cssText = "display:block;color:#9a3412;font-size:12px;line-height:1.5;margin-top:6px";
        if (root.tagName === "FOOTER") note.style.color = "#fdba74";
      }
    }
  }
  const style = document.createElement("style");
  style.textContent = ".hu-service-guide{max-width:68rem;margin:2rem auto;padding:1.5rem;border:1px solid #cbd5e1;background:#fff;color:#172554;box-sizing:border-box}.hu-service-guide h2{font-size:1.4rem;font-weight:800;margin:0 0 1rem}.hu-service-guide details{border-top:1px solid #e2e8f0;padding:.9rem 0}.hu-service-guide summary{cursor:pointer;font-weight:700;line-height:1.5}.hu-service-guide p{color:#334155;line-height:1.8;margin:.65rem 0 0}.hu-service-guide a{display:inline-block;margin-top:1rem;color:#9a3412;font-weight:700;text-decoration:underline}.hu-service-guide summary:focus-visible,.hu-service-guide a:focus-visible{outline:3px solid #f97316;outline-offset:4px}@media(max-width:700px){.hu-service-guide{margin:1.25rem 1rem;padding:1rem}}";
  style.textContent += ".hu-contact-readable label{color:#0f172a!important}.hu-contact-readable input,.hu-contact-readable textarea{color:#0f172a!important;background:#fff!important;border-color:#64748b!important}.hu-contact-readable input::placeholder,.hu-contact-readable textarea::placeholder{color:#64748b!important;opacity:1}.hu-contact-readable input:disabled,.hu-contact-readable textarea:disabled{background:#e2e8f0!important}.hu-contact-readable [role=alert],.hu-contact-readable [role=status]{color:#9a3412}";
  document.head.appendChild(style);
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => { scheduled = false; apply(); }, 100);
  };
  new MutationObserver(schedule).observe(document.body, {childList:true,subtree:true});
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
  else schedule();
})();
