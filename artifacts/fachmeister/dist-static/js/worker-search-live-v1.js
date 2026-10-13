/* Narrow worker search for the older Loopia bundle. Only the reviewed public projection is read. */
(() => {
  "use strict";
  const route = () => /(?:^|\/)(at|de)\/arbeitssuchende$/.test(location.pathname.replace(/\/+$/, "")) ? location.pathname.replace(/\/+$/, "") : "/__inactive__";
  const groups = [["haz", "Haus & Wohnen"], ["auto", "Auto & Fahrzeug"], ["egyeb", "Weitere Leistungen"]];
  const counties = location.pathname.startsWith("/de/") ? ["Baden-Württemberg","Bayern","Berlin","Brandenburg","Bremen","Hamburg","Hessen","Mecklenburg-Vorpommern","Niedersachsen","Nordrhein-Westfalen","Rheinland-Pfalz","Saarland","Sachsen","Sachsen-Anhalt","Schleswig-Holstein","Thüringen"] : ["Burgenland","Kärnten","Niederösterreich","Oberösterreich","Salzburg","Steiermark","Tirol","Vorarlberg","Wien"];
  const workTypes = [["full", "Vollzeit"], ["part", "Teilzeit"], ["side", "Nebenberuflich"], ["occasional", "Gelegenheitsarbeit"]];
  const professionModes = [["desired", "Gesuchtes Gewerk"], ["experience", "Erfahrung in diesem Gewerk"]];
  const statuses = [["other", "Andere Arbeitssuchende"], ["student", "In Ausbildung"], ["retired", "Pensioniert"]];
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
      history.replaceState(null, "", location.pathname + location.search + `#${route()}${suffix}`);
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
    options(select, category ? "Untergewerke werden geladen …" : "Wählen Sie zuerst ein Gewerk", []);
    if (!category) { summary(); return; }
    subRequest = new AbortController();
    const signal = subRequest.signal;
    try {
      const response = await fetch(`/php/worker-profession-specialties.php?parent=${encodeURIComponent(category)}`, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Untergewerke konnten nicht geladen werden.");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.every((row) => row && row.parentSlug === category && typeof row.slug === "string" && typeof row.name === "string")) throw new Error("Die Untergewerke-Daten sind ungültig.");
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      options(select, rows.length ? "Alle Untergewerke" : "Keine Untergewerke", rows.map((row) => [row.slug, row.name]));
      select.value = rows.some((row) => row.slug === remembered) ? remembered : "";
      summary();
    } catch (e) {
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      options(select, "Nicht verfügbar", []);
      showError(e.message || "Untergewerke konnten nicht geladen werden.");
      summary();
    }
  }

  async function loadFilters() {
    const panel = host;
    const categorySelect = field("category"), countrySelect = field("country");
    options(categorySelect, "Gewerke werden geladen …", []);
    options(countrySelect, "Länder werden geladen …", []);
    try {
      const [catsResponse, countriesResponse] = await Promise.all([
        fetch("/php/worker-professions.php", { cache: "no-store" }),
        fetch("/data/work-countries.json", { cache: "no-store" }),
      ]);
      if (!catsResponse.ok || !countriesResponse.ok) throw new Error("Gewerke oder Länder konnten nicht geladen werden.");
      const [categories, countries] = await Promise.all([catsResponse.json(), countriesResponse.json()]);
      if (!Array.isArray(categories) || !categories.length || !Array.isArray(countries) || !countries.length ||
        !categories.every((row) => row && typeof row.slug === "string" && typeof row.name === "string" && typeof row.isActive === "boolean") ||
        !countries.every((row) => row && /^[A-Z]{2}$/.test(row.code) && typeof row.name === "string")
      ) throw new Error("Die Filterdaten sind ungültig.");
      if (panel !== host || !panel.isConnected) return;
      const active = categories.filter((row) => row.isActive);
      active.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, "de"));
      categoryNames = new Map(active.map((row) => [row.slug, row.name]));
      countryNames = new Map(countries.map((row) => [row.code, row.name]));
      categorySelect.replaceChildren(new Option("Alle Gewerke", ""));
      for (const [id, title] of groups) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = title;
        for (const item of active.filter((row) => row.group === id)) optgroup.append(new Option(item.name, item.slug));
        if (optgroup.children.length) categorySelect.append(optgroup);
      }
      categorySelect.disabled = false;
      options(countrySelect, "Alle Länder", countries.map((row) => [row.code, row.name]));
      const saved = params();
      const professionSlug = saved.get("profession");
      let linked = professionSlug ? active.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug)) : null;
      let linkedSpecialty = "";
      if (professionSlug && !linked) {
        const response = await fetch("/data/worker-profession-specialties.json", { cache: "no-store" });
        if (!response.ok) throw new Error("Fachrichtungen konnten nicht geladen werden.");
        const choices = await response.json();
        if (!Array.isArray(choices)) throw new Error("Die Fachrichtungsliste ist ungültig.");
        const child = choices.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug));
        if (child) { linked = active.find(row => row.slug === child.parentSlug); linkedSpecialty = child.slug; }
      }
      categorySelect.value = linked?.slug || (categoryNames.has(saved.get("category")) ? saved.get("category") : "");
      countrySelect.value = countryNames.has(saved.get("country")) ? saved.get("country") : "";
      await loadSubcategories(categorySelect.value, saved.get("subcategory") || linkedSpecialty || "");
      summary();
    } catch (e) {
      if (panel !== host || !panel.isConnected) return;
      options(categorySelect, "Nicht verfügbar", []);
      options(countrySelect, "Nicht verfügbar", []);
      showError(e.message || "Die Filterdaten konnten nicht geladen werden.");
    }
  }

  function publicCard(worker) {
    const article = document.createElement("article");
    article.className = "worker-live__card";
    const title = document.createElement("h3");
    const ageValue = Number.isInteger(worker.advertiserDetails?.age) ? worker.advertiserDetails.age : worker.age;
    const publicAge = Number.isInteger(ageValue) && ageValue >= 16 && ageValue <= 99 ? ageValue : null;
    title.textContent = (typeof worker.displayName === "string" ? worker.displayName : "Arbeitssuchende Fachkraft") +
      (Number.isInteger(publicAge) ? ` · ${publicAge} Jahre` : "");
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
      heading.textContent = "Freiwillig geteilte Übungsergebnisse";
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
      note.textContent = "Ergebnis eines Online-Übungstests; keine anerkannte Prüfung oder Eignungsbescheinigung.";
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
    const open = document.createElement("button");
    open.type = "button";
    open.className = "worker-live__details-button";
    open.textContent = "Profil ansehen";
    open.setAttribute("aria-haspopup", "dialog");
    open.addEventListener("click", () => openWorkerDialog(worker));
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
    heading.textContent = (typeof worker.displayName === "string" ? worker.displayName : "Arbeitssuchende Fachkraft") +
      (publicAge !== null ? ` · ${publicAge} Jahre` : "");
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Schließen";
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
    addLine("Gesuchte Gewerke", names(worker.desiredCategorySlugs || worker.categorySlugs));
    addLine("Erfahrungsgewerke", names(worker.experienceCategorySlugs || worker.categorySlugs));
    addLine("Megye", worker.county);
    addLine("Einsatzländer", Array.isArray(worker.workCountries) ? worker.workCountries.map((code) => countryNames.get(code) || code).join(", ") : "");
    addLine("Einsatzregionen", Array.isArray(worker.workCounties) ? worker.workCounties.join(", ") : "");
    addLine("Arbeitszeit", Array.isArray(worker.workTypes) ? worker.workTypes.map((id) => workTypes.find(([key]) => key === id)?.[1]).filter(Boolean).join(", ") : "");
    addLine("Profilstatus", statuses.find(([id]) => id === worker.workerStatus)?.[1] || "");
    addLine("Über mich", worker.publicBio || worker.bio);
    addLine("Tapasztalat", worker.experienceDescription);
    const availability = worker.availability || sourceDetails?.availability;
    if (typeof availability === "string") addLine("Verfügbarkeit", availability);
    else if (Array.isArray(availability) && !Array.isArray(sourceDetails?.availability)) addLine("Verfügbarkeit", availability.map((item) =>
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
      resultHeading.textContent = "Freiwillig geteilte Übungsergebnisse";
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
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    close.focus();
  }

  async function search() {
    request?.abort();
    const panel = host;
    const target = host.querySelector("[data-worker-results]");
    target.replaceChildren();
    const status = host.querySelector("[data-worker-status]");
    status.textContent = "Freigegebene Profile werden gesucht …";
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
      if (!result || !Array.isArray(result.items) || !Number.isInteger(result.total)) throw new Error("Die Suchergebnisse sind ungültig.");
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      status.textContent = result.total
        ? `${result.total} freigegebene Profile von Arbeitssuchenden` :
          "Keine freigegebenen Profile passen zu diesen Filtern.";
      target.replaceChildren(...result.items.map(publicCard));
    } catch {
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      status.textContent = "Freigegebene Profile konnten nicht geladen werden. Bitte versuchen Sie es erneut.";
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
      <div class="job-live__hero"><p class="job-live__eyebrow">FACHMEISTER.EU / ARBEITSSUCHENDE</p>
        <h1 id="worker-live-title">Welche Fachkraft suchen Sie?</h1>
        <p>Filtern Sie nach Gewerk, Einsatz und Region. Sichtbar sind nur geprüfte, freigegebene Profile.</p></div>
      <div class="job-live__panel">
        <div class="job-live__heading"><div><p>SUCHFILTER</p><h2>Finden Sie passende Fachkräfte</h2></div><span>Freigegebene Profile</span></div>
        <div class="job-live__fields">
          <label>Gewerk <select data-worker-field="category" aria-label="Gewerk" disabled><option value="">Wird geladen …</option></select></label>
          <label>Untergewerk <select data-worker-field="subcategory" aria-label="Untergewerk" disabled><option value="">Wählen Sie zuerst ein Gewerk</option></select></label>
          <label>Grundlage der Gewerk-Auswahl <select data-worker-field="professionMode" aria-label="Grundlage der Gewerk-Auswahl"></select></label>
          <label>Bundesland / Region <select data-worker-field="county" aria-label="Bundesland / Region"><option value="">Alle Regionen</option></select></label>
          <label>In welchem Land möchten Sie arbeiten? <select data-worker-field="country" aria-label="Einsatzland" disabled><option value="">Wird geladen …</option></select></label>
          <label>Arbeitszeit <select data-worker-field="workType" aria-label="Arbeitszeit"><option value="">Jede Arbeitszeit</option></select></label>
          <label>Arbeitssituation <select data-worker-field="workerStatus" aria-label="Arbeitssituation"><option value="">Alle</option></select></label>
          <label>Stichwort <input data-worker-field="search" aria-label="Stichwort" type="search" maxlength="80" placeholder="z. B. Elektroinstallation"></label>
        </div>
        <p class="job-live__error" data-worker-filter-error role="alert" hidden></p>
        <div class="job-live__summary"><div><strong>GEWÄHLTE FILTER</strong><p data-worker-summary-empty>Wählen Sie Filter, um die Suche einzugrenzen.</p><div class="job-live__tags" data-worker-summary></div></div><button type="button" data-worker-reset>Filter zurücksetzen</button></div>
      </div>
      <div class="job-live__availability worker-live__availability" role="status"><h2 data-worker-status>Freigegebene Profile werden gesucht …</h2><p>Neue Profile erscheinen erst nach Prüfung. Kontaktdaten werden in der öffentlichen Suche nicht angezeigt.</p><a href="/registration.php?role=worker&country=${location.pathname.includes("/de/") ? "DE" : "AT"}">Arbeit suchen – Konto erstellen →</a></div>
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
    if (document.querySelector(".worker-search__panel")) {
      enhanceExistingPanel();
      return;
    }
    const main = [...document.querySelectorAll("main")].find((item) =>
      item.querySelector(":scope > section[role='status'] h1")?.textContent?.trim() === "Derzeit keine Einträge");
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
      select.setAttribute("aria-label", "Art der Fachauswahl");
      select.append(new Option("Gesuchtes Gewerk", "desired"), new Option("Erfahrungsgewerk", "experience"));
      const label = document.createElement("label");
      label.textContent = "Art der Gewerk-Auswahl";
      label.append(select);
      const anchor = panel.querySelector("#worker-category")?.closest(".worker-search__field") || panel.querySelector("label, select, input");
      (anchor?.parentElement || panel).insertBefore(label, anchor?.nextSibling || null);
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
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
  }
  new MutationObserver(schedule).observe(document.getElementById("root"), { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  schedule();
})();