(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
/* Compatibility search for the older paused Loopia bundle. Native job-search pages are left alone. */
(() => {
  "use strict";
  const route = "/bursa-de-lucrari";
  const groups = [["haz", "Casă & Locuință"], ["auto", "Auto & Vehicule"], ["egyeb", "Alte servicii"]];
  const counties = ["Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén", "Budapesta", "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves", "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy", "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala"];
  let scheduled = false;
  let controller;
  let host;
  let categoryNames = new Map();

  const path = () => location.hash.split("?")[0].startsWith("#/")
    ? location.hash.split("?")[0].slice(1) : __mirrorPath();
  const params = () => new URLSearchParams(location.hash.includes("?")
    ? location.hash.slice(location.hash.indexOf("?") + 1) : location.search);
  const value = (field) => host.querySelector(`[data-job-field="${field}"]`).value;
  const field = (name) => host.querySelector(`[data-job-field="${name}"]`);

  function updateUrl(changes) {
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
    for (const [slug, name] of rows) select.add(new Option(name, slug));
    select.disabled = rows.length === 0;
  }

  function message(text, retry) {
    const element = host.querySelector("[data-job-error]");
    element.hidden = !text;
    element.querySelector("span").textContent = text;
    element.querySelector("button").onclick = retry || null;
  }

  function summary() {
    const tags = host.querySelector("[data-job-summary]");
    const selected = field("subcategory");
    const names = [
      categoryNames.get(value("category")),
      selected.value ? selected.options[selected.selectedIndex]?.textContent : "",
      value("county"),
      value("city").trim() ? `Localitate: ${value("city").trim()}` : "",
      `Sortare: ${value("order") === "oldest" ? "cel mai vechi" : "cel mai nou"} în față`,
    ].filter(Boolean);
    tags.replaceChildren(...names.map((name) => {
      const tag = document.createElement("span");
      tag.textContent = name;
      return tag;
    }));
  }

  function loadSubcategories(slug, remembered = "") {
    controller?.abort();
    const panel = host;
    const select = field("subcategory");
    message("");
    if (!slug) {
      options(select, "Selectați mai întâi o categorie", []);
      summary();
      return;
    }
    options(select, "Se încarcă subcategoriile…", []);
    controller = new AbortController();
    const signal = controller.signal;
    fetch(`/php/subcategories.php?parent=${encodeURIComponent(slug)}`, { cache: "no-store", signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const list = await response.json();
        if (!Array.isArray(list) || !list.every((item) =>
          item && item.parentSlug === slug && typeof item.slug === "string" && typeof item.name === "string"
        )) throw new Error("Date de subcategorie incorecte");
        return list;
      })
      .then((list) => {
        if (signal.aborted || !panel.isConnected || host !== panel) return;
        options(select, list.length ? "Orice subcategorie" : "Nu există subcategorie pentru această categorie",
          list.map((item) => [item.slug, item.name]));
        select.value = list.some((item) => item.slug === remembered) ? remembered : "";
        summary();
      })
      .catch(() => {
        if (signal.aborted || !panel.isConnected || host !== panel) return;
        options(select, "Nu poate fi încărcat", []);
        message("Subcategoriile nu pot fi încărcate.", () => loadSubcategories(slug, remembered));
        summary();
      });
  }

  async function loadCategories() {
    const panel = host;
    const select = field("category");
    message("");
    options(select, "Se încarcă categoriile…", []);
    try {
      const response = await fetch("/data/categories.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.every((item) =>
        item && typeof item.slug === "string" && typeof item.name === "string" &&
        typeof item.group === "string" && typeof item.isActive === "boolean"
      )) throw new Error("Date de categorie incorecte");
      if (!panel.isConnected || host !== panel) return;
      const active = rows.filter((item) => item.isActive);
      if (!active.length) throw new Error("Listă de categorii goală");
      active.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, "hu"));
      categoryNames = new Map(active.map((item) => [item.slug, item.name]));
      select.replaceChildren(new Option("Orice categorie", ""));
      for (const [group, title] of groups) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = title;
        for (const item of active.filter((entry) => entry.group === group)) {
          optgroup.append(new Option(item.name, item.slug));
        }
        if (optgroup.children.length) select.append(optgroup);
      }
      select.disabled = false;
      const wanted = params().get("category") || "";
      select.value = categoryNames.has(wanted) ? wanted : "";
      loadSubcategories(select.value, params().get("subcategory") || "");
    } catch {
      if (!panel.isConnected || host !== panel) return;
      options(select, "Nu poate fi încărcat", []);
      message("Categoriile nu pot fi încărcate.", loadCategories);
      summary();
    }
  }

  function render() {
    const panel = document.createElement("section");
    panel.className = "job-live";
    panel.setAttribute("aria-labelledby", "job-live-title");
    panel.innerHTML = "\n      <div class=\"job-live__hero\"> <p class=\"job-live__eyebrow\">MasterBun.ro / MUNKABÖRZE</p> <h1 id=\"job-live-title\">Ce fel de muncă cauți?</h1> <p>Alege meseria și locația. Afișarea publică a anunțurilor de muncă este în prezent în pauză.</p> </div> <div class=\"job-live__panel\"> <div class=\"job-live__heading\"><div><p>CRITERII DE CĂUTARE</p><h2>Configurează căutarea</h2></div><span>Anunțurile sunt în pauză</span></div> <div class=\"job-live__fields\"> <label>Categorie profesională <select data-job-field=\"category\" aria-label=\"Categorie profesională\" disabled><option value=\"\">Se încarcă categoriile…</option></select></label> <label>Subcategorie <select data-job-field=\"subcategory\" aria-label=\"Subcategorie\" disabled><option value=\"\">Alege mai întâi o categorie</option></select></label> <label>Județ <select data-job-field=\"county\" aria-label=\"Județ\"><option value=\"\">Oricare județ</option></select></label> <label>Localitate <input data-job-field=\"city\" aria-label=\"Localitate\" type=\"text\" autocomplete=\"address-level2\" placeholder=\"De ex. Szeged\" maxlength=\"80\"></label> <label>Sortare <select data-job-field=\"order\" aria-label=\"Sortare\"><option value=\"newest\">Cele mai noi primele</option><option value=\"oldest\">Cele mai vechi primele</option></select></label> </div> <p class=\"job-live__error\" data-job-error role=\"alert\" hidden><span></span><button type=\"button\">Reîncearcă</button></p> <p class=\"job-live__hint\">Poți seta criteriile, dar în timpul pauzei nu apar rezultate.</p> <div class=\"job-live__summary\"><div><strong>CONDIȚIILE SPECIFICATE</strong><div class=\"job-live__tags\" data-job-summary></div></div><button type=\"button\" data-job-reset>Șterge filtrele</button></div> </div> <div class=\"job-live__availability\" role=\"status\"><h2>Nu se afișează acum locuri de muncă.</h2><p>În prezent sunt disponibile 0 anunțuri publice de târg de muncă. Anunțurile și datele de contact ale anunțătorilor rămân în continuare în pauză.</p><a href=\"/categorii\">Răsfoiește categoriile →</a></div>\n    ";
    return panel;
  }

  function mount(main) {
    host = render();
    main.classList.add("job-live-host");
    main.insertBefore(host, main.firstChild);
    for (const county of counties) field("county").add(new Option(county, county));
    const initial = params();
    field("county").value = counties.includes(initial.get("county")) ? initial.get("county") : "";
    field("city").value = (initial.get("city") || "").slice(0, 80);
    field("order").value = initial.get("order") === "oldest" ? "oldest" : "newest";
    field("category").addEventListener("change", () => {
      updateUrl({ category: value("category"), subcategory: "" });
      loadSubcategories(value("category"));
      summary();
    });
    field("subcategory").addEventListener("change", () => {
      updateUrl({ subcategory: value("subcategory") });
      summary();
    });
    for (const key of ["county", "city", "order"]) {
      field(key).addEventListener(key === "city" ? "input" : "change", () => {
        if (key === "county") {
          field("city").value = "";
          updateUrl({ county: value("county"), city: "" });
        } else updateUrl({ [key]: value(key) === "newest" ? "" : value(key) });
        summary();
      });
    }
    host.querySelector("[data-job-reset]").addEventListener("click", () => {
      field("category").value = ""; field("county").value = "";
      field("city").value = ""; field("order").value = "newest";
      updateUrl({ category: "", subcategory: "", county: "", city: "", order: "" });
      loadSubcategories("");
      summary();
    });
    summary();
    void loadCategories();
  }

  function scan() {
    scheduled = false;
    if (path() !== route || document.querySelector(".job-search__panel")) return;
    const main = [...document.querySelectorAll("main")].find((item) =>
      item.querySelector(":scope > section[role='status'] h1")?.textContent?.trim() === "În prezent nu există anunțuri");
    if (!main || main.querySelector(".job-live")) return;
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