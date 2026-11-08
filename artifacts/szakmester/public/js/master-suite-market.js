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
  const categoryData = { sale: null, rental: null };
  input.value = query;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const money = (amount) => `${new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 0 }).format(Number(amount) || 0)} Ft`;
  const date = (epoch) => {
    const parsed = Number(epoch);
    if (!Number.isFinite(parsed) || parsed <= 0) return "";
    return new Intl.DateTimeFormat("hu-HU", { year: "numeric", month: "short", day: "numeric" }).format(new Date(parsed * 1000));
  };
  const safeTel = (phone) => {
    const value = String(phone || "").trim();
    return /^[+()\d .-]{6,40}$/.test(value) ? value.replace(/[^\d+]/g, "") : "";
  };
  const safeHref = (value) => {
    const url = String(value || "").trim();
    if (!url) return "";
    try {
      const parsed = new URL(url, window.location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
    } catch (_) { return ""; }
  };
  const safeVideoHref = (value) => {
    const href = safeHref(value);
    if (!href) return "";
    try {
      const parsed = new URL(href);
      return parsed.protocol === "https:" && /(^|\.)((youtube\.com)|(youtu\.be)|(vimeo\.com))$/i.test(parsed.hostname) ? parsed.href : "";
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
    const phone = safeTel(product.publicPhone);
    const images = Array.isArray(product.images) ? product.images.filter((image) => safeHref(image.url)) : [];
    const imageMarkup = images.length ? `<div class="sm-market-gallery" aria-label="Termékképek">${images.map((image, index) => `<img src="${esc(safeHref(image.url))}" alt="${esc(image.name || `${product.title} — ${index + 1}. kép`)}" ${Number(image.width) > 0 ? `width="${Number(image.width)}"` : ""} ${Number(image.height) > 0 ? `height="${Number(image.height)}"` : ""} loading="lazy">`).join("")}</div>` : "";
    const href = safeHref(product.productUrl);
    const title = href ? `<a href="${esc(href)}">${esc(product.title)}</a>` : esc(product.title);
    const commerce = Number(product.commerceVersion) === 1;
    const onRequest = product.madeToOrder === true;
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const variantMarkup = commerce && variants.length ? `<label class="sm-field sm-commerce-variant"><span>Méret és szín</span><select data-market-variant="${esc(product.id)}">${variants.map((variant) => `<option value="${esc(variant.id)}" ${!onRequest && Number(variant.stock) < 1 ? "disabled" : ""}>${esc([variant.size, variant.color].filter(Boolean).join(" · ") || "Alapváltozat")}${onRequest ? "" : ` · ${Number(variant.stock) > 0 ? `készlet: ${Number(variant.stock)}` : "elfogyott"}`}</option>`).join("")}</select></label>` : "";
    const videoHref = safeVideoHref(product.videoUrl);
    const meta = commerce ? `<div class="sm-commerce-facts">${product.model ? `<span>Modell · ${esc(product.model)}</span>` : ""}${product.dimensions ? `<span>Méret · ${esc(product.dimensions)}</span>` : ""}${product.warranty ? `<span>Garancia · ${esc(product.warranty)}</span>` : ""}${product.carrier ? `<span>Szállító · ${esc(product.carrier)}</span>` : ""}${product.arrival ? `<span>Érkezés · ${esc(product.arrival)}</span>` : ""}${onRequest ? `<span>Rendelési igény · visszaigazolás szükséges</span>` : Number(product.stock) >= 0 ? `<span>Készlet · ${Number(product.stock)}</span>` : ""}${product.shippingQuote ? `<span>Futárdíj külön egyeztetendő · személyes átvétel is választható</span>` : Number(product.shippingFee) > 0 ? `<span>Szállítás · ${money(product.shippingFee)}</span>` : ""}${Number(product.previousPrice) > Number(product.price) ? `<span class="sm-commerce-old-price">Régi ár: ${money(product.previousPrice)}</span>` : ""}${product.publicEmail ? `<a href="mailto:${esc(product.publicEmail)}">${esc(product.publicEmail)}</a>` : ""}${videoHref ? `<a href="${esc(videoHref)}" target="_blank" rel="noopener noreferrer">Videó megtekintése</a>` : ""}</div>` : "";
    const action = commerce ? `<div class="sm-commerce-quick">${variantMarkup}<label class="sm-field"><span>Mennyiség</span><input type="number" min="1" step="1" value="1" data-market-quantity="${esc(product.id)}"></label><button type="button" class="sm-button" data-market-add="${esc(product.id)}">${rental ? "Bérleti ajánlat kérése" : "Kosárba"}</button><span class="sm-field-hint">${onRequest ? "Méret–szín szerinti rendelési kérés. A készletet és az átvételt visszaigazoláskor egyeztetjük." : "Ajánlatkérés, nem online fizetés. A készletet a szerver ellenőrzi."}</span></div>` : `<span class="sm-field-hint">Régi hirdetés – online ajánlatkérés nem érhető el.</span>`;
    return `<article class="sm-card sm-item market-product-card" data-product-id="${esc(product.id)}">${imageMarkup}<div class="sm-item-top"><div><span class="sm-pill">${rental ? "Bérelhető gép / eszköz" : "Eladó termék"}</span><h3 class="sm-market-title">${title}</h3></div><span class="sm-price">${money(product.price)}${rental ? `<small> / ${product.rentalUnit === "hour" ? "óra" : "nap"}</small>` : ""}</span></div><p>${esc(product.description || "A hirdető nem adott meg leírást.")}</p>${meta}<div class="sm-product-contact"><span><strong>${esc(product.publicName || "Hirdető mester")}</strong>${product.createdAt ? `<br><span class="sm-meta">${date(product.createdAt)}</span>` : ""}</span>${phone ? `<a href="tel:${esc(phone)}" aria-label="Hívás: ${esc(product.publicName || "hirdető")}">Kapcsolat · ${esc(product.publicPhone)}</a>` : `<span class="sm-field-hint">Nyilvános telefonszám nem érhető el</span>`}</div>${action}</article>`;
  }
  async function fetchCategories(transactionType) {
    const response = await fetch(`${endpoint}?action=categories&transaction_type=${transactionType}`, { credentials: "include", headers: { Accept: "application/json" } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "A kategóriakatalógus most nem érhető el.");
    return Array.isArray(data.categories) ? data.categories : [];
  }
  function renderCategoryDirectories() {
    const sections = [
      { type: "rental", title: "BÉRELHETŐ GÉPEK & ESZKÖZÖK", transactionType: "RENTAL" },
      { type: "sale", title: "ELADÓ TERMÉKEK", transactionType: "SALE" }
    ].filter((section) => type === "all" || type === section.type);
    categoriesView.innerHTML = sections.map((section) => {
      const data = categoryData[section.type];
      const content = data?.error
        ? `<div class="sm-category-unavailable" role="alert"><strong>A kategóriák nem érhetők el</strong><span>${esc(data.error)} Központi SQL-katalógus nélkül kategóriát nem jelenítünk meg.</span><button type="button" class="sm-button secondary" data-category-retry="${section.transactionType}">Újrapróbálás</button></div>`
        : !data
          ? `<div class="sm-loader" aria-label="Kategóriák betöltése"><div class="sm-skeleton"></div></div>`
          : data.categories.length
            ? `<div class="sm-category-list"><button type="button" class="sm-category-chip ${category === "" ? "is-active" : ""}" data-category="" aria-pressed="${category === ""}">Minden kategória</button>${data.categories.map((item) => `<button type="button" class="sm-category-chip ${category === item.seed_key ? "is-active" : ""}" data-category="${esc(item.seed_key)}" aria-pressed="${category === item.seed_key}">${categorySymbol(item.icon)}<span>${esc(item.name)}</span></button>`).join("")}</div>`
            : `<p class="sm-category-empty">A központi katalógusban még nincs ehhez a típushoz kategória.</p>`;
      return `<section class="sm-category-directory" aria-labelledby="category-${section.type}-heading"><div class="sm-category-heading"><p class="sm-eyebrow">${section.type === "rental" ? "Bérleti ajánlatok" : "Adásvétel"}</p><h2 id="category-${section.type}-heading">${section.title}</h2></div>${content}</section>`;
    }).join("");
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
    const next = `${location.pathname}${params.toString() ? `?${params}` : ""}`;
    history.replaceState(null, "", next);
  }
  search.addEventListener("submit", (event) => {
    event.preventDefault();
    query = input.value.trim();
    syncUrl();
    load();
  });
  document.querySelectorAll("[data-filter]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      type = link.dataset.filter;
      category = "";
      syncUrl();
      renderCategoryDirectories();
      load();
    });
  });
  categoriesView.addEventListener("click", (event) => {
    const retry = event.target.closest("[data-category-retry]");
    if (retry) {
      loadCategories(retry.dataset.categoryRetry);
      return;
    }
    const button = event.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category || "";
    syncUrl();
    renderCategoryDirectories();
    load();
  });
  results.addEventListener("click", (event) => {
    if (event.target.closest("[data-market-retry]")) load();
  });
  renderCategoryDirectories();
  loadCategories("RENTAL");
  loadCategories("SALE");
  load();
})();
