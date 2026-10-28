/* Progressive public job-board enhancement for Szakmester.hu. */
(() => {
  "use strict";
  if (window.HuJobBoardUI) return;

  const script = document.currentScript;
  const publicBase = script?.src ? new URL("../", script.src).pathname : "/";
  const siteBase = publicBase;
  const apiUrl = publicBase + "php/hu-job-board.php";
  const route = "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  const state = { filters: {}, map: null, jobs: [], viewer: null, csrf: "", request: null, timer: 0, detail: null, page: 1, pagination: null };
  let host = null;
  let dialog = null;
  let galleryIndex = 0;
  let requestVersion = 0;
  let standaloneOpenedId = "";

  const routePath = () => {
    const hashRoute = location.hash.split("?")[0];
    return hashRoute.startsWith("#/") ? hashRoute.slice(1) : location.pathname.replace(siteBase.replace(/\/$/, ""), "") || "/";
  };
  const isJobRoute = () => routePath().includes(route);
  const queryParams = () => {
    const fromHash = location.hash.includes("?") ? location.hash.slice(location.hash.indexOf("?") + 1) : "";
    return new URLSearchParams(fromHash || location.search);
  };
  const nativeFields = () => ({
    category: document.getElementById("job-category"),
    subcategory: document.getElementById("job-subcategory"),
    county: document.getElementById("job-county"),
    city: document.getElementById("job-city"),
    order: document.getElementById("job-order"),
  });
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const formatDate = (value) => {
    if (!value) return "";
    const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
    return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("hu-HU", { year: "numeric", month: "long", day: "numeric" }).format(date);
  };
  const formatMoney = (amount) => new Intl.NumberFormat("hu-HU").format(Number(amount)) + " Ft";
  const safeText = (value) => typeof value === "string" ? value.trim() : "";
  const postingBase=publicBase==="/"?`${location.origin}${siteBase}`:"https://www.szakmester.hu/";
  const jobShareUrl = (id) => `https://www.szakmester.hu/hirdetes.php?type=job&id=${encodeURIComponent(id)}`;

  function getFilters() {
    const fields = nativeFields();
    const quick = document.querySelector("[data-hu-map-activity] .nmf-form");
    const selects = quick ? [...quick.querySelectorAll("select")] : [];
    return {
      county: fields.county?.value ?? (selects[0]?.value ? selects[0].selectedOptions[0]?.textContent || "" : ""),
      city: fields.city?.value.trim() ?? quick?.querySelector("[data-job-map-city]")?.value.trim() ?? "",
      category: fields.category?.value ?? selects[1]?.value ?? "",
      subcategory: fields.subcategory?.value ?? selects[2]?.value?.split(":").pop() ?? "",
      order: fields.order?.value === "oldest" ? "oldest" : "newest",
      newOnly: !!host?.querySelector("[data-hj-new-only]")?.checked,
    };
  }
  function updateAddress(filters, jobId = "") {
    const params = queryParams();
    const filterKeys = ["county", "city", "category", "subcategory", "order", "newOnly", "job", "page", "region", "subcategoryParent"];
    for (const key of filterKeys) params.delete(key);
    for (const key of ["county", "city", "category", "subcategory"]) if (filters[key]) params.set(key, filters[key]);
    if (filters.order === "oldest") params.set("order", "oldest");
    if (filters.newOnly) params.set("newOnly", "1");
    if (state.page > 1) params.set("page", String(state.page));
    if (jobId) params.set("job", String(jobId));
    const suffix = params.size ? `?${params}` : "";
    if (location.hash.split("?")[0].startsWith("#/")) {
      const outer = new URLSearchParams(location.search);
      for (const key of filterKeys) outer.delete(key);
      history.replaceState(null, "", `${location.pathname}${outer.size ? `?${outer}` : ""}#${route}${suffix}`);
    } else if (isJobRoute()) {
      history.replaceState(null, "", `${location.pathname}${suffix}${location.hash}`);
    }
  }
  function addStylesheet() {
    if (document.querySelector('link[data-hu-job-board-styles]')) return;
    const href = new URL("css/hu-job-board-ui.css?v=county-first-pages-1", `${location.origin}${publicBase}`).href;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.huJobBoardStyles = "true";
    document.head.append(link);
  }
  function createHost() {
    host = document.createElement("section");
    host.className = "hu-job-board";
    host.dataset.huJobBoardUi = "true";
    host.setAttribute("aria-labelledby", "hu-job-board-title");
    host.innerHTML = `
      <div class="hu-job-board__intro">
        <div><p class="hu-job-board__eyebrow">MUNKABÖRZE · AKTUÁLIS FELADATOK</p>
          <h2 id="hu-job-board-title">Elérhető munkák</h2>
          <p class="hu-job-board__intro-copy">Szűrj szakma és helyszín szerint. A hirdetés részleteit megnyitva biztonságosan jelentkezhetsz.</p>
        </div>
        <a class="hu-job-board__post" data-hj-post href="${esc(new URL("munka-feladas.php",postingBase).href)}" ${publicBase!=="/"?'target="_blank" rel="noopener"':""}>Ide adok fel munkát</a>
      </div>
      <div class="hu-job-board__toolbar">
        <label class="hu-job-board__new-filter"><input type="checkbox" data-hj-new-only> <span>Csak az elmúlt 7 nap hirdetései</span></label>
        <span class="hu-job-board__count" data-hj-count aria-live="polite">Hirdetések betöltése…</span>
      </div>
      <div class="hu-job-board__error" data-hj-error role="alert" hidden><span data-hj-error-text></span><button type="button" data-hj-retry>Újrapróbálkozás</button></div>
      <div class="hu-job-board__loading" data-hj-loading aria-label="Hirdetések betöltése">
        <span></span><span></span><span></span>
      </div>
      <div class="hu-job-board__empty" data-hj-empty hidden><strong>Nincs ilyen feltételnek megfelelő hirdetés.</strong><span>Módosíts a szűrőkön, vagy nézd meg az összes elérhető munkát.</span></div>
      <div class="hu-job-board__results" data-hj-results aria-live="polite"></div>
      <nav class="hu-job-board__pagination" data-hj-pagination aria-label="Munkahirdetések lapozása" hidden>
        <button type="button" data-hj-prev>Előző</button>
        <span data-hj-page-status aria-live="polite"></span>
        <button type="button" data-hj-next>Tovább</button>
      </nav>
      <p class="hu-job-board__privacy" data-hj-privacy></p>
    `;
    host.querySelector("[data-hj-retry]").addEventListener("click", () => loadJobs());
    host.querySelector("[data-hj-new-only]").addEventListener("change", () => refreshFromNative(true));
    host.querySelector("[data-hj-prev]").addEventListener("click", () => changePage(-1));
    host.querySelector("[data-hj-next]").addEventListener("click", () => changePage(1));
    host.querySelector("[data-hj-post]").addEventListener("click", (event) => {
      const filters = getFilters();
      const href = new URL("munka-feladas.php", postingBase);
      for (const key of ["county", "city", "category"]) if (filters[key]) href.searchParams.set(key, filters[key]);
      event.currentTarget.href = href.href;
    });
    return host;
  }
  function setBusy(busy) {
    if (!host) return;
    host.querySelector("[data-hj-loading]").hidden = !busy;
    host.querySelector("[data-hj-results]").hidden = busy;
    if (busy) host.querySelector("[data-hj-empty]").hidden = true;
    host.querySelector("[data-hj-prev]").disabled = busy || !state.pagination?.hasPrevious;
    host.querySelector("[data-hj-next]").disabled = busy || !state.pagination?.hasNext;
  }
  function changePage(delta) {
    const next = state.page + delta;
    if (!state.pagination || next < 1 || next > state.pagination.pages) return;
    state.page = next;
    loadJobs();
  }
  function renderPagination(pagination) {
    state.pagination = pagination;
    state.page = pagination.page;
    host.querySelector("[data-hj-pagination]").hidden = pagination.pages <= 1;
    host.querySelector("[data-hj-page-status]").textContent = `${pagination.page}. / ${pagination.pages}. oldal`;
    host.querySelector("[data-hj-count]").textContent = pagination.total
      ? `${pagination.from}–${pagination.to} / ${pagination.total} hirdetés`
      : "0 elérhető munka";
  }
  function showError(message) {
    if (!host) return;
    host.querySelector("[data-hj-error-text]").textContent = message;
    host.querySelector("[data-hj-error]").hidden = false;
    host.querySelector("[data-hj-count]").textContent = "A hirdetések most nem tölthetők be.";
    host.querySelector("[data-hj-results]").hidden = true;
    host.querySelector("[data-hj-pagination]").hidden = true;
  }
  function buildQuery(filters, id = "") {
    const params = new URLSearchParams();
    for (const key of ["county", "city", "category", "subcategory"]) if (filters[key]) params.set(key, filters[key]);
    if (filters.newOnly) params.set("newOnly", "1");
    if (filters.order) params.set("order", filters.order);
    if (id) params.set("id", id);
    else params.set("page", String(state.page));
    return `${apiUrl}?${params}`;
  }
  async function apiGet(filters, id = "", signal) {
    const response = await fetch(buildQuery(filters, id), { cache: "no-store", credentials: "same-origin", signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (id) {
      if (!data || typeof data !== "object" || !data.job) throw new Error("A hirdetés nem található.");
    } else if (!data || !Array.isArray(data.jobs) || !data.map || !Array.isArray(data.map.counties)) {
      throw new Error("Érvénytelen hirdetésadat.");
    }
    return data;
  }
  function renderJobs(jobs) {
    const results = host.querySelector("[data-hj-results]");
    results.replaceChildren();
    jobs.forEach((job) => {
      const card = document.createElement("article");
      card.className = "hu-job-board__card";
      const locationText = [safeText(job.city), safeText(job.county)].filter(Boolean).join(", ");
      const category = safeText(job.categoryLabel) || safeText(job.category);
      const posted = formatDate(job.createdAt);
      card.innerHTML = `
        <div class="hu-job-board__card-top"><span>${esc(category || "Munkafeladat")}</span>${job.isCompleted ? '<span class="hu-job-board__completed">Lezárva</span>' : ""}</div>
        <h3>${job.restricted||job.isCompleted?esc(safeText(job.title)||"Munkafeladat"):`<a target="_blank" rel="noopener" href="https://www.szakmester.hu/hirdetes.php?type=job&amp;id=${encodeURIComponent(job.id)}">${esc(safeText(job.title)||"Munkafeladat")}</a>`}</h3>
        <p class="hu-job-board__card-meta">${locationText ? `<span>${esc(locationText)}</span>` : ""}${posted ? `<span>Feladva: ${esc(posted)}</span>` : ""}</p>
        <p class="hu-job-board__excerpt">${esc(safeText(job.description).slice(0, 190))}${safeText(job.description).length > 190 ? "…" : ""}</p>
        ${job.restricted ? `<p class="hu-job-board__restricted">A feladó ${job.priorityHours === 48 ? 48 : 24} órás szakmesteri elsőbbséget választott. Kontaktadatok csak jogosultsággal láthatók.</p>` : ""}
        <button type="button" class="hu-job-board__details" data-hj-open="${esc(job.id)}">Hirdetés részletei</button>
      `;
      card.querySelector("[data-hj-open]").addEventListener("click", () => openDetail(job.id));
      window.HuAdCardPresentation?.decorate(card, {
        publicName: job.posterName || "",
        avatarUrl: job.posterAvatarUrl || job.posterPhotoUrl || "",
      }, "job");
      results.append(card);
    });
  }
  function updateMap(data, filters) {
    state.map = data.map;
    const publicMap = window.HuJobBoardMap;
    if (publicMap && typeof publicMap.update === "function") {
      publicMap.update({ map: data.map, filters });
    }
    const mapNode = document.querySelector(".hu-map-activity");
    if (mapNode) {
      mapNode.dataset.huJobCountsOnly = "true";
      mapNode.querySelectorAll(".nmf-form select").forEach((select, index) => {
        const labels = ["Megye", "Kategória", "Alkategória"];
        if (labels[index] && select.getAttribute("aria-label") !== labels[index]) select.setAttribute("aria-label", labels[index]);
      });
    }
  }
  async function loadJobs() {
    if (!host || !host.isConnected) return;
    state.request?.abort();
    const controller = new AbortController();
    state.request = controller;
    const version = ++requestVersion;
    const filters = getFilters();
    state.filters = filters;
    host.querySelector("[data-hj-error]").hidden = true;
    setBusy(true);
    try {
      const data = await apiGet(filters, "", controller.signal);
      if (version !== requestVersion || !host?.isConnected) return;
      state.jobs = data.jobs;
      state.viewer = data.viewer || null;
      state.csrf = typeof data.csrf === "string" ? data.csrf : "";
      renderJobs(data.jobs);
      updateMap(data, filters);
      host.querySelector("[data-hj-privacy]").textContent = safeText(data.privacyNote);
      renderPagination(data.pagination || { page: 1, pages: 1, total: data.jobs.length, from: data.jobs.length ? 1 : 0, to: data.jobs.length, hasNext: false, hasPrevious: false });
      host.querySelector("[data-hj-empty]").hidden = data.jobs.length > 0;
      host.querySelector("[data-hj-results]").hidden = data.jobs.length === 0;
      setBusy(false);
      updateAddress(filters, queryParams().get("job") || "");
      if (queryParams().get("job")) openDetail(queryParams().get("job"), false);
    } catch (error) {
      if (controller.signal.aborted || version !== requestVersion) return;
      setBusy(false);
      showError("A hirdetések betöltése nem sikerült. Ellenőrizd a kapcsolatot, majd próbáld újra.");
    }
  }
  function refreshFromNative(writeUrl = false) {
    if (!host) return;
    state.page = 1;
    state.pagination = null;
    state.request?.abort();
    ++requestVersion;
    host.querySelector("[data-hj-pagination]").hidden = true;
    if (writeUrl) updateAddress(getFilters());
    window.clearTimeout(state.timer);
    state.timer = window.setTimeout(() => {
      const filters = getFilters();
      if (writeUrl) updateAddress(filters);
      loadJobs();
    }, 180);
  }
  function dispatchChange(element) {
    if (!element) return;
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function bindNativeFields() {
    const fields = nativeFields();
    let changed = false;
    const reset=document.querySelector('[data-testid="button-reset-filters"]');
    if(reset&&!reset.dataset.huJobBoardBound){
      reset.dataset.huJobBoardBound="true";
      reset.addEventListener("click",()=>setTimeout(()=>{
        const only=host?.querySelector("[data-hj-new-only]");if(only)only.checked=false;
        refreshFromNative(true);
      },40));
    }
    Object.entries(fields).forEach(([key, field]) => {
      if (!field || field.dataset.huJobBoardBound) return;
      changed = true;
      field.dataset.huJobBoardBound = "true";
      field.addEventListener(key === "city" ? "input" : "change", () => {
        if (key === "county") {
          const county = field.value;
          window.dispatchEvent(new CustomEvent("szakmester:county-selected", { detail: { county } }));
        }
        refreshFromNative(true);
      });
    });
    const initial = queryParams();
    for (const key of ["category", "subcategory", "county", "city", "order"]) {
      const field = fields[key];
      const value = initial.get(key);
      if (!field || field.dataset.huJobInitial) continue;
      if (!value) { field.dataset.huJobInitial = "true"; continue; }
      if (key === "category" || key === "subcategory") {
        if (![...field.options].some((option) => option.value === value)) continue;
        field.value = value;
      } else field.value = value;
      field.dataset.huJobInitial = "true";
    }
    if (!host.dataset.huJobInitial) {
      state.page = Math.max(1, Number.parseInt(initial.get("page"), 10) || 1);
      host.querySelector("[data-hj-new-only]").checked = initial.get("newOnly") === "1";
      host.dataset.huJobInitial = "true";
    }
    return changed;
  }
  function createDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.dataset.huJobBoardUi = "true";
    dialog.className = "hu-job-board__dialog";
    dialog.setAttribute("aria-labelledby", "hu-job-detail-title");
    dialog.innerHTML = `<div class="hu-job-board__dialog-shell">
      <button type="button" class="hu-job-board__close" data-hj-close aria-label="Részletek bezárása">Bezárás</button>
      <div data-hj-detail-content></div>
    </div>`;
    dialog.querySelector("[data-hj-close]").addEventListener("click", closeDetail);
    dialog.addEventListener("click", (event) => { if (event.target === dialog) closeDetail(); });
    document.body.append(dialog);
    return dialog;
  }
  function closeDetail() {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    state.detail = null;
    const params = queryParams();
    if (params.has("job")) {
      params.delete("job");
      const suffix = params.size ? `?${params}` : "";
      if (location.hash.split("?")[0].startsWith("#/")) history.replaceState(null, "", `${location.pathname}${location.search}#${route}${suffix}`);
      else history.replaceState(null, "", `${location.pathname}${suffix}${location.hash}`);
    }
  }
  function contactMarkup(contact) {
    if (!contact || typeof contact !== "object") return "";
    const entries = [
      ["phone", "Telefon", (value) => `tel:${value.replace(/[^\d+]/g, "")}`],
      ["whatsapp", "WhatsApp", (value) => `https://wa.me/${value.replace(/\D/g, "")}`],
      ["viber", "Viber", (value) => `viber://chat?number=${encodeURIComponent(value)}`],
      ["email", "E-mail", (value) => `mailto:${value}`],
    ].filter(([key]) => safeText(contact[key]));
    if (!entries.length) return "";
    return `<div class="hu-job-board__contact"><h3>Kapcsolat</h3><div>${entries.map(([key, label, href]) => `<a href="${esc(href(safeText(contact[key])))}" ${String(href(safeText(contact[key]))).startsWith("https:") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${esc(label)}</a>`).join("")}</div></div>`;
  }
  function renderGallery(images) {
    const valid = Array.isArray(images) ? images.filter((item) => typeof item === "string" && item.trim()).slice(0, 5) : [];
    if (!valid.length) return "";
    galleryIndex = Math.min(galleryIndex, valid.length - 1);
    return `<div class="hu-job-board__gallery">
      <img data-hj-gallery-image src="${esc(valid[galleryIndex])}" alt="A munkahirdetés képe ${galleryIndex + 1}.">
      ${valid.length > 1 ? `<div class="hu-job-board__gallery-controls"><button type="button" data-hj-gallery-prev ${galleryIndex === 0 ? "disabled" : ""}>Előző kép</button><span>${galleryIndex + 1} / ${valid.length}</span><button type="button" data-hj-gallery-next ${galleryIndex === valid.length - 1 ? "disabled" : ""}>Következő kép</button></div>` : ""}
    </div>`;
  }
  function detailMarkup(job, viewer) {
    const target = dialog.querySelector("[data-hj-detail-content]");
    const draft = target.querySelector('[name="message"]')?.value || "";
    if (job.restricted) {
      target.innerHTML = `<div class="hu-job-board__detail-state"><p class="hu-job-board__eyebrow">MUNKAHIRDETÉS</p><h2 id="hu-job-detail-title">${esc(safeText(job.title) || "Hirdetés részletei")}</h2><div class="hu-job-board__description">${esc(safeText(job.description)).replace(/\n/g, "<br>")}</div><p>A feladó ${job.priorityHours === 48 ? 48 : 24} órás szakmesteri elsőbbséget választott. Az elérhetőségek és az üzenetküldés csak jogosultsággal nyílnak meg; az időszak után is a feladó engedélyével.</p></div>`;
      return;
    }
    const locationText = [safeText(job.city), safeText(job.county)].filter(Boolean).join(", ");
    const dates = [job.startDate && `Kezdés: ${formatDate(job.startDate)}${job.startTime ? ` · ${esc(job.startTime)}` : ""}`, job.deadline && `Határidő: ${formatDate(job.deadline)}${job.deadlineTime ? ` · ${esc(job.deadlineTime)}` : ""}`].filter(Boolean);
    const budget = job.budgetMode === "offers" ? "Ajánlatokat vár" : (job.budgetHuf != null ? formatMoney(job.budgetHuf) : "");
    const canApply = !!job.canApply && !!viewer?.authenticated;
    target.innerHTML = `
      <div class="hu-job-board__detail">
        <p class="hu-job-board__eyebrow">${esc(safeText(job.categoryLabel) || safeText(job.category) || "Munkafeladat")}</p>
        <h2 id="hu-job-detail-title">${esc(safeText(job.title) || "Munkafeladat")}</h2>
        <p class="hu-job-board__detail-location">${esc(locationText)}${safeText(job.posterName) ? ` · Feladó: ${esc(job.posterName)}` : ""}</p>
        ${renderGallery(job.images)}
        <div class="hu-job-board__facts">${dates.map((date) => `<span>${date}</span>`).join("")}${budget ? `<span>${esc(budget)}</span>` : ""}</div>
        <div class="hu-job-board__description">${esc(safeText(job.description)).replace(/\n/g, "<br>")}</div>
        <div data-hj-area></div>
        ${contactMarkup(job.contact)}
        ${canApply ? `<form class="hu-job-board__apply" data-hj-apply-form><label for="hj-apply-message">Üzenet a feladónak</label><textarea id="hj-apply-message" name="message" required maxlength="3000" rows="5" placeholder="Írja le röviden, miért érdekli a feladat."></textarea><button type="submit">Üzenet elküldése</button><p data-hj-apply-status role="status"></p></form>` : `<p class="hu-job-board__apply-note">${!job.allowMessages ? "A feladó nem kért üzeneteket az oldalon keresztül; az engedélyezett kapcsolatokat használhatja." : viewer?.authenticated ? "Ehhez a hirdetéshez nem lehet üzenetet küldeni." : "Az üzenetküldéshez be kell jelentkezni igazolt fiókkal."}</p>`}
        <button type="button" class="hu-job-board__share" data-hj-share>Hirdetés megosztása</button>
      </div>`;
    target.querySelector("[data-hj-gallery-prev]")?.addEventListener("click", () => moveGallery(job, viewer, -1));
    target.querySelector("[data-hj-gallery-next]")?.addEventListener("click", () => moveGallery(job, viewer, 1));
    target.querySelector("[data-hj-share]")?.addEventListener("click", shareJob.bind(null, job.id));
    target.querySelector("[data-hj-apply-form]")?.addEventListener("submit", submitApplication);
    const messageField=target.querySelector('[name="message"]');
    if(messageField)messageField.value=draft;
    window.HuJobArea?.render(target.querySelector("[data-hj-area]"),job.locationArea||{county:job.county,city:job.city});
  }
  function moveGallery(job, viewer, amount) {
    const images = Array.isArray(job.images) ? job.images.filter((item) => typeof item === "string" && item.trim()).slice(0, 5) : [];
    if (!images.length) return;
    galleryIndex = (galleryIndex + amount + images.length) % images.length;
    detailMarkup(job, viewer);
  }
  async function shareJob(id, event) {
    const url = jobShareUrl(id);
    const button = event.currentTarget;
    try {
      if (navigator.share) await navigator.share({ title: "Szakmester munkahirdetés", url });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        button.textContent = "Hivatkozás másolva";
      } else {
        const input = document.createElement("textarea");
        input.value = url; input.setAttribute("readonly", ""); input.className = "hu-job-board__copy-fallback";
        document.body.append(input); input.select();
        const copied = document.execCommand("copy"); input.remove();
        button.textContent = copied ? "Hivatkozás másolva" : "Másolás nem sikerült";
      }
    } catch {
      button.textContent = "Megosztás nem sikerült";
    }
  }
  async function submitApplication(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector("[data-hj-apply-status]");
    const button = form.querySelector('button[type="submit"]');
    const message = new FormData(form).get("message")?.toString().trim() || "";
    if (!message || !state.detail?.id || !state.csrf) {
      status.textContent = "A jelentkezés nem küldhető el. Töltse ki az üzenetet, majd töltse újra a hirdetést.";
      return;
    }
    button.disabled = true;
    status.textContent = "Jelentkezés küldése…";
    try {
      const response = await fetch(apiUrl, {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": state.csrf, Accept: "application/json" },
        body: JSON.stringify({ action: "apply", jobId: state.detail.id, message }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.ok) throw new Error(result?.error || result?.message || "A jelentkezés nem küldhető el.");
      status.textContent = safeText(result.message) || "A jelentkezés elküldése nem sikerült.";
      form.reset();
    } catch (error) {
      status.textContent = error.message || "A jelentkezés nem küldhető el. Próbálja újra.";
      button.disabled = false;
    }
  }
  async function openDetail(id, pushState = true) {
    if (!id) return;
    const modal = createDialog();
    const target = modal.querySelector("[data-hj-detail-content]");
    target.innerHTML = `<div class="hu-job-board__detail-loading"><span></span><span></span><h2>Hirdetés betöltése…</h2></div>`;
    if (pushState) updateAddress(getFilters(), id);
    if (modal.showModal && !modal.open) modal.showModal(); else modal.setAttribute("open", "");
    const controller = new AbortController();
    try {
      const data = await apiGet(getFilters(), id, controller.signal);
      const job = data.job;
      state.detail = job;
      state.viewer = data.viewer || state.viewer;
      if (typeof data.csrf === "string") state.csrf = data.csrf;
      detailMarkup(job, state.viewer);
    } catch {
      target.innerHTML = `<div class="hu-job-board__detail-state"><h2 id="hu-job-detail-title">A hirdetés nem tölthető be.</h2><p>Ellenőrizze a kapcsolatot, majd próbálja újra.</p><button type="button" data-hj-detail-retry>Újrapróbálkozás</button></div>`;
      target.querySelector("[data-hj-detail-retry]").addEventListener("click", () => openDetail(id, false));
    }
  }
  function positionResults(main) {
    const mapFilters = document.querySelector("[data-hu-map-activity] .nmf-form");
    if (isJobRoute() && mapFilters && !document.querySelector(".job-search__panel#job-search-filters")) mapFilters.id = "job-search-filters";
    if (!main || !host) return;
    const quick = main.querySelector("[data-hu-map-activity] .nmf-form");
    const availability = main.querySelector(".job-search__availability");
    const anchor = quick || availability;
    if (anchor?.parentNode) {
      if (host.parentNode !== anchor.parentNode || host.previousElementSibling !== anchor) anchor.parentNode.insertBefore(host, anchor.nextSibling);
    } else if (!host.isConnected) main.append(host);
  }
  function mount() {
    if (!isJobRoute() || host?.isConnected) return;
    const fields = nativeFields();
    const main = document.querySelector("main.job-search") || document.querySelector("main");
    if (!main) return;
    const footnote=main.querySelector(".job-search__form-footnote");
    if(footnote)for(const child of footnote.childNodes)if(child.nodeType===3)child.nodeValue=" A keresési feltételek az alábbi munkalistát és a térkép darabszámait szűrik.";
    const notice=main.querySelector(".job-search__availability");
    if(notice){
      const heading=notice.querySelector("h2");
      if(heading?.firstChild?.nodeType===3)heading.firstChild.nodeValue="Feladott munkák keresése";
      const info=notice.querySelector("div > p:last-child");
      if(info){
        let first=true;
        for(const node of info.childNodes)if(node.nodeType===3){node.nodeValue=first?"A keresés a ":" munkáit mutatja. A feladó 24 vagy 48 órás szakmesteri elsőbbséget választhat; a későbbi nyilvánosságról is ő dönt.";first=false;}
        if(info.querySelector("strong")?.firstChild)info.querySelector("strong").firstChild.nodeValue="jogosultság szerint hozzáférhető";
      }
    }
    addStylesheet();
    host = createHost();
    positionResults(main);
    bindNativeFields();
    const county = fields.county?.value || "";
    if (county) window.dispatchEvent(new CustomEvent("szakmester:county-selected", { detail: { county } }));
    loadJobs();
  }
  function scan() {
    if (isJobRoute()) mount();
    else if (host) { host.remove(); host = null; state.request?.abort(); }
    const standaloneId = !isJobRoute() ? new URLSearchParams(location.search).get("job") : "";
    if (!standaloneId) standaloneOpenedId = "";
    if (standaloneId && standaloneOpenedId !== standaloneId) {
      addStylesheet();
      standaloneOpenedId = standaloneId;
      openDetail(standaloneId, false);
    }
  }
  function refresh() {
    if (!host?.isConnected) { mount(); return; }
    loadJobs();
  }
  window.HuJobBoardUI = { refresh, filters: getFilters, filterChanged: () => refreshFromNative(true) };
  const observer = new MutationObserver(() => {
    if (isJobRoute() && !host?.isConnected) requestAnimationFrame(scan);
    else if (isJobRoute()) {
      positionResults(document.querySelector("main.job-search") || document.querySelector("main"));
      if (bindNativeFields() && JSON.stringify(getFilters()) !== JSON.stringify(state.filters)) refreshFromNative();
    }
  });
  const root = document.getElementById("root") || document.body;
  observer.observe(root, { childList: true, subtree: true });
  window.addEventListener("hashchange", scan);
  window.addEventListener("popstate", scan);
  window.addEventListener("focus",()=>{
    if(isJobRoute())refresh();
    if(dialog?.open&&state.detail?.id)openDetail(state.detail.id,false);
  });
  window.addEventListener("szakmester:county-selected", (event) => {
    const countyField = nativeFields().county;
    const county = event.detail?.county;
    if (!countyField || !county || countyField.value === county) return;
    if ([...countyField.options].some((option) => option.value === county)) {
      countyField.value = county;
      dispatchChange(countyField);
    }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan, { once: true });
  else scan();
})();
