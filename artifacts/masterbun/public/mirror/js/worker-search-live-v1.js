(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
/* Narrow worker search for the older Loopia bundle. Only the reviewed public projection is read. */
(() => {
  "use strict";
  const route = "/persoane-in-cautarea-unui-loc-de-munca";
  const groups = [["haz", "Casă & Locuință"], ["auto", "Auto & Vehicule"], ["egyeb", "Alte servicii"]];
  const counties = ["Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén", "Budapesta", "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves", "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy", "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala"];
  const workTypes = [["full", "Normă întreagă"], ["part", "Normă parțială"], ["side", "Ocupație secundară"], ["occasional", "Muncă ocazională"]];
  const statuses = [["other", "Altă persoană aflată în căutarea unui loc de muncă"], ["student", "Elev/student"], ["retired", "Pensionar"]];
  let host, scheduled = false, request, subRequest, timer;
  let categoryNames = new Map(), countryNames = new Map();

  const path = () => location.hash.split("?")[0].startsWith("#/")
    ? location.hash.split("?")[0].slice(1) : __mirrorPath();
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
      history.replaceState(null, "", __mirrorPath() + location.search + `#${route}${suffix}`);
    } else {
      history.replaceState(null, "", __mirrorPath() + suffix + location.hash);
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
    options(select, category ? "Se încarcă subcategoriile…" : "Selectați mai întâi o categorie", []);
    if (!category) { summary(); return; }
    subRequest = new AbortController();
    const signal = subRequest.signal;
    try {
      const response = await fetch(`/php/worker-profession-specialties.php?parent=${encodeURIComponent(category)}`, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Subcategoriile nu pot fi încărcate.");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.every((row) => row && row.parentSlug === category && typeof row.slug === "string" && typeof row.name === "string")) throw new Error("Date de subcategorie eronate.");
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      options(select, rows.length ? "Orice subcategorie" : "Nu există subcategorie", rows.map((row) => [row.slug, row.name]));
      select.value = rows.some((row) => row.slug === remembered) ? remembered : "";
      summary();
    } catch (e) {
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      options(select, "Nu poate fi încărcat", []);
      showError(e.message || "Subcategoriile nu pot fi încărcate.");
      summary();
    }
  }

  async function loadFilters() {
    const panel = host;
    const categorySelect = field("category"), countrySelect = field("country");
    options(categorySelect, "Se încarcă categoriile…", []);
    options(countrySelect, "Se încarcă țările…", []);
    try {
      const [catsResponse, countriesResponse] = await Promise.all([
        fetch("/php/worker-professions.php", { cache: "no-store" }),
        fetch("/data/work-countries.json", { cache: "no-store" }),
      ]);
      if (!catsResponse.ok || !countriesResponse.ok) throw new Error("Categoriile sau țările nu pot fi încărcate.");
      const [categories, countries] = await Promise.all([catsResponse.json(), countriesResponse.json()]);
      if (!Array.isArray(categories) || !categories.length || !Array.isArray(countries) || !countries.length ||
        !categories.every((row) => row && typeof row.slug === "string" && typeof row.name === "string" && typeof row.isActive === "boolean") ||
        !countries.every((row) => row && /^[A-Z]{2}$/.test(row.code) && typeof row.name === "string")
      ) throw new Error("Date de filtru eronate.");
      if (panel !== host || !panel.isConnected) return;
      const active = categories.filter((row) => row.isActive);
      active.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, "hu"));
      categoryNames = new Map(active.map((row) => [row.slug, row.name]));
      countryNames = new Map(countries.map((row) => [row.code, row.name]));
      categorySelect.replaceChildren(new Option("Orice categorie", ""));
      for (const [id, title] of groups) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = title;
        for (const item of active.filter((row) => row.group === id)) optgroup.append(new Option(item.name, item.slug));
        if (optgroup.children.length) categorySelect.append(optgroup);
      }
      categorySelect.disabled = false;
      options(countrySelect, "Orice țară", countries.map((row) => [row.code, row.name]));
      const saved = params();
      const professionSlug = saved.get("profession");
      let linked = professionSlug ? active.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug)) : null;
      let linkedSpecialty = "";
      if (professionSlug && !linked) {
        const response = await fetch("/data/worker-profession-specialties.json", { cache: "no-store" });
        if (!response.ok) throw new Error("Subdomeniile profesionale nu pot fi încărcate.");
        const choices = await response.json();
        if (!Array.isArray(choices)) throw new Error("Lista subdomeniilor profesionale eronată.");
        const child = choices.find(row => row.slug === professionSlug || Object.values(row.urlSlugs || {}).includes(professionSlug));
        if (child) { linked = active.find(row => row.slug === child.parentSlug); linkedSpecialty = child.slug; }
      }
      categorySelect.value = linked?.slug || (categoryNames.has(saved.get("category")) ? saved.get("category") : "");
      countrySelect.value = countryNames.has(saved.get("country")) ? saved.get("country") : "";
      await loadSubcategories(categorySelect.value, saved.get("subcategory") || linkedSpecialty || "");
      summary();
    } catch (e) {
      if (panel !== host || !panel.isConnected) return;
      options(categorySelect, "Nu poate fi încărcat", []);
      options(countrySelect, "Nu poate fi încărcat", []);
      showError(e.message || "Datele de filtru nu pot fi încărcate.");
    }
  }

  function publicCard(worker) {
    const article = document.createElement("article");
    article.className = "worker-live__card";
    const title = document.createElement("h3");
    title.textContent = typeof worker.displayName === "string" ? worker.displayName : "Căutător de loc de muncă";
    article.append(title);
    const facts = document.createElement("p");
    facts.className = "worker-live__facts";
    const labels = [
      typeof worker.county === "string" ? worker.county : "",
      Array.isArray(worker.categorySlugs) ? worker.categorySlugs.map((id) => categoryNames.get(id)).filter(Boolean).join(",  ") : "",
      Array.isArray(worker.workCountries) ? worker.workCountries.map((id) => countryNames.get(id)).filter(Boolean).join(",  ") : "",
      Array.isArray(worker.workTypes) ? worker.workTypes.map((id) => workTypes.find(([key]) => id === key)?.[1]).filter(Boolean).join(",  ") : "",
      statuses.find(([id]) => id === worker.workerStatus)?.[1] || "",
    ].filter(Boolean);
    facts.textContent = labels.join("  ·  ");
    article.append(facts);
    if (typeof worker.bio === "string" && worker.bio.trim()) {
      const description = document.createElement("p");
      description.textContent = worker.bio.slice(0, 1500);
      article.append(description);
    }
    return article;
  }

  async function search() {
    request?.abort();
    const panel = host;
    const target = host.querySelector("[data-worker-results]");
    target.replaceChildren();
    const status = host.querySelector("[data-worker-status]");
    status.textContent = "Se caută profiluri aprobate…";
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
      if (!result || !Array.isArray(result.items) || !Number.isInteger(result.total)) throw new Error("Rezultat de căutare eronat.");
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      status.textContent = result.total
        ? `${result.total} profil de căutător de loc de muncă aprobat` :
          "În prezent nu există niciun profil de căutător de loc de muncă aprobat care să corespundă condițiilor.";
      target.replaceChildren(...result.items.map(publicCard));
    } catch {
      if (signal.aborted || panel !== host || !panel.isConnected) return;
      status.textContent = "Profilurile aprobate nu pot fi încărcate acum. Încercați din nou mai târziu.";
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
    section.innerHTML = "\n      <div class=\"job-live__hero\"><p class=\"job-live__eyebrow\">MASTERBUN.RO / CEI CARE CĂUTĂ UN LOC DE MUNCĂ</p> <h1 id=\"worker-live-title\">Ce fel de angajat căutați?</h1> <p>Filtrați după meserie, locul de muncă și locație. Sunt vizibile doar profilurile publice aprobate de administrator.</p></div> <div class=\"job-live__panel\"> <div class=\"job-live__heading\"><div><p>CRITERII DE CĂUTARE</p><h2>Găsiți angajatul potrivit</h2></div><span>Profiluri aprobate</span></div> <div class=\"job-live__fields\"> <label>Categorie profesională <select data-worker-field=\"category\" aria-label=\"Categorie profesională\" disabled><option value=\"\">Se încarcă…</option></select></label> <label>Subcategorie <select data-worker-field=\"subcategory\" aria-label=\"Subcategorie\" disabled><option value=\"\">Selectați mai întâi o categorie</option></select></label> <label>Județ din România <select data-worker-field=\"county\" aria-label=\"Județ din România\"><option value=\"\">Orice județ</option></select></label> <label>În ce țară acceptă să muncească? <select data-worker-field=\"country\" aria-label=\"Țara de muncă\" disabled><option value=\"\">Se încarcă…</option></select></label> <label>Timp de lucru <select data-worker-field=\"workType\" aria-label=\"Timp de lucru\"><option value=\"\">Orice timp de lucru</option></select></label> <label>Situația angajatului <select data-worker-field=\"workerStatus\" aria-label=\"Situația angajatului\"><option value=\"\">Oricare</option></select></label> <label>Sarcină căutată <input data-worker-field=\"search\" aria-label=\"Sarcină căutată\" type=\"search\" maxlength=\"80\" placeholder=\"De ex. instalare electrică\"></label> </div> <p class=\"job-live__error\" data-worker-filter-error role=\"alert\" hidden></p> <div class=\"job-live__summary\"><div><strong>CONDIȚIILE INTRODUSE</strong><p data-worker-summary-empty>Selectați un filtru pentru a rafina rezultatele.</p><div class=\"job-live__tags\" data-worker-summary></div></div><button type=\"button\" data-worker-reset>Șterge filtrele</button></div> </div> <div class=\"job-live__availability worker-live__availability\" role=\"status\"><h2 data-worker-status>Se caută profiluri aprobate…</h2><p>Noile înscrieri apar numai după aprobarea administratorului. Datele de contact nu apar în căutarea publică.</p><a href=\"/munkakereso-jelentkezes.php\">Caut loc de muncă – înscriere →</a></div> <div class=\"worker-live__results\" data-worker-results aria-live=\"polite\"></div>";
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
    if (path() === "/inregistrare/lucrator") {
      location.replace("/munkakereso-jelentkezes.php");
      return;
    }
    if (path() !== route || document.querySelector(".worker-search__panel")) return;
    const main = [...document.querySelectorAll("main")].find((item) =>
      item.querySelector(":scope > section[role='status'] h1")?.textContent?.trim() === "În prezent nu există anunțuri");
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
})();