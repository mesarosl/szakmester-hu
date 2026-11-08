(() => {
  "use strict";
  const root = document.getElementById("master-market");
  if (!root) return;
  const endpoint = root.dataset.endpoint;
  const results = document.getElementById("market-results");
  const count = document.getElementById("market-count");
  const categoriesView = document.getElementById("market-categories");
  const search = document.getElementById("market-search");
  const input = search.querySelector('input[name="q"]');
  let type = root.dataset.type || "all";
  let category = root.dataset.category || new URLSearchParams(location.search).get("category") || "";
  let query = new URLSearchParams(location.search).get("q") || "";
  let requestSequence = 0;
  let categorySearchOpen = false;
  const categoryData = { sale: null, rental: null };
  input.value = query;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const money = (amount) => `${new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 0 }).format(Number(amount) || 0)} Ft`;
  const safeHref = (value) => {
    const url = String(value || "").trim();
    if (!url) return "";
    try {
      const parsed = new URL(url, window.location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
    } catch (_) { return ""; }
  };
  function categorySymbol(icon = "") {
    const path = {
      scaffold: '<path d="M5 20V4m14 16V4M3 8h18M3 15h18M8 8v7m8-7v7"/>',
      lift: '<path d="M4 20h16M7 17V5h10v12M5 8h14M10 17v-5h4v5"/>',
      trailer: '<path d="M3 7h14v9H3zM17 11h3l2 3v2h-5M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
      excavator: '<path d="M4 17h11l3-4-4-3-3 4H6l-2 3Zm5-3-2-5 4-2 3 3m2 0 3-4 2 1-3 5M5 19h12"/>',
      mixer: '<path d="M7 4h10l2 12H5L7 4Zm-2 12 2 4m12-4-2 4M8 7h8M9 11h6"/>',
      flower: '<path d="M12 12c-4-1-6-3-4-6 2-2 4 0 4 3 0-3 2-5 4-3 2 3 0 5-4 6Zm0 0c1 4 0 7-3 7-3-1-2-4 1-6-3 2-6 1-5-2 1-3 4-2 7 1Zm0 0c3-3 6-4 7-1 1 3-2 4-5 2 3 2 4 5 1 6-3 0-4-3-3-7Z"/>',
      pipe: '<path d="M4 5h7v5H8v5h8v-3h4v7h-7v-1H5v-8h3V8H4z"/>',
      paint: '<path d="M4 5h16l-2 7H6L4 5Zm2 7v7h12v-7m-9 0v4m6-4v4"/>',
      helmet: '<path d="M4 14a8 8 0 0 1 16 0v2H4v-2Zm8-8v8m-5-5 2 1m8-1-2 1M3 18h18"/>',
      tools: '<path d="m5 4 5 5-2 2-5-5m6 3 7 7m-2-2 3-3 4 4-3 3-4-4Zm-7 8 6-6"/>'
    }[icon] || '<path d="M5 5h14v14H5zM8 9h8m-8 4h8m-8 4h5"/>';
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;
  }
  function productCard(product) {
    const rental = product.trade_type === "rental";
    const href = safeHref(product.productUrl || (/^[a-f0-9]{32}$/i.test(String(product.id || ""))
      ? `${root.dataset.base || ""}/premium-shop/product.php?id=${encodeURIComponent(product.id)}` : ""));
    const images = Array.isArray(product.images) ? product.images.filter((image) => safeHref(image.url)) : [];
    const cover = images[0];
    const imageMarkup = cover ? `<${href ? "a" : "div"} class="sm-market-gallery" ${href ? `href="${esc(href)}"` : ""} aria-label="${esc(product.title)}"><img src="${esc(safeHref(cover.url))}" alt="${esc(cover.alt || cover.name || product.title)}" ${Number(cover.width) > 0 ? `width="${Number(cover.width)}"` : ""} ${Number(cover.height) > 0 ? `height="${Number(cover.height)}"` : ""} loading="lazy"></${href ? "a" : "div"}>` : `<div class="sm-market-gallery" aria-label="Nincs termékkép"></div>`;
    const title = href ? `<a href="${esc(href)}">${esc(product.title)}</a>` : esc(product.title);
    const colors = [...new Set((Array.isArray(product.images) ? product.images : []).map((image) => image.color).filter(Boolean))];
    const colorMarkup = colors.length ? `<div class="sm-card-colors" aria-label="Elérhető színek">${colors.slice(0, 5).map((color) => `<span class="sm-card-color" data-color="${esc(color)}" role="img" aria-label="${esc(color)}"></span>`).join("")}${colors.length > 5 ? `<span class="sm-card-color-more">+${colors.length - 5}</span>` : ""}</div>` : "";
    const previous = Number(product.previousPrice);
    const price = `<div class="sm-card-price"><span class="sm-price">${money(product.price)}${rental ? `<small> / ${product.rentalUnit === "hour" ? "óra" : "nap"}</small>` : ""}</span>${previous > Number(product.price) ? `<del class="sm-commerce-old-price">${money(previous)}</del>` : ""}</div>`;
    const description = product.description ? `<p class="sm-card-description">${esc(product.description)}</p>` : `<p class="sm-card-description"></p>`;
    const link = href ? `<a class="sm-card-link" href="${esc(href)}">Részletek megtekintése</a>` : `<p>${esc(product.publicName || "")}${product.publicPhone ? ` · <a href="tel:${esc(String(product.publicPhone).replace(/[^+0-9]/g,""))}">${esc(product.publicPhone)}</a>` : ""}</p>`;
    return `<article class="sm-card sm-item market-product-card" data-product-id="${esc(product.id)}" data-product-href="${esc(href)}">${imageMarkup}<div class="sm-card-content"><div class="sm-item-top"><span class="sm-pill">${rental ? "Bérelhető eszköz" : "Eladó termék"}</span><h3 class="sm-market-title">${title}</h3>${price}</div>${description}${colorMarkup}${link}</div></article>`;
  }
  async function fetchCategories(transactionType) {
    const response = await fetch(`${endpoint}?action=categories&transaction_type=${transactionType}`, { credentials: "include", headers: { Accept: "application/json" } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "A kategóriakatalógus most nem érhető el.");
    return Array.isArray(data.categories) ? data.categories : [];
  }
  function categoryHref(sectionType, seedKey) {
    const base = root.dataset.base || "";
    return `${base}/premium-shop/category.php?type=${sectionType}&category=${encodeURIComponent(seedKey)}`;
  }
  function renderCategoryDirectories() {
    const normalize = (value) => String(value).normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("hu");
    const term = normalize(input.value.trim());
    categoriesView.hidden = !categorySearchOpen || !term;
    input.setAttribute("aria-expanded", String(!categoriesView.hidden));
    categoriesView.innerHTML = "";
    if (categoriesView.hidden) return;
    const branches = ["sale", "rental"].filter((branch) => type === "all" || type === branch);
    const matches = branches.flatMap((branch) => (categoryData[branch]?.categories || [])
      .filter((item) => normalize(item.name).includes(term)).map((item) => ({ ...item, branch })));
    const links = matches.slice(0, 12).map((item) =>
      `<a class="sm-category-link" href="${esc(categoryHref(item.branch, item.seed_key))}">${categorySymbol(item.icon)}<span>${esc(item.name)}</span><small>${item.branch === "rental" ? "Bérlés" : "Eladó"}</small></a>`).join("");
    const failed = branches.find((branch) => categoryData[branch]?.error);
    categoriesView.innerHTML = links
      ? `<p class="sm-category-suggestion-heading">Kategóriatalálatok</p>${links}${matches.length > 12 ? '<p class="sm-category-search-hint">További találatokhoz pontosítsa a keresést.</p>' : ""}`
      : failed ? `<p role="alert">A kategóriakereső most nem érhető el.</p><button type="button" class="sm-button secondary" data-category-retry="${failed === "sale" ? "SALE" : "RENTAL"}">Újrapróbálás</button>`
      : branches.some((branch) => !categoryData[branch]) ? '<p>Kategóriák keresése…</p>'
      : '<p class="sm-category-search-hint">Nincs ilyen kategória. A Keresés gombbal a termékek között kereshet.</p>';
  }
  async function loadCategories(transactionType) {
    const typeKey = transactionType === "RENTAL" ? "rental" : "sale";
    categoryData[typeKey] = null;
    renderCategoryDirectories();
    try {
      categoryData[typeKey] = { categories: await fetchCategories(transactionType) };
    } catch (error) {
      categoryData[typeKey] = { categories: [], error: error.message };
    }
    renderCategoryDirectories();
  }
  async function load() {
    const sequence = ++requestSequence;
    results.innerHTML = `<div class="sm-skeleton"></div><div class="sm-skeleton"></div>`;
    results.className = "sm-product-grid";
    count.textContent = "Hirdetések betöltése…";
    document.querySelectorAll("[data-filter]").forEach((link) => {
      link.setAttribute("aria-current", link.dataset.filter === type ? "page" : "false");
    });
    try {
      const params = new URLSearchParams({ action: "products", type, q: query });
      if (category) params.set("category", category);
      const response = await fetch(`${endpoint}?${params.toString()}`, { credentials: "include", headers: { Accept: "application/json" } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "A hirdetések most nem tölthetők be.");
      if (sequence !== requestSequence) return;
      const products = Array.isArray(data.products) ? data.products : [];
      window.dispatchEvent(new CustomEvent("szakmester:market-products", { detail: { products, endpoint } }));
      count.textContent = `${new Intl.NumberFormat("hu-HU").format(Number(data.total ?? products.length))} hirdetés`;
      if (!products.length) {
        results.className = "";
        results.innerHTML = `<div class="sm-card sm-empty"><strong>${query || category ? "Nincs ilyen hirdetés" : "Jelenleg nincs elérhető hirdetés"}</strong>${query || category ? "Próbálj másik keresőkifejezést vagy kategóriát, illetve válassz másik típust." : "A kiválasztott területen most nincs nyilvános, elérhető ajánlat."}</div>`;
      } else {
        results.className = "sm-product-grid";
        results.innerHTML = products.map(productCard).join("");
      }
    } catch (error) {
      if (sequence !== requestSequence) return;
      results.className = "";
      results.innerHTML = `<div class="sm-card sm-error-view"><div class="sm-notice error" role="alert">${esc(error.message)}</div><button class="sm-button" type="button" data-market-retry>Újrapróbálás</button></div>`;
      count.textContent = "A hirdetések betöltése sikertelen";
    }
  }
  function syncUrl() {
    const params = new URLSearchParams(location.search);
    if (type === "all") params.delete("type"); else params.set("type", type);
    if (query) params.set("q", query); else params.delete("q");
    if (category) params.set("category", category); else params.delete("category");
    const path = `${root.dataset.base || ""}/premium-shop/${category ? "category" : "index"}.php`;
    const next = `${path}${params.toString() ? `?${params}` : ""}`;
    history.replaceState(null, "", next);
  }
  results.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.target.closest("a,button,input,select,textarea")) return;
    const card = event.target.closest("[data-product-href]");
    if (card?.dataset.productHref) window.location.assign(card.dataset.productHref);
  });
  search.addEventListener("submit", (event) => {
    event.preventDefault();
    categorySearchOpen = false;
    renderCategoryDirectories();
    query = input.value.trim();
    syncUrl();
    load();
  });
  input.addEventListener("input", () => {
    categorySearchOpen = true;
    renderCategoryDirectories();
  });
  input.addEventListener("focus", () => {
    categorySearchOpen = true;
    renderCategoryDirectories();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      categorySearchOpen = false;
      renderCategoryDirectories();
    } else if (event.key === "ArrowDown" && !categoriesView.hidden) {
      event.preventDefault();
      categoriesView.querySelector("a")?.focus();
    }
  });
  search.addEventListener("keydown", (event) => {
    if(event.key === "Escape" && event.target !== input) {
      categorySearchOpen = false;
      renderCategoryDirectories();
      input.focus();
      categorySearchOpen = false;
      renderCategoryDirectories();
    }
  });
  document.addEventListener("click", (event) => {
    if (!search.contains(event.target)) {
      categorySearchOpen = false;
      renderCategoryDirectories();
    }
  });
  categoriesView.addEventListener("click", (event) => {
    const retry = event.target.closest("[data-category-retry]");
    if (retry) {
      loadCategories(retry.dataset.categoryRetry);
      return;
    }
  });
  results.addEventListener("click", (event) => {
    if (event.target.closest("[data-market-retry]")) load();
  });
  renderCategoryDirectories();
  loadCategories("RENTAL");
  loadCategories("SALE");
  load();
})();
