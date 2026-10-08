/* Narrow worker search for the older Loopia bundle. Only the reviewed public projection is read. */
(() => {
  "use strict";
  const route = "/munkat-keresok";
  const groups = [["haz", "Ház & Lakás"], ["auto", "Autó & Jármű"], ["egyeb", "Egyéb szolgáltatások"]];
  const counties = ["Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén", "Budapest", "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves", "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy", "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala"];
  const workTypes = [["full", "Teljes munkaidő"], ["part", "Részmunkaidő"], ["side", "Mellékállás"], ["occasional", "Alkalmi munka"]];
  const statuses = [["other", "Egyéb munkakereső"], ["student", "Tanuló"], ["retired", "Nyugdíjas"]];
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
    title.textContent = typeof worker.displayName === "string" ? worker.displayName : "Munkakereső";
    article.append(title);
    const facts = document.createElement("p");
    facts.className = "worker-live__facts";
    const labels = [
      typeof worker.county === "string" ? worker.county : "",
      Array.isArray(worker.categorySlugs) ? worker.categorySlugs.map((id) => categoryNames.get(id)).filter(Boolean).join(", ") : "",
      Array.isArray(worker.workCountries) ? worker.workCountries.map((id) => countryNames.get(id)).filter(Boolean).join(", ") : "",
      Array.isArray(worker.workTypes) ? worker.workTypes.map((id) => workTypes.find(([key]) => id === key)?.[1]).filter(Boolean).join(", ") : "",
      statuses.find(([id]) => id === worker.workerStatus)?.[1] || "",
    ].filter(Boolean);
    facts.textContent = labels.join(" · ");
    article.append(facts);
    if (typeof worker.bio === "string" && worker.bio.trim()) {
      const description = document.createElement("p");
      description.textContent = worker.bio.slice(0, 1500);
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
    return article;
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
    for (const key of ["category", "subcategory", "county", "country", "workType", "workerStatus", "search"]) {
      const selected = value(key).trim();
      if (selected) query.set(key, selected);
    }
    try {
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
      <div class="job-live__hero"><p class="job-live__eyebrow">SZAKMESTER.HU / MUNKÁT KERESŐK</p>
        <h1 id="worker-live-title">Milyen munkavállalót keres?</h1>
        <p>Szűrjön szakma, munkavégzés és helyszín szerint. Csak admin által jóváhagyott, nyilvános profilok láthatók.</p></div>
      <div class="job-live__panel">
        <div class="job-live__heading"><div><p>KERESÉSI SZEMPONTOK</p><h2>Találja meg a megfelelő munkavállalót</h2></div><span>Jóváhagyott profilok</span></div>
        <div class="job-live__fields">
          <label>Szakmai kategória <select data-worker-field="category" aria-label="Szakmai kategória" disabled><option value="">Betöltés…</option></select></label>
          <label>Alkategória <select data-worker-field="subcategory" aria-label="Alkategória" disabled><option value="">Előbb válasszon kategóriát</option></select></label>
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
    const selected = params();
    field("county").value = counties.includes(selected.get("county")) ? selected.get("county") : "";
    field("workType").value = workTypes.some(([key]) => key === selected.get("workType")) ? selected.get("workType") : "";
    field("workerStatus").value = statuses.some(([key]) => key === selected.get("workerStatus")) ? selected.get("workerStatus") : "";
    field("search").value = (selected.get("search") || "").slice(0, 80);
    for (const key of ["category", "subcategory", "county", "country", "workType", "workerStatus", "search"]) {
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
      void loadSubcategories("");
      saveUrl({ category: "", subcategory: "", county: "", country: "", workType: "", workerStatus: "", search: "" });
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
    if (path() !== route || document.querySelector(".worker-search__panel")) return;
    const main = [...document.querySelectorAll("main")].find((item) =>
      item.querySelector(":scope > section[role='status'] h1")?.textContent?.trim() === "Jelenleg nincsenek hirdetések");
    if (!main || main.querySelector(".worker-live")) return;
    mount(main);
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