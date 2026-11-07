/* HU native master-admin overview. Requires window.HuMastersAdminConfig. */
(() => {
  "use strict";
  const sourceScript = document.currentScript;
  const config = window.HuMastersAdminConfig;
  if (!config || config.country !== "hu" || config.endpoint == null) return;
  const country = "hu";
  const query = new URLSearchParams(location.search);
  if (!["masters", "platform-category-ads"].includes(query.get("tab") || "")) return;
  if (window.__huMastersAdminInstalled) return;
  window.__huMastersAdminInstalled = true;

  const root = document.getElementById("hu-masters-admin-overview");
  if (!root) {
    window.__huMastersAdminInstalled = false;
    return;
  }
  const endpoint = new URL(config.endpoint, location.href);
  endpoint.searchParams.set("action", "platform-state");
  endpoint.searchParams.set("country", country);
  const state = { records: [], revision: null, loading: false, error: "", search: "", status: "all", sort: "approvedAt", direction: -1, selectedId: null, saving: false, invoiceBusy: false, invoiceUncertain: new Set(), ownerNotifyUncertain: new Set() };
  const el = (tag, value, className) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = String(value);
    if (className) node.className = className;
    return node;
  };
  const norm = (value) => String(value ?? "").toLocaleLowerCase("hu-HU").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const statusLabels = { approved: "Jóváhagyva", paused: "Szüneteltetve", rejected: "Elutasítva" };
  const paymentLabels = { pending: "Fizetésre vár", paid: "Fizetve" };
  const invoiceLabels = { sent: "Elküldve", sending: "Küldés folyamatban", queued: "Küldés folyamatban", uncertain: "Állapot ellenőrzése szükséges", uploaded: "Feltöltve, még nincs elküldve", ready: "Elküldhető", pending: "Előkészítve", accepted: "Elfogadva", failed: "Küldési hiba", unknown: "Állapot ellenőrzése szükséges" };

  function dateValue(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("hu-HU", { dateStyle: "medium" }).format(date);
  }
  function localDateValue(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }
  function isoFromLocal(value) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }
  function activeNow(record) {
    if (record.status !== "approved") return false;
    const now = Date.now();
    const start = record.advertisingStartAt ? Date.parse(record.advertisingStartAt) : NaN;
    const end = record.advertisingEndAt ? Date.parse(record.advertisingEndAt) : NaN;
    return (!Number.isFinite(start) || start <= now) && (!Number.isFinite(end) || end >= now);
  }
  function invoiceStatus(record) {
    return record.invoice ? String(record.invoice.status || "unknown").toLowerCase() : "";
  }
  function invoiceSent(record) {
    return ["sent", "delivered", "complete", "completed", "accepted"].includes(invoiceStatus(record));
  }
  function invoiceInFlight(record) {
    return ["sending", "queued", "processing", "uncertain", "unknown"].includes(invoiceStatus(record))
      || state.invoiceUncertain.has(String(record.id));
  }
  function ownerNotificationStatus(record) {
    return String(record.ownerNotificationStatus || record.invoice?.ownerNotificationStatus || "").toLowerCase();
  }
  function addClassStatus(target, status) {
    target.className = `hu-admin-pill hu-admin-pill--${/^(approved|paid|sent|delivered|completed)$/.test(status) ? "good" : /^(rejected|failed)$/.test(status) ? "bad" : "soft"}`;
  }
  function setBusy(value) {
    state.saving = value;
    render();
  }
  function makeAction(label, className, onClick) {
    const button = el("button", label, className || "hu-admin-button");
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  }
  function makeField(labelText, control, hint) {
    const label = el("label", "", "hu-admin-field");
    label.append(el("span", labelText, "hu-admin-field__label"), control);
    if (hint) label.append(el("small", hint, "hu-admin-field__hint"));
    return label;
  }
  function selectControl(name, options, value) {
    const control = document.createElement("select");
    control.name = name;
    options.forEach(([optionValue, label]) => {
      const option = el("option", label); option.value = optionValue; control.append(option);
    });
    control.value = value ?? "";
    return control;
  }
  function inputControl(name, type, value) {
    const input = document.createElement("input");
    input.name = name; input.type = type; input.value = value ?? "";
    if (type === "datetime-local") input.step = "60";
    return input;
  }
  function requestUrl(action) {
    const url = new URL(config.endpoint, location.href);
    url.searchParams.set("action", action);
    url.searchParams.set("country", country);
    return url;
  }
  async function readPayload(response) {
    let payload;
    try { payload = await response.json(); } catch (_) { throw new Error("A szerver válasza nem olvasható."); }
    if (!response.ok) {
      const message = payload?.error || payload?.message || (response.status === 409 ? "Az adat időközben megváltozott. Frissítse a listát, majd ellenőrizze újra." : `Sikertelen kérés (${response.status}).`);
      const error = new Error(String(message)); error.status = response.status; throw error;
    }
    if (payload?.ok === false) throw new Error(payload.error || payload.message || "A művelet nem sikerült.");
    return payload;
  }
  async function load({ quiet = false } = {}) {
    if (state.loading) return false;
    state.loading = true; state.error = "";
    if (!quiet) render();
    try {
      const response = await fetch(endpoint, { method: "GET", cache: "no-store", credentials: "same-origin", headers: { Accept: "application/json" } });
      const payload = await readPayload(response);
      if (!Array.isArray(payload.records)) throw new Error("A szerver nem adott vissza hirdetéslistát.");
      state.records = payload.records.filter((record) => record && record.id != null);
      state.revision = payload.revision ?? null;
      state.invoiceUncertain.clear();
      state.ownerNotifyUncertain.clear();
      if (state.selectedId != null && !state.records.some((row) => String(row.id) === String(state.selectedId))) state.selectedId = null;
      state.error = "";
    } catch (error) {
      state.error = error.message || "Nem sikerült betölteni a hirdetéseket.";
    } finally {
      state.loading = false;
      render();
    }
    return !state.error;
  }
  function visibleRecords() {
    return state.records.filter((row) => {
      const searchable = norm([row.title, row.body, row.categoryName, row.city, row.status, row.paymentStatus, row.invoice?.customerEmail].join(" "));
      const searchMatch = !state.search || searchable.includes(norm(state.search));
      const statusMatch = state.status === "all" || (state.status === "active" ? activeNow(row) : state.status === "inactive" ? !activeNow(row) : row.status === state.status);
      return searchMatch && statusMatch;
    }).sort((a, b) => {
      const av = a[state.sort] ?? "", bv = b[state.sort] ?? "";
      const compare = String(av).localeCompare(String(bv), "hu", { numeric: true, sensitivity: "base" });
      return compare * state.direction;
    });
  }
  function changeSort(key) {
    if (state.sort === key) state.direction *= -1;
    else { state.sort = key; state.direction = 1; }
    render();
  }
  function statusCell(record) {
    const group = el("div", "", "hu-admin-status-stack");
    const status = el("span", statusLabels[record.status] || record.status || "Ismeretlen");
    addClassStatus(status, record.status);
    group.append(status);
    const publicState = el("span", activeNow(record) ? "Nyilvánosan aktív" : "Nem aktív");
    publicState.className = `hu-admin-public-state ${activeNow(record) ? "is-active" : ""}`;
    group.append(publicState);
    return group;
  }
  function paymentCell(record) {
    const value = record.paymentStatus;
    const pill = el("span", value ? paymentLabels[value] || value : "Nincs rögzítve");
    addClassStatus(pill, value || "unknown");
    return pill;
  }
  function invoiceCell(record) {
    const status = invoiceStatus(record);
    const pill = el("span", invoiceLabels[status] || (status ? status : "Nincs számla"));
    addClassStatus(pill, status);
    const email = record.invoice?.customerEmail ? el("small", record.invoice.customerEmail) : null;
    const wrap = el("div", "", "hu-admin-invoice-cell"); wrap.append(pill); if (email) wrap.append(email);
    const notification = ownerNotificationStatus(record);
    if (notification) wrap.append(el("small", notification === "accepted" ? "Adatküldés a kezelőnek: elfogadva" : `Adatküldés: ${notification}`));
    return wrap;
  }
  function renderTable(host) {
    const records = visibleRecords();
    const summary = el("p", `${records.length} hirdetés látható · ${state.records.length} összesen`, "hu-admin-summary");
    summary.setAttribute("aria-live", "polite"); host.append(summary);
    if (state.error) {
      const alert = el("div", "", "hu-admin-alert"); alert.setAttribute("role", "alert");
      alert.append(el("p", state.error), makeAction("Újratöltés", "hu-admin-button", () => load()));
      host.append(alert);
      if (!state.records.length) return;
    }
    if (state.loading && !state.records.length) {
      const skeleton = el("div", "", "hu-admin-skeleton");
      for (let i = 0; i < 6; i++) skeleton.append(el("span", ""));
      skeleton.setAttribute("role", "status"); skeleton.setAttribute("aria-label", "Hirdetések betöltése");
      host.append(skeleton); return;
    }
    if (!records.length) {
      const empty = el("div", "", "hu-admin-empty");
      empty.append(el("strong", "Nincs a szűrésnek megfelelő hirdetés."), el("p", "Módosítsa a keresést vagy az állapotszűrőt."));
      host.append(empty); return;
    }
    const scroll = el("div", "", "hu-admin-table-scroll");
    const table = document.createElement("table"); table.className = "hu-admin-table";
    const head = document.createElement("thead"), tr = document.createElement("tr");
    [["title", "Hirdetés"], ["categoryName", "Szakma"], ["city", "Település"], ["status", "Állapot"], ["approvedAt", "Jóváhagyva"], ["paymentStatus", "Fizetés"], ["invoice", "Számla"]].forEach(([key, label]) => {
      const th = document.createElement("th"); th.scope = "col";
      if (key !== "invoice") {
        const sort = makeAction(`${label}${state.sort === key ? (state.direction < 0 ? " ↓" : " ↑") : ""}`, "hu-admin-sort", () => changeSort(key));
        th.append(sort);
      } else th.textContent = label;
      tr.append(th);
    });
    head.append(tr); table.append(head);
    const body = document.createElement("tbody");
    records.forEach((record) => {
      const row = document.createElement("tr");
      const title = document.createElement("td");
      const open = makeAction(record.title || "Cím nélküli hirdetés", "hu-admin-row-open", () => openEditor(record.id));
      const bodyCopy = record.body ? el("small", record.body.slice(0, 110)) : null;
      title.append(open); if (bodyCopy) title.append(bodyCopy);
      row.append(title, el("td", record.categoryName || "—"), el("td", record.city || "—"));
      const status = document.createElement("td"); status.append(statusCell(record)); row.append(status);
      row.append(el("td", dateValue(record.approvedAt)));
      const payment = document.createElement("td"); payment.append(paymentCell(record)); row.append(payment);
      const invoice = document.createElement("td"); invoice.append(invoiceCell(record)); row.append(invoice);
      body.append(row);
    });
    table.append(body); scroll.append(table); host.append(scroll);
  }
  function makeHeader() {
    const header = el("header", "", "hu-admin-header");
    const title = el("div", "", "hu-admin-heading");
    title.append(el("p", "SZAKMESTER.HU · MAGYARORSZÁG", "hu-admin-kicker"), el("h2", "Szakember hirdetések kezelése"));
    const refresh = makeAction(state.loading ? "Frissítés…" : "Frissítés", "hu-admin-button hu-admin-button--quiet", () => load());
    refresh.disabled = state.loading;
    header.append(title, refresh);
    const toolbar = el("div", "", "hu-admin-toolbar");
    const search = inputControl("search", "search", state.search);
    search.placeholder = "Keresés cím, szakma, település vagy számlázási e-mail szerint";
    search.setAttribute("aria-label", "Hirdetések keresése");
    search.addEventListener("input", () => { state.search = search.value; render(); const replacement = root.querySelector('[name="search"]'); replacement?.focus(); replacement?.setSelectionRange(search.value.length, search.value.length); });
    const filter = selectControl("status-filter", [["all", "Minden állapot"], ["active", "Nyilvánosan aktív"], ["inactive", "Nem aktív"], ["approved", "Jóváhagyva"], ["paused", "Szüneteltetve"], ["rejected", "Elutasítva"]], state.status);
    filter.setAttribute("aria-label", "Szűrés állapot szerint");
    filter.addEventListener("change", () => { state.status = filter.value; render(); });
    toolbar.append(search, filter);
    return [header, toolbar];
  }
  function editDialog(record) {
    const dialog = document.createElement("dialog"); dialog.className = "hu-admin-dialog"; dialog.setAttribute("aria-labelledby", "hu-admin-dialog-title");
    const form = document.createElement("form"); form.className = "hu-admin-dialog__form"; form.noValidate = true;
    const top = el("div", "", "hu-admin-dialog__top");
    const heading = el("div", "", "hu-admin-dialog__heading");
    heading.append(el("p", `HIRDETÉS #${record.id}`, "hu-admin-kicker"));
    const title = el("h2", "Hirdetés szerkesztése"); title.id = "hu-admin-dialog-title"; heading.append(title);
    const close = makeAction("Bezárás", "hu-admin-icon-button", () => dialog.close()); close.setAttribute("aria-label", "Szerkesztő bezárása");
    top.append(heading, close);

    const feedback = el("div", "", "hu-admin-dialog__feedback"); feedback.setAttribute("role", "status"); feedback.setAttribute("aria-live", "polite");
    const columns = el("div", "", "hu-admin-dialog__columns");
    const fields = el("div", "", "hu-admin-dialog__fields");
    const titleInput = inputControl("title", "text", record.title || ""); titleInput.maxLength = 240; titleInput.required = true;
    const bodyInput = document.createElement("textarea"); bodyInput.name = "body"; bodyInput.value = record.body || ""; bodyInput.rows = 7;
    const statusSelect = selectControl("status", [["approved", "Jóváhagyva"], ["paused", "Szüneteltetve"], ["rejected", "Elutasítva"]], record.status || "paused");
    const startInput = inputControl("advertisingStartAt", "datetime-local", localDateValue(record.advertisingStartAt));
    const endInput = inputControl("advertisingEndAt", "datetime-local", localDateValue(record.advertisingEndAt));
    const duration = selectControl("duration", [["", "Időtartam kiválasztása"], ["30", "30 nap"], ["90", "3 hónap"], ["180", "6 hónap"], ["365", "12 hónap"], ["unlimited", "Lejárat nélkül"]], "");
    duration.addEventListener("change", () => {
      if (duration.value === "unlimited") { endInput.value = ""; return; }
      if (!duration.value) return;
      const start = startInput.value ? new Date(startInput.value) : new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + Number(duration.value));
      endInput.value = localDateValue(end.toISOString());
    });
    const paymentSelect = selectControl("paymentStatus", [["", "Nincs rögzítve"], ["pending", "Fizetésre vár"], ["paid", "Fizetve"]], record.paymentStatus || "");
    paymentSelect.addEventListener("change", () => { form.dataset.paymentTouched = "true"; });
    fields.append(
      makeField("Hirdetés címe", titleInput),
      makeField("Hirdetés szövege", bodyInput),
      makeField("Megjelenési állapot", statusSelect, "A nyilvános megjelenéshez jóváhagyott állapot és érvényes hirdetési időszak szükséges. A függő fizetés önmagában nem rejti el a hirdetést."),
      makeField("Megjelenés kezdete", startInput),
      makeField("Időtartam", duration),
      makeField("Megjelenés vége", endInput, "Üres dátum esetén nincs beállított lejárat."),
      makeField("Fizetési állapot", paymentSelect, "A fizetés állapota külön kezelhető a nyilvános megjelenéstől.")
    );
    const preview = el("aside", "", "hu-admin-preview");
    preview.append(el("p", "NYILVÁNOS ELŐNÉZET", "hu-admin-kicker"));
    const imageUrl = record.imageUrl;
    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl, location.origin);
        if (["http:", "https:"].includes(parsed.protocol)) {
          const img = document.createElement("img"); img.src = parsed.href; img.alt = record.title ? `${record.title} hirdetésképe` : ""; img.loading = "lazy";
          preview.append(img);
        }
      } catch (_) {}
    }
    const previewTitle = el("h3", record.title || "Hirdetés címe", "hu-admin-preview__title");
    const previewMeta = el("p", [record.categoryName, record.city].filter(Boolean).join(" · "), "hu-admin-preview__meta");
    const previewBody = el("p", record.body || "A hirdetés szövege itt jelenik meg.", "hu-admin-preview__body");
    titleInput.addEventListener("input", () => { previewTitle.textContent = titleInput.value || "Hirdetés címe"; });
    bodyInput.addEventListener("input", () => { previewBody.textContent = bodyInput.value || "A hirdetés szövege itt jelenik meg."; });
    preview.append(previewTitle, previewMeta, previewBody);
    columns.append(fields, preview);

    const invoicePanel = el("section", "", "hu-admin-invoice");
    invoicePanel.append(el("h3", "Számlázás"));
    const invoiceStatus = invoiceStatusForDisplay(record);
    const invoiceState = el("p", "", "hu-admin-invoice__state");
    invoiceState.append(el("strong", `Számla: ${invoiceStatus}`));
    invoiceState.append(el("span", `Fizetés: ${record.paymentStatus ? paymentLabels[record.paymentStatus] || record.paymentStatus : "Nincs rögzítve"}`));
    const ownerStatus = ownerNotificationStatus(record);
    if (ownerStatus) invoiceState.append(el("span", `Kezelői értesítés: ${ownerStatus === "accepted" ? "elfogadva" : ownerStatus}`));
    if (record.invoice?.ownerNotificationAt) invoiceState.append(el("span", `Utoljára elküldve: ${dateValue(record.invoice.ownerNotificationAt)}`));
    const existingOwnerEmail = record.invoice?.ownerEmail || "szamla@szakmester.hu";
    const ownerEmail = inputControl("ownerEmail", "email", existingOwnerEmail);
    ownerEmail.autocomplete = "email";
    const notifyUncertain = state.ownerNotifyUncertain.has(String(record.id));
    const notify = makeAction(notifyUncertain ? "Állapot frissítése szükséges" : "Számlázási adatok küldése nekem", "hu-admin-button hu-admin-button--quiet", async () => {
      if (notify.disabled || state.ownerNotifyUncertain.has(String(record.id))) return;
      if (!ownerEmail.value.trim()) { feedback.textContent = "Adja meg a kezelői e-mail-címet."; ownerEmail.focus(); return; }
      if (!window.confirm(`Elküldi az adminisztratív számlázási összefoglalót a(z) ${ownerEmail.value.trim()} címre? Ez nem jogi számla.`)) return;
      await invoiceOperation(record, { invoiceOperation: "notify-owner", ownerEmail: ownerEmail.value.trim() }, feedback);
      if (state.ownerNotifyUncertain.has(String(record.id))) notify.disabled = true;
    });
    notify.disabled = state.invoiceBusy || notifyUncertain;
    invoicePanel.append(el("p", "Ez elküldi Önnek a számlázási adatokról szóló adminisztratív összefoglalót; nem állít ki és nem küld jogi számlát.", "hu-admin-invoice__explanation"));
    invoicePanel.append(invoiceState);
    const invoiceEmail = inputControl("invoiceEmail", "email", record.invoice?.customerEmail || "");
    invoiceEmail.autocomplete = "email";
    const pdf = inputControl("invoicePdf", "file", "");
    pdf.accept = "application/pdf,.pdf";
    const upload = makeAction(state.invoiceBusy ? "Feldolgozás…" : "PDF feltöltése", "hu-admin-button hu-admin-button--quiet", async () => {
      feedback.textContent = "";
      if (!pdf.files?.[0]) { feedback.textContent = "Válasszon ki egy meglévő PDF-számlát."; return; }
      if (pdf.files[0].type !== "application/pdf" && !pdf.files[0].name.toLowerCase().endsWith(".pdf")) { feedback.textContent = "Csak PDF-számla tölthető fel."; return; }
      if (!invoiceEmail.value.trim()) { feedback.textContent = "Adja meg a számlázási e-mail-címet."; invoiceEmail.focus(); return; }
      if (!ownerEmail.value.trim()) { feedback.textContent = "Adja meg a kezelői e-mail-címet."; ownerEmail.focus(); return; }
      try {
        const encoded = await fileToBase64(pdf.files[0]);
        await invoiceOperation(record, { invoiceOperation: "upload", pdf: encoded, customerEmail: invoiceEmail.value.trim(), ownerEmail: ownerEmail.value.trim() }, feedback);
      } catch (error) { feedback.textContent = error.message || "A PDF-feltöltés nem sikerült."; }
    });
    const sendDisabled = !record.invoice || !record.invoice.status || invoiceSent(record) || invoiceInFlight(record) || state.invoiceBusy;
    const send = makeAction(state.invoiceBusy ? "Küldés…" : "Számla elküldése", "hu-admin-button hu-admin-button--accent", async () => {
      if (send.disabled || invoiceInFlight(record) || invoiceSent(record)) return;
      feedback.textContent = "";
      if (!invoiceEmail.value.trim()) { feedback.textContent = "Ehhez a számlához nincs megadva címzett. Töltse fel a meglévő PDF-et a helyes számlázási e-mail-címmel."; invoiceEmail.focus(); return; }
      if (!window.confirm(`Elküldi a meglévő számlát a(z) ${invoiceEmail.value.trim() || record.invoice?.customerEmail || "megadott"} címre? A másolat címzettjét a szerver kezeli.`)) return;
      await invoiceOperation(record, { invoiceOperation: "send", ownerEmail: ownerEmail.value.trim() || record.invoice?.ownerEmail || "szamla@szakmester.hu" }, feedback);
      if (invoiceInFlight(record)) send.disabled = true;
    });
    send.disabled = sendDisabled;
    upload.disabled = state.invoiceBusy;
    invoicePanel.append(makeField("Kezelői e-mail", ownerEmail, "Erre a címre érkezik az adminisztratív összefoglaló; az alapértelmezett cím a meglévő számlamásolat-cím."), makeField("Számlázási e-mail", invoiceEmail), makeField("Meglévő számla PDF", pdf, "Csak valódi, már kiállított számlát töltsön fel. A rendszer nem készít számlát."));
    const invoiceActions = el("div", "", "hu-admin-invoice__actions"); invoiceActions.append(notify, upload, send); invoicePanel.append(invoiceActions);
    if (invoiceInFlight(record)) invoicePanel.append(el("p", "A számlaküldés állapota folyamatban vagy ellenőrzés alatt van. Ne indítsa újra a küldést; frissítse az állapotot.", "hu-admin-warning"));
    invoicePanel.append(makeAction("Számlaállapot frissítése", "hu-admin-text-button", async () => {
      await load({ quiet: true });
      const current = state.records.find((row) => String(row.id) === String(record.id));
      if (current) { dialog.close(); openEditor(current.id); }
    }));

    const actions = el("footer", "", "hu-admin-dialog__actions");
    const cancel = makeAction("Mégse", "hu-admin-button hu-admin-button--quiet", () => dialog.close());
    const reject = makeAction("Elutasítás", "hu-admin-button hu-admin-button--danger", () => { statusSelect.value = "rejected"; saveRecord(record, form, feedback, dialog); });
    const approve = makeAction("Jóváhagyás", "hu-admin-button hu-admin-button--accent", () => { statusSelect.value = "approved"; saveRecord(record, form, feedback, dialog); });
    const save = document.createElement("button"); save.type = "submit"; save.className = "hu-admin-button"; save.textContent = "Módosítások mentése";
    form.addEventListener("submit", (event) => { event.preventDefault(); saveRecord(record, form, feedback, dialog); });
    actions.append(cancel, reject, approve, save);
    form.append(top, feedback, columns, invoicePanel, actions);
    dialog.append(form);
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); dialog.close(); });
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    return dialog;
  }
  function invoiceStatusForDisplay(record) {
    const status = invoiceStatus(record);
    return invoiceLabels[status] || (status ? status : "Nincs feltöltött számla");
  }
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("A PDF-fájl nem olvasható."));
      reader.onload = () => {
        const data = String(reader.result || "");
        const comma = data.indexOf(",");
        if (comma < 0) reject(new Error("A PDF-fájl kódolása nem sikerült."));
        else resolve(data.slice(comma + 1));
      };
      reader.readAsDataURL(file);
    });
  }
  async function post(payload) {
    const url = requestUrl("platform-save");
    const response = await fetch(url, {
      method: "POST", credentials: "same-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": String(config.csrf || "") },
      body: JSON.stringify({ country, revision: state.revision, ...payload }),
    });
    return readPayload(response);
  }
  async function saveRecord(record, form, feedback, dialog) {
    if (state.saving) return;
    const title = form.elements.title.value.trim();
    if (!title) { feedback.textContent = "A hirdetés címe kötelező."; form.elements.title.focus(); return; }
    const payload = {
      country, id: record.id, revision: state.revision,
      title, body: form.elements.body.value,
      status: form.elements.status.value,
      advertisingStartAt: isoFromLocal(form.elements.advertisingStartAt.value),
      advertisingEndAt: isoFromLocal(form.elements.advertisingEndAt.value),
    };
    if (form.dataset.paymentTouched === "true" && ["pending", "paid"].includes(form.elements.paymentStatus.value)) {
      payload.paymentStatus = form.elements.paymentStatus.value;
    }
    if (payload.advertisingStartAt && payload.advertisingEndAt && Date.parse(payload.advertisingEndAt) < Date.parse(payload.advertisingStartAt)) {
      feedback.textContent = "A megjelenés vége nem lehet korábbi a kezdeténél."; form.elements.advertisingEndAt.focus(); return;
    }
    state.saving = true;
    [...form.querySelectorAll("button")].forEach((button) => button.disabled = true);
    feedback.textContent = "Mentés folyamatban…";
    try {
      await post(payload);
      feedback.textContent = "A módosítások mentve. Az adatok frissítése folyamatban…";
      if (await load({ quiet: true })) dialog.close();
      else feedback.textContent = `A módosítás mentve, de a lista frissítése nem sikerült: ${state.error} Frissítse az adatokat a legfrissebb állapot ellenőrzéséhez.`;
    } catch (error) {
      feedback.textContent = error.message || "A mentés nem sikerült. A beírt adatok megmaradtak.";
      if (error.status === 409) feedback.append(" Frissítse a listát, és egyeztesse a módosításokat mentés előtt.");
    } finally {
      state.saving = false;
      if (dialog.open) [...form.querySelectorAll("button")].forEach((button) => button.disabled = false);
      render();
    }
  }
  async function invoiceOperation(record, operation, feedback) {
    if (state.invoiceBusy) return;
    let reopenId = null;
    state.invoiceBusy = true; render();
    feedback.textContent = operation.invoiceOperation === "send" ? "Küldés folyamatban. Kérjük, ne indítsa újra."
      : operation.invoiceOperation === "notify-owner" ? "Az adminisztratív összefoglaló küldése folyamatban…"
      : "PDF feltöltése folyamatban…";
    try {
      const result = await post({ id: record.id, ...operation });
      feedback.textContent = operation.invoiceOperation === "send" ? "A számla küldése sikeres."
        : operation.invoiceOperation === "notify-owner" ? "Az adminisztratív összefoglaló elküldve. Ez nem módosítja a számla elfogadási vagy a fizetés állapotát."
        : "A számla PDF feltöltése sikeres.";
      const refreshed = await load({ quiet: true });
      const updated = refreshed && state.records.find((row) => String(row.id) === String(record.id));
      if (updated) {
        if (operation.invoiceOperation === "notify-owner") {
          updated.ownerNotificationStatus = result.ownerNotificationStatus || updated.ownerNotificationStatus;
          if (result.invoice && typeof result.invoice === "object") {
            updated.invoice = {
              ...(updated.invoice || {}),
              ...(result.invoice.ownerEmail ? { ownerEmail: result.invoice.ownerEmail } : {}),
              ...(result.invoice.ownerNotificationAt ? { ownerNotificationAt: result.invoice.ownerNotificationAt } : {}),
              ...(result.invoice.ownerNotificationStatus ? { ownerNotificationStatus: result.invoice.ownerNotificationStatus } : {}),
            };
          }
        }
        const open = document.querySelector(".hu-admin-dialog");
        open?.close();
        reopenId = updated.id;
      }
      else if (operation.invoiceOperation === "send") {
        state.invoiceUncertain.add(String(record.id));
        feedback.textContent = "A számla elküldése sikeresnek jelzett, de az állapot frissítése nem sikerült. Ne indítsa újra; frissítse az adatokat az ellenőrzéshez.";
      } else if (operation.invoiceOperation === "notify-owner") {
        state.ownerNotifyUncertain.add(String(record.id));
        feedback.textContent = "Az értesítés elküldése sikeresnek jelzett, de az állapotfrissítés nem sikerült. Frissítse az állapotot újraküldés előtt.";
      } else feedback.textContent = `A PDF feltöltése sikeres, de az állapot frissítése nem sikerült: ${state.error}`;
    } catch (error) {
      if (operation.invoiceOperation === "send") {
        state.invoiceUncertain.add(String(record.id));
        feedback.textContent = `A számlaküldés eredménye nem ellenőrizhető: ${error.message} Frissítse a számlaállapotot, mielőtt újabb küldést indítana.`;
      } else if (operation.invoiceOperation === "notify-owner") {
        state.ownerNotifyUncertain.add(String(record.id));
        feedback.textContent = `Az értesítés eredménye nem ellenőrizhető: ${error.message} Frissítse az állapotot újraküldés előtt.`;
      } else feedback.textContent = `${error.message} A PDF és a cím mezője megmarad.`;
    } finally {
      state.invoiceBusy = false;
      render();
      if (reopenId != null) openEditor(reopenId);
    }
  }
  function openEditor(id) {
    const record = state.records.find((row) => String(row.id) === String(id));
    if (!record) return;
    state.selectedId = record.id;
    document.querySelector(".hu-admin-dialog")?.remove();
    const dialog = editDialog(record);
    document.body.append(dialog);
    dialog.addEventListener("close", () => { if (state.selectedId === record.id) state.selectedId = null; dialog.remove(); });
    dialog.showModal();
    dialog.querySelector('[name="title"]')?.focus();
  }
  function render() {
    const children = makeHeader();
    const panel = el("section", "", "hu-admin-panel");
    renderTable(panel);
    root.replaceChildren(...children, panel);
  }
  root.classList.add("hu-admin-masters");
  if (!document.querySelector("link[data-hu-admin-repair-css]")) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = sourceScript?.dataset.styles || new URL("./admin.css", sourceScript?.src || location.href).href;
    css.dataset.huAdminRepairCss = "1";
    document.head.append(css);
  }
  load();
})();
