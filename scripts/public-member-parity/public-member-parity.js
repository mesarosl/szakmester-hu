/* Additive public profile parity for member-facing country sites.
   Expects the site's existing approved public-listings endpoints; never reads admin data. */
(() => {
  "use strict";
  if (window.__publicMemberParityV1) return;
  window.__publicMemberParityV1 = true;
  const parityScript = document.currentScript;
  const parityScriptUrl = document.currentScript?.src || location.href;
  const taxonomyCache = new Map();

  const copy = {
    hu: { workers:"Jóváhagyott munkakeresők", masters:"Jóváhagyott mesterek", latest:"Friss, jóváhagyott profilok", workerIntro:"Keresés a nyilvánosan megosztott munkakeresői profilok között.", masterIntro:"Jóváhagyott szakember-profilok.", desired:"Keresett szakma", experience:"Tapasztalati szakma", all:"Minden szakma", open:"Teljes hirdetés", close:"Bezárás", empty:"Jelenleg nincs nyilvánosan megjeleníthető profil.", error:"A nyilvános profilok most nem tölthetők be.", retry:"Újrapróbálom", name:"Név / cím", category:"Szakma", location:"Helyszín", bio:"Bemutatkozás", availability:"Elérhetőség", contacts:"Jóváhagyott kapcsolat", approved:"Jóváhagyva" },
    at: { workers:"Freigegebene Arbeitssuchende", masters:"Freigegebene Fachkräfte", latest:"Neueste freigegebene Profile", workerIntro:"Durchsuchen Sie öffentlich freigegebene Profile.", masterIntro:"Freigegebene Fachkräfte.", desired:"Gesuchter Beruf", experience:"Berufserfahrung", all:"Alle Berufe", open:"Anzeige öffnen", close:"Schließen", empty:"Derzeit sind keine öffentlichen Profile verfügbar.", error:"Öffentliche Profile konnten nicht geladen werden.", retry:"Erneut versuchen", name:"Name / Titel", category:"Beruf", location:"Ort", bio:"Über mich", availability:"Verfügbarkeit", contacts:"Freigegebener Kontakt", approved:"Freigegeben" },
    de: { workers:"Freigegebene Arbeitssuchende", masters:"Freigegebene Fachkräfte", latest:"Neueste freigegebene Profile", workerIntro:"Durchsuchen Sie öffentlich freigegebene Profile.", masterIntro:"Freigegebene Fachkräfte.", desired:"Gesuchter Beruf", experience:"Berufserfahrung", all:"Alle Berufe", open:"Anzeige öffnen", close:"Schließen", empty:"Derzeit sind keine öffentlichen Profile verfügbar.", error:"Öffentliche Profile konnten nicht geladen werden.", retry:"Erneut versuchen", name:"Name / Titel", category:"Beruf", location:"Ort", bio:"Über mich", availability:"Verfügbarkeit", contacts:"Freigegebener Kontakt", approved:"Freigegeben" },
    ro: { workers:"Candidați aprobați", masters:"Meșteri aprobați", latest:"Cele mai recente profiluri aprobate", workerIntro:"Profiluri publice pentru persoane care caută de lucru.", masterIntro:"Profiluri publice de profesioniști.", desired:"Meseria dorită", experience:"Experiență profesională", all:"Toate meseriile", open:"Vezi anunțul", close:"Închide", empty:"Nu există profiluri publice momentan.", error:"Profilurile publice nu au putut fi încărcate.", retry:"Încearcă din nou", name:"Nume / titlu", category:"Meserie", location:"Locație", bio:"Prezentare", availability:"Disponibilitate", contacts:"Contact aprobat", approved:"Aprobat" },
    pl: { workers:"Zatwierdzeni kandydaci", masters:"Zatwierdzeni fachowcy", latest:"Najnowsze zatwierdzone profile", workerIntro:"Publiczne profile osób szukających pracy.", masterIntro:"Publiczne profile fachowców.", desired:"Poszukiwany zawód", experience:"Doświadczenie zawodowe", all:"Wszystkie zawody", open:"Otwórz ogłoszenie", close:"Zamknij", empty:"Obecnie brak publicznych profili.", error:"Nie udało się wczytać publicznych profili.", retry:"Spróbuj ponownie", name:"Imię / tytuł", category:"Zawód", location:"Lokalizacja", bio:"O mnie", availability:"Dostępność", contacts:"Zatwierdzony kontakt", approved:"Zatwierdzono" },
    nl: { workers:"Goedgekeurde werkzoekenden", masters:"Goedgekeurde vakmensen", latest:"Nieuwste goedgekeurde profielen", workerIntro:"Openbare profielen van werkzoekenden.", masterIntro:"Openbare profielen van vakmensen.", desired:"Gewenst beroep", experience:"Werkervaring", all:"Alle beroepen", open:"Volledige advertentie", close:"Sluiten", empty:"Er zijn momenteel geen openbare profielen.", error:"Openbare profielen konden niet worden geladen.", retry:"Opnieuw proberen", name:"Naam / titel", category:"Beroep", location:"Locatie", bio:"Over mij", availability:"Beschikbaarheid", contacts:"Goedgekeurd contact", approved:"Goedgekeurd" },
    hr: { workers:"Odobreni tražitelji posla", masters:"Odobreni majstori", latest:"Najnoviji odobreni profili", workerIntro:"Javno dostupni profili tražitelja posla.", masterIntro:"Javno dostupni profili stručnjaka.", desired:"Željeno zanimanje", experience:"Radno iskustvo", all:"Sva zanimanja", open:"Otvori oglas", close:"Zatvori", empty:"Trenutačno nema javnih profila.", error:"Javne profile nije moguće učitati.", retry:"Pokušajte ponovno", name:"Ime / naslov", category:"Zanimanje", location:"Lokacija", bio:"Predstavljanje", availability:"Dostupnost", contacts:"Odobreni kontakt", approved:"Odobreno" },
    si: { workers:"Odobreni iskalci zaposlitve", masters:"Odobreni mojstri", latest:"Najnovejši odobreni profili", workerIntro:"Javni profili iskalcev zaposlitve.", masterIntro:"Javni profili strokovnjakov.", desired:"Želeni poklic", experience:"Delovne izkušnje", all:"Vsi poklici", open:"Odpri oglas", close:"Zapri", empty:"Trenutno ni javnih profilov.", error:"Javnih profilov ni bilo mogoče naložiti.", retry:"Poskusi znova", name:"Ime / naslov", category:"Poklic", location:"Lokacija", bio:"Predstavitev", availability:"Razpoložljivost", contacts:"Odobren stik", approved:"Odobreno" },
    ba: { workers:"Odobreni tražitelji posla", masters:"Odobreni majstori", latest:"Najnoviji odobreni profili", workerIntro:"Javno dostupni profili osoba koje traže posao.", masterIntro:"Javno dostupni profili stručnjaka.", desired:"Željeno zanimanje", experience:"Radno iskustvo", all:"Sva zanimanja", open:"Otvori oglas", close:"Zatvori", empty:"Trenutno nema javnih profila.", error:"Javne profile nije moguće učitati.", retry:"Pokušaj ponovo", name:"Ime / naslov", category:"Zanimanje", location:"Lokacija", bio:"Predstavljanje", availability:"Dostupnost", contacts:"Odobreni kontakt", approved:"Odobreno" },
    me: { workers:"Odobreni tražioci posla", masters:"Odobreni majstori", latest:"Najnoviji odobreni profili", workerIntro:"Javno dostupni profili osoba koje traže posao.", masterIntro:"Javno dostupni profili stručnjaka.", desired:"Željeno zanimanje", experience:"Radno iskustvo", all:"Sva zanimanja", open:"Otvori oglas", close:"Zatvori", empty:"Trenutno nema javnih profila.", error:"Javne profile nije moguće učitati.", retry:"Pokušaj ponovo", name:"Ime / naslov", category:"Zanimanje", location:"Lokacija", bio:"Predstavljanje", availability:"Dostupnost", contacts:"Odobreni kontakt", approved:"Odobreno" },
    mk: { workers:"Одобрени баратели на работа", masters:"Одобрени мајстори", latest:"Најнови одобрени профили", workerIntro:"Јавно достапни профили на баратели на работа.", masterIntro:"Јавно достапни профили на стручни лица.", desired:"Посакувана професија", experience:"Работно искуство", all:"Сите професии", open:"Отвори оглас", close:"Затвори", empty:"Во моментов нема јавни профили.", error:"Јавните профили не можеа да се вчитаат.", retry:"Обиди се повторно", name:"Име / наслов", category:"Професија", location:"Локација", bio:"Претставување", availability:"Достапност", contacts:"Одобрен контакт", approved:"Одобрено" },
    rsCyr: { workers:"Одобрени тражиоци посла", masters:"Одобрени мајстори", latest:"Најновији одобрени профили", workerIntro:"Јавно доступни профили тражилаца посла.", masterIntro:"Јавно доступни профили стручњака.", desired:"Жељено занимање", experience:"Радно искуство", all:"Сва занимања", open:"Отвори оглас", close:"Затвори", empty:"Тренутно нема јавних профила.", error:"Јавни профили нису могли да се учитају.", retry:"Покушај поново", name:"Име / наслов", category:"Занимање", location:"Локација", bio:"Представљање", availability:"Доступност", contacts:"Одобрени контакт", approved:"Одобрено" },
    rs: { workers:"Odobreni tražioci posla", masters:"Odobreni majstori", latest:"Najnoviji odobreni profili", workerIntro:"Javno dostupni profili tražilaca posla.", masterIntro:"Javno dostupni profili stručnjaka.", desired:"Željeno zanimanje", experience:"Radno iskustvo", all:"Sva zanimanja", open:"Otvori oglas", close:"Zatvori", empty:"Trenutno nema javnih profila.", error:"Javni profili nisu mogli da se učitaju.", retry:"Pokušaj ponovo", name:"Ime / naslov", category:"Zanimanje", location:"Lokacija", bio:"Predstavljanje", availability:"Dostupnost", contacts:"Odobreni kontakt", approved:"Odobreno" }
  };
  const aliases = { at:["at","arbeitssuchende","fachkraefte","fachkräfte"], de:["de","arbeitssuchende","fachkraefte","fachkräfte"], hu:["hu","munkat-keresok"], ro:["ro"], pl:["pl"], nl:["nl"], hr:["hr"], si:["si"], ba:["ba"], me:["me"], mk:["mk"], rs:["rs"] };
  const route = () => (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  function market() {
    const host = (parityScript?.dataset.memberPreviewOrigin ? new URL(parityScript.dataset.memberPreviewOrigin).hostname : location.hostname).toLowerCase().replace(/^www\./, "");
    const seg = route().split("/").filter(Boolean).map((x) => decodeURIComponent(x).toLowerCase());
    const marketAlias = { hrv:"hr", hrvatska:"hr", srbija:"rs", slovenija:"si", bosna:"ba", bosnia:"ba", "crna-gora":"me", crnagora:"me", makedonija:"mk", rscyr:"rs", "sr-cyrl":"rs" };
    const routeCountry = (part) => marketAlias[part] || (["hu","at","de","ro","pl","nl","hr","si","ba","me","mk","rs"].includes(part) ? part : "");
    const preview = { fachmeister:"fachmeister", mojmajstor:"mojmajstor", szakmester:"szakmester", masterbun:"masterbun", dobrymistrz:"dobrymistrz", werkbijons:"werkbijons" }[seg[0]];
    let code = host.includes("szakmester") ? "hu" : host.includes("masterbun") ? "ro" : host.includes("dobrymistrz") ? "pl" : host.includes("werkbijons") ? "nl" : host.includes("fachmeister") ? (routeCountry(seg[0]) === "de" ? "de" : "at") : host.includes("mojmajstor") ? (routeCountry(seg[0]) || "hr") : "";
    if (!code) {
      if (preview === "fachmeister") code = routeCountry(seg[1]) === "de" || routeCountry(seg[0]) === "de" ? "de" : "at";
      else if (preview === "mojmajstor") code = routeCountry(seg[1]) || routeCountry(seg[0]) || "hr";
      else if (preview === "szakmester") code = "hu";
      else if (preview === "masterbun") code = "ro";
      else if (preview === "dobrymistrz") code = "pl";
      else if (preview === "werkbijons") code = "nl";
      else code = seg.map(routeCountry).find(Boolean) || "";
    }
    if (code === "rs" && (/[?&]script=cyr(?:&|$)/i.test(location.hash + location.search) || /sr-cyrl|cyr/i.test(location.hash + location.search) || /cyrl/i.test(document.documentElement.lang))) return "rsCyr";
    return code;
  }
  function isHomeRoute(country) {
    const parts=route().split("/").filter(Boolean).map((x)=>decodeURIComponent(x).toLowerCase());
    if(!parts.length||route()==="/home"||route()==="/index.php"||route()==="/index.html")return true;
    const previews=["fachmeister","mojmajstor","szakmester","masterbun","dobrymistrz","werkbijons"];
    if(previews.includes(parts[0]))parts.shift();
    if(!parts.length)return true;
    if(country==="at"||country==="de")return parts.length===1&&["at","de"].includes(parts[0]);
    const own={hr:["hr","hrv","hrvatska"],rs:["rs","srbija","rscyr","sr-cyrl"],si:["si","slovenija"],ba:["ba","bosna","bosnia"],me:["me","crna-gora","crnagora"],mk:["mk","makedonija"]}[country==="rsCyr"?"rs":country]||[];
    return own.length>0&&parts.length===1&&own.includes(parts[0]);
  }
  function workerRoute(code) {
    const last = route().split("/").filter(Boolean).pop() || "";
    const names = { hu:["munkat-keresok"], ro:["caut-loc-de-munca","caut-de-lucru","persoane-in-cautarea-unui-loc-de-munca"], pl:["szukam-pracy"], nl:["werkzoekenden"], at:["arbeitssuchende"], de:["arbeitssuchende"], hr:["trazim-posao"], si:["iscem-delo"], ba:["trazim-posao"], me:["trazim-posao"], mk:["baram-rabota"], rs:["trazim-posao"] };
    return (names[code === "rsCyr" ? "rs" : code] || []).includes(last);
  }
  const requestURL = (country, type) => (parityScript?.dataset.memberPreviewOrigin || "") + (country === "hu"
    ? (type === "workers" ? "/php/public-workers.php" : "/php/map-master-search.php?country=hu")
    : `/php/public-member-listings.php?country=${encodeURIComponent(country==="rsCyr"?"rs":country)}&type=${type}`);
  function taxonomyLocale(locale) {
    return ({ at:"de", de:"de", rs:"sr-Latn", rsCyr:"sr-Cyrl", si:"sl", ba:"bs", me:"me" })[locale] || locale;
  }
  function taxonomyAssetCandidates() {
    const candidates = [];
    try { candidates.push(new URL("../../data/worker-promo-ads.json", parityScriptUrl).href); } catch (_) {}
    candidates.push(new URL("/data/worker-promo-ads.json", location.origin).href);
    return [...new Set(candidates)];
  }
  function loadTaxonomy(locale) {
    const key = taxonomyLocale(locale);
    if (taxonomyCache.has(key)) return taxonomyCache.get(key);
    const promise = (async () => {
      for (const url of taxonomyAssetCandidates()) {
        try {
          const response = await fetch(url, { cache:"no-store", credentials:"same-origin", headers:{Accept:"application/json"} });
          if (!response.ok) continue;
          const data = await response.json();
          if (!Array.isArray(data?.categories)) continue;
          const rows = data.categories.filter((category) => category && typeof category.slug === "string" &&
            typeof category.names?.[key] === "string" && category.names[key].trim())
            .map((category) => ({ slug:category.slug, name:category.names[key].trim() }));
          if (rows.length) return rows;
        } catch (_) {}
      }
      throw new Error("Public profession taxonomy unavailable");
    })();
    taxonomyCache.set(key,promise);
    promise.catch(()=>taxonomyCache.delete(key));
    return promise;
  }
  const valueOf = (item, keys) => {
    for (const key of keys) if (typeof item?.[key] === "string" && item[key].trim()) return item[key].trim();
    return "";
  };
  const listOf = (item, keys) => {
    for (const key of keys) if (Array.isArray(item?.[key])) return item[key].filter((x) => typeof x === "string");
    return [];
  };
  function safeItems(json, type) {
    const items = Array.isArray(json) ? json : json?.items;
    if (!Array.isArray(items)) throw new Error("invalid public projection");
    return items.filter((row) => row && typeof row === "object" && row.approved !== false && row.isApproved !== false && row.rejected !== true &&
      !(typeof row.status === "string" && !["approved","active"].includes(row.status.toLowerCase())) &&
      (type !== "workers" || row.publicSearchConsent !== false));
  }
  async function fetchItems(country, type, signal, latest = false) {
    let url = requestURL(country, type);
    if (latest && country === "hu" && type === "workers") url += `${url.includes("?") ? "&" : "?"}sort=latest&limit=6`;
    const response = await fetch(url, { cache: "no-store", credentials: "same-origin", signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return safeItems(await response.json(), type);
  }
  function ensureStyle() {
    if (parityScript?.dataset.memberParityStyleBundled === "true") return;
    if (document.querySelector('link[data-public-member-parity-css]')) return;
    const script = document.currentScript;
    const base = script?.src ? new URL(".", script.src) : new URL("/scripts/public-member-parity/", location.href);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL("public-member-parity.css", base).href;
    link.dataset.publicMemberParityCss = "";
    document.head.append(link);
  }
  function detailDialog(item, type, ui, categoryText) {
    let dialog = document.querySelector("[data-pmp-dialog]");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "public-member-parity__dialog";
      dialog.dataset.pmpDialog = "";
      dialog.setAttribute("aria-labelledby","pmp-dialog-title");
      dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
      document.body.append(dialog);
    }
    const inner = document.createElement("div");
    inner.className = "public-member-parity__dialog-inner";
    const title = document.createElement("h2");
    title.id="pmp-dialog-title";
    title.textContent = valueOf(item, ["title","displayName","name"]) || ui.name;
    const close = document.createElement("button");
    close.type = "button"; close.className = "public-member-parity__dialog-close"; close.textContent = ui.close;
    close.addEventListener("click", () => dialog.close());
    inner.append(title, close);
    const line = (label, text) => { if (!text) return; const p=document.createElement("p"); const b=document.createElement("strong"); b.textContent=`${label}: `; p.append(b,document.createTextNode(text)); inner.append(p); };
    line(ui.category, categoryText || valueOf(item, ["category","specialty","subcategory"]) || listOf(item,["skills","publicSkills"]).join(", "));
    line(ui.location, [item.city, item.county || item.region].filter((x)=>typeof x==="string"&&x).join(", "));
    line(ui.bio, valueOf(item, ["bio","shortDescription","summary"]) || valueOf(item.advertiserDetails, ["bio","summary"]));
    const availability = item.availability || item.advertiserDetails?.availability;
    line(ui.availability, typeof availability === "string" ? availability : Array.isArray(availability) ? availability.map((x)=>typeof x==="string"?x:[x?.day,...(x?.slots||[]).map((slot)=>`${slot.from||""}–${slot.to||""}`)].filter(Boolean).join(" · ")).filter(Boolean).join("; ") : "");
    const contacts = item.publicContacts || item.advertiserDetails?.contacts;
    if (Array.isArray(contacts)) line(ui.contacts, contacts.filter((x)=>x?.consent===true).flatMap((x)=>[x.email,x.phone,x.whatsapp,x.viber]).filter((x)=>typeof x==="string"&&x.trim()).join(" · "));
    else if (contacts && contacts.consent === true) line(ui.contacts, [contacts.email,contacts.phone,contacts.whatsapp,contacts.viber].filter((x)=>typeof x==="string"&&x.trim()).join(" · "));
    dialog.replaceChildren(inner);
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open","");
    close.focus();
  }
  function safeImage(value) {
    if(typeof value!=="string"||!value.trim()||/[\u0000-\u0020\\]/.test(value))return "";
    try {
      const url=new URL(value,location.href);
      if(url.username||url.password||url.search||url.hash||!/\.(?:avif|gif|jpe?g|png|webp)$/i.test(url.pathname))return "";
      if(url.protocol==="https:")return url.href;
      if(url.origin===location.origin&&/^\/(?:uploads|images|storage)\/[A-Za-z0-9._/-]+$/i.test(url.pathname)&&!url.pathname.includes(".."))return url.href;
    } catch (_) {}
    return "";
  }
  function card(item, type, ui, country) {
    const article = document.createElement("article");
    article.className = "public-member-parity__card";
    const title = document.createElement("h3");
    title.textContent = valueOf(item, ["title","displayName","name"]) || ui.name;
    const cats = listOf(item, type === "workers" ? ["desiredCategorySlugs","categorySlugs","skills","publicSkills"] : ["categorySlugs"]);
    const category = valueOf(item, ["category","specialty","subcategory"]) || cats.join(", ");
    const place = [item.city,item.county||item.region].filter((x)=>typeof x==="string"&&x).join(", ");
    article.append(title);
    const imageUrl=safeImage(valueOf(item,["imageUrl","image"])||(Array.isArray(item.images)?item.images[0]:""));
    if(imageUrl){const image=document.createElement("img");image.className="public-member-parity__photo";image.src=imageUrl;image.alt=title.textContent;image.loading="lazy";image.decoding="async";article.append(image);}
    if (category) { const p=document.createElement("p"); p.className="public-member-parity__meta"; p.textContent=category; article.append(p); }
    if (place) { const p=document.createElement("p"); p.className="public-member-parity__meta"; p.textContent=place; article.append(p); }
    const button=document.createElement("button"); button.type="button"; button.className="public-member-parity__open"; button.textContent=ui.open; button.setAttribute("aria-haspopup","dialog");
    button.addEventListener("click",()=>detailDialog(item,type,ui,category)); article.append(button);
    article.addEventListener("click",(event)=>{
      if(event.target.closest("a,button,input,select,textarea,summary,[role='button']"))return;
      detailDialog(item,type,ui,category);
    });
    return article;
  }
  function sectionShell(ui, type, kind) {
    const section=document.createElement("section"); section.className="public-member-parity"; section.dataset.publicMemberParity=kind; section.setAttribute("aria-labelledby",`pmp-${kind}-${type}-title`);
    const eyebrow=document.createElement("p"); eyebrow.className="public-member-parity__eyebrow"; eyebrow.textContent=ui.approved;
    const h=document.createElement("h2"); h.id=`pmp-${kind}-${type}-title`; h.textContent=kind==="latest"?`${ui.latest} · ${ui[type]}`:ui[type];
    const intro=document.createElement("p"); intro.className="public-member-parity__intro"; intro.textContent=type==="workers"?ui.workerIntro:ui.masterIntro;
    section.append(eyebrow,h,intro); return section;
  }
  function errorState(section, ui, retry) {
    const state=document.createElement("div"); state.className="public-member-parity__empty public-member-parity__state"; state.setAttribute("role","alert");
    const msg=document.createElement("p"); msg.textContent=ui.error;
    const button=document.createElement("button"); button.type="button"; button.textContent=ui.retry; button.addEventListener("click",retry);
    state.append(msg,button); section.append(state);
  }
  const state = { route:"",country:"",workerSection:null, homeSections:new Map(), request:null, timer:0 };
  async function loadHome(country, ui, section, type) {
    const token = state.route + country;
    section.querySelectorAll(".public-member-parity__state").forEach((el)=>el.remove());
    const grid=document.createElement("div"); grid.className="public-member-parity__grid public-member-parity__state";
    const skeleton=document.createElement("div"); skeleton.className="public-member-parity__skeleton public-member-parity__state"; skeleton.setAttribute("aria-label",ui.latest);
    section.append(skeleton);
    try {
      const items=await fetchItems(country,type,undefined,true);
      if(token!==state.route+state.country||!section.isConnected)return;
      skeleton.remove();
      const approvedTime=(row)=>{ const raw=row.approvedAt||row.publicationTimestamp||row.publishedAt||row.publicationDate; const time=typeof raw==="string"?Date.parse(raw):NaN; return Number.isFinite(time)?time:null; };
      const sorted=items.slice().sort((a,b)=>{const ta=approvedTime(a),tb=approvedTime(b); if(ta===null&&tb===null)return 0;if(ta===null)return 1;if(tb===null)return -1;return tb-ta;});
      grid.replaceChildren(...sorted.slice(0,6).map((item)=>card(item,type,ui,country)));
      if(sorted.length) section.append(grid);
      else { const empty=document.createElement("p");empty.className="public-member-parity__empty public-member-parity__state";empty.setAttribute("role","status");empty.textContent=ui.empty;section.append(empty); }
    } catch (_) {
      skeleton.remove();
      if(token===state.route+state.country&&section.isConnected)errorState(section,ui,()=>loadHome(country,ui,section,type));
    }
  }
  function home(country, ui) {
    const footer=[...document.querySelectorAll("footer")].filter(node=>!node.closest("dialog")&&node.getClientRects().length).at(-1);
    const main=document.querySelector("main,[role='main'],.home-editorial,[data-home-middle-root]")
      || document.querySelector('section[aria-labelledby="home-promotions-title"]')?.parentElement
      || document.querySelector("#root h1")?.closest("section")?.parentElement
      || footer?.parentElement;
    if(!main)return;
    for(const type of ["workers","masters"]){
      if(country==="hu")continue;
      const kind=`home-${type}`;
      let section=main.querySelector(`[data-public-member-parity="${kind}"]`);
      if(!section){
        section=sectionShell(ui,type,"latest");
        if(footer&&main.contains(footer))footer.before(section);
        else main.append(section);
        section.dataset.publicMemberParity=kind;
      }
      if(!section.dataset.pmpLoaded){section.dataset.pmpLoaded="true";loadHome(country,ui,section,type);}
    }
  }
  async function loadWorkerPage(country, ui, section) {
    state.request?.abort(); state.request=new AbortController(); const signal=state.request.signal;
    const token=state.route+country;
    const status=section.querySelector("[data-pmp-status]"), grid=section.querySelector("[data-pmp-grid]");
    status.textContent=ui.latest;
    grid.replaceChildren(Object.assign(document.createElement("div"),{className:"public-member-parity__skeleton"}));
    try {
      const [items,taxonomy]=await Promise.all([fetchItems(country,"workers",signal),loadTaxonomy(country)]);
      if(signal.aborted||token!==state.route+state.country||!section.isConnected)return;
      const mode=section.querySelector("[data-pmp-mode]").value;
      const professionSelect=section.querySelector("[data-pmp-profession]");
      const prior=professionSelect.value;
      professionSelect.replaceChildren(new Option(ui.all,""),...taxonomy.map((category)=>new Option(category.name,category.slug)));
      professionSelect.value=taxonomy.some((category)=>category.slug===prior)?prior:"";
      const profession=professionSelect.value;
      const filtered=items.filter((item)=>{
        const slugs=listOf(item,mode==="desired"?["desiredCategorySlugs","categorySlugs"]:["experienceCategorySlugs"]);
        return !profession||slugs.includes(profession);
      });
      const cards=filtered.map((item)=>card(item,"workers",ui,country));
      grid.replaceChildren(...cards);
      status.textContent=filtered.length?`${filtered.length} · ${ui.workers}`:ui.empty;
      if(!filtered.length){const empty=document.createElement("p");empty.className="public-member-parity__empty";empty.setAttribute("role","status");empty.textContent=ui.empty;grid.append(empty);}
    } catch (_) {
      if(signal.aborted||token!==state.route+state.country)return;
      status.textContent=ui.error;
      grid.replaceChildren();
      const retry=document.createElement("button");retry.type="button";retry.textContent=ui.retry;retry.addEventListener("click",()=>loadWorkerPage(country,ui,section));grid.append(retry);
    }
  }
  function workerPage(country, ui) {
    const main=document.querySelector("main,[role='main'],.home-editorial,[data-home-middle-root]")
      || document.querySelector('section[aria-labelledby="home-promotions-title"]')?.parentElement
      || document.querySelector("#root h1")?.closest("section")?.parentElement;
    if(!main)return;
    let section=main.querySelector("[data-public-member-parity='worker-page']");
    if(section)return;
    section=sectionShell(ui,"workers","worker-page");
    const toolbar=document.createElement("div");toolbar.className="public-member-parity__toolbar";
    const modeLabel=document.createElement("label");modeLabel.textContent=ui.desired;
    const mode=document.createElement("select");mode.setAttribute("aria-label",ui.desired);mode.dataset.pmpMode="";
    mode.append(new Option(ui.desired,"desired"),new Option(ui.experience,"experience"));
    const categoryLabel=document.createElement("label");categoryLabel.textContent=ui.category;
    const profession=document.createElement("select");profession.setAttribute("aria-label",ui.category);profession.dataset.pmpProfession="";
    profession.append(new Option(ui.all,"")); categoryLabel.append(profession);modeLabel.append(mode);toolbar.append(modeLabel,categoryLabel);
    const status=document.createElement("p");status.className="public-member-parity__status";status.dataset.pmpStatus="";status.setAttribute("role","status");
    const grid=document.createElement("div");grid.className="public-member-parity__grid";grid.dataset.pmpGrid="";
    section.append(toolbar,status,grid);main.append(section);
    const refresh=()=>loadWorkerPage(country,ui,section);
    mode.addEventListener("change",refresh);
    profession.addEventListener("change",refresh);
    void refresh();
  }
  function scan() {
    const country=market(), path=route();
    if(!country||!copy[country]) {
      document.querySelectorAll("[data-public-member-parity]").forEach((node)=>node.remove());
      state.request?.abort(); state.route=""; state.country="";
      return;
    }
    if(state.route===path&&state.country===country&&document.querySelector("[data-public-member-parity]"))return;
    document.querySelectorAll("[data-public-member-parity]").forEach((node)=>node.remove());
    state.request?.abort();
    state.route=path;state.country=country;
    if(workerRoute(country)&&country!=="hu")workerPage(country,copy[country]);
    else if(isHomeRoute(country))home(country,copy[country]);
  }
  function refreshCurrent() {
    const country=market(), ui=copy[country];
    if(!ui)return;
    if(workerRoute(country)){
      const section=document.querySelector("[data-public-member-parity='worker-page']");
      if(section)void loadWorkerPage(country,ui,section);
    } else if(isHomeRoute(country)) {
      document.querySelectorAll("[data-public-member-parity^='home-']").forEach((section)=>loadHome(country,ui,section,section.dataset.publicMemberParity.endsWith("workers")?"workers":"masters"));
    }
  }
  ensureStyle();
  scan();
  addEventListener("hashchange",scan);
  addEventListener("popstate",scan);
  addEventListener("focus",refreshCurrent);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshCurrent();});
  setInterval(()=>{if(!document.hidden)refreshCurrent();},60000);
  const root=document.getElementById("root");
  if(root)new MutationObserver(()=>{ if(!document.querySelector("[data-public-member-parity]"))scan(); }).observe(root,{childList:true,subtree:true});
})();
