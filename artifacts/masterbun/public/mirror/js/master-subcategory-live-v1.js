(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
/* Narrow compatibility bridge for the older live bundle. The React search owns this field in newer builds. */
(() => {
  "use strict";
  const route = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  const fieldSelector = ".master-search__fields";
  let selectedCategory = null;
  let controller = null;
  let queued = false;
  const bound = new WeakSet();

  function routeIsOpen() {
    const hashPath = location.hash.split("?")[0].replace(/^#/, "");
    return (hashPath.startsWith("/") ? hashPath : __mirrorPath()) === route;
  }

  function currentParams() {
    const hashQuery = location.hash.indexOf("?");
    return new URLSearchParams(hashQuery === -1 ? location.search : location.hash.slice(hashQuery + 1));
  }

  function labelFor(select) {
    return select.options[select.selectedIndex]?.textContent || "";
  }

  function showSelection(select, category) {
    const footer = document.querySelector(".master-search__panel-footer p");
    if (!footer) return;
    let note = footer.querySelector("[data-live-subcategory-note]");
    if (!note) {
      note = document.createElement("span");
      note.dataset.liveSubcategoryNote = "1";
      note.style.display = "block";
      note.style.marginTop = "5px";
      note.style.fontWeight = "700";
      footer.append(note);
    }
    const text = category && select.value ? `Subcategoria selectată: ${labelFor(select)}.` : "";
    if (note.textContent !== text) note.textContent = text;
  }

  function syncSelection(select, category) {
    const params = currentParams();
    const slug = params.get("category") === category ? params.get("subcategory") || "" : "";
    select.value = [...select.options].some((option) => option.value === slug) ? slug : "";
    showSelection(select, category);
  }

  function setOptions(select, caption, items) {
    select.replaceChildren(new Option(caption, ""));
    for (const item of items) select.add(new Option(item.name, item.slug));
    select.disabled = items.length === 0;
  }

  function load(select, category, error) {
    controller?.abort();
    error.hidden = true;
    selectedCategory = category;
    if (!category) {
      setOptions(select, "Alege mai întâi o meserie", []);
      showSelection(select, "");
      return;
    }
    setOptions(select, "Se încarcă subcategoriile…", []);
    controller = new AbortController();
    const signal = controller.signal;
    fetch(`/php/subcategories.php?parent=${encodeURIComponent(category)}`, { cache: "no-store", signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const items = await response.json();
        if (!Array.isArray(items) || !items.every((item) =>
          item && item.parentSlug === category && typeof item.slug === "string" && typeof item.name === "string"
        )) throw new Error("Date de subcategorie incorecte");
        return items;
      })
      .then((items) => {
        if (signal.aborted || !select.isConnected) return;
        setOptions(select, items.length ? "Toate subcategoriile" : "Nu există subcategorie", items);
        syncSelection(select, category);
      })
      .catch(() => {
        if (signal.aborted || !select.isConnected) return;
        setOptions(select, "Nu poate fi încărcat", []);
        error.hidden = false;
        showSelection(select, "");
      });
  }

  function addStyles() {
    if (document.getElementById("master-subcategory-live-style")) return;
    const style = document.createElement("style");
    style.id = "master-subcategory-live-style";
    style.textContent = `
      @media (min-width: 1051px) {
        .master-search__fields[data-live-subcategories] { grid-template-columns: repeat(6, minmax(0, 1fr)); }
        .master-search__fields[data-live-subcategories] > :nth-child(-n+2) { grid-column: span 3; }
        .master-search__fields[data-live-subcategories] > :nth-child(n+3) { grid-column: span 2; }
      }
      .master-search__live-error { margin: 8px 0 0; color: #973d18; font-size: 12px; }
      .master-search__live-error button { margin-left: 8px; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 800; text-decoration: underline; cursor: pointer; }
      .master-search__control select:disabled { color: #667186; cursor: not-allowed; }
    `;
    document.head.append(style);
  }

  function scan() {
    queued = false;
    if (!routeIsOpen()) return;
    const fields = document.querySelector(fieldSelector);
    const categorySelect = fields?.querySelector('[data-testid="select-category"]');
    if (!categorySelect || fields.querySelector('[data-testid="select-subcategory"]')) return;
    let select = fields.querySelector("[data-live-subcategory-select]");
    let error;
    if (!select) {
      addStyles();
      const field = document.createElement("div");
      field.className = "master-search__field";
      field.dataset.liveSubcategory = "1";
      const label = document.createElement("label");
      label.className = "master-search__label";
      label.htmlFor = "master-subcategory-live";
      label.textContent = "Subcategorie";
      const control = document.createElement("span");
      control.className = "master-search__control";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("width", "18"); icon.setAttribute("height", "18");
      icon.setAttribute("viewBox", "0 0 24 24"); icon.setAttribute("fill", "none");
      icon.setAttribute("stroke", "currentColor"); icon.setAttribute("stroke-width", "2");
      icon.setAttribute("aria-hidden", "true");
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "11"); circle.setAttribute("cy", "11"); circle.setAttribute("r", "8");
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("d", "m21 21-4.35-4.35");
      icon.append(circle, line);
      select = document.createElement("select");
      select.id = "master-subcategory-live";
      select.dataset.liveSubcategorySelect = "1";
      select.setAttribute("aria-label", "Subcategorie");
      control.append(icon, select);
      error = document.createElement("p");
      error.className = "master-search__live-error";
      error.setAttribute("role", "alert");
      error.hidden = true;
      error.append("Subcategoriile nu pot fi încărcate.");
      const retry = document.createElement("button");
      retry.type = "button"; retry.textContent = "Încercare din nou";
      retry.addEventListener("click", () => load(select, categorySelect.value, error));
      error.append(retry);
      field.append(label, control, error);
      fields.insertBefore(field, categorySelect.closest(".master-search__field").nextSibling);
      fields.dataset.liveSubcategories = "1";
      selectedCategory = null;
      select.addEventListener("change", () => {
        const params = currentParams();
        params.set("category", categorySelect.value);
        if (select.value) params.set("subcategory", select.value);
        else params.delete("subcategory");
        const suffix = params.toString();
        if (location.hash.split("?")[0].startsWith("#/")) {
          location.hash = `#${route}${suffix ? `?${suffix}` : ""}`;
        } else {
          history.replaceState(null, "", `${__mirrorPath()}${suffix ? `?${suffix}` : ""}${location.hash}`);
        }
        showSelection(select, categorySelect.value);
      });
    } else {
      error = fields.querySelector(".master-search__live-error");
    }
    if (!bound.has(categorySelect)) {
      bound.add(categorySelect);
      categorySelect.addEventListener("change", () => setTimeout(schedule, 0));
    }
    if (categorySelect.value !== selectedCategory) load(select, categorySelect.value, error);
    else if (!select.disabled) syncSelection(select, selectedCategory);
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(scan);
  }

  new MutationObserver(schedule).observe(document.getElementById("root"), { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  schedule();
})();
})();