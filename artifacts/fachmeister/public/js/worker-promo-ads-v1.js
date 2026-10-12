/* Fictional, country-specific worker promotion. Does not alter worker results or React-owned parents. */
(() => {
  "use strict";

  const script = document.currentScript;
  if (!script || window.__workerPromoAdsV1) return;
  window.__workerPromoAdsV1 = true;

  const copy = {
    hu: { title: "Mutasd meg, mit tudsz", summary: "Szakemberek a saját országukban — csak szemléltető példaként.", demoLabel: "Fiktív bemutató", register: "Ingyenes regisztráció", contact: "Kapcsolat", note: "A kártyák kifejezetten fiktív, marketingcélú bemutatók; nem valódi munkakeresők, nem részei a találatoknak, és nem jelentenek munkalehetőséget. A regisztráció ingyenes, a nyilvános megjelenés külön jóváhagyáshoz kötött.", error: "A bemutatókat most nem sikerült betölteni.", retry: "Újrapróbálom" },
    ro: { title: "Arată ce știi să faci", summary: "Profesioniști din propria țară — exemple demonstrative.", demoLabel: "Exemplu fictiv", register: "Înregistrare gratuită", contact: "Contact", note: "Aceste carduri sunt exemple fictive în scop de prezentare; nu reprezintă persoane reale, nu fac parte din rezultate și nu promit locuri de muncă. Înregistrarea este gratuită, iar publicarea necesită aprobare separată.", error: "Exemplele nu au putut fi încărcate.", retry: "Încearcă din nou" },
    pl: { title: "Pokaż, co potrafisz", summary: "Fachowcy z Twojego kraju — przykłady demonstracyjne.", demoLabel: "Przykład fikcyjny", register: "Bezpłatna rejestracja", contact: "Kontakt", note: "Te karty są fikcyjnymi przykładami promocyjnymi; nie przedstawiają prawdziwych osób, nie należą do wyników wyszukiwania i nie gwarantują pracy. Rejestracja jest bezpłatna, a publikacja wymaga osobnego zatwierdzenia.", error: "Nie udało się wczytać przykładów.", retry: "Spróbuj ponownie" },
    nl: { title: "Laat zien wat je kunt", summary: "Vakmensen uit je eigen land — als demonstratievoorbeelden.", demoLabel: "Fictief voorbeeld", register: "Gratis registreren", contact: "Contact", note: "Deze kaarten zijn fictieve voorbeelden voor promotiedoeleinden; het zijn geen echte werkzoekenden, ze staan niet in de zoekresultaten en ze beloven geen werk. Registratie is gratis; openbare publicatie vereist aparte goedkeuring.", error: "De voorbeelden konden niet worden geladen.", retry: "Probeer opnieuw" },
    at: { title: "Zeigen Sie, was Sie können", summary: "Fachkräfte aus Ihrem Land — als anschauliche Beispiele.", demoLabel: "Fiktives Beispiel", register: "Kostenlos registrieren", contact: "Kontakt", note: "Diese Karten sind ausdrücklich fiktive Beispiele zu Werbezwecken; sie zeigen keine echten Arbeitssuchenden, gehören nicht zu den Suchergebnissen und versprechen keine Beschäftigung. Die Registrierung ist kostenlos; eine öffentliche Veröffentlichung erfordert eine separate Freigabe.", error: "Die Beispiele konnten nicht geladen werden.", retry: "Erneut versuchen" },
    de: { title: "Zeigen Sie, was Sie können", summary: "Fachkräfte aus Ihrem Land — als anschauliche Beispiele.", demoLabel: "Fiktives Beispiel", register: "Kostenlos registrieren", contact: "Kontakt", note: "Diese Karten sind ausdrücklich fiktive Beispiele zu Werbezwecken; sie zeigen keine echten Arbeitssuchenden, gehören nicht zu den Suchergebnissen und versprechen keine Beschäftigung. Die Registrierung ist kostenlos; eine öffentliche Veröffentlichung erfordert eine separate Freigabe.", error: "Die Beispiele konnten nicht geladen werden.", retry: "Erneut versuchen" },
    hr: { title: "Pokažite što znate", summary: "Stručnjaci iz vaše zemlje — kao ogledni primjeri.", demoLabel: "Fiktivni primjer", register: "Besplatna registracija", contact: "Kontakt", note: "Ove su kartice izričito fiktivni primjeri za promociju; ne prikazuju stvarne osobe, nisu dio rezultata pretraživanja i ne jamče zaposlenje. Registracija je besplatna, a javna objava zahtijeva zasebno odobrenje.", error: "Primjere trenutačno nije moguće učitati.", retry: "Pokušajte ponovno" },
    rs: { title: "Pokažite šta znate", summary: "Stručnjaci iz vaše zemlje — kao ogledni primeri.", demoLabel: "Fiktivni primer", register: "Besplatna registracija", contact: "Kontakt", note: "Ove kartice su izričito fiktivni primeri za promociju; ne prikazuju stvarne osobe, nisu deo rezultata pretrage i ne garantuju zaposlenje. Registracija je besplatna, a javna objava zahteva posebno odobrenje.", error: "Primeri trenutno ne mogu da se učitaju.", retry: "Pokušajte ponovo" },
    rsCyr: { title: "Покажите шта знате", summary: "Стручњаци из ваше земље — као огледни примери.", demoLabel: "Фиктивни пример", register: "Бесплатна регистрација", contact: "Контакт", note: "Ове картице су изричито фиктивни примери за промоцију; не приказују стварне особе, нису део резултата претраге и не гарантују запослење. Регистрација је бесплатна, а јавна објава захтева посебно одобрење.", error: "Примери тренутно не могу да се учитају.", retry: "Покушајте поново" },
    si: { title: "Pokažite, kaj znate", summary: "Strokovnjaki iz vaše države — kot nazorni primeri.", demoLabel: "Izmišljen primer", register: "Brezplačna registracija", contact: "Kontakt", note: "Te kartice so izrecno izmišljeni promocijski primeri; ne predstavljajo resničnih oseb, niso del rezultatov iskanja in ne zagotavljajo zaposlitve. Registracija je brezplačna, javna objava pa zahteva ločeno odobritev.", error: "Primerov trenutno ni mogoče naložiti.", retry: "Poskusite znova" },
    ba: { title: "Pokažite šta znate", summary: "Stručnjaci iz vaše zemlje — kao ogledni primjeri.", demoLabel: "Fiktivni primjer", register: "Besplatna registracija", contact: "Kontakt", note: "Ove kartice su izričito fiktivni primjeri za promociju; ne prikazuju stvarne osobe, nisu dio rezultata pretrage i ne garantuju zaposlenje. Registracija je besplatna, a javna objava zahtijeva posebno odobrenje.", error: "Primjere trenutno nije moguće učitati.", retry: "Pokušajte ponovo" },
    me: { title: "Pokažite šta znate", summary: "Stručnjaci iz vaše zemlje — kao ogledni primjeri.", demoLabel: "Fiktivni primjer", register: "Besplatna registracija", contact: "Kontakt", note: "Ove kartice su izričito fiktivni primjeri za promociju; ne prikazuju stvarne osobe, nisu dio rezultata pretrage i ne garantuju zaposlenje. Registracija je besplatna, a javna objava zahtijeva posebno odobrenje.", error: "Primjere trenutno nije moguće učitati.", retry: "Pokušajte ponovo" },
    mk: { title: "Покажете што знаете", summary: "Стручњаци од вашата земја — како илустративни примери.", demoLabel: "Фиктивен пример", register: "Бесплатна регистрација", contact: "Контакт", note: "Овие картички се изрично фиктивни промотивни примери; не прикажуваат вистински лица, не се дел од резултатите од пребарувањето и не гарантираат вработување. Регистрацијата е бесплатна, а јавната објава бара посебно одобрување.", error: "Примерите не можеа да се вчитаат.", retry: "Обидете се повторно" }
  };

  const routeAliases = {
    hu: ["munkat-keresok"], ro: ["caut-loc-de-munca", "caut-de-lucru", "persoane-in-cautarea-unui-loc-de-munca"],
    pl: ["szukam-pracy"], nl: ["werkzoekenden"], at: ["arbeitssuchende"], de: ["arbeitssuchende"],
    si: ["iscem-delo"], hr: ["trazim-posao"], ba: ["trazim-posao"], rs: ["trazim-posao"],
    me: ["trazim-posao"], mk: ["baram-rabota"]
  };
  const hostLocale = {
    "szakmester.hu": "hu", "masterbun.ro": "ro", "dobrymistrz.pl": "pl",
    "werkbijons.eu": "nl", "fachmeister.eu": "de"
  };
  const aliases = {
    hu: "hu", ro: "ro", pl: "pl", nl: "nl", at: "at", austria: "at", de: "de", germany: "de",
    hr: "hr", hrv: "hr",
    hrvatska: "hr", ats: "hr", ka: "hr", rs: "rs", srbija: "rs", si: "si", slovenija: "si",
    ba: "ba", bosna: "ba", bosnia: "ba", me: "me", "crna-gora": "me", crnagora: "me",
    mk: "mk", makedonija: "mk", rscyr: "rs", "rs-lat": "rs", "sr-cyrl": "rs", "sr-latn": "rs"
  };
  const path = () => (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0];
  const segments = () => path().split("/").filter(Boolean).map((part) => decodeURIComponent(part).toLowerCase());
  function market() {
    const parts = segments();
    const hostname = location.hostname.toLowerCase().replace(/^www\./, "");
    const artifact = new URL(script.src).pathname.split("/").filter(Boolean)[0];
    let country = hostLocale[hostname] || ({szakmester:"hu",masterbun:"ro",dobrymistrz:"pl",werkbijons:"nl",fachmeister:"at",mojmajstor:"hr"})[artifact];
    if (hostname === "mojmajstor.eu" || hostname.endsWith(".mojmajstor.eu") || artifact==="mojmajstor") {
      country = parts.map((part) => aliases[part]).find(Boolean) || "hr";
    } else if (hostname === "fachmeister.eu" || hostname.endsWith(".fachmeister.eu") || artifact==="fachmeister") {
      country = parts[0] === "at" ? "at" : parts[0] === "de" ? "de" : "at";
    }
    if (!country) country = parts.map((part) => aliases[part]).find(Boolean);
    if (country === "rs" && (/[?&]script=cyr(?:&|$)/i.test(location.hash + location.search) ||
        /(?:sr-cyrl|cyr)/i.test(location.hash + location.search) ||
        document.documentElement.lang.toLowerCase().includes("cyrl"))) return "rsCyr";
    return country || null;
  }
  function isWorkerRoute(country) {
    const last = segments().at(-1);
    return Boolean(country && routeAliases[country === "rsCyr" ? "rs" : country]?.includes(last));
  }
  function urlFor(relative) {
    return new URL(relative, script.src);
  }
  function stylesheet() {
    if (document.querySelector('link[data-worker-promo-ads-style]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
     link.href = urlFor("../css/worker-promo-ads-v1.css?v=3").href;
    link.dataset.workerPromoAdsStyle = "";
    document.head.append(link);
  }
  function safeHref(value) {
    try {
      const url = new URL(value, location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (_) { return null; }
  }
  let dataPromise;
  function fetchData() {
    if (dataPromise) return dataPromise;
    const sources = [
      urlFor("../data/worker-promo-ads.json?v=3")
    ];
    dataPromise = (async () => {
      for (const source of sources) {
        try {
          const response = await fetch(source.href, { credentials: "same-origin", cache: "no-cache" });
          if (!response.ok) continue;
          const data = await response.json();
          if (data?.version === 2 && Array.isArray(data.records) && data.locales && data.professions && data.roles) return data;
        } catch (_) { /* Try the alternate artifact-base-aware location. */ }
      }
      throw new Error("worker promo data unavailable");
    })();
    return dataPromise;
  }
  function sectionShell(locale, ui) {
    const section = document.createElement("section");
    section.className = "worker-promo";
    section.dataset.workerPromoAds = "";
    section.dataset.locale = locale;
    section.setAttribute("aria-labelledby", "worker-promo-title");
    const head = document.createElement("header");
    head.className = "worker-promo__head";
    const intro = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "worker-promo__eyebrow";
    eyebrow.textContent = ui.demoLabel;
    const title = document.createElement("h2");
    title.className = "worker-promo__title";
    title.id = "worker-promo-title";
    title.textContent = ui.title;
    const summary = document.createElement("p");
    summary.className = "worker-promo__summary";
    summary.textContent = ui.summary;
    intro.append(eyebrow, title, summary);
    const disclosure = document.createElement("p");
    disclosure.className = "worker-promo__disclosure";
    disclosure.textContent = ui.note;
    head.append(intro, disclosure);
    section.append(head);
    return section;
  }
  function render(locale) {
    const root = document.querySelector("main.worker-search, main.worker-live, main[data-worker-search-page], .worker-live.job-live, .country-page main") || document.querySelector("main,[role='main'],#root");
    if (!root) return;
    const ui = copy[locale] || copy.hu;
    const section = sectionShell(locale, ui);
    section.dataset.country = locale;
    const loading = document.createElement("div");
    loading.className = "worker-promo__loading";
    loading.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 3; i += 1) {
      const block = document.createElement("span");
      block.className = "worker-promo__skeleton";
      loading.append(block);
    }
    section.append(loading);

    const hero = root.querySelector(".worker-search__hero, .job-live__hero, header");
    if (hero) hero.after(section);
    else root.prepend(section);

    fetchData().then((data) => {
      if (!section.isConnected || !isWorkerRoute(locale)) return;
      const localized=data.locales[locale];
      if(!localized||!localized.title||!localized.demoLabel||!localized.note)throw new Error("Missing localized promotion copy");
      section.querySelector(".worker-promo__title").textContent=localized.title;
      section.querySelector(".worker-promo__summary").textContent=localized.summary;
      section.querySelector(".worker-promo__eyebrow").textContent=localized.demoLabel;
      section.querySelector(".worker-promo__disclosure").textContent=localized.note;
      const rows = internationalRows(data,locale);
      loading.remove();
      if (!rows.length) {
        showError(section, ui);
        return;
      }
      const grid = document.createElement("div");
      grid.className = "worker-promo__grid";
      const toolbar=document.createElement("div");
      toolbar.className="worker-promo__toolbar";
      const label=document.createElement("label");
      label.textContent=localized.countryLabel+" ";
      const select=document.createElement("select");
      select.setAttribute("aria-label",localized.countryLabel);
      const all=document.createElement("option");all.value="";all.textContent=localized.allCountries;select.append(all);
      for(const country of new Set(rows.map(r=>r.country))){const option=document.createElement("option");option.value=country;option.textContent=localized.countryNames[country];select.append(option);}
      label.append(select);toolbar.append(label);
      const count=document.createElement("p");count.className="worker-promo__demo-count";count.setAttribute("aria-live","polite");
      const more=document.createElement("button");more.type="button";more.className="worker-promo__more";more.textContent=localized.more;
      let visible=12;
      function draw(){
        const chosen=select.value?rows.filter(r=>r.country===select.value):rows;
        grid.replaceChildren(...chosen.slice(0,visible).map(r=>makeCard(r,localized)));
        count.textContent=`${localized.demoLabel}: ${Math.min(visible,chosen.length)} / ${chosen.length}`;
        more.hidden=visible>=chosen.length;
      }
      select.addEventListener("change",()=>{visible=12;draw();});
      more.addEventListener("click",()=>{visible+=12;draw();});
      section.append(toolbar,count);
      section.append(grid);
      section.append(more);
      draw();
    }).catch(() => {
      if (section.isConnected) showError(section, ui);
    });
  }
  function internationalRows(data,locale) {
    const ui=data.locales[locale],own=locale==="rsCyr"?"rs":locale;
    const candidates=data.records.filter(r=>r&&r.status==="demo"&&r.source==="platform-marketing"&&r.isFictional===true&&
      (r.country!=="rs"||r.script===(locale==="rsCyr"?"cyr":"lat")));
    const origins=[...new Set(candidates.map(r=>r.country))].sort((a,b)=>Number(b===own)-Number(a===own));
    const rows=[];
    for(let round=0;round<10;round++)origins.forEach((country,index)=>{
      const original=candidates.filter(r=>r.country===country)[(round+index)%10];
      if(!original)return;
      const profession=data.professions[locale][data.roles.indexOf(original.roleKey)];
      const city=ui.cityNames[country],countryName=ui.countryNames[country];
      if(!profession||!city||!countryName)throw Error("Missing country display translation");
      rows.push({...original,profession,city,countryName,headline:ui.headline,body:ui.body,
        imageUrl:original.imageUrl.startsWith("/")?`https://www.${original.domain}${original.imageUrl}`:original.imageUrl,
        imageAlt:`${ui.imageAlt}: ${original.displayName}, ${profession}, ${city}, ${countryName}; ${original.domain}`});
    });
    if(origins.length!==12||rows.length!==120)throw Error("Incomplete international demo catalogue");
    return rows;
  }
  function makeCard(record, ui) {
    const card = document.createElement("article");
    card.className = "worker-promo__card";
    card.dataset.originCountry=record.country;
    const origin=document.createElement("div");origin.className="worker-promo__origin";
    const caption=document.createElement("span");caption.textContent=ui.countryLabel;
    const country=document.createElement("strong");country.textContent=record.countryName;
    const city=document.createElement("span");city.className="worker-promo__residence";city.textContent=`${ui.residenceLabel}: ${record.city}`;
    origin.append(caption,country,city);
    const portrait = document.createElement("div");
    portrait.className = "worker-promo__portrait";
    const image = document.createElement("img");
    const base = new URL(script.src).pathname.split("/js/")[0];
    image.src = safeHref(record.imageUrl?.startsWith("/") ? base+record.imageUrl : record.imageUrl) || "";
    image.alt = record.imageAlt || ui.demoLabel;
    image.loading = "lazy";
    image.decoding = "async";
    portrait.append(image);
    const badge = document.createElement("span");
    badge.className = "worker-promo__badge";
    badge.textContent = ui.demoLabel;
    portrait.append(badge);

    const content = document.createElement("div");
    content.className = "worker-promo__content";
    const name = document.createElement("h3");
    name.className = "worker-promo__name";
    name.textContent = record.displayName || record.profession || "";
    const work = document.createElement("p");
    work.className = "worker-promo__profession";
    work.textContent = [record.profession, record.city, record.countryName].filter(Boolean).join(" · ");
    const headline = document.createElement("p");
    headline.className = "worker-promo__headline";
    headline.textContent = record.headline || "";
    const body = document.createElement("p");
    body.className = "worker-promo__body";
    body.textContent = record.body || "";
    content.append(name, work, headline, body);

    const actions = document.createElement("div");
    actions.className = "worker-promo__actions";
    const registerHref = safeHref(record.registrationUrl);
    if (registerHref) {
      const register = document.createElement("a");
      register.className = "worker-promo__register";
      register.href = registerHref;
      register.textContent = ui.register;
      actions.append(register);
    }
    const domain = String(record.domain || "").replace(/^https?:\/\//i, "").split("/")[0].replace(/^www\./i, "");
    const suppliedEmail = String(record.email || "");
    const email = /^info@[^@\s]+\.[^@\s]+$/i.test(suppliedEmail)
      ? suppliedEmail : (domain && /^[a-z0-9.-]+$/i.test(domain) ? `info@${domain}` : "info@szakmester.hu");
    const contact = document.createElement("a");
    contact.className = "worker-promo__contact";
    contact.href = `mailto:${email}`;
    contact.textContent = `${record.domain} · ${email}`;
    actions.append(contact);
    card.append(origin,portrait, content, actions);
    return card;
  }
  function showError(section, ui) {
    const state = document.createElement("div");
    state.className = "worker-promo__error";
    const message = document.createElement("p");
    message.textContent = ui.error;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = ui.retry;
    retry.addEventListener("click", () => {
      dataPromise = null;
      section.remove();
      const country = market();
      if (country && isWorkerRoute(country)) render(country);
    });
    state.append(message, retry);
    section.append(state);
  }
  let scheduled = false;
  function scan() {
    scheduled = false;
    const country = market();
    const current = document.querySelector("section[data-worker-promo-ads]");
    if (!country || !isWorkerRoute(country)) {
      if (current) current.remove();
      return;
    }
    if (current && current.dataset.country !== country) current.remove();
    if (!document.querySelector("section[data-worker-promo-ads]")) {
      stylesheet();
      render(country);
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
  }
  const observerRoot = document.getElementById("root") || document.body;
  if (observerRoot) new MutationObserver(schedule).observe(observerRoot, { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule, { once: true });
  else schedule();
})();
