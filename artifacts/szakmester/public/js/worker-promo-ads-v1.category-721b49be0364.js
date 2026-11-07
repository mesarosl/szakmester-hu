/* Fictional, country-specific worker promotion. Does not alter worker results or React-owned parents. */
(() => {
  "use strict";

  const script = document.currentScript;
  if (!script || window.__workerPromoAdsV1) return;
  window.__workerPromoAdsV1 = true;

  // Standalone native worker pages can load this rail without platform-shell.
  // Give them the same genuine approved-profile search, separately from these demos.
  if (!window.__publicMemberParityV1 && !document.querySelector('script[src*="public-member-parity.js"]')) {
    const root = new URL("../", script.src);
    if (!document.querySelector("[data-public-member-parity-css]")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("css/public-member-parity.css?v=20261013-members-4", root).href;
      link.dataset.publicMemberParityCss = "";
      document.head.append(link);
    }
    const memberScript = document.createElement("script");
    memberScript.src = new URL("js/public-member-parity.js?v=f19d35526ea3", root).href;
    memberScript.defer = true;
    document.head.append(memberScript);
  }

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
    hu: ["allasborze-allashirdetesek-allas-kereses"], ro: ["caut-loc-de-munca", "caut-de-lucru", "persoane-in-cautarea-unui-loc-de-munca"],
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
  const path = () => (window.__HU_COPY_LOCATION__.hash.startsWith("#/") ? window.__HU_COPY_LOCATION__.hash.slice(1) : window.__HU_COPY_LOCATION__.pathname).split("?")[0];
  const segments = () => path().split("/").filter(Boolean).map((part) => decodeURIComponent(part).toLowerCase());
  function market() {
    const parts = segments();
    const hostname = window.__HU_COPY_LOCATION__.hostname.toLowerCase().replace(/^www\./, "");
    const artifact = new URL(script.src).pathname.split("/").filter(Boolean)[0];
    let country = hostLocale[hostname] || ({szakmester:"hu",masterbun:"ro",dobrymistrz:"pl",werkbijons:"nl",fachmeister:"at",mojmajstor:"hr"})[artifact];
    if (hostname === "mojmajstor.eu" || hostname.endsWith(".mojmajstor.eu") || artifact==="mojmajstor") {
      country = parts.map((part) => aliases[part]).find(Boolean) || "hr";
    } else if (hostname === "fachmeister.eu" || hostname.endsWith(".fachmeister.eu") || artifact==="fachmeister") {
      country = parts[0] === "at" ? "at" : parts[0] === "de" ? "de" : "at";
    }
    if (!country) country = parts.map((part) => aliases[part]).find(Boolean);
    if (country === "rs" && (/[?&]script=cyr(?:&|$)/i.test(window.__HU_COPY_LOCATION__.hash + window.__HU_COPY_LOCATION__.search) ||
        /(?:sr-cyrl|cyr)/i.test(window.__HU_COPY_LOCATION__.hash + window.__HU_COPY_LOCATION__.search) ||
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
  const profileLocale = {
    hu: "hu", ro: "ro", pl: "pl", nl: "nl", at: "de", de: "de",
    hr: "hr", si: "sl", ba: "bs", rs: "sr", rsCyr: "sr-Cyrl", me: "cnr", mk: "mk"
  };
  function stylesheet() {
    if (document.querySelector('link[data-worker-promo-ads-style]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
     link.href = urlFor("../css/worker-promo-ads-v1.css?v=4ffc976c11f2").href;
    link.dataset.workerPromoAdsStyle = "";
    document.head.append(link);
  }
  function safeHref(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, window.__HU_COPY_LOCATION__.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (_) { return null; }
  }
  let dataPromise;
  function fetchData() {
    if (dataPromise) return dataPromise;
    const sources = [
      urlFor("../data/worker-promo-ads.json?v=4")
    ];
    dataPromise = (async () => {
      for (const source of sources) {
        try {
          const response = await fetch(source.href, { credentials: "same-origin", cache: "no-cache" });
          if (!response.ok) continue;
          const data = await response.json();
          if (Array.isArray(data.records)) { data.records = data.records.filter(r => r?.isTest !== true && r?.isFictional !== true && r?.status !== 'demo'); data.live = true; delete data.anonymousExample; }
           if (data?.version === 3 && Array.isArray(data.records) && data.locales && data.professions && data.roles &&
              Array.isArray(data.categories) && (data.live === true || data.anonymousExample)) {
            const translations = await fetch(urlFor("../data/advertiser-details-locales.json").href, {
              credentials: "same-origin", cache: "no-cache"
            });
            if (!translations.ok) throw new Error("profile translations unavailable");
            data.profileCopy = await translations.json();
            return data;
          }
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
    const ui = copy[locale];
    if (!ui) return;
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

    // Keep native hero/search as the first live experience. Promotions are
    // appended after the complete worker search module, never used as its
    // replacement or prepended ahead of it.
    const search = root.querySelector(
      ":scope > .worker-search__body, .worker-search__body, [data-worker-search-results], " +
      ".worker-search__panel, .job-live__panel, [data-worker-search]"
    );
    const hero = root.querySelector(".worker-search__hero, .job-live__hero, header");
    if (search) search.after(section);
    else if (hero) hero.after(section);
    else root.append(section);

    fetchData().then((data) => {
      if (!section.isConnected || !isWorkerRoute(locale)) return;
      const localized=data.locales[locale];
      if(!localized||!localized.title||!localized.demoLabel||!localized.note||!localized.details)throw new Error("Missing localized promotion copy");
      section.querySelector(".worker-promo__title").textContent=localized.title;
      section.querySelector(".worker-promo__summary").textContent=localized.summary;
      section.querySelector(".worker-promo__eyebrow").textContent=localized.demoLabel;
      section.querySelector(".worker-promo__disclosure").textContent=localized.note;
      const profileCopy = data.profileCopy[profileLocale[locale]];
      if (!profileCopy) throw new Error("Missing localized profile detail labels");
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
      const countryLabel=document.createElement("label");
      countryLabel.className="worker-promo__filter";
      countryLabel.append(document.createTextNode(localized.countryLabel));
      const countrySelect=document.createElement("select");
      countrySelect.setAttribute("aria-label",localized.countryLabel);
      const allCountries=document.createElement("option");allCountries.value="";allCountries.textContent=localized.allCountries;countrySelect.append(allCountries);
      for(const country of new Set(rows.map(r=>r.country))){const option=document.createElement("option");option.value=country;option.textContent=localized.countryNames[country];countrySelect.append(option);}
      countryLabel.append(countrySelect);
      const categoryLabel=document.createElement("label");
      categoryLabel.className="worker-promo__filter";
      categoryLabel.append(document.createTextNode(localized.details.categoryFilter));
      const categorySelect=document.createElement("select");
      categorySelect.setAttribute("aria-label",localized.details.categoryFilter);
      const allCategories=document.createElement("option");allCategories.value="";allCategories.textContent=localized.details.allCategories;categorySelect.append(allCategories);
      for(const category of data.categories){
        const option=document.createElement("option");
        option.value=String(category.id);
        option.textContent=category.names?.[categoryLocale(locale)]||"";
        if(!option.textContent)throw new Error("Missing localized category name");
        categorySelect.append(option);
      }
      categoryLabel.append(categorySelect);
      const modeGroup=document.createElement("fieldset");
      modeGroup.className="worker-promo__filter-mode";
      const modeLegend=document.createElement("legend");
      modeLegend.textContent=localized.details.categoryFilter;
      modeGroup.append(modeLegend);
      for(const [value,text] of [["experience",localized.details.filterExperience],["desired",localized.details.filterDesired]]){
        const modeLabel=document.createElement("label");
        const radio=document.createElement("input");
        radio.type="radio";radio.name=`worker-promo-mode-${locale}`;radio.value=value;radio.checked=value==="experience";
        modeLabel.append(radio,document.createTextNode(text));modeGroup.append(modeLabel);
      }
      toolbar.append(countryLabel,categoryLabel,modeGroup);
      const count=document.createElement("p");count.className="worker-promo__demo-count";count.setAttribute("aria-live","polite");
      const more=document.createElement("button");more.type="button";more.className="worker-promo__more";more.textContent=localized.more;
      let visible=12;
      const resultMessage=document.createElement("p");
      resultMessage.className="worker-promo__empty";
      resultMessage.hidden=true;
      resultMessage.setAttribute("role","status");
      function draw(){
        const mode=modeGroup.querySelector(`input[name="worker-promo-mode-${locale}"]:checked`)?.value||"experience";
        const categoryId=Number(categorySelect.value);
        const chosen=rows.filter(record=>{
          if(countrySelect.value&&record.country!==countrySelect.value)return false;
          if(!categoryId)return true;
          const ids=mode==="desired"?record.desiredCategoryIds:record.experienceCategoryIds;
          return Array.isArray(ids)&&ids.includes(categoryId);
        });
        grid.replaceChildren(...chosen.slice(0,visible).map(r=>makeCard(r,localized,profileCopy,data.categories,registrationFor(data,locale),locale)));
        count.textContent=`${localized.demoLabel}: ${Math.min(visible,chosen.length)} / ${chosen.length}`;
        resultMessage.textContent=localized.details.emptyResult;
        resultMessage.hidden=chosen.length>0;
        more.hidden=visible>=chosen.length;
      }
      countrySelect.addEventListener("change",()=>{visible=12;draw();});
      categorySelect.addEventListener("change",()=>{visible=12;draw();});
      modeGroup.addEventListener("change",()=>{visible=12;draw();});
      more.addEventListener("click",()=>{visible+=12;draw();});
      section.append(toolbar,count,resultMessage);
      section.append(grid);
      section.append(more);
      draw();
    }).catch(() => {
      if (section.isConnected) {
        loading.remove();
        showError(section, ui);
      }
    });
  }
  function internationalRows(data,locale) {
    if (data.live === true) return [];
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
    const example=data.anonymousExample;
    if(example.id!=="PROMO-ANONYMOUS-38"||example.age!==38||example.country!=="hu"||example.isAnonymous38Demo!==true||
       example.imageUrl||example.imageFile||example.portrait||example.status!=="demo"||example.isFictional!==true) {
      throw Error("Invalid anonymous promotional example");
    }
    const anonymous={
      ...example,displayName:ui.details.anonymousLabel,city:ui.cityNames.hu,countryName:ui.countryNames.hu,
      headline:ui.details.anonymousTitle,body:ui.details.anonymousBody,imageUrl:"",imageAlt:"",
      profession:"",isAnonymousDemo:true,registrationUrl:registrationFor(data,locale)
    };
    if(!anonymous.city||!anonymous.countryName)throw Error("Missing anonymous example translation");
    return [anonymous,...rows];
  }
  function categoryLocale(locale) {
    return ({at:"de",de:"de",rs:"sr-Latn",rsCyr:"sr-Cyrl",si:"sl",ba:"bs"})[locale]||locale;
  }
  function registrationFor(data,locale) {
    const country=locale==="rsCyr"?"rs":locale;
    const script=locale==="rsCyr"?"cyr":"lat";
    const record=data.records.find(item=>item.country===country&&(country!=="rs"||item.script===script)&&item.registrationUrl);
    return safeHref(record?.registrationUrl)||(country==="hu"?"/registration.php?country=hu&role=worker":null);
  }
  function categoryNames(ids,categories,locale) {
    const selected=new Set(Array.isArray(ids)?ids:[]);
    return categories.filter(category=>selected.has(category.id)).map(category=>{
      const name=category.names?.[categoryLocale(locale)];
      if(!name)throw Error("Missing localized category name");
      return name;
    });
  }
  // Font Awesome brand marks from the project's existing react-icons package.
  function workerContactIcon(kind) {
    const paths = {
      whatsapp: ["0 0 448 512", "M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"],
      viber: ["0 0 512 512", "M444 49.9C431.3 38.2 379.9.9 265.3.4c0 0-135.1-8.1-200.9 52.3C27.8 89.3 14.9 143 13.5 209.5c-1.4 66.5-3.1 191.1 117 224.9h.1l-.1 51.6s-.8 20.9 13 25.1c16.6 5.2 26.4-10.7 42.3-27.8 8.7-9.4 20.7-23.2 29.8-33.7 82.2 6.9 145.3-8.9 152.5-11.2 16.6-5.4 110.5-17.4 125.7-142 15.8-128.6-7.6-209.8-49.8-246.5zM457.9 287c-12.9 104-89 110.6-103 115.1-6 1.9-61.5 15.7-131.2 11.2 0 0-52 62.7-68.2 79-5.3 5.3-11.1 4.8-11-5.7 0-6.9.4-85.7.4-85.7-.1 0-.1 0 0 0-101.8-28.2-95.8-134.3-94.7-189.8 1.1-55.5 11.6-101 42.6-131.6 55.7-50.5 170.4-43 170.4-43 96.9.4 143.3 29.6 154.1 39.4 35.7 30.6 53.9 103.8 40.6 211.1zm-139-80.8c.4 8.6-12.5 9.2-12.9.6-1.1-22-11.4-32.7-32.6-33.9-8.6-.5-7.8-13.4.7-12.9 27.9 1.5 43.4 17.5 44.8 46.2zm20.3 11.3c1-42.4-25.5-75.6-75.8-79.3-8.5-.6-7.6-13.5.9-12.9 58 4.2 88.9 44.1 87.8 92.5-.1 8.6-13.1 8.2-12.9-.3zm47 13.4c.1 8.6-12.9 8.7-12.9.1-.6-81.5-54.9-125.9-120.8-126.4-8.5-.1-8.5-12.9 0-12.9 73.7.5 133 51.4 133.7 139.2zM374.9 329v.2c-10.8 19-31 40-51.8 33.3l-.2-.3c-21.1-5.9-70.8-31.5-102.2-56.5-16.2-12.8-31-27.9-42.4-42.4-10.3-12.9-20.7-28.2-30.8-46.6-21.3-38.5-26-55.7-26-55.7-6.7-20.8 14.2-41 33.3-51.8h.2c9.2-4.8 18-3.2 23.9 3.9 0 0 12.4 14.8 17.7 22.1 5 6.8 11.7 17.7 15.2 23.8 6.1 10.9 2.3 22-3.7 26.6l-12 9.6c-6.1 4.9-5.3 14-5.3 14s17.8 67.3 84.3 84.3c0 0 9.1.8 14-5.3l9.6-12c4.6-6 15.7-9.8 26.6-3.7 14.7 8.3 33.4 21.2 45.8 32.9 7 5.7 8.6 14.4 3.8 23.6z"],
      email: ["0 0 512 512", "M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V400c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.6c0-5 5.7-7.8 9.7-4.7 22.4 17.4 52.1 39.5 154.1 113.6 21.1 15.4 56.7 47.8 92.2 47.6 35.7.3 72-32.8 92.3-47.6 102-74.1 131.6-96.3 154-113.7zM256 320c23.2.4 56.6-29.2 73.4-41.4 132.7-96.3 142.8-104.7 173.4-128.7 5.8-4.5 9.2-11.5 9.2-18.9v-19c0-26.5-21.5-48-48-48H48C21.5 64 0 85.5 0 112v19c0 7.4 3.4 14.3 9.2 18.9 30.6 23.9 40.7 32.4 173.4 128.7 16.8 12.2 50.2 41.8 73.4 41.4z"]
    };
    const icon=document.createElement("span");
    icon.className=`worker-contact__icon worker-contact__icon--${kind}`;
    icon.setAttribute("aria-hidden","true");
    const [viewBox,d]=paths[kind];
    icon.innerHTML=`<svg viewBox="${viewBox}" focusable="false" aria-hidden="true" fill="currentColor"><path d="${d}"></path></svg>`;
    return icon;
  }
  function workerContactHref(kind,value) {
    if(typeof value!=="string")return "";
    const text=value.trim();
    if(kind==="email")return /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(text)?`mailto:${encodeURIComponent(text).replace(/%40/g,"@")}`:"";
    const number=text.replace(/[ ().-]/g,"").replace(/^00/,"+");
    if(!/^\+[1-9][0-9]{6,14}$/.test(number))return "";
    return kind==="whatsapp"?`https://wa.me/${number.slice(1)}`:kind==="viber"?`viber://chat?number=${encodeURIComponent(number)}`:"";
  }
  function appendPublicWorkerContacts(container,contacts,optional="Nincs nyilvánosan megadva") {
    const bar=document.createElement("div");bar.className="worker-contact-links";
    for(const [kind,label]of [["whatsapp","WhatsApp"],["viber","Viber"],["email","E-mail"]]){
      const href=workerContactHref(kind,contacts[kind]);
      const item=document.createElement(href?"a":"span");
      item.className=`worker-contact-link worker-contact-link--${kind}`;
      item.dataset.workerContact=kind;
      if(href){item.href=href;item.title=contacts[kind];}
      else {item.setAttribute("aria-disabled","true");item.title=optional;}
      item.append(workerContactIcon(kind),document.createTextNode(label));
      bar.append(item);
    }
    container.append(bar);
    return bar;
  }
  function appendWorkerDesiredWork(container,names,description="") {
    const block=document.createElement("div");block.className="worker-desired-work";
    const title=document.createElement("strong");title.textContent="Milyen munkát keres?";
    const value=document.createElement("p");
    value.textContent=Array.isArray(names)&&names.length?names.join(" · "):"A keresett munkakör nincs megadva.";
    block.append(title,value);
    if(typeof description==="string"&&description.trim()){
      const ownText=document.createElement("p");ownText.className="worker-desired-work__description";ownText.textContent=description.trim();block.append(ownText);
    }
    container.append(block);
    return block;
  }
  window.HuWorkerAdFields={appendContacts:appendPublicWorkerContacts,appendWork:appendWorkerDesiredWork};
  function appendLabeledValue(container,label,value,contactKind) {
    const row=document.createElement("div");
    row.className="worker-promo__detail-row";
    const term=document.createElement("dt");
    if(contactKind)term.append(workerContactIcon(contactKind),document.createTextNode(label));
    else term.textContent=label;
    const description=document.createElement("dd");description.textContent=value;
    const href=contactKind?workerContactHref(contactKind,value):"";
    if(href){description.textContent="";const link=document.createElement("a");link.href=href;link.textContent=value;description.append(link);}
    row.append(term,description);container.append(row);
  }
  function makeCard(record, ui, profileCopy, categories, registerHref, locale) {
    const card = document.createElement("article");
    card.className = "worker-promo__card";
    card.dataset.originCountry=record.country;
    if(record.isAnonymousDemo)card.classList.add("worker-promo__card--anonymous");
    const origin=document.createElement("div");origin.className="worker-promo__origin";
    const caption=document.createElement("span");caption.textContent=ui.countryLabel;
    const country=document.createElement("strong");country.textContent=record.countryName;
    const city=document.createElement("span");city.className="worker-promo__residence";city.textContent=`${ui.residenceLabel}: ${record.city}`;
    origin.append(caption,country,city);
    if(record.isAnonymousDemo){
      const anon=document.createElement("span");anon.className="worker-promo__anonymous-label";
      anon.textContent=ui.details.anonymousLabel;origin.append(anon);
    }
    const portrait = document.createElement("div");
    portrait.className = "worker-promo__portrait";
    if(record.isAnonymousDemo){
      portrait.classList.add("worker-promo__portrait--anonymous");
      const mark=document.createElement("span");mark.className="worker-promo__anonymous-mark";mark.setAttribute("aria-hidden","true");
      portrait.append(mark);
    }else{
      const image = document.createElement("img");
      const base = new URL(script.src).pathname.split("/js/")[0];
      image.src = safeHref(record.imageUrl?.startsWith("/") ? base+record.imageUrl : record.imageUrl) || "";
      image.alt = record.imageAlt || ui.demoLabel;
      image.loading = "lazy";image.decoding = "async";
      portrait.append(image);
    }
    const badge = document.createElement("span");
    badge.className = "worker-promo__badge";
    badge.textContent = ui.demoLabel;
    portrait.append(badge);

    const content = document.createElement("div");
    content.className = "worker-promo__content";
    const name = document.createElement("h3");
    name.className = "worker-promo__name";
    name.textContent = record.isAnonymousDemo ? `${record.displayName}, ${record.age} ${ui.details.ageLabel}` : record.displayName || record.profession || "";
    const work = document.createElement("p");
    work.className = "worker-promo__profession";
    work.textContent = [record.profession, record.city, record.countryName].filter(Boolean).join(" · ");
    const headline = document.createElement("p");
    headline.className = "worker-promo__headline";
    headline.textContent = record.headline || "";
    const body = document.createElement("p");
    body.className = "worker-promo__body";
    body.textContent = record.body || "";
    const age=document.createElement("p");
    age.className="worker-promo__age";
    age.textContent=`${record.age} ${ui.details.ageLabel}`;
    const categorySummary=document.createElement("div");
    categorySummary.className="worker-promo__category-summary";
    const experience=document.createElement("p");
    experience.textContent=`${ui.details.experienceLabel}: ${categoryNames(record.experienceCategoryIds,categories,locale).join(", ")}`;
    const desired=document.createElement("p");
    desired.textContent=`${ui.details.desiredLabel}: ${categoryNames(record.desiredCategoryIds,categories,locale).join(", ")}`;
    categorySummary.append(experience,desired);
    content.append(name,work,age,headline,body,categorySummary);
    if(locale==="hu"){
      appendWorkerDesiredWork(content,categoryNames(record.desiredCategoryIds,categories,locale),record.desiredWorkDescription||"");
      appendPublicWorkerContacts(content,record.publicContacts||{},ui.details.optionalLabel);
    }

    const detailsId=`worker-promo-details-${String(record.id).replace(/[^a-zA-Z0-9_-]/g,"-")}`;
    const detailButton=document.createElement("button");
    detailButton.type="button";detailButton.className="worker-promo__details-toggle";
    detailButton.textContent=ui.details.detailsButton;
    detailButton.setAttribute("aria-expanded","false");detailButton.setAttribute("aria-controls",detailsId);
    const details=document.createElement("section");
    details.className="worker-promo__details";details.id=detailsId;details.hidden=true;

    const languagesSection=document.createElement("div");languagesSection.className="worker-promo__detail-section";
    const languagesHeading=document.createElement("h4");languagesHeading.textContent=ui.details.languagesLabel;
    const languageList=document.createElement("ul");languageList.className="worker-promo__language-list";
    const localeTag=({at:"de-AT",rs:"sr-Latn",rsCyr:"sr-Cyrl",si:"sl",ba:"bs",me:"sr-Latn"})[locale]||locale;
    const languageNames=new Intl.DisplayNames([localeTag],{type:"language"});
    for(const skill of record.languageSkills||[]){
      const item=document.createElement("li");
      const displayName=languageNames.of(skill.code)||skill.code;
      const levels=[`${profileCopy.speaking}: ${skill.spoken}`,`${profileCopy.writing}: ${skill.written}`];
      if(skill.motherTongue)item.append(document.createTextNode(`${displayName} · ${levels.join(" · ")} · ${profileCopy.motherTongue}`));
      else item.textContent=`${displayName} · ${levels.join(" · ")}`;
      languageList.append(item);
    }
    const assessment=document.createElement("p");assessment.className="worker-promo__assessment";
    assessment.textContent=profileCopy.selfAssessment;
    languagesSection.append(languagesHeading,languageList,assessment);

    const availabilitySection=document.createElement("div");availabilitySection.className="worker-promo__detail-section";
    const availabilityHeading=document.createElement("h4");availabilityHeading.textContent=ui.details.availabilityLabel;
    const availabilityList=document.createElement("ul");availabilityList.className="worker-promo__availability";
    const weekdays=new Intl.DateTimeFormat(localeTag,{weekday:"long",timeZone:"UTC"});
    const dayLabel=day=>{
      const names={monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6,sunday:0};
      const value=String(day).toLowerCase();
      const index=typeof day==="number"?day:(/^\d+$/.test(value)?Number(value):names[value]??names[value.slice(0,3)]);
      return weekdays.format(new Date(Date.UTC(2024,0,7+Number(index||0))));
    };
    for(const day of record.availability||[])for(const slot of day.slots||[]){
      const item=document.createElement("li");item.textContent=`${dayLabel(day.day)} · ${slot.from}–${slot.to}`;availabilityList.append(item);
    }
    if(!availabilityList.children.length){
      const item=document.createElement("li");item.textContent=ui.details.optionalLabel;availabilityList.append(item);
    }
    const timezone=document.createElement("p");timezone.className="worker-promo__timezone";
    timezone.textContent=`${ui.details.timezoneLabel}: ${record.timezone||ui.details.optionalLabel}`;
    availabilitySection.append(availabilityHeading,availabilityList,timezone);

    const contactsSection=document.createElement("div");contactsSection.className="worker-promo__detail-section";
    const contactsHeading=document.createElement("h4");contactsHeading.textContent=ui.details.contactsLabel;
    const contactList=document.createElement("dl");contactList.className="worker-promo__contact-options";
    const publicContacts=record.publicContacts||{};
    const optional=ui.details.optionalLabel;
    appendLabeledValue(contactList,profileCopy.phone||optional,publicContacts.phone||optional);
    appendLabeledValue(contactList,`WhatsApp · ${optional}`,publicContacts.whatsapp||optional,"whatsapp");
    appendLabeledValue(contactList,`Viber · ${optional}`,publicContacts.viber||optional,"viber");
    const social=Array.isArray(publicContacts.social)?publicContacts.social.map(item=>item.label||item.url||"").filter(Boolean).join(", "):"";
    appendLabeledValue(contactList,ui.details.socialLabel,social||optional);
    const platformEmail=publicContacts.email||record.email||"";
    if(platformEmail)appendLabeledValue(contactList,profileCopy.contactEmail||ui.details.contactsLabel,platformEmail,"email");
    const contactNotice=document.createElement("p");contactNotice.className="worker-promo__contact-notice";
    contactNotice.textContent=ui.details.contactNotice;
    const internationalCta=document.createElement("a");internationalCta.className="worker-promo__international-cta";
    internationalCta.textContent=ui.details.internationalCta;
    if(registerHref)internationalCta.href=registerHref;else internationalCta.setAttribute("aria-disabled","true");
    contactsSection.append(contactsHeading,contactList,contactNotice);
    details.append(languagesSection,availabilitySection,contactsSection,internationalCta);
    detailButton.setAttribute("aria-haspopup", "dialog");
    detailButton.addEventListener("click",()=>openPromoDetails(details, name.textContent, ui));

    const actions = document.createElement("div");
    actions.className = "worker-promo__actions";
    if (registerHref) {
      const register = document.createElement("a");
      register.className = "worker-promo__register";
      register.href = registerHref;
      register.textContent = ui.register;
      actions.append(register);
    }
    if(platformEmail&&/^info@[^@\s]+\.[^@\s]+$/i.test(platformEmail)){
      const contact=document.createElement("a");contact.className="worker-promo__contact";
      contact.href=`mailto:${platformEmail}`;contact.textContent=`${record.domain} · ${platformEmail}`;actions.append(contact);
    }
    card.append(origin,portrait,content,detailButton,details,actions);
    card.addEventListener("click",(event)=>{
      if(event.target.closest("a,button,input,select,textarea,summary,[role='button']"))return;
      openPromoDetails(details,name.textContent,ui);
    });
    return card;
  }
  function openPromoDetails(details, title, ui) {
    let dialog = document.querySelector("[data-promo-details-dialog]");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.dataset.promoDetailsDialog = "";
      dialog.className = "worker-promo__dialog";
      dialog.setAttribute("aria-labelledby", "worker-promo-dialog-title");
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      document.body.append(dialog);
    }
    const shell = document.createElement("div");
    shell.className = "worker-promo__dialog-inner";
    const header = document.createElement("div");
    header.className = "worker-promo__dialog-header";
    const heading = document.createElement("h2");
    heading.id = "worker-promo-dialog-title";
    heading.textContent = title;
    const disclosure = document.createElement("p");
    disclosure.className = "worker-promo__dialog-disclosure";
    disclosure.textContent = ui.note;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "worker-promo__dialog-close";
    close.textContent = ui.details.closeButton;
    close.addEventListener("click", () => dialog.close());
    const content = (details.closest("article") || details).cloneNode(true);
    content.hidden = false;
    content.removeAttribute("id");
    content.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    content.querySelectorAll(".worker-promo__details").forEach((node) => { node.hidden = false; });
    content.querySelectorAll("button[aria-haspopup='dialog']").forEach((node) => node.remove());
    content.querySelectorAll("img").forEach((image) => { image.loading = "eager"; });
    header.append(heading, disclosure, close);
    shell.append(header, content);
    dialog.replaceChildren(shell);
    if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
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
