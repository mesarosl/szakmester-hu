/* HU employment search enhancement. Loaded only by the /allasborze-allashirdetesek-allas-kereses renderer. */
(() => {
  "use strict";
  if (window.HuEmploymentMap) return;

  const script = document.currentScript;
  const base = new URL("../", script?.src || location.href);
  const searchEndpoint = new URL("php/hu-employment-search.php", base);
  const offersEndpoint = new URL("php/hu-employment-offers.php", base);
  const image = name => new URL(`images/${name}`, base).href;
  const route = () => {
    const raw = location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname;
    return raw.split("?")[0].replace(/\/+$/, "") || "/";
  };
  const isRoute = () => /(?:^|\/)allasborze-allashirdetesek-allas-kereses$/.test(route());
  const emptyFilters = () => ({ county: "", city: "", category: "", subcategory: "", workType: "",
    professionMode: "desired", workerStatus: "", country: "", workCounty: "", search: "" });
  const state = {
    root: null, mode: "seekers", filters: emptyFilters(),
    items: [], total: 0, nextOffset: 0, hasMore: false, stats: null, options: null, settlements: [],
    loading: false, error: "", controller: null, sequence: 0, ownOffers: [], authenticated: false,
    csrf: "", loginUrl: "", dialog: null, catalog: null, main: null, offerDraft: {}, countries: [],
    contextSequence: 0,
  };
  const workTypes = [
    ["full", "Teljes munkaidő"], ["part", "Részmunkaidő"], ["occasional", "Alkalmi munka"],
  ];
  const text = (tag, value, cls) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value !== undefined && value !== null) el.textContent = String(value);
    return el;
  };
  const number = value => Number.isFinite(Number(value)) ? new Intl.NumberFormat("hu-HU").format(Number(value)) : "–";
  function addStyle() {
    if (document.querySelector("[data-hu-employment-style]")) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL("css/hu-employment-map.css", base).href;
    link.dataset.huEmploymentStyle = "";
    document.head.append(link);
  }

  function buildWidget(main) {
    if (state.root?.isConnected) return;
    addStyle();
    const host = text("section", undefined, "hem");
    host.dataset.huEmploymentSearch = "";
    host.setAttribute("data-review-section", "5.36");
    const originalHero = main.querySelector("header.worker-search__hero");
    if (originalHero) originalHero.setAttribute("data-review-section", "5.54");
    host.setAttribute("aria-label", "Álláskeresők és munkalehetőségek keresése");

    const banner = text("div", undefined, "hem__banner");
    banner.setAttribute("aria-label", "Illusztrációk az álláskeresőkről és munkáltatókról");
    const people = text("button", undefined, "hem__banner-side hem__banner-side--people hem__mode hem__mode--seekers");
    const employers = text("button", undefined, "hem__banner-side hem__banner-side--employers hem__mode hem__mode--offers");
    people.type = "button"; people.dataset.mode = "seekers";
    people.setAttribute("aria-label", "Álláskeresők");
    employers.type = "button"; employers.dataset.mode = "offers";
    employers.setAttribute("aria-label", "Álláshirdetők");
    const peopleImg = document.createElement("img");
    peopleImg.src = image("szakmester-magyarorszag-allaskeresok-nyugdijas-fiatalok-munkasok-800.webp");
    peopleImg.srcset = `${image("szakmester-magyarorszag-allaskeresok-nyugdijas-fiatalok-munkasok-800.webp")} 800w, ${image("szakmester-magyarorszag-allaskeresok-nyugdijas-fiatalok-munkasok-1600.webp")} 1600w`;
    peopleImg.alt = "Különböző korú emberek, fiatalok, nyugdíjasok és dolgozók közös illusztrációja";
    peopleImg.sizes = "50vw";
    const employerImg = document.createElement("img");
    employerImg.src = image("szakmester-magyarorszag-munkaltatok-sikeres-vallalkozok-800.webp");
    employerImg.srcset = `${image("szakmester-magyarorszag-munkaltatok-sikeres-vallalkozok-800.webp")} 800w, ${image("szakmester-magyarorszag-munkaltatok-sikeres-vallalkozok-1600.webp")} 1600w`;
    employerImg.alt = "Női és férfi vállalkozók közös illusztrációja";
    employerImg.sizes = "50vw";
    people.append(peopleImg, text("span", "Álláskeresők", "hem__mode-label"));
    employers.append(employerImg, text("span", "Álláshirdetők", "hem__mode-label"));

    banner.append(people, employers);

    const filterPanel = text("div", undefined, "hem__filters");
    filterPanel.setAttribute("role", "group");
    filterPanel.setAttribute("aria-label", "Keresési szűrők");
    const county = makeSelect("county", "Megye", "Bármelyik megye");
    const city = makeSelect("city", "Város", "Bármelyik város");
    const category = makeSelect("category", "Szakmai kategória", "Bármely kategória");
    const subcategory = makeSelect("subcategory", "Alkategória", "Bármely alkategória");
    const workType = makeSelect("workType", "Munkavégzés formája", "Bármelyik forma");
    workType.select.multiple = true;
    workType.select.size = 5;
    filterPanel.append(county.wrap, city.wrap, category.wrap, subcategory.wrap, workType.wrap);
    const reset = text("button", "Szűrők törlése", "hem__reset");
    reset.type = "button"; reset.dataset.action = "reset";
    const professionMode = makeSelect("professionMode", "A kiválasztott szakma típusa", "Jövőben keresett munkák");
    const workerStatus = makeSelect("workerStatus", "Munkakereső státusza", "Mindegy");
    const country = makeSelect("country", "Vállal munkát ebben az országban", "Bármely ország");
    const workCounty = makeSelect("workCounty", "Vállalási terület (megye)", "Bármely megye");
    const searchWrap = text("label", undefined, "hem__field");
    searchWrap.append(text("span", "Szöveges keresés", "hem__label"));
    const searchInput = document.createElement("input");
    searchInput.type = "search"; searchInput.name = "search"; searchInput.dataset.filter = "search";
    searchInput.maxLength = 200; searchInput.placeholder = "Szakma, bemutatkozás vagy tapasztalat";
    searchInput.setAttribute("aria-label", "Szöveges keresés");searchWrap.append(searchInput);
    filterPanel.append(professionMode.wrap, workerStatus.wrap, country.wrap, workCounty.wrap, searchWrap, reset);

    const overview = text("div", undefined, "hem__overview");
    const mapPane = text("div", undefined, "hem__map-pane");
    const mapTitle = text("div", undefined, "hem__section-head");
    mapTitle.append(text("p", "MAGYARORSZÁG", "hem__eyebrow"), text("h3", "Megyei áttekintő", "hem__subheading"));
    const mapWrap = text("div", undefined, "hem__map-wrap");
    const mapStatus = text("p", "A térkép betöltése folyamatban.", "hem__map-status");
    mapStatus.setAttribute("role", "status");
    mapPane.append(mapTitle, mapWrap, mapStatus);
    const statsPane = text("aside", undefined, "hem__stats");
    statsPane.setAttribute("aria-label", "Szűrt összesítés");
    overview.append(mapPane, statsPane);

    const results = text("section", undefined, "hem__results");
    results.setAttribute("aria-labelledby", "hem-results-title");
    const resultHead = text("div", undefined, "hem__results-head");
    const resultTitle = text("h3", "Találatok", "hem__subheading");
    resultTitle.id = "hem-results-title";
    const resultCount = text("span", "Betöltés…", "hem__result-count");
    resultCount.setAttribute("aria-live", "polite");
    const employerCta = text("button", "Munka meghirdetése", "hem__employer-cta");
    employerCta.type = "button"; employerCta.dataset.action = "open-offer";
    resultHead.append(resultTitle, resultCount, employerCta);
    const resultStatus = text("p", "Adatok betöltése…", "hem__status");
    resultStatus.setAttribute("role", "status"); resultStatus.setAttribute("aria-live", "polite");
    const resultList = text("div", undefined, "hem__list");
    const more = text("button", "További 20 találat", "hem__more");
    more.type = "button"; more.dataset.action = "more"; more.hidden = true;
    results.append(resultHead, resultStatus, resultList, more);

    const ownOffers = text("section", undefined, "hem__own");
    ownOffers.hidden = true;
    ownOffers.append(text("h3", "Saját hirdetéseim", "hem__subheading"), text("div", undefined, "hem__own-list"));

    host.append(banner, overview, filterPanel, results, ownOffers);
    const referenceMap = main.querySelector(".hu-map-activity--compact");
    const anchor = main.querySelector(".worker-search__panel") || referenceMap || main.firstElementChild;
    if (anchor?.parentNode) anchor.parentNode.insertBefore(host, anchor);
    else main.append(host);
    main.dataset.hemActive = "";
    state.main = main;
    state.root = host;
    state.controls = { county, city, category, subcategory, workType, professionMode, workerStatus, country, workCounty,
      search: { select: searchInput }, mapWrap, mapStatus, statsPane, resultStatus, resultList, resultCount, more, ownOffers };
    host.addEventListener("click", handleClick);
    host.addEventListener("change", handleChange);
    host.addEventListener("input", handleSearchInput);
    renderMode();
    fetchConfig();
    fetchSettlements();
    fetchCountries();
    fetchResults(true);
  }

  function makeSelect(key, label, placeholder) {
    const wrap = text("label", undefined, "hem__field");
    wrap.append(text("span", label, "hem__label"));
    const select = document.createElement("select");
    select.name = key;
    select.dataset.filter = key;
    select.setAttribute("aria-label", label);
    select.append(new Option(placeholder, ""));
    wrap.append(select);
    return { wrap, select };
  }

  async function fetchSettlements() {
    try {
      const response = await fetch(new URL("data/hu-employment-settlements.json", base), { cache: "force-cache" });
      if (!response.ok) throw Error("Settlement vocabulary unavailable");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.every(row => typeof row.name === "string" && typeof row.county === "string")) return;
      state.settlements = rows;
      if (state.root?.isConnected) updateOptions();
    } catch { /* Approved listing locations still remain selectable if the vocabulary is temporarily unavailable. */ }
  }
  async function fetchCountries() {
    try {
      const response = await fetch(new URL("data/work-countries.json", base), { cache: "force-cache" });
      if (!response.ok) return;
      const rows = await response.json();
      if (!Array.isArray(rows)) return;
      state.countries = rows.filter(row => typeof row.code === "string" && typeof row.name === "string");
      if (state.root?.isConnected) updateOptions();
    } catch { /* No replacement countries are invented. */ }
  }
  let searchTimer;
  function handleSearchInput(event) {
    if (event.target?.dataset.filter !== "search") return;
    state.filters.search = event.target.value.trim();
    clearTimeout(searchTimer); searchTimer = setTimeout(() => { if (state.root?.isConnected) fetchResults(true); }, 150);
  }

  function renderMode() {
    if (!state.root) return;
    state.root.dataset.mode = state.mode;
    state.root.querySelectorAll(".hem__mode").forEach(button => {
      const selected = button.dataset.mode === state.mode;
      button.setAttribute("aria-pressed", String(selected));
    });
    const isOffers = state.mode === "offers";
    drawMap();
    ["professionMode", "workerStatus", "country", "workCounty"].forEach(key => { state.controls[key].wrap.hidden = isOffers; });
    state.root.setAttribute("aria-label", isOffers ? "Állásajánlatok keresése" : "Álláskeresők keresése");
    const employerCta = state.root.querySelector(".hem__employer-cta");
    employerCta.hidden = !isOffers;
    employerCta.disabled = isOffers && !state.authenticated;
    employerCta.textContent = isOffers
      ? (state.authenticated ? "Munka meghirdetése" : "Munkáltatói belépés ellenőrzése…")
      : "Munka meghirdetése";
    state.controls.ownOffers.hidden = !isOffers || !state.authenticated;
    state.controls.resultList.replaceChildren();
  }

  function handleClick(event) {
    const button = event.target.closest("button");
    if (!button || !state.root.contains(button)) return;
    if (button.dataset.mode) {
      const next = button.dataset.mode;
      if (next !== state.mode) {
        state.mode = next;
        state.authenticated = false;
        state.csrf = "";
        state.loginUrl = "";
        state.ownOffers = [];
        state.stats = null;
        state.contextSequence += 1;
        state.filters = emptyFilters();
        syncFilters();
        renderMode();
        fetchResults(true);
        if (next === "offers") {
          const cta = state.root.querySelector(".hem__employer-cta");
          cta.disabled = true;
          cta.textContent = "Fiók ellenőrzése…";
          loadOwnOffers();
        }
      }
    } else if (button.dataset.action === "reset") {
      state.filters = emptyFilters();
      syncFilters();
      fetchResults(true);
    } else if (button.dataset.action === "more") {
      fetchResults(false);
    } else if (button.dataset.action === "open-offer") {
      openOfferDialog();
    } else if (button.dataset.action === "withdraw") {
      withdrawOffer(button.dataset.id);
    }
  }

  function handleChange(event) {
    const select = event.target.closest("select[data-filter]");
    if (!select) return;
    const key = select.dataset.filter;
    state.filters[key] = key === "workType"
      ? Array.from(select.selectedOptions).map(option => option.value).filter(Boolean).join(",")
      : select.value;
    if (key === "professionMode") { state.filters.subcategory = ""; updateOptions(); }
    if (key === "workType") updateOptions();
    if (key === "county") {
      state.filters.city = "";
      updateOptions();
    }
    if (key === "category") {
      state.filters.subcategory = "";
      updateOptions();
    }
    fetchResults(true);
  }

  function syncFilters() {
    Object.entries(state.filters).forEach(([key, value]) => {
      const control = state.controls?.[key]?.select;
      if (control) control.value = value;
    });
    updateOptions();
  }

  function updateOptions() {
    const options = state.options || {};
    const { county, city, category, subcategory, workType, professionMode, workerStatus, country, workCounty } = state.controls;
    fill(county.select, (options.counties || []).map(value => [value, value]), "Bármelyik megye");
    const locations = new Map([...state.settlements, ...(options.cities || [])].map(value => [`${value.county}|${value.name}`, value]));
    const cities = Array.from(locations.values())
      .filter(value => !state.filters.county || value.county === state.filters.county)
      .sort((a, b) => a.name.localeCompare(b.name, "hu"));
    fill(city.select, cities.map(value => [value.name, value.name]), "Bármelyik város");
    fill(category.select, (options.categories || []).map(value => [value.slug, value.name]), "Bármely kategória");
    const children = (options.subcategories || []).filter(value => !state.filters.category || value.parentSlug === state.filters.category);
    fill(subcategory.select, children.map(value => [`${value.parentSlug}/${value.slug}`, value.name]), "Bármely alkategória");
    fill(workType.select, state.mode === "seekers" ? [...workTypes, ["side", "Másodállás"]] : workTypes, "Bármelyik forma");
    fill(professionMode.select, [["experience", "Korábban végzett munkák"]], "Jövőben keresett munkák");
    professionMode.select.options[0].value = "desired";
    fill(workerStatus.select, [["other", "Egyéb"], ["student", "Tanuló"], ["retired", "Nyugdíjas"]], "Mindegy");
    fill(country.select, state.countries.map(value => [value.code, value.name]), "Bármely ország");
    fill(workCounty.select, (options.counties || []).map(value => [value, value]), "Bármely megye");
    professionMode.select.value = state.filters.professionMode;
    workerStatus.select.value = state.filters.workerStatus;
    country.select.value = state.filters.country;
    workCounty.select.value = state.filters.workCounty;
    county.select.value = state.filters.county;
    city.select.value = state.filters.city;
    category.select.value = state.filters.category;
    subcategory.select.value = state.filters.subcategory;
    Array.from(workType.select.options).forEach(option => {
      option.selected = state.filters.workType ? state.filters.workType.split(",").includes(option.value) : option.value === "";
    });
    city.select.disabled = !cities.length;
    subcategory.select.disabled = !children.length;
  }

  function fill(select, items, placeholder) {
    const current = select.value;
    select.replaceChildren(new Option(placeholder, ""));
    items.forEach(([value, label]) => select.append(new Option(label, value)));
    if (Array.from(select.options).some(option => option.value === current)) select.value = current;
  }

  async function fetchConfig() {
    try {
      const response = await fetch(new URL("data/map-finder-config.json", base), { cache: "no-store" });
      if (!response.ok) throw new Error("A megyei térkép nem érhető el.");
      const data = await response.json();
      const config = data?.variants?.hu?.map;
      if (!Array.isArray(config?.regions) || !config.regions.every(region => typeof region.name === "string" && typeof region.d === "string")) {
        throw new Error("A megyei térkép adatai hibásak.");
      }
      state.catalog = config;
      drawMap();
    } catch {
      if (state.controls?.mapStatus) state.controls.mapStatus.textContent = "A megyei térkép most nem tölthető be. A találatok ettől még használhatók.";
    }
  }

  function countyCountPoint(region) {
    const coordinates = (region.d.match(/-?(?:\d*\.)?\d+/g) || []).map(Number);
    const xs = [], ys = [];
    for (let i = 0; i + 1 < coordinates.length; i += 2) {
      xs.push(coordinates[i]); ys.push(coordinates[i + 1]);
    }
    if (!xs.length) return null;
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    // Pest surrounds Budapest; keep its count below the capital's own label.
    return { x: (left + right) / 2, y: (top + bottom) / 2 + (region.name === "Pest" ? (bottom - top) * .22 : 0) };
  }

  function drawMap() {
    const config = state.catalog;
    if (!config || !state.controls?.mapWrap) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", config.viewBox || "0 0 900 500");
    svg.setAttribute("role", "group");
    const subject = state.mode === "offers" ? "meghirdetett állás" : "munkakereső";
    svg.setAttribute("aria-label", `Magyarország megyéi: ${state.mode === "offers" ? "meghirdetett állások" : "munkakeresők"} száma. Szűréshez válasszon megyét.`);
    svg.classList.add("hem__map");
    const countyCounts = state.stats?.countyCounts || {};
    const maxCount = Math.max(0, ...Object.values(countyCounts).map(value => Number(value) || 0));
    const labels = [];
    config.regions.forEach(region => {
      const county = region.name === "Csongrád" ? "Csongrád-Csanád" : region.name;
      const path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute("d", region.d);
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      path.dataset.county = county;
      const rawCount = countyCounts[county] ?? countyCounts[region.name];
      const count = typeof rawCount === "number" && Number.isFinite(rawCount) && rawCount >= 0 ? rawCount : undefined;
      const description = `${county}: ${count === undefined ? "nincs adat" : `${number(count)} ${subject}`}`;
      path.setAttribute("aria-label", description);
      if (count !== undefined && maxCount > 0) {
        const ratio = Number(count) / maxCount;
        path.dataset.countLevel = ratio === 0 ? "0" : ratio < .25 ? "1" : ratio < .5 ? "2" : ratio < .75 ? "3" : "4";
      }
      if (state.filters.county === county) path.classList.add("is-selected");
      const title = document.createElementNS(svg.namespaceURI, "title");
      title.textContent = description;
      path.append(title);
      path.addEventListener("click", () => chooseMapCounty(county));
      path.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          chooseMapCounty(county);
        }
      });
      svg.append(path);
      const point = countyCountPoint(region);
      if (point) {
        const label = document.createElementNS(svg.namespaceURI, "text");
        label.setAttribute("x", String(point.x));
        label.setAttribute("y", String(point.y));
        label.setAttribute("aria-hidden", "true");
        label.classList.add("hem__map-count");
        label.textContent = count === undefined ? "–" : number(count);
        labels.push(label);
      }
    });
    svg.append(...labels);
    state.controls.mapWrap.replaceChildren(svg);
    state.controls.mapStatus.textContent = state.loading ? "A szűrt megyei adatok frissülnek." : "Válasszon megyét a térképen vagy a szűrőlistában.";
  }

  function chooseMapCounty(county) {
    state.filters.county = state.filters.county === county ? "" : county;
    state.filters.city = "";
    syncFilters();
    fetchResults(true);
  }

  async function fetchResults(reset) {
    if (!state.root?.isConnected) return;
    if (reset) {
      state.items = [];
      state.total = 0;
      state.nextOffset = 0;
      state.hasMore = false;
    }
    state.controller?.abort();
    const controller = new AbortController();
    state.controller = controller;
    const token = ++state.sequence;
    const offset = reset ? 0 : state.nextOffset;
    const query = new URLSearchParams({ mode: state.mode, offset: String(offset), limit: "20" });
    Object.entries(state.filters).forEach(([key, value]) => { if (value) query.set(key, value); });
    state.loading = true;
    state.error = "";
    showLoading(reset);
    try {
      const response = await fetch(`${searchEndpoint.href}?${query}`, { cache: "no-store", credentials: "same-origin", signal: controller.signal });
      const payload = await response.json();
      if (!response.ok || payload?.ok !== true || payload.mode !== state.mode || !Array.isArray(payload.items) ||
          !Number.isInteger(payload.total) || !payload.stats || !payload.options) {
        throw new Error("A keresési adatokat most nem sikerült betölteni.");
      }
      if (token !== state.sequence || !state.root?.isConnected) return;
      state.items = reset ? payload.items : state.items.concat(payload.items);
      state.total = payload.total;
      state.hasMore = payload.hasMore === true;
      state.nextOffset = Number.isInteger(payload.nextOffset) ? payload.nextOffset : state.items.length;
      state.stats = payload.stats;
      state.options = payload.options;
      state.loading = false;
      updateOptions();
      drawMap();
      renderStats();
      renderItems();
    } catch (error) {
      if (controller.signal.aborted || token !== state.sequence) return;
      state.loading = false;
      state.error = error instanceof Error ? error.message : "A keresés átmenetileg nem érhető el.";
      state.controls.resultStatus.replaceChildren(text("span", state.error));
      const retry = text("button", "Újrapróbálom", "hem__retry");
      retry.type = "button";
      retry.addEventListener("click", () => fetchResults(true), { once: true });
      state.controls.resultStatus.append(" ", retry);
      if (reset) {
        const errorCard = text("div", undefined, "hem__empty hem__empty--error");
        errorCard.append(text("p", "A találatok most nem érhetők el."));
        errorCard.append(text("span", "Próbálja újra később; nem jelenítünk meg helyettesítő adatokat."));
        state.controls.resultList.replaceChildren(errorCard);
      }
      state.controls.resultCount.textContent = "Az adatok nem érhetők el";
      state.controls.more.hidden = true;
      state.controls.mapStatus.textContent = "A térkép adatai sem frissültek.";
    }
  }

  function showLoading(reset) {
    state.controls.resultStatus.textContent = reset ? "A szűrt találatok betöltése…" : "További találatok betöltése…";
    state.controls.resultCount.textContent = reset ? "Betöltés…" : `${number(state.items.length)} / ${number(state.total)}`;
    if (reset) {
      state.controls.resultList.replaceChildren(...Array.from({ length: 4 }, () => {
        const skeleton = text("div", undefined, "hem__skeleton");
        skeleton.setAttribute("aria-hidden", "true");
        return skeleton;
      }));
    }
    state.controls.more.hidden = true;
    if (state.catalog) drawMap();
  }

  function renderStats() {
    const stats = state.stats || {};
    const rows = state.mode === "seekers" ? [
      ["Munkát kereső", number(stats.total)],
      ["Legtöbb kereső város", stats.topCity ? `${stats.topCity.name} · ${number(stats.topCity.count)}` : "Nincs városi adat"],
      ...workTypes.map(([type, label]) => [label, number(stats.workTypes?.[type])]),
    ] : [
      ["Új állások · 7 nap", number(stats.newCount)],
      ["Legtöbb keresett munkatárs", stats.topCity ? `${stats.topCity.name} · ${number(stats.topCity.count)} fő` : "Nincs városi adat"],
      ...workTypes.map(([type, label]) => [label, number(stats.workTypes?.[type])]),
    ];
    const list = text("dl", undefined, "hem__stats-list");
    rows.forEach(([label, value]) => {
      list.append(text("dt", label), text("dd", value));
    });
    const caption = text("p", state.mode === "seekers" ? "Szűrt munkakeresői adatok" : "Szűrt álláshirdetési adatok", "hem__eyebrow");
    const children = [caption, list];
    const demoCount = Number(stats.demoCount);
    if (Number.isFinite(demoCount) && demoCount > 0) {
      const note = text("p", `Próbaadat: ${number(demoCount)}. A fiktív rekordok nem valós munkakeresői vagy álláshirdetési darabszámok.`, "hem__demo-note");
      note.setAttribute("role", "note");
      children.push(note);
    }
    state.controls.statsPane.replaceChildren(...children);
  }

  function renderItems() {
    const { resultList, resultStatus, resultCount, more } = state.controls;
    resultList.replaceChildren();
    resultCount.textContent = `${number(state.total)} találat`;
    resultStatus.textContent = state.total
      ? `Megjelenítve: ${number(state.items.length)} / ${number(state.total)}`
      : hasActiveFilter() ? "A megadott feltételekre nincs találat." : state.mode === "seekers"
        ? "Jelenleg nincs megjeleníthető munkakeresői profil." : "Jelenleg nincs megjeleníthető álláshirdetés.";
    if (!state.items.length) {
      const empty = text("div", undefined, "hem__empty");
      empty.append(text("p", state.total === 0 ? "Most nincs megjeleníthető találat." : "Egyelőre nincs megjeleníthető elem."));
      empty.append(text("span", "Az összesítés kizárólag a szolgáltatott nyilvános adatokból készül."));
      resultList.append(empty);
    } else {
      state.items.forEach(item => resultList.append(renderCard(item)));
    }
    more.hidden = !state.hasMore;
    more.disabled = state.loading;
    more.textContent = state.loading ? "Betöltés…" : `További 20 találat · ${number(Math.max(0, state.total - state.items.length))} maradt`;
  }

  function hasActiveFilter() {
    return Object.values(state.filters).some(Boolean);
  }

  function occupationSelections(item, categories) {
    const names = new Map((categories || []).map(row => [row.slug, row.name]));
    const selected = slugs => Array.isArray(slugs) ? slugs.map(slug => names.get(slug) || slug).join(" · ") : "";
    return [
      ["Korábban végzett munkák", selected(item.experienceCategorySlugs) || "Nincs megadva"],
      ["Jövőben keresett munkák", selected(item.desiredCategorySlugs || item.categorySlugs) || "Nincs megadva"],
    ];
  }

  function renderCard(item) {
    const card = text("article", undefined, "hem__card");
    if (item.isTest === true || item.isFictional === true) {
      const badge = text("span", "Próbaadat · fiktív", "hem__demo-badge");
      badge.setAttribute("aria-label", "Fiktív próbaadat, nem valós hirdetés");
      card.append(badge);
    }
    const title = text("h4", item.title || item.displayName || item.company || "Hirdetés", "hem__card-title");
    const href = validHref(item.href);
    if (href) {
      const link = document.createElement("a");
      link.href = href;
      link.className = "hem__title-link";
      link.append(title);
      card.append(link);
    } else card.append(title);
    const meta = [item.city, item.county, item.company].filter(value => typeof value === "string" && value.trim());
    if (meta.length) card.append(text("p", meta.join(" · "), "hem__card-meta"));
    if (state.mode === "seekers") {
      for (const [label, value] of occupationSelections(item, state.options?.categories)) {
        const row = text("p", undefined, "hem__card-tags");
        row.append(text("strong", label + ": "), document.createTextNode(value));
        card.append(row);
      }
    }
    const categoryLabels = (item.subcategories || []).map(value => value?.name).filter(Boolean);
    if (categoryLabels.length) card.append(text("p", categoryLabels.join(" · "), "hem__card-tags"));
    const types = (item.workTypes || []).map(id => workTypes.find(item => item[0] === id)?.[1] || (id === "side" ? "Másodállás" : "")).filter(Boolean);
    if (types.length) card.append(text("p", types.join(" · "), "hem__card-tags"));
    if (item.description) card.append(text("p", item.description, "hem__card-description"));
    const contacts = item.publicContacts || {};
    const contactRow = text("div", undefined, "hem__contacts");
    if (contacts.phone) {
      const phone = text("a", `Telefon: ${contacts.phone}`, "hem__contact");
      phone.href = `tel:${String(contacts.phone).replace(/[^\d+]/g, "")}`;
      contactRow.append(phone);
    }
    if (contacts.email) {
      const email = text("a", "E-mail küldése", "hem__contact");
      email.href = `mailto:${encodeURIComponent(contacts.email)}`;
      contactRow.append(email);
    }
    if (contactRow.childNodes.length) card.append(contactRow);
    return card;
  }

  function validHref(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, base);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return "";
      return url.href;
    } catch { return ""; }
  }

  async function loadOwnOffers() {
    if (!state.root?.isConnected || state.mode !== "offers") return false;
    const sequence = ++state.contextSequence;
    try {
      const response = await fetch(offersEndpoint, { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data?.ok !== true || !Array.isArray(data.offers)) throw new Error("A saját hirdetések most nem tölthetők be.");
      if (sequence !== state.contextSequence || !state.root?.isConnected || state.mode !== "offers") return false;
      const nextAuthenticated = data.authenticated === true;
      const nextCsrf = typeof data.csrf === "string" ? data.csrf : "";
      if (state.authenticated !== nextAuthenticated || state.csrf !== nextCsrf) {
        state.ownOffers = [];
        state.csrf = "";
      }
      state.authenticated = nextAuthenticated;
      state.csrf = nextAuthenticated ? nextCsrf : "";
      state.loginUrl = validHref(data.loginUrl);
      state.ownOffers = nextAuthenticated ? data.offers : [];
      state.controls.ownOffers.hidden = !state.authenticated;
      const cta = state.root.querySelector(".hem__employer-cta");
      cta.disabled = false;
      cta.textContent = state.authenticated ? "Munka meghirdetése" : "Munkáltatói bejelentkezés";
      renderOwnOffers();
      return true;
    } catch {
      if (sequence !== state.contextSequence || !state.root?.isConnected || state.mode !== "offers") return false;
      state.authenticated = false;
      state.csrf = "";
      state.loginUrl = "";
      state.ownOffers = [];
      state.controls.ownOffers.hidden = true;
      if (state.root?.isConnected) {
        const cta = state.root.querySelector(".hem__employer-cta");
        cta.disabled = false;
        cta.textContent = "Munkáltatói bejelentkezés";
        state.controls.resultStatus.textContent = "A munkáltatói fiók állapotát most nem sikerült ellenőrizni.";
      }
      return false;
    }
  }

  function renderOwnOffers() {
    const list = state.controls.ownOffers.querySelector(".hem__own-list");
    list.replaceChildren();
    if (!state.ownOffers.length) {
      list.append(text("p", "Ehhez a fiókhoz még nincs saját hirdetés.", "hem__own-empty"));
      return;
    }
    state.ownOffers.forEach(offer => {
      const row = text("article", undefined, "hem__own-card");
      row.append(text("strong", offer.title || "Hirdetés"));
      const statuses = { pending: "Ellenőrzésre vár", approved: "Jóváhagyott", rejected: "Elutasított",
        hidden: "Elrejtett", withdrawn: "Visszavont" };
      row.append(text("span", statuses[offer.status] || "Státusz nem érhető el"));
      if (offer.expiresAt) row.append(text("span", `Lejárat: ${offer.expiresAt}`));
      if (offer.status !== "withdrawn" && offer.id !== undefined) {
        const withdraw = text("button", "Visszavonás", "hem__withdraw");
        withdraw.type = "button"; withdraw.dataset.action = "withdraw"; withdraw.dataset.id = String(offer.id);
        row.append(withdraw);
      }
      list.append(row);
    });
  }

  async function openOfferDialog() {
    const dialog = ensureDialog();
    if (!dialog.open) dialog.showModal();
    const body = dialog.querySelector(".hem__dialog-body");
    body.replaceChildren(text("p", "Munkáltatói fiók ellenőrzése…", "hem__context-status"));
    state.authenticated = false;
    state.csrf = "";
    state.loginUrl = "";
    state.ownOffers = [];
    state.controls.ownOffers.hidden = true;
    const contextLoaded = await loadOwnOffers();
    if (!dialog.isConnected || !dialog.open) return;
    if (!contextLoaded) {
      body.replaceChildren(text("p", "A fiókállapotot most nem sikerült ellenőrizni. A piszkozat megmaradt.", "hem__context-status"));
      const retry = text("button", "Ellenőrzés újra", "hem__submit");
      retry.type = "button";
      retry.addEventListener("click", () => { dialog.close(); void openOfferDialog(); });
      body.append(retry);
      return;
    }
    if (!state.authenticated) {
      body.replaceChildren(text("p", "Álláshirdetést meglévő, bejelentkezett munkáltatói fiókkal lehet beküldeni. A beküldés adminisztrátori jóváhagyás után válhat nyilvánossá."));
      if (state.loginUrl) {
        const login = text("a", "Bejelentkezés");
        login.href = state.loginUrl;
        login.className = "hem__submit";
        body.append(login);
      } else body.append(text("p", "A bejelentkezési hivatkozás jelenleg nem érhető el."));
      return;
    }
    renderOfferForm(body, dialog);
  }

  function renderOfferForm(body, dialog) {
    const form = document.createElement("form");
    form.className = "hem__offer-form";
    form.addEventListener("submit", submitOffer);
    const inputs = [
      ["title", "Munkakör megnevezése", "text", true],
      ["company", "Cég / munkáltató", "text", true],
      ["description", "A feladat rövid leírása", "textarea", true],
      ["county", "Megye", "select", true],
      ["city", "Város", "text", true],
      ["category", "Jóváhagyott szakmai kategória", "select", true],
      ["subcategory", "Alkategória (nem kötelező)", "select", false],
      ["workType", "Munkavégzés formája", "select", true],
      ["positions", "Keresett munkatársak száma", "number", true],
      ["phone", "Telefonszám (a telefonszám vagy az e-mail cím megadása kötelező)", "tel", false],
      ["email", "Kapcsolati e-mail (a telefonszám vagy az e-mail cím megadása kötelező)", "email", false],
    ];
    inputs.forEach(([name, label, type, required]) => {
      const field = text("label", undefined, "hem__dialog-field");
      field.append(text("span", label));
      let control;
      if (type === "textarea") {
        control = document.createElement("textarea"); control.rows = 4; control.minLength = 40; control.maxLength = 5000;
      } else if (type === "select") {
        control = document.createElement("select");
        if (name === "county") (state.options?.counties || []).forEach(value => control.append(new Option(value, value)));
        if (name === "category") (state.options?.categories || []).forEach(value => control.append(new Option(value.name, value.slug)));
        if (name === "subcategory") {
          control.append(new Option("Nincs megadva", ""));
          (state.options?.subcategories || []).forEach(value => control.append(new Option(value.name, `${value.parentSlug}/${value.slug}`)));
        }
        if (name === "workType") workTypes.forEach(([id, value]) => control.append(new Option(value, id)));
      } else {
        control = document.createElement("input");
        control.type = type;
        if (name === "title") { control.minLength = 5; control.maxLength = 120; }
        else if (name === "company") { control.minLength = 2; control.maxLength = 120; }
        else if (name === "positions") { control.min = "1"; control.max = "1000"; control.step = "1"; control.value = "1"; }
        else { control.maxLength = 120; }
      }
      control.name = name;
      if (required) control.required = true;
      if (Object.prototype.hasOwnProperty.call(state.offerDraft, name)) {
        control.value = String(state.offerDraft[name] ?? "");
      }
      if (name === "category") control.addEventListener("change", () => {
        const child = form.elements.namedItem("subcategory");
        const allowed = new Set((state.options?.subcategories || [])
          .filter(item => item.parentSlug === control.value)
          .map(item => `${item.parentSlug}/${item.slug}`));
        Array.from(child.options).forEach(option => {
          if (option.value && !allowed.has(option.value)) option.remove();
        });
        (state.options?.subcategories || [])
          .filter(item => item.parentSlug === control.value)
          .forEach(item => {
            const value = `${item.parentSlug}/${item.slug}`;
            if (!Array.from(child.options).some(option => option.value === value)) {
              child.append(new Option(item.name, value));
            }
          });
        child.value = "";
        saveOfferDraft(form);
      });
      field.append(control); form.append(field);
    });
    const expiryField = text("label", undefined, "hem__dialog-field");
    expiryField.append(text("span", "Lejárat"));
    const expiry = document.createElement("input"); expiry.type = "date"; expiry.name = "expiresAt"; expiry.required = true;
    const today = new Date();
    const expiration = new Date(today); expiration.setDate(expiration.getDate() + 30);
    const maximum = new Date(today); maximum.setDate(maximum.getDate() + 90);
    const dateValue = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    expiry.value = state.offerDraft.expiresAt || dateValue(expiration);
    expiry.min = dateValue(today);
    expiry.max = dateValue(maximum);
    if (state.offerDraft.expiresAt) expiry.value = state.offerDraft.expiresAt;
    expiryField.append(expiry); form.append(expiryField);
    const consentLabel = text("label", undefined, "hem__consent");
    const consent = document.createElement("input"); consent.type = "checkbox"; consent.name = "consent"; consent.required = true;
    consent.checked = state.offerDraft.consent === true;
    consentLabel.append(consent, text("span", "Hozzájárulok a megadott cég- és kapcsolati adatok megjelenítéséhez."));
    form.append(consentLabel);
    form.append(text("p", "A beküldött hirdetés függő státuszú; csak adminisztrátori jóváhagyás után jelenhet meg.", "hem__pending-note"));
    const status = text("p", "", "hem__form-status"); status.setAttribute("role", "status");
    const submit = text("button", "Beküldés ellenőrzésre", "hem__submit"); submit.type = "submit";
    form.append(status, submit);
    body.replaceChildren(form);
    form.addEventListener("input", () => saveOfferDraft(form));
    form.addEventListener("change", () => saveOfferDraft(form));
  }

  function saveOfferDraft(form) {
    const fields = ["title", "company", "description", "county", "city", "category", "subcategory", "workType", "phone", "email", "expiresAt"];
    fields.forEach(key => {
      const field = form.elements.namedItem(key);
      if (field) state.offerDraft[key] = field.value;
    });
    const consent = form.elements.namedItem("consent");
    state.offerDraft.consent = Boolean(consent?.checked);
  }

  function ensureDialog() {
    if (state.dialog?.isConnected) return state.dialog;
    const dialog = text("dialog", undefined, "hem__dialog");
    const panel = text("div", undefined, "hem__dialog-panel");
    const head = text("header", undefined, "hem__dialog-head");
    head.append(text("p", "MUNKÁLTATÓKNAK", "hem__eyebrow"), text("h2", "Álláshirdetés feladása", "hem__subheading"));
    const close = text("button", "Bezárás", "hem__dialog-close"); close.type = "button";
    close.addEventListener("click", () => dialog.close());
    head.append(close);
    const body = text("div", undefined, "hem__dialog-body");
    panel.append(head, body); dialog.append(panel);
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    document.body.append(dialog);
    state.dialog = dialog;
    return dialog;
  }

  async function submitOffer(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector(".hem__form-status");
    const submit = form.querySelector('[type="submit"]');
    const values = Object.fromEntries(new FormData(form).entries());
    const split = String(values.subcategory || "").split("/");
    const payload = {
      action: "submit", title: String(values.title || "").trim(), company: String(values.company || "").trim(),
      description: String(values.description || "").trim(), county: values.county, city: String(values.city || "").trim(),
      category: values.category, subcategory: split.length === 2 ? `${split[0]}/${split[1]}` : "",
      workType: values.workType, phone: String(values.phone || "").trim(), email: String(values.email || "").trim(),
      positions: Number(values.positions || 1),
      consent: form.elements.namedItem("consent").checked, expiresAt: values.expiresAt,
    };
    saveOfferDraft(form);
    const validationMessage = validateOfferPayload(payload);
    if (validationMessage) {
      status.textContent = validationMessage;
      return;
    }
    submit.disabled = true; status.textContent = "Beküldés…";
    try {
      const response = await fetch(offersEndpoint, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRF-Token": state.csrf },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || data?.ok !== true || data.status !== "pending" || !data.offer) {
        if (data?.loginUrl) state.loginUrl = validHref(data.loginUrl);
        if (response.status === 401 || response.status === 403 || data?.authenticated === false) {
          state.authenticated = false;
          state.csrf = "";
          state.ownOffers = [];
          if (state.controls) state.controls.ownOffers.hidden = true;
        }
        throw new Error(data?.error || "A hirdetés nem érkezett be. Ellenőrizze az adatokat, majd próbálja újra.");
      }
      state.offerDraft = {};
      if (!state.root?.isConnected) return;
      status.textContent = "A hirdetés ellenőrzésre vár. Jóváhagyásig nem jelenik meg nyilvánosan.";
      state.ownOffers.unshift(data.offer);
      renderOwnOffers();
      form.reset();
      setTimeout(() => state.dialog?.close(), 1800);
    } catch (error) {
      if (!state.root?.isConnected) return;
      status.textContent = error instanceof Error ? error.message : "A beküldés most nem sikerült.";
      submit.disabled = false;
    }
  }

  function validateOfferPayload(payload) {
    if (payload.title.length < 5 || payload.title.length > 120) return "A munkakör megnevezése 5–120 karakter legyen.";
    if (payload.company.length < 2 || payload.company.length > 120) return "A munkáltató neve 2–120 karakter legyen.";
    if (payload.description.length < 40 || payload.description.length > 5000) return "A leírás 40–5000 karakter legyen.";
    if (!payload.phone && !payload.email) return "Telefonszámot vagy e-mail címet adjon meg.";
    if (!payload.consent) return "A hirdetés beküldéséhez szükséges az adatközlési hozzájárulás.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.expiresAt)) return "Adjon meg érvényes lejárati dátumot.";
    const today = new Date();
    const current = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    const expiry = new Date(`${payload.expiresAt}T00:00:00Z`);
    if (!Number.isFinite(expiry.getTime()) || expiry.toISOString().slice(0, 10) !== payload.expiresAt) return "Adjon meg érvényes lejárati dátumot.";
    const days = Math.round((expiry.getTime() - current.getTime()) / 86400000);
    if (!Number.isFinite(days) || days < 0 || days > 90) return "A lejárat a mai nap és a következő 90 nap közé essen.";
    return "";
  }

  async function withdrawOffer(id) {
    if (!id || !window.confirm("Visszavonja ezt a saját hirdetést?")) return;
    try {
      const response = await fetch(offersEndpoint, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRF-Token": state.csrf },
        body: JSON.stringify({ action: "withdraw", id }),
      });
      const data = await response.json();
      if (!response.ok || data?.ok !== true) throw new Error(data?.error || "A hirdetés visszavonása nem sikerült.");
      await Promise.all([loadOwnOffers(), fetchResults(true)]);
    } catch (error) {
      if (state.controls) state.controls.resultStatus.textContent = error instanceof Error ? error.message : "A visszavonás most nem sikerült.";
    }
  }

  function mount() {
    if (!isRoute()) { unmount(); return; }
    const main = document.querySelector("main.worker-search");
    if (!main) return;
    main.dataset.hemActive = "";
    state.main = main;
    if (state.root?.isConnected) return;
    buildWidget(main);
  }

  function unmount() {
    state.controller?.abort();
    state.controller = null;
    if (state.root) {
      state.root.removeEventListener("click", handleClick);
      state.root.removeEventListener("change", handleChange);
      state.root.removeEventListener("input", handleSearchInput);
      state.root.remove();
    }
    state.dialog?.remove();
    if (state.main) delete state.main.dataset.hemActive;
    state.root = null; state.controls = null; state.dialog = null;
    state.main = null;
    state.sequence += 1;
    clearTimeout(searchTimer);
    state.contextSequence += 1;
  }

  function routeChange() {
    if (!isRoute()) { unmount(); return; }
    let tries = 0;
    const seek = () => {
      if (!isRoute() || state.root?.isConnected) return;
      mount();
      if (!state.root && tries++ < 30) window.setTimeout(seek, 140);
    };
    window.setTimeout(seek, 50);
  }

  window.addEventListener("hashchange", routeChange);
  window.addEventListener("popstate", routeChange);
  document.addEventListener("click", event => {
    if (event.target.closest("a[href]")) window.setTimeout(routeChange, 80);
  }, true);
  document.addEventListener("DOMContentLoaded", routeChange, { once: true });
  routeChange();
  window.HuEmploymentMap = { refresh: () => fetchResults(true), destroy: unmount };
})();
