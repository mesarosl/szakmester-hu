/* Narrow worker search for the older Loopia bundle. Only the reviewed public projection is read. */
(() => {
  "use strict";
  const route = "/allasborze-allashirdetesek-allas-kereses";
  const groups = [["haz", "Ház & Lakás"], ["auto", "Autó & Jármű"], ["egyeb", "Egyéb szolgáltatások"]];
  const counties = ["Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén", "Budapest", "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves", "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy", "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala"];
  const workTypes = [["full", "Teljes munkaidő"], ["part", "Részmunkaidő"], ["side", "Mellékállás"], ["occasional", "Alkalmi munka"]];
  const professionModes = [["desired", "Jövőben keresett munkák"], ["experience", "Korábban végzett munkák"]];
  const statuses = [["other", "Egyéb munkakereső"], ["student", "Tanuló"], ["retired", "Nyugdíjas"]];
  const searchScriptUrl = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  let advertiserDetailsAssetPromise;
  function ensureAdvertiserDetailsAssets() {
    const cssHref = new URL("../css/advertiser-details-v1.css", searchScriptUrl).href;
    if (![...document.querySelectorAll('link[rel="stylesheet"]')].some((link) => link.href === cssHref)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = cssHref;
      document.head.append(link);
    }
    if (window.AdvertiserDetails) return Promise.resolve(true);
    if (!advertiserDetailsAssetPromise) {
      const src = new URL("advertiser-details-v1.js", searchScriptUrl).href;
      advertiserDetailsAssetPromise = new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = () => resolve(Boolean(window.AdvertiserDetails));
        script.onerror = () => resolve(false);
        document.head.append(script);
      });
    }
    return advertiserDetailsAssetPromise;
  }
  void ensureAdvertiserDetailsAssets();
  let host, scheduled = false, request, subRequest, timer;
  let categoryNames = new Map(), countryNames = new Map();

  const path = () => location.hash.split("?")[0].startsWith("#/")
    ? location.hash.split("?")[0].slice(1) : location.pathname;
  const params = () => new URLSearchParams(location.hash.includes("?")
    ? location.hash.slice(location.hash.indexOf("?") + 1) : location.search);
  const field = (name) => host.querySelector(`[data-worker-field="${name}"]`);
  const value = (name) => field(name).value;

  function saveUrl(changes) {
    const query = params();
    for (const [key, next] of Object.entries(changes)) {
      if (next) query.set(key, next);
      else query.delete(key);
    }
    const suffix = query.size ? `?${query}` : "";
    if (location.hash.split("?")[0].startsWith("#/")) {
      history.replaceState(null, "", location.pathname + location.search + `#${route}${suffix}`);
    } else {
      history.replaceState(null, "", location.pathname + suffix + location.hash);
    }
  }

  function options(select, caption, rows) {
    select.replaceChildren(new Option(caption, ""));
    for (const [id, label] of rows) select.add(new Option(label, id));
    select.disabled = rows.length === 0;
  }
  function showError(text) {
    const note = host.querySelector("[data-worker-filter-error]");
    note.textContent = text;
    note.hidden = !text;
  }
  function summary() {
    const tags = host.querySelector("[data-worker-summary]");
    const sub = field("subcategory");
    const entries = [
      categoryNames.get(value("category")),
      sub.value ? sub.options[sub.selectedIndex]?.textContent : "",
      value("county"),
      countryNames.get(value("country")),
      workTypes.find(([id]) => id === value("workType"))?.[1],
      statuses.find(([id]) => id === value("workerStatus"))?.[1],
      value("search").trim() ? `Feladat: ${value("search").trim()}` : "",
    ].filter(Boolean);
    tags.replaceChildren(...entries.map((name) => {
      const span = document.createElement("span");
      span.textContent = name;
      return span;
    }));
    host.querySelector("[data-worker-summary-empty]").hidden = entries.length > 0;
  }

  async function loadSubcategories(category, remembered = "") {
    subRequest?.abort();
    const panel = host;
    const select = field("subcategory");
    options(select, category ? "Alkategóriák betöltése…" : "Előbb válasszon kategóriát", []);
    if (!category) { summary(); return; }
    subRequest = new AbortController();
    const signal = subRequest.signal;
    try {
      const response = await fetch(`/php/worker-profession-specialties.php?parent=${encodeURIComponent(category)}`, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Az alkategóriák nem tölthetők be.");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.every((row) => row && row.parentSlug === category && typeof row.slug === "string" && typeof row.name === "string")) throw new Error("Hibás alkategóriaadat.");
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      options(select, rows.length ? "Bármely alkategória" : "Nincs alkategória", rows.map((row) => [row.slug, row.name]));
      select.value = rows.some((row) => row.slug === remembered) ? remembered : "";
      summary();
    } catch (e) {
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      options(select, "Nem tölthető be", []);
      showError(e.message || "Az alkategóriák nem tölthetők be.");
      summary();
    }
  }

  async function loadFilters() {
    const panel = host;
    const categorySelect = field("category"), countrySelect = field("country");
    options(categorySelect, "Kategóriák betöltése…", []);
    options(countrySelect, "Országok betöltése…", []);
    try {
      const [catsResponse, countriesResponse] = await Promise.all([
        fetch("/php/worker-professions.php", { cache: "no-store" }),
        fetch("/data/work-countries.json", { cache: "no-store" }),
      ]);
      if (!catsResponse.ok || !countriesResponse.ok) throw new Error("A kategóriák vagy országok nem tölthetők be.");
      const [categories, countries] = await Promise.all([catsResponse.json(), countriesResponse.json()]);
      if (!Array.isArray(categories) || !categories.length || !Array.isArray(countries) || !countries.length ||
        !categories.every((row) => row && typeof row.slug === "string" && typeof row.name === "string" && typeof row.isActive === "boolean") ||
        !countries.every((row) => row && /^[A-Z]{2}$/.test(row.code) && typeof row.name === "string")
      ) throw new Error("Hibás szűrőadat.");
      if (panel !== host || !panel.isConnected) return;
      const active = categories.filter((row) => row.isActive);
      active.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, "hu"));
      categoryNames = new Map(active.map((row) => [row.slug, row.name]));
      countryNames = new Map(countries.map((row) => [row.code, row.name]));
      categorySelect.replaceChildren(new Option("Bármely kategória", ""));
      for (const [id, title] of groups) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = title;
        for (const item of active.filter((row) => row.group === id)) optgroup.append(new Option(item.name, item.slug));
        if (optgroup.children.length) categorySelect.append(optgroup);
      }
      categorySelect.disabled = false;
      options(countrySelect, "Bármely ország", countries.map((row) => [row.code, row.name]));
      const saved = params();
      const professionSlug = saved.get("profession");
      let linked = professionSlug ? active.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug)) : null;
      let linkedSpecialty = "";
      if (professionSlug && !linked) {
        const response = await fetch("/data/worker-profession-specialties.json", { cache: "no-store" });
        if (!response.ok) throw new Error("A szakmai alirányok nem tölthetők be.");
        const choices = await response.json();
        if (!Array.isArray(choices)) throw new Error("Hibás szakmai aliránylista.");
        const child = choices.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug));
        if (child) { linked = active.find(row => row.slug === child.parentSlug); linkedSpecialty = child.slug; }
      }
      categorySelect.value = linked?.slug || (categoryNames.has(saved.get("category")) ? saved.get("category") : "");
      countrySelect.value = countryNames.has(saved.get("country")) ? saved.get("country") : "";
      await loadSubcategories(categorySelect.value, saved.get("subcategory") || linkedSpecialty || "");
      summary();
    } catch (e) {
      if (panel !== host || !panel.isConnected) return;
      options(categorySelect, "Nem tölthető be", []);
      options(countrySelect, "Nem tölthető be", []);
      showError(e.message || "A szűrőadatok nem tölthetők be.");
    }
  }

  function publicCard(worker) {
    const article = document.createElement("article");
    article.className = "worker-live__card";
    const title = document.createElement("h3");
    const ageValue = Number.isInteger(worker.advertiserDetails?.age) ? worker.advertiserDetails.age : worker.age;
    const publicAge = Number.isInteger(ageValue) && ageValue >= 16 && ageValue <= 99 ? ageValue : null;
    title.textContent = (typeof worker.displayName === "string" ? worker.displayName : "Munkakereső") +
      (Number.isInteger(publicAge) ? ` · ${publicAge} éves` : "");
    article.append(title);
    const imageUrl = safePublicImage(worker.avatarUrl || worker.publicImageUrl || worker.imageUrl || worker.photoUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.className = "worker-live__public-photo";
      image.src = imageUrl;
      image.alt = title.textContent;
      image.loading = "lazy";
      image.decoding = "async";
      article.append(image);
    }
    const facts = document.createElement("p");
    facts.className = "worker-live__facts";
    const selectedMode = document.querySelector("[data-worker-profession-mode], [data-profession-mode-enhancement]")?.value;
    const categories = selectedMode === "experience"
      ? (worker.experienceCategorySlugs || worker.categorySlugs)
      : (worker.desiredCategorySlugs || worker.categorySlugs);
    const labels = [
      typeof worker.county === "string" ? worker.county : "",
      Array.isArray(categories) ? categories.map((id) => categoryNames.get(id)).filter(Boolean).join(", ") : "",
      Array.isArray(worker.workCountries) ? worker.workCountries.map((id) => countryNames.get(id)).filter(Boolean).join(", ") : "",
      Array.isArray(worker.workTypes) ? worker.workTypes.map((id) => workTypes.find(([key]) => id === key)?.[1]).filter(Boolean).join(", ") : "",
      statuses.find(([id]) => id === worker.workerStatus)?.[1] || "",
    ].filter(Boolean);
    facts.textContent = labels.join(" · ");
    article.append(facts);
    if (typeof (worker.publicBio || worker.bio) === "string" && (worker.publicBio || worker.bio).trim()) {
      const description = document.createElement("p");
      description.textContent = (worker.publicBio || worker.bio).slice(0, 1500);
      article.append(description);
    }
    if (Array.isArray(worker.quizResults) && worker.quizResults.length) {
      const results = document.createElement("section");
      results.className = "worker-live__quiz-results";
      const heading = document.createElement("h4");
      heading.textContent = "Önkéntesen megosztott gyakorlótesztek";
      results.append(heading);
      worker.quizResults.forEach((result) => {
        if (typeof result.title !== "string" || !Number.isInteger(result.correct)
          || result.correct < 0 || result.correct > 35 || result.count !== 35
          || typeof result.completedAt !== "string") return;
        const row = document.createElement("p");
        const percent = Math.round(result.correct / 35 * 10000) / 100;
        const date = new Date(result.completedAt);
        if (!Number.isFinite(date.getTime())) return;
        row.textContent = result.title + " – " + percent.toLocaleString("hu-HU", { maximumFractionDigits: 2 })
          + "% · " + result.correct + "/35 · " + date.toLocaleDateString("hu-HU");
        results.append(row);
      });
      const note = document.createElement("small");
      note.textContent = "Online gyakorlóteszt eredménye; nem hitelesített vizsga vagy alkalmassági bizonyítvány.";
      results.append(note);
      article.append(results);
    }
    const sourceDetails = worker.advertiserDetails;
    const details = sourceDetails && typeof sourceDetails === "object" ? {
      ...(typeof sourceDetails.publicName === "string" ? { publicName: sourceDetails.publicName } : {}),
      ...(typeof sourceDetails.timezone === "string" ? { timezone: sourceDetails.timezone } : {}),
      ...(Array.isArray(sourceDetails.availability) ? { availability: sourceDetails.availability } :
        Array.isArray(worker.availability) ? { availability: worker.availability } : {}),
      ...(Array.isArray(sourceDetails.languages) ? { languages: sourceDetails.languages } : {}),
      ...(Array.isArray(sourceDetails.contacts) ? { contacts: sourceDetails.contacts.filter((contact) => contact && contact.consent === true) } : {}),
    } : null;
    const hasDetails = details && (
      (Array.isArray(details.languages) && details.languages.length > 0) ||
      (Array.isArray(details.contacts) && details.contacts.some((contact) => contact && contact.consent === true &&
        [contact.email, contact.phone, contact.whatsapp, contact.viber].some((item) => typeof item === "string" && item.trim())))
    );
    if (hasDetails && window.AdvertiserDetails) {
      const detailHost = document.createElement("div");
      window.AdvertiserDetails.renderPublic(detailHost, details, "hu");
      article.append(detailHost);
    }
    const open = document.createElement(worker.id != null ? "a" : "button");
    if(worker.id != null)open.href="https://www.szakmester.hu/hirdetes.php?type=worker&id="+encodeURIComponent(worker.id);
    open.type = "button";
    open.className = "worker-live__details-button";
    open.textContent = "Teljes hirdetés";
    open.setAttribute("aria-haspopup", "dialog");
    open.addEventListener("click", (event) => {if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();openWorkerDialog(worker);});
    article.append(open);
    article.addEventListener("click", (event) => {
      if (event.target.closest("a,button,input,select,textarea,summary,[role='button']")) return;
      openWorkerDialog(worker);
    });
    return article;
  }

  function safePublicImage(value) {
    if (typeof value !== "string" || !value.trim() || /[\u0000-\u0020\\]/.test(value)) return "";
    try {
      const url = new URL(value, location.href);
      const approvedPhoto = (url.origin === "https://www.szakmester.hu" || url.origin === location.origin) &&
        url.pathname === "/php/worker-photo.php" && !url.hash && !url.username && !url.password &&
        url.searchParams.size === 1 && /^(?:[A-Za-z0-9_-]{32}|[1-9]\d{0,17})$/.test(url.searchParams.get("id") || "");
      if (approvedPhoto) return url.href;
      if (url.username || url.password || url.search || url.hash || url.origin !== location.origin ||
        !/^\/images\/[A-Za-z0-9._/-]+$/i.test(url.pathname) || url.pathname.includes("..") ||
        !/\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname)) return "";
      return url.href;
    } catch (_) {}
    return "";
  }

  function openWorkerDialog(worker) {
    let dialog = document.querySelector("[data-worker-full-dialog]");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.dataset.workerFullDialog = "";
      dialog.className = "worker-live__dialog";
      dialog.setAttribute("aria-labelledby", "worker-live-dialog-title");
      document.body.append(dialog);
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => dialog.replaceChildren());
    }
    const box = document.createElement("div");
    const heading = document.createElement("h2");
    heading.id = "worker-live-dialog-title";
    const ageValue = Number.isInteger(worker.advertiserDetails?.age) ? worker.advertiserDetails.age : worker.age;
    const publicAge = Number.isInteger(ageValue) && ageValue >= 16 && ageValue <= 99 ? ageValue : null;
    heading.textContent = (typeof worker.displayName === "string" ? worker.displayName : "Munkakereső") +
      (publicAge !== null ? ` · ${publicAge} éves` : "");
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Bezárás";
    close.addEventListener("click", () => dialog.close());
    box.append(heading, close);
    const avatar = safePublicImage(worker.avatarUrl || worker.publicImageUrl || worker.imageUrl || worker.photoUrl);
    if (avatar) {
      const image = document.createElement("img");
      image.className = "worker-live__public-photo";
      image.src = avatar;
      image.alt = heading.textContent;
      image.loading = "lazy";
      box.append(image);
    }
    const addLine = (label, value) => {
      if (typeof value !== "string" || !value.trim()) return;
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = `${label}: `;
      p.append(strong, document.createTextNode(value));
      box.append(p);
    };
    const names = (slugs) => Array.isArray(slugs) ? slugs.map((slug) => categoryNames.get(slug) || slug).join(", ") : "";
    const sourceDetails = worker.advertiserDetails;
    addLine("Jövőben keresett munkák", names(worker.desiredCategorySlugs || worker.categorySlugs));
    if(window.HuWorkerAdFields){
      const selected=names(worker.desiredCategorySlugs || worker.categorySlugs);
      window.HuWorkerAdFields.appendWork(box,selected?[selected]:[],worker.desiredWorkDescription||"");
      const rows=sourceDetails?.contacts||worker.publicContacts;
      for(const contact of (Array.isArray(rows)?rows:rows?[rows]:[])){
        if(contact?.consent===true&&(!contact.country||contact.country==="HU")){
          window.HuWorkerAdFields.appendContacts(box,contact);
        }
      }
    }
    addLine("Korábban végzett munkák", names(worker.experienceCategorySlugs || []));
    addLine("Megye", worker.county);
    addLine("Munkavállalási országok", Array.isArray(worker.workCountries) ? worker.workCountries.map((code) => countryNames.get(code) || code).join(", ") : "");
    addLine("Munkavégzési megyék", Array.isArray(worker.workCounties) ? worker.workCounties.join(", ") : "");
    addLine("Munkaidő", Array.isArray(worker.workTypes) ? worker.workTypes.map((id) => workTypes.find(([key]) => key === id)?.[1]).filter(Boolean).join(", ") : "");
    addLine("Munkakeresői státusz", statuses.find(([id]) => id === worker.workerStatus)?.[1] || "");
    addLine("Bemutatkozás", worker.publicBio || worker.bio);
    addLine("Tapasztalat", worker.experienceDescription);
    const availability = worker.availability || sourceDetails?.availability;
    if (typeof availability === "string") addLine("Elérhetőség", availability);
    else if (Array.isArray(availability) && !Array.isArray(sourceDetails?.availability)) addLine("Elérhetőség", availability.map((item) =>
      typeof item === "string" ? item : [item?.day, ...(Array.isArray(item?.slots) ? item.slots.map((slot) => `${slot.from || ""}–${slot.to || ""}`) : [])].filter(Boolean).join(" · ")
    ).filter(Boolean).join("; "));
    const contacts = sourceDetails ? [] : worker.publicContacts;
    if (Array.isArray(contacts)) contacts.filter((contact) => contact?.consent === true).forEach((contact) => {
      addLine("Kapcsolat", [contact.email, contact.phone, contact.whatsapp, contact.viber].filter((item) => typeof item === "string" && item.trim()).join(" · "));
    });
    else if (contacts && typeof contacts === "object" && contacts.consent === true) {
      addLine("Kapcsolat", [contacts.email, contacts.phone, contacts.whatsapp, contacts.viber].filter((item) => typeof item === "string" && item.trim()).join(" · "));
    }
    if (worker.advertiserDetails && window.AdvertiserDetails) {
      const detailsHost = document.createElement("div");
      const safeDetails = {
        ...(typeof sourceDetails.publicName === "string" ? { publicName: sourceDetails.publicName } : {}),
        ...(typeof sourceDetails.timezone === "string" ? { timezone: sourceDetails.timezone } : {}),
        ...(Array.isArray(sourceDetails.availability) ? { availability: sourceDetails.availability } :
          Array.isArray(worker.availability) ? { availability: worker.availability } : {}),
        ...(Array.isArray(sourceDetails.languages) ? { languages: sourceDetails.languages } : {}),
        ...(Array.isArray(sourceDetails.contacts) ? { contacts: sourceDetails.contacts.filter((contact) => contact && contact.consent === true) } : {}),
      };
      window.AdvertiserDetails.renderPublic(detailsHost, safeDetails, "hu");
      box.append(detailsHost);
    }
    if (Array.isArray(worker.quizResults) && worker.quizResults.length) {
      const results = document.createElement("section");
      const resultHeading = document.createElement("h3");
      resultHeading.textContent = "Önkéntesen megosztott gyakorlótesztek";
      results.append(resultHeading);
      worker.quizResults.forEach((result) => {
        if (typeof result?.title !== "string" || !Number.isInteger(result.correct) ||
          result.correct < 0 || result.correct > 35 || result.count !== 35 ||
          typeof result.completedAt !== "string" || !Number.isFinite(Date.parse(result.completedAt))) return;
        const row = document.createElement("p");
        row.textContent = `${result.title} – ${result.correct}/35 · ${new Date(result.completedAt).toLocaleDateString("hu-HU")}`;
        results.append(row);
      });
      box.append(results);
    }
    dialog.replaceChildren(box);
    if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
  }

  async function search() {
    request?.abort();
    const panel = host;
    const target = host.querySelector("[data-worker-results]");
    target.replaceChildren();
    const status = host.querySelector("[data-worker-status]");
    status.textContent = "Jóváhagyott profilok keresése…";
    request = new AbortController();
    const signal = request.signal;
    const query = new URLSearchParams();
    for (const key of ["category", "subcategory", "county", "country", "workType", "workerStatus", "search", "professionMode"]) {
      const selected = value(key).trim();
      if (selected) query.set(key, selected);
    }
    query.set("filterType", value("professionMode") === "experience" ? "experience" : "desired");
    try {
      await ensureAdvertiserDetailsAssets();
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      const response = await fetch(`/php/public-workers.php?${query}`, { cache: "no-store", signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (!result || !Array.isArray(result.items) || !Number.isInteger(result.total)) throw new Error("Hibás keresési eredmény.");
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      status.textContent = result.total
        ? `${result.total} jóváhagyott munkakeresői profil` :
          "Jelenleg nincs a feltételeknek megfelelő jóváhagyott munkakeresői profil.";
      target.replaceChildren(...result.items.map(publicCard));
    } catch {
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      status.textContent = "A jóváhagyott profilok most nem tölthetők be. Próbálja újra később.";
    }
  }
  function scheduleSearch() {
    clearTimeout(timer);
    timer = setTimeout(search, 300);
  }

  function render() {
    const section = document.createElement("section");
    section.className = "job-live worker-live";
    section.setAttribute("aria-labelledby", "worker-live-title");
    section.innerHTML = `
      <div class="job-live__hero"><p class="job-live__eyebrow">SZAKMESTER.HU / ÁLLÁSBÖRZE</p>
        <h1 id="worker-live-title">Milyen munkavállalót keres?</h1>
        <p>Bejelentkezés nélkül szűrhet a korábban végzett vagy a jövőben keresett munkákra. A szakmalista belső választólista; csak admin által jóváhagyott, nyilvános profilok láthatók.</p></div>
      <div class="job-live__panel">
        <div class="job-live__heading"><div><p>KERESÉSI SZEMPONTOK</p><h2>Találja meg a megfelelő munkavállalót</h2></div><span>Jóváhagyott profilok</span></div>
        <div class="job-live__fields">
          <label>Szakmai kategória <select data-worker-field="category" aria-label="Szakmai kategória" disabled><option value="">Betöltés…</option></select></label>
          <label>Alkategória <select data-worker-field="subcategory" aria-label="Alkategória" disabled><option value="">Előbb válasszon kategóriát</option></select></label>
          <label>Szakmakiválasztás alapja <select data-worker-field="professionMode" aria-label="Szakmakiválasztás alapja"></select></label>
          <label>Magyarországi megye <select data-worker-field="county" aria-label="Magyarországi megye"><option value="">Bármely megye</option></select></label>
          <label>Melyik országban vállal munkát? <select data-worker-field="country" aria-label="Munkavállalás országa" disabled><option value="">Betöltés…</option></select></label>
          <label>Munkaidő <select data-worker-field="workType" aria-label="Munkaidő"><option value="">Bármely munkaidő</option></select></label>
          <label>Munkavállalói helyzet <select data-worker-field="workerStatus" aria-label="Munkavállalói helyzet"><option value="">Mindegy</option></select></label>
          <label>Keresett feladat <input data-worker-field="search" aria-label="Keresett feladat" type="search" maxlength="80" placeholder="Pl. villanyszerelés"></label>
        </div>
        <p class="job-live__error" data-worker-filter-error role="alert" hidden></p>
        <div class="job-live__summary"><div><strong>MEGADOTT FELTÉTELEK</strong><p data-worker-summary-empty>Válasszon szűrőt a találatok pontosításához.</p><div class="job-live__tags" data-worker-summary></div></div><button type="button" data-worker-reset>Szűrők törlése</button></div>
      </div>
      <div class="job-live__availability worker-live__availability" role="status"><h2 data-worker-status>Jóváhagyott profilok keresése…</h2><p>Az új jelentkezések csak az admin jóváhagyása után jelennek meg. Elérhetőségek nem szerepelnek a nyilvános keresőben.</p><a href="/munkakereso-jelentkezes.php">Munkát keresek – jelentkezés →</a></div>
      <div class="worker-live__results" data-worker-results aria-live="polite"></div>`;
    return section;
  }

  function mount(main) {
    host = render();
    main.classList.add("job-live-host");
    main.insertBefore(host, main.firstChild);
    for (const county of counties) field("county").add(new Option(county, county));
    for (const [key, label] of workTypes) field("workType").add(new Option(label, key));
    for (const [key, label] of statuses) field("workerStatus").add(new Option(label, key));
    for (const [key, label] of professionModes) field("professionMode").add(new Option(label, key));
    const selected = params();
    field("county").value = counties.includes(selected.get("county")) ? selected.get("county") : "";
    field("workType").value = workTypes.some(([key]) => key === selected.get("workType")) ? selected.get("workType") : "";
    field("workerStatus").value = statuses.some(([key]) => key === selected.get("workerStatus")) ? selected.get("workerStatus") : "";
    field("professionMode").value = selected.get("professionMode") === "experience" ? "experience" : "desired";
    field("search").value = (selected.get("search") || "").slice(0, 80);
    for (const key of ["category", "subcategory", "county", "country", "workType", "workerStatus", "search", "professionMode"]) {
      field(key).addEventListener(key === "search" ? "input" : "change", () => {
        const changed = { [key]: value(key) };
        if (key === "category") {
          changed.subcategory = "";
          void loadSubcategories(value("category"));
        }
        saveUrl(changed);
        summary();
        scheduleSearch();
      });
    }
    host.querySelector("[data-worker-reset]").addEventListener("click", () => {
      for (const key of ["category", "county", "country", "workType", "workerStatus", "search"]) field(key).value = "";
      field("professionMode").value = "desired";
      void loadSubcategories("");
      saveUrl({ category: "", subcategory: "", county: "", country: "", workType: "", workerStatus: "", search: "", professionMode: "" });
      showError(""); summary(); scheduleSearch();
    });
    summary();
    void loadFilters();
    void search();
  }

  function scan() {
    scheduled = false;
    if (path() === "/regisztracio/munkas") {
      location.replace("/munkakereso-jelentkezes.php");
      return;
    }
    if (path() !== route) return;
    applyWorkerCataloguePolicy();
    if (document.querySelector(".worker-search__panel")) {
      enhanceExistingPanel();
      return;
    }
    const main = [...document.querySelectorAll("main")].find((item) =>
      item.querySelector(":scope > section[role='status'] h1")?.textContent?.trim() === "Jelenleg nincsenek hirdetések");
    if (!main || main.querySelector(".worker-live")) return;
    mount(main);
  }

  function enhanceExistingPanel() {
    const panel = document.querySelector(".worker-search__panel");
    if (!panel) return;
    let select = panel.querySelector("[data-worker-profession-mode], [data-profession-mode-enhancement]");
    if (!select) {
      select = document.createElement("select");
      select.dataset.professionModeEnhancement = "";
      select.setAttribute("aria-label", "A kiválasztott szakma típusa");
      select.append(...professionModes.map(([value,label])=>new Option(label,value)));
      const label = document.createElement("label");
      label.textContent = "A kiválasztott szakma típusa";
      label.append(select);
      const anchor = panel.querySelector("#worker-category")?.closest(".worker-search__field") || panel.querySelector("label, select, input");
      (anchor?.parentElement || panel).insertBefore(label, anchor?.nextSibling || null);
    }
    for(const option of select.options){
      const caption=professionModes.find(([value])=>value===option.value)?.[1];
      if(caption&&option.textContent!==caption)option.textContent=caption;
    }
    if (select.dataset.workerModeBridgeBound) return;
    select.dataset.workerModeBridgeBound = "true";
    select.value = params().get("professionMode") === "experience" ? "experience" : "desired";
    select.addEventListener("change", () => {
      const mode = select.value === "experience" ? "experience" : "desired";
      if (typeof window.PublicWorkerSearchModeEvent === "function") {
        window.PublicWorkerSearchModeEvent(mode);
        return;
      }
      saveUrl({ professionMode: mode, filterType: mode });
      installLegacyModeFetchBridge();
      // The existing React screen observes popstate, updates its filters, and
      // performs its normal results request; the bridge adds mode to that request.
      dispatchEvent(new PopStateEvent("popstate"));
    });
    if (typeof window.PublicWorkerSearchModeEvent !== "function") {
      installLegacyModeFetchBridge();
      if (params().get("professionMode") === "experience" && !window.__workerSearchProfessionInitialSync) {
        window.__workerSearchProfessionInitialSync = true;
        dispatchEvent(new PopStateEvent("popstate"));
      }
    }
  }

  function installLegacyModeFetchBridge() {
    if (window.__workerSearchProfessionFetchBridge) return;
    window.__workerSearchProfessionFetchBridge = true;
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      try {
        const raw = input instanceof Request ? input.url : String(input);
        const url = new URL(raw, location.href);
        if (url.pathname.endsWith("/php/public-workers.php")) {
          const selected = document.querySelector("[data-worker-profession-mode], [data-profession-mode-enhancement]");
          const mode = selected?.value === "experience" ? "experience" : "desired";
          url.searchParams.set("professionMode", mode);
          url.searchParams.set("filterType", mode);
          return originalFetch(url.href, init);
        }
      } catch (_) {}
      return originalFetch(input, init);
    };
  }
  function applyWorkerCataloguePolicy() {
    // Keep React-owned parents and controls; only adjust this worker-page CTA/text.
    const browse=document.querySelector('[data-testid="link-browse-categories"]');
    if(browse&&!browse.dataset.workerSelectionLink){
      browse.dataset.workerSelectionLink="true";
      browse.setAttribute("href","/#/allasborze-allashirdetesek-allas-kereses");
      for(const node of browse.childNodes)if(node.nodeType===3&&node.textContent.trim())node.textContent="Szakma választása a keresőben ";
      browse.addEventListener("click",event=>{
        event.preventDefault();event.stopPropagation();
        document.querySelector("#worker-category,[data-worker-field='category']")?.focus();
      },true);
    }
    const panel=document.querySelector(".worker-search__panel");
    if(panel&&!panel.querySelector("[data-worker-catalogue-policy]")){
      const note=document.createElement("p");
      note.dataset.workerCataloguePolicy="true";
      note.textContent="A cégek bejelentkezés nélkül szűrhetnek. Válassza ki, hogy korábban végzett vagy jövőben keresett munkára keres. A szakmák választólistaként szerepelnek, nem külön nyilvános kategóriaoldalakon.";
      panel.append(note);
    }
    const labels={"Keresett szakmák":"Jövőben keresett munkák","Tapasztalati szakmák":"Korábban végzett munkák"};
    for(const heading of document.querySelectorAll(".worker-search__detail-dialog h3")){
      const caption=labels[heading.textContent.trim()];
      if(caption&&heading.firstChild?.nodeType===3)heading.firstChild.textContent=caption;
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
  }
  const searchMount = document.getElementById("root");
  if (searchMount) new MutationObserver(schedule).observe(searchMount, { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  schedule();
})();