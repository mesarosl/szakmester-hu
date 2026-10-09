(() => {
  "use strict";
  const root = document.getElementById("master-market");
  if (!root) return;
  const endpoint = root.dataset.endpoint;
  const results = document.getElementById("market-results");
  const count = document.getElementById("market-count");
  const search = document.getElementById("market-search");
  const input = search.querySelector('input[name="q"]');
  let type = root.dataset.type || "all";
  let query = new URLSearchParams(location.search).get("q") || "";
  let requestSequence = 0;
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
  function productCard(product) {
    const rental = product.trade_type === "rental";
    const phone = safeTel(product.publicPhone);
    return `<article class="sm-card sm-item"><div class="sm-item-top"><div><span class="sm-pill">${rental ? "Bérelhető gép / szerszám" : "Eladó termék"}</span><h3 style="margin-top:12px">${esc(product.title)}</h3></div><span class="sm-price">${money(product.price)}${rental ? "<small> / nap</small>" : ""}</span></div><p>${esc(product.description || "A hirdető nem adott meg leírást.")}</p><div class="sm-product-contact"><span><strong>${esc(product.publicName || "Hirdető mester")}</strong>${product.createdAt ? `<br><span class="sm-meta">${date(product.createdAt)}</span>` : ""}</span>${phone ? `<a href="tel:${esc(phone)}" aria-label="Hívás: ${esc(product.publicName || "hirdető")}">Kapcsolat · ${esc(product.publicPhone)}</a>` : `<span class="sm-field-hint">Nyilvános telefonszám nem érhető el</span>`}</div></article>`;
  }
  async function load() {
    const sequence = ++requestSequence;
    results.innerHTML = `<div class="sm-skeleton"></div><div class="sm-skeleton"></div>`;
    count.textContent = "Hirdetések betöltése…";
    document.querySelectorAll("[data-filter]").forEach((link) => {
      link.setAttribute("aria-current", String(link.dataset.filter === type) === "true" ? "page" : "false");
    });
    try {
      const params = new URLSearchParams({ action: "products", type, q: query });
      const response = await fetch(`${endpoint}?${params.toString()}`, { credentials: "include", headers: { Accept: "application/json" } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "A hirdetések most nem tölthetők be.");
      if (sequence !== requestSequence) return;
      const products = Array.isArray(data.products) ? data.products : [];
      count.textContent = `${new Intl.NumberFormat("hu-HU").format(Number(data.total ?? products.length))} hirdetés`;
      if (!products.length) {
        results.className = "";
        results.innerHTML = `<div class="sm-card sm-empty"><strong>${query ? "Nincs ilyen hirdetés" : "Jelenleg nincs elérhető hirdetés"}</strong>${query ? "Próbálj másik keresőkifejezést, vagy válassz másik típust." : "A kiválasztott kategóriában most nincs nyilvános, elérhető ajánlat."}</div>`;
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
      syncUrl();
      load();
    });
  });
  results.addEventListener("click", (event) => {
    if (event.target.closest("[data-market-retry]")) load();
  });
  load();
})();
