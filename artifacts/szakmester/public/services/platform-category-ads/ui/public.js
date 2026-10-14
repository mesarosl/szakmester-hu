/* Szakmester platform category ads. Include on public pages after the page bundle. */
(() => {
  "use strict";
function huRepairBlocksCategory(country){
  if(country!=="hu" || !(/^(www\.)?szakmester\.hu$/i.test(location.hostname) || artifactBase==="/szakmester"))return false;
  let path=currentRoute().path;
  if(artifactBase && path.startsWith(artifactBase+"/"))path=path.slice(artifactBase.length);
  return /^\/(?:szakember-kategoria(?:[-/]|$)|szakmak-leirasa(?:\/|$)|kategoria(?:[-/]|$)|kategoriak(?:\/|$)|szakmaleiras(?:\/|$))/i.test(path);
}
if(/^(www\.)?szakmester\.hu$/i.test(location.hostname)){
  if(!document.querySelector("script[data-hu-public-repair-entry]")){
    for(const source of ["/css/hu-public-repair.css?v=hu-repair-10","/css/hu-tips-repair.css?v=hu-repair-10"]){
      const style=document.createElement("link");style.rel="stylesheet";style.href=source;document.head.append(style);
    }
    const repair=document.createElement("script");repair.src="/js/hu-public-repair.js?v=hu-repair-10";repair.dataset.huPublicRepairEntry="1";document.head.append(repair);
    const tips=document.createElement("script");tips.src="/js/hu-tips-repair.js?v=hu-repair-10";document.head.append(tips);
    const workers=document.createElement("script");workers.src="/js/hu-home-workers.js?v=hu-repair-10";workers.dataset.huHomeWorkersEntry="1";document.head.append(workers);
  }
}


  const SCRIPT = document.currentScript;
  const artifactBase = SCRIPT?.src ? new URL(SCRIPT.src).pathname.split("/services/platform-category-ads/")[0] : "";
  const ENDPOINT = SCRIPT?.dataset.endpoint || `${artifactBase}/php/platform-category-ads.php`;
  const OWN = "data-platform-category-ad";
  const blockedPath = /(^|\/)(admin(?:\.php)?|signup|sign-up|register|registration|registratie|registrierung|registracija|rejestracja|inregistrare|regisztracio|belepes|bejelentkezes)(\/|$)/i;
  const categoryRoots = new Set([
    "kategoria", "kategoria-szakmak", "categorie", "categoria",
    "mesterségek", "mesterek", "szakmak", "category", "categories", "categorii",
    "szakmak-leirasa", "szakmaleiras", "kategorie", "kategorien", "categorieen",
    "beroepen", "handwerker", "majstori", "kategorije", "struke", "zawody",
    "fachbereiche", "profesii",
  ]);
  const knownCountries = new Set(["hu", "ro", "pl", "nl", "at", "de", "hr", "rs", "si", "ba", "me", "mk"]);
  const countryAliases={hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","bosna-hercegovina":"ba","crna-gora":"me",crnagora:"me",makedonija:"mk","severna-makedonija":"mk","sjeverna-makedonija":"mk"};
  const CACHE_TTL_MS = 30000;

  let queued = false;
  let requestController = null;
  let recordsCache = null;
  let recordsCacheKey = "";
  let recordsCacheAt = 0;
  let lastFetchKey = "";
  let lastFetchAt = 0;
  let inFlightKey = "";
  let forceRefreshQueued = false;

  function isHomeRoute(path){
    const parts=path.split("/").filter(Boolean);
    if(knownCountries.has(normalize(parts[0]))||countryAliases[normalize(parts[0])])parts.shift();
    return !parts.length||(parts.length===1&&/^(index\.html?|home)$/i.test(parts[0]));
  }
  function renderHomeAd(records,country){
    let target=document.querySelector("[data-testid='status-home-top-empty'],[data-testid='home-master-placeholder-0']");
    if(!target){
      const empty=/brak|nincs|nu.*profil|profilurile.*nu|geen.*prof|noch.*(?:profil|eintr)|keine.*(?:profil|eintr)|nema|nisu.*profil|ni.*profil|не.*профил|јавни.*профил/i;
      const featured=/top\s*6|kiemelt|istaknuti|izpostavljeni|wyróżn|uitgelicht|hervorgehoben|ausgewählt|meșteri.*(?:top|eviden)|истакнат|издвојен/i;
      for(const heading of document.querySelectorAll("main h2,main h3")){
        if(!featured.test(heading.textContent))continue;
        const section=heading.closest("section")||heading.parentElement?.parentElement;
        target=[...(section?.querySelectorAll("[class*='empty'],[class*='placeholder'],[role='status'],[class*='card']")||[])].find(node=>empty.test(node.textContent));
        if(target)break;
      }
    }
    if(!target)return;
    const existing=target.querySelector("[data-platform-home-ad]");
    const record=records.find(row=>normalize(row.country)===country&&row.status==="approved"&&row.categoryKey?.startsWith("category:"));
    if(!record){existing?.remove();delete target.dataset.platformHomeSlot;return;}
    const revision=JSON.stringify(record);
    if(existing?.dataset.platformHomeRevision===revision)return;
    existing?.remove();
    // Keep the React-owned placeholder and its original children intact.
    target.dataset.platformHomeSlot="1";
    const card=makeCard(record);card.dataset.platformHomeAd="1";card.dataset.platformHomeRevision=revision;card.classList.add("platform-category-ad--home");target.append(card);
  }

  function currentRoute() {
    const hash = window.location.hash;
    if (hash.startsWith("#/")) {
      const [path, query = ""] = hash.slice(1).split("?");
      return { path, params: new URLSearchParams(query) };
    }
    return {
      path: window.location.pathname,
      params: new URLSearchParams(window.location.search),
    };
  }

  function countryFromLocation() {
    const queryCountry = normalize(currentRoute().params.get("country"));
    if (knownCountries.has(queryCountry)) return queryCountry;
    const routePrefix = currentRoute().path.split("/").filter(Boolean)[0]?.toLowerCase();
    if (knownCountries.has(routePrefix)) return routePrefix;
    if(countryAliases[routePrefix])return countryAliases[routePrefix];
    const host = window.location.hostname.toLowerCase();
    const hostnameCountry = {
      "szakmester.hu": "hu", "www.szakmester.hu": "hu",
      "masterbun.ro": "ro", "www.masterbun.ro": "ro",
      "dobrymistrz.pl": "pl", "www.dobrymistrz.pl": "pl",
      "werkbijons.eu": "nl", "www.werkbijons.eu": "nl",
      "fachmeister.eu": "at", "www.fachmeister.eu": "at",
      "mojmajstor.eu": "hr", "www.mojmajstor.eu": "hr",
    };
    if (hostnameCountry[host]) return hostnameCountry[host];
    const explicitCountry = normalize(SCRIPT?.dataset.country);
    if (knownCountries.has(explicitCountry)) return explicitCountry;
    const labels = host.split(".");
    const tld = labels[labels.length - 1];
    if (knownCountries.has(tld)) return tld;
    return "";
  }

  function isExcludedRoute(path) {
    const normalized = path.replace(/\/+$/, "") || "/";
    const parts = normalized.split("/").filter(Boolean);
    if (knownCountries.has(normalize(parts[0]))||countryAliases[normalize(parts[0])]) parts.shift();
    if (!parts.length || parts[0].toLowerCase() === "index.php" || parts[0].toLowerCase() === "home") return true;
    if (blockedPath.test(normalized)) return true;
    return /(^|\/)(admin|signup|sign-up|register|registration|registratie|registrierung|registracija|rejestracja|inregistrare|regisztracio|belepes|hirdetes-feladasa)(\.php)?(?:\/|$)/i.test(normalized);
  }

  function normalize(value) {
    return String(value || "").trim().toLocaleLowerCase();
  }

  function categoryContext(records) {
    const route = currentRoute();
    if (isExcludedRoute(route.path)) return null;

    const queryCategory = route.params.get("subcategory") || route.params.get("category") || route.params.get("categoryId") || "";
    const routeParts = route.path.split("/").filter(Boolean);
    if (knownCountries.has(normalize(routeParts[0]))||countryAliases[normalize(routeParts[0])]) routeParts.shift();
    const routeSlug = routeParts.length ? decodeURIComponent(routeParts[routeParts.length - 1]) : "";
    const rootRoute = routeParts.length > 1 && categoryRoots.has(normalize(routeParts[0]));
    const selectedControl = [...document.querySelectorAll(
      "select[name*='category' i], select[data-testid*='category' i], input[name*='category' i]"
    )].map((control) => control.value).find(value=>value&&records.some(record=>[record.categoryId,record.categoryKey,record.categorySlug,record.categoryName,...(record.aliases||[])].some(key=>normalize(key)===normalize(value)))) || "";
    let selectedButton = "";
    for (const record of records) {
      const names = [record.categoryName, record.categorySlug, record.categoryKey, ...(record.aliases || [])]
        .map(normalize).filter(Boolean);
      const matchingButtons = [...document.querySelectorAll("main button, [role='main'] button")]
        .filter((button) => {
          const label = normalize(button.textContent);
          // Legacy localized bundles keep the canonical category in React's
          // keyed button even when their native label export is incomplete.
          const fiberName = Object.keys(button).find((key) => key.startsWith("__reactFiber$"));
          const fiberKey = fiberName ? normalize(button[fiberName]?.key) : "";
          const keyed = fiberKey && [record.categorySlug, record.categoryKey, ...(record.aliases || [])].some((key) => normalize(key) === fiberKey);
          if (!keyed && (!label || !names.some((name) => label === name || label.includes(name)))) return false;
          const classText = typeof button.className === "string" ? button.className : "";
          const ariaActive = button.getAttribute("aria-pressed") === "true"
            || button.getAttribute("aria-selected") === "true";
          const stateClass = /(^|\s)(active|selected|is-active|is-selected)(\s|$)/i.test(classText);
          const style = window.getComputedStyle(button);
          const whiteText = /^(rgb\()?255,\s*255,\s*255\)?$/.test(style.color.replace(/\s/g, ""));
          return ariaActive || stateClass || whiteText;
        });
      if (matchingButtons.length === 1) {
        selectedButton = record.categorySlug || names.find((name) => normalize(matchingButtons[0].textContent).includes(name)) || "";
        if (selectedButton) break;
      }
    }
    const candidate = route.params.get("subcategory") || selectedControl || selectedButton || queryCategory || (rootRoute ? routeSlug : "");

    if (candidate) {
      const matches = records.filter((record) =>
        [record.categoryId, record.categoryKey, record.categorySlug, record.categoryName, ...(record.aliases || [])]
          .some((value) => normalize(value) === normalize(candidate))
      );
      if (matches.length) {
        const keys = new Set(matches.map((record) => String(record.categoryKey || record.categorySlug || record.categoryId)));
        return keys.size === 1 ? { records: matches, key: [...keys][0] } : null;
      }
    }

    const headingText = [...document.querySelectorAll("h1, h2")]
      .filter((heading) => heading.isConnected)
      .map((heading) => normalize(heading.textContent))
      .filter(Boolean);
    const terms = new Set([normalize(routeSlug), ...headingText].filter(Boolean));
    const matchedKeys = new Map();
    for (const record of records) {
      const metadata = [record.categorySlug, record.categoryKey, record.categoryId, record.categoryName, ...(record.aliases || [])]
        .map(normalize).filter(Boolean);
      if (metadata.some((term) => terms.has(term))) {
        const key = String(record.categoryKey || record.categorySlug || record.categoryId || "");
        if (key) matchedKeys.set(key, record);
      }
    }
    return matchedKeys.size === 1
      ? { records: records.filter((record) => String(record.categoryKey || record.categorySlug || record.categoryId) === [...matchedKeys.keys()][0]), key: [...matchedKeys.keys()][0] }
      : searchContext(records, routeParts);
  }

  function searchContext(records, parts) {
    const masterList=/^(szakmesterek|mesterek|meseriasi|mesteri|handwerker|fachleute|fachowcy|mistrzowie|vakmensen|majstori|mojstri|maistori|mestori)(?:[_-].*)?$/i.test(parts[0]||"")
      || Boolean(document.querySelector("main .flex-1.min-w-0")) && !/(munkat|worker|job|werkzoek|posao)/i.test(parts.join("/"));
    if(!masterList||!records.length)return null;
    const search=currentRoute().params.get("q")||document.querySelector("main input[type='search'], main input[name='search'], main input[placeholder*='név' i], main input[placeholder*='nume' i], main input[placeholder*='naam' i]")?.value||"";
    const plain=value=>normalize(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    const term=plain(search);
    const matches=term?records.filter(r=>[r.categoryName,...(r.aliases||[]),r.brand,r.domain,r.city,r.title].some(v=>plain(v).includes(term))):records;
    if(!matches.length)return null;
    const first=matches.find(r=>r.categoryKey.startsWith("category:"))||matches[0];
    return {records:[first],key:first.categoryKey,general:!term};
  }

  function ensureCategoryBrowser(records) {
    const route=currentRoute(),parts=route.path.split("/").filter(Boolean);
    if(knownCountries.has(normalize(parts[0])))parts.shift();
    const main=document.querySelector("main, [role='main'], #root");
    const existing=document.querySelector("[data-platform-category-browser]");
    const masterPage=/^(szakmesterek|mesterek|meseriasi|mesteri|handwerker|fachleute|fachowcy|mistrzowie|vakmensen|majstori|mojstri|maistori|mestori)(?:[_-].*)?$/i.test(parts[0]||"");
    if(!main||!(parts.length===1&&categoryRoots.has(normalize(parts[0]))||masterPage)){existing?.remove();return;}
    const signature=records.map(r=>r.id+":"+r.categoryName).join("|");
    if(existing?.dataset.signature===signature)return;
    existing?.remove();
    const box=document.createElement("section");box.dataset.platformCategoryBrowser="1";box.dataset.signature=signature;
    box.className="platform-category-ad";
    const label=document.createElement("label");label.textContent=records[0]?.labels?.categoryBrowser||"Categories";
    const select=document.createElement("select");select.style.cssText="display:block;width:100%;padding:12px;margin-top:10px;color:#172b4d;background:white";
    const start=document.createElement("option");start.value="";start.textContent=records[0]?.labels?.categoryBrowser||"Categories";select.append(start);
    for(const row of records){const option=document.createElement("option");option.value=row.categoryKey;option.textContent=(row.parentSlug?"↳ ":"")+row.categoryName;select.append(option);}
    select.addEventListener("change",()=>{
      const row=records.find(r=>r.categoryKey===select.value);if(!row)return;
      const menu=[...document.querySelectorAll("header a, nav a")].find(a=>/(szakmesterek|mesterek|meseriasi|mesteri|handwerker|fachleute|fachowcy|mistrzowie|vakmensen|majstori|mojstri|maistori|mestori)/i.test(a.getAttribute("href")||""));
      const url=new URL(menu?.href||"#/szakmesterek",location.href);
      const params=new URLSearchParams({country:row.country,category:row.parentSlug||row.categorySlug});
      if(row.parentSlug)params.set("subcategory",row.categoryKey);
      if(url.hash.startsWith("#/"))url.hash=url.hash.split("?")[0]+"?"+params;
      else {url.search=params.toString();url.hash="";}
      location.href=url.href;
    });
    label.append(select);box.append(label);const heading=main.querySelector("h1");if(heading)heading.after(box);else main.append(box);
  }

  function targetFor(context) {
    if (!context) return null;
    const main = document.querySelector("main, [role='main']")||document.querySelector("#root")||document.querySelector("article");
    if (!main) return null;
    // An empty real-master result set has no grid. Keep promotions in its
    // existing result container, never in the search-form grid or hero.
    const results = [...main.querySelectorAll(".flex-1.min-w-0")].find(node=>!node.closest("header,footer,form,[data-testid*='banner'],[data-testid*='advert']"));
    if (results) return results;
    const ownResults=()=>{
      let own=main.querySelector("[data-platform-results]");
      if(!own){own=document.createElement("section");own.dataset.platformResults="1";own.style.cssText="width:min(100% - 32px,1200px);margin:24px auto;";
        const footer=main.querySelector("footer");if(footer)footer.before(own);else main.append(own);}
      return own;
    };
    // Root/paused React pages contain decorative header and footer grids, not
    // results. Never choose those grids as an advertising placement.
    if(main.id==="root"||!main.matches("article")&&!main.querySelector("[data-testid*='results'], [class*='listing']"))return ownResults();
    const candidates = [...main.querySelectorAll(
      "[class*='grid'], [class*='results'], [class*='listing'], [data-testid*='grid'], article"
    )].filter((node) => !node.closest(`[${OWN}]`));
    const scored = candidates.map((node) => {
      const rect = node.getBoundingClientRect();
      const score = (node.children.length >= 2 ? 2 : 0)
        + (/(grid|result|listing|card)/i.test(node.className?.toString() || "") ? 2 : 0)
        + (rect.width > 300 ? 1 : 0);
      return { node, score };
    }).filter(({ node }) => node.children.length > 0);
    scored.sort((a, b) => b.score - a.score);
    if (scored[0]?.score >= 2) return scored[0].node;
    if (main.matches("article") || main.querySelector("article")) return main.matches("article") ? main : main.querySelector("article");
    // The live pre-launch pages intentionally have no real-member results grid.
    // Own approved ads remain publishable; keep all existing paused notices.
    return ownResults();
  }

  function safeHref(value, protocol) {
    if (typeof value !== "string") return "";
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (protocol === "mailto") return `mailto:${trimmed.replace(/^mailto:/i, "")}`;
    if (protocol === "tel") return `tel:${trimmed.replace(/^tel:/i, "")}`;
    try {
      const parsed = new URL(trimmed, window.location.origin);
      return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
    } catch (_) {
      return "";
    }
  }

  function addContactLink(parent, label, value, protocol) {
    const href = safeHref(value, protocol);
    if (!href) return;
    const link = document.createElement("a");
    link.className = "platform-category-ad__contact";
    link.href = href;
    link.textContent = label;
    if (protocol === "tel") link.setAttribute("aria-label", `${label}: ${value}`);
    parent.append(link);
  }

  function makeCard(record) {
    const card = document.createElement("article");
    card.className = "platform-category-ad";
    card.dataset[OWN.replace("data-", "").replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = record.id;
    card.setAttribute("data-platform-category-ad", record.id);
    card.setAttribute("data-platform-category-ad-id", record.id);
    card.setAttribute("aria-label", record.labels?.ownAd || "Platform notice");

    const top = document.createElement("div");
    top.className = "platform-category-ad__topline";
    const ownLabel = document.createElement("span");
    ownLabel.className = "platform-category-ad__badge";
    ownLabel.textContent = record.labels?.ownAd || "Platform notice";
    const country = document.createElement("span");
    country.className = "platform-category-ad__country";
    country.textContent = String(record.country || "").toUpperCase();
    top.append(ownLabel, country);
    if(record.city){const city=document.createElement("span");city.textContent=record.city;city.className="platform-category-ad__country";top.append(city);}

    const identity = document.createElement("div");
    identity.className = "platform-category-ad__identity";
    if (record.imageUrl) {
      const imageUrl = safeHref(record.imageUrl, "url");
      if (imageUrl) {
        const image = document.createElement("img");
        image.className = "platform-category-ad__brand-image";
        image.src = imageUrl;
        image.alt = record.brand || record.domain || "";
        image.loading = "lazy";
        image.decoding = "async";
        image.referrerPolicy = "no-referrer";
        identity.append(image);
      }
    }
    const brand = document.createElement("div");
    brand.className = "platform-category-ad__brand-copy";
    if (record.brand) {
      const brandName = document.createElement("strong");
      brandName.textContent = record.brand;
      brand.append(brandName);
    }
    if (record.domain) {
      const domain = document.createElement("span");
      domain.textContent = record.domain;
      brand.append(domain);
    }
    identity.append(brand);

    const title = document.createElement("h3");
    title.className = "platform-category-ad__title";
    title.textContent = record.title || "";
    const body = document.createElement("p");
    body.className = "platform-category-ad__body";
    body.textContent = record.body || "";

    const actions = document.createElement("div");
    actions.className = "platform-category-ad__actions";
    const signup = safeHref(record.signupUrl, "url");
    if (signup) {
      const cta = document.createElement("a");
      cta.className = "platform-category-ad__signup";
      cta.href = signup;
      cta.textContent = record.labels?.register || "Register";
      cta.rel = "nofollow";
      actions.append(cta);
    }
    addContactLink(actions, record.labels?.details || "Email", record.email, "mailto");
    addContactLink(actions, record.phone || "Phone", record.phone, "tel");
    if (actions.childElementCount) card.append(top, identity, title, body, actions);
    else card.append(top, identity, title, body);
    return card;
  }

  function publicErrorCopy(country, script) {
    const copy = {
      hu: ["A platformhirdetések betöltése nem sikerült.", "Újrapróbálom"],
      ro: ["Anunțurile platformei nu au putut fi încărcate.", "Încearcă din nou"],
      pl: ["Nie udało się załadować ogłoszeń platformy.", "Spróbuj ponownie"],
      nl: ["Platformadvertenties konden niet worden geladen.", "Opnieuw proberen"],
      at: ["Plattformanzeigen konnten nicht geladen werden.", "Erneut versuchen"],
      de: ["Plattformanzeigen konnten nicht geladen werden.", "Erneut versuchen"],
      hr: ["Platformski oglasi nisu se mogli učitati.", "Pokušaj ponovno"],
      rs: script === "cyr"
        ? ["Промоције платформе нису учитане.", "Покушај поново"]
        : ["Promocije platforme nisu učitane.", "Pokušaj ponovo"],
      si: ["Platformnih oglasov ni bilo mogoče naložiti.", "Poskusi znova"],
      ba: ["Platformski oglasi nisu mogli biti učitani.", "Pokušaj ponovo"],
      me: ["Promocije platforme nijesu učitane.", "Pokušaj ponovo"],
      mk: ["Промоциите на платформата не можеа да се вчитаат.", "Обиди се повторно"],
    };
    return copy[country] || copy.hu;
  }

  function showError(target, error, retry, country, script) {
    target.querySelectorAll(`[${OWN}="error"]`).forEach((element) => element.remove());
    const [messageText, retryText] = publicErrorCopy(country, script);
    const panel = document.createElement("div");
    panel.className = "platform-category-ad-error";
    panel.setAttribute(OWN, "error");
    panel.setAttribute("role", "alert");
    const message = document.createElement("p");
    message.textContent = `${messageText}${error ? ` (${error})` : ""}`;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = retryText;
    button.addEventListener("click", () => retry(true));
    panel.append(message, button);
    target.append(panel);
  }

  function removeOwned() {
    document.querySelectorAll(`[${OWN}]`).forEach((element) => element.remove());
    document.querySelectorAll("[data-platform-home-slot]").forEach(element=>delete element.dataset.platformHomeSlot);
    document.querySelectorAll("[data-platform-results]").forEach(element=>element.remove());
  }

  function render(records, country, key) {
      if(huRepairBlocksCategory(country)){removeOwned();return;}
      if(country==="hu" && /^(www\.)?szakmester\.hu$/i.test(location.hostname)){
        const path=currentRoute().path;
        if(isHomeRoute(path)||/^\/szakmesterek/.test(path)){
          removeOwned();
          document.querySelector("[data-platform-category-browser]")?.remove();
          return;
        }
      }
    
    if(isHomeRoute(currentRoute().path)){renderHomeAd(records,country);return;}
    ensureCategoryBrowser(records);
    const context = categoryContext(records);
    if (!context) {
      removeOwned();
      return;
    }
    const target = targetFor(context);
    if (!target) {
      removeOwned();
      return;
    }
    const scoped = context.records.filter((record) =>
      normalize(record.country) === country
      && record.status === "approved"
      && record.id != null
      && String(record.categoryKey || record.categorySlug || record.categoryId) === context.key
    );
    const existing = [...document.querySelectorAll(`[${OWN}]:not([${OWN}="error"])`)];
    const currentIds = existing.map((card) => card.getAttribute("data-platform-category-ad-id"));
    const wantedIds = scoped.map((record) => String(record.id));
    if (existing.every((card) => card.parentElement === target)
      && currentIds.length === wantedIds.length
      && currentIds.every((id, index) => id === wantedIds[index])) return;
    existing.forEach((card) => card.remove());
    document.querySelectorAll(`[${OWN}="error"]`).forEach((card) => card.remove());
    for (const record of scoped) {
      const card = makeCard(record);
      if (target.matches("[class*='grid']")) card.classList.add("platform-category-ad--grid-item");
      target.append(card);
    }
    target.dataset.platformAdsScope = key;
  }

  async function load(force = false) {
    queued = false;
    const country = countryFromLocation();
    const route = currentRoute();
    if(huRepairBlocksCategory(country)){
      requestController?.abort();requestController=null;removeOwned();return;
    }
    if (!country || isExcludedRoute(route.path)&&!isHomeRoute(route.path)) {
      requestController?.abort();
      requestController = null;
      recordsCache = null;
      recordsCacheKey = "";
      recordsCacheAt = 0;
      lastFetchKey = "";
      lastFetchAt = 0;
      inFlightKey = "";
      removeOwned();
      return;
    }
    const scriptParam = route.params.get("script");
    const isCyrillic = /[\u0400-\u04ff]/.test(route.path)
      || document.documentElement.lang.toLowerCase().includes("cyrl");
    const script = country === "rs" && (scriptParam === "cyr" || (!scriptParam && isCyrillic))
      ? "cyr"
      : scriptParam;
    const key = `${country}|${script || "default"}`;
    const now = Date.now();
    const matchingCache = recordsCache && recordsCacheKey === key;
    if (matchingCache) {
      render(recordsCache, country, key);
      if (now - recordsCacheAt < CACHE_TTL_MS) return;
    }
    if (inFlightKey === key) return;
    if (!force && lastFetchKey === key && now - lastFetchAt < CACHE_TTL_MS) return;
    if (recordsCache && recordsCacheKey !== key) removeOwned();
    inFlightKey = key;
    lastFetchKey = key;
    lastFetchAt = now;
    requestController?.abort();
    const controller = new AbortController();
    requestController = controller;
    document.querySelectorAll(`[${OWN}="error"]`).forEach((element) => element.remove());
    const url = new URL(ENDPOINT, window.location.href);
    url.searchParams.set("country", country);
    if (script === "cyr" || script === "latn") url.searchParams.set("script", script);
    try {
      const response = await fetch(url.toString(), { cache: "no-store", signal: controller.signal, credentials: "same-origin" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || payload.ok !== true || !Array.isArray(payload.records)) throw new Error("Invalid response");
      if (controller.signal.aborted) return;
      recordsCache = payload.records;
      recordsCacheKey = key;
      recordsCacheAt = Date.now();
      lastFetchAt = recordsCacheAt;
      render(payload.records, country, key);
    } catch (error) {
      if (controller.signal.aborted || error?.name === "AbortError") return;
      const routeNow = currentRoute();
      const parts = routeNow.path.split("/").filter(Boolean);
      if (knownCountries.has(normalize(parts[0]))) parts.shift();
      const hasExplicitCategory = Boolean(routeNow.params.get("category") || routeNow.params.get("categoryId"));
      const hasCategoryRoute = parts.length > 1 && categoryRoots.has(normalize(parts[0]));
      const hasSelectedCategory = [...document.querySelectorAll(
        "select[name*='category' i], select[data-testid*='category' i], input[name*='category' i]"
      )].some((control) => Boolean(control.value))
        || [...document.querySelectorAll("main button, [role='main'] button")].some((button) => {
          const style = window.getComputedStyle(button);
          return button.getAttribute("aria-pressed") === "true"
            || button.getAttribute("aria-selected") === "true"
            || /(^|\s)(active|selected|is-active|is-selected)(\s|$)/i.test(typeof button.className === "string" ? button.className : "")
            || /^(rgb\()?255,\s*255,\s*255\)?$/.test(style.color.replace(/\s/g, ""));
        });
      const target = !isExcludedRoute(routeNow.path) && (hasExplicitCategory || hasCategoryRoute || hasSelectedCategory)
        ? targetFor({ key: routeNow.params.get("category") || routeNow.params.get("categoryId") || parts[1] })
        : null;
      if (target) showError(target, error instanceof Error ? error.message : "", schedule, country, script);
    } finally {
      if (inFlightKey === key) inFlightKey = "";
    }
  }

  function schedule(force = false) {
    if (force) forceRefreshQueued = true;
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(() => {
      const forceNext = forceRefreshQueued;
      forceRefreshQueued = false;
      load(forceNext);
    });
  }

  function installStylesheet() {
    if (document.querySelector("link[data-platform-category-ads-css]")) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = SCRIPT?.dataset.styles || new URL("./public.css?v=6", SCRIPT?.src || window.location.href).href;
    link.dataset.platformCategoryAdsCss = "1";
    document.head.append(link);
    if(!document.querySelector("script[data-platform-mobile-navigation]")){
      const script=document.createElement("script");script.src=new URL("./mobile-navigation.js?v=3",SCRIPT?.src||window.location.href).href;
      script.dataset.platformMobileNavigation="1";script.defer=true;document.head.append(script);
    }
  }

  installStylesheet();
  const root = document.querySelector("#root") || document.body;
  new MutationObserver((mutations) => {
    const relevant = mutations.some((mutation) => {
      if (mutation.type === "attributes") return true;
      return [...mutation.addedNodes, ...mutation.removedNodes].some((node) =>
        !(node instanceof Element && node.matches(`[${OWN}]`))
      );
    });
    if (relevant) schedule();
  }).observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-pressed", "aria-selected", "class", "style", "value"],
  });
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("button, [role='option']")) {
      window.setTimeout(schedule, 0);
    }
  }, true);
  document.addEventListener("change", schedule, true);
  document.addEventListener("input",schedule,true);
  window.addEventListener("hashchange", schedule);
  window.addEventListener("popstate", schedule);
  window.addEventListener("pageshow", schedule);
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      schedule();
      return result;
    };
  }
  schedule();
})();
