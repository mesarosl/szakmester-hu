(() => {
  "use strict";

  const config = window.PlatformAdsAdmin || {};
  const endpoint = config.endpoint || "/php/platform-category-ads.php";
  const countrySelect = document.getElementById("paa-country");
  if (!countrySelect) return;

  const el = (id) => document.getElementById(id);
  const state = {
    country: "",
    revision: null,
    records: [],
    audit: [],
    progress: null,
    selectedId: null,
    loading: false,
    saving: false,
    error: "",
    pollTimer: null,
  };

  function countryItems() {
    return (Array.isArray(config.countries) ? config.countries : []).map((item) => {
      if (typeof item === "string") return { code: item.toLowerCase(), label: item.toUpperCase() };
      if (!item || typeof item !== "object") return null;
      const code = String(item.code || item.country || "").toLowerCase();
      return code ? { code, label: String(item.label || item.name || code.toUpperCase()) } : null;
    }).filter(Boolean);
  }

  function text(value) {
    return value == null ? "" : String(value);
  }

  function statusClass(status) {
    return String(status || "unknown").toLowerCase().replace(/[^a-z0-9_-]/g, "");
  }

  function make(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }

  function renderCountryOptions() {
    countrySelect.replaceChildren();
    for (const country of countryItems()) {
      const option = new Option(country.label, country.code);
      countrySelect.add(option);
    }
    if (!countrySelect.options.length) {
      countrySelect.disabled = true;
      showError("No country access was provided by the admin page. Contact an administrator.");
      return false;
    }
    countrySelect.disabled = false;
    const requestedCountry=new URLSearchParams(location.search).get("country");
    if(countryItems().some(c=>c.code===requestedCountry))countrySelect.value=requestedCountry;
    state.selectedId=new URLSearchParams(location.search).get("id");
    state.country = countrySelect.value;
    return true;
  }

  function showError(message) {
    const box = el("paa-error");
    box.replaceChildren();
    const copy = make("span", "", message);
    const retry = make("button", "paa-retry-button", "Retry");
    retry.type = "button";
    retry.dataset.testid = "button-platform-retry";
    retry.addEventListener("click", () => loadState());
    box.append(copy, retry);
    box.hidden = false;
  }

  function clearError() {
    const box = el("paa-error");
    box.hidden = true;
    box.replaceChildren();
  }

  function hasUnsavedEdits() {
    const record = currentRecord();
    if (!record) return false;
    return el("paa-title").value !== text(record.title)
      || el("paa-body").value !== text(record.body)
      || el("paa-edit-status").value !== (record.status === "paused" ? "paused" : "approved");
  }

  function clearProgressPoll() {
    if (state.pollTimer !== null) window.clearTimeout(state.pollTimer);
    state.pollTimer = null;
  }

  function scheduleProgressPoll() {
    clearProgressPoll();
    const total = Number(state.progress?.total) || 0;
    const ready = Number(state.progress?.ready) || 0;
    if (document.visibilityState !== "visible" || total <= ready || hasUnsavedEdits() || state.saving) return;
    state.pollTimer = window.setTimeout(() => {
      state.pollTimer = null;
      if (document.visibilityState === "visible" && !hasUnsavedEdits() && !state.saving) {
        loadState({ poll: true });
      }
    }, 15000);
  }

  function focusedEditorState() {
    const active = document.activeElement;
    if (!active || !["paa-title", "paa-body", "paa-edit-status"].includes(active.id)) return null;
    return {
      id: active.id,
      start: typeof active.selectionStart === "number" ? active.selectionStart : null,
      end: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
      direction: active.selectionDirection || "none",
    };
  }

  function restoreEditorFocus(snapshot) {
    if (!snapshot) return;
    const control = el(snapshot.id);
    control.focus({ preventScroll: true });
    if (snapshot.start !== null && typeof control.setSelectionRange === "function") {
      const end = Math.min(snapshot.end, control.value.length);
      const start = Math.min(snapshot.start, end);
      control.setSelectionRange(start, end, snapshot.direction);
    }
  }

  function showLoading(active) {
    state.loading = active;
    el("paa-loading").hidden = !active;
    el("paa-records").hidden = active;
  }

  function renderProgress(progress) {
    const value = progress && typeof progress === "object" ? progress : {};
    const total = Number(value.total) || 0;
    const ready = Number(value.ready) || 0;
    const published = Number(value.published) || 0;
    const errors = Number(value.errors) || 0;
    const done = ready + published;
    const percentage = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    el("paa-progress-fill").style.transform = `scaleX(${percentage / 100})`;
    el("paa-progress-stats").replaceChildren(
      make("span", "", `${ready} ready`),
      make("span", "", `${published} published`),
      make("span", errors ? "paa-stat-error" : "", `${errors} errors`),
      make("span", "paa-stat-total", `${total} total`)
    );
    el("paa-revision").textContent = state.revision == null ? "" : `Revision ${state.revision}`;
  }

  function statusForRecord(record) {
    if (record.status || record.generationStatus) {
      const status = text(record.status || record.generationStatus).toLowerCase();
      return status === "failed" ? "error" : status;
    }
    return record.error ? "error" : "unknown";
  }

  function getVisibleRecords() {
    const query = el("paa-search").value.trim().toLocaleLowerCase();
    const status = el("paa-status-filter").value;
    return state.records.filter((record) => {
      const recordStatus = statusForRecord(record);
      if (status && recordStatus !== status) return false;
      if (!query) return true;
      return [record.id, record.country, record.categoryName, record.categorySlug, record.title, record.body, record.status]
        .some((value) => text(value).toLocaleLowerCase().includes(query));
    });
  }

  function renderRecords() {
    const list = el("paa-records");
    list.replaceChildren();
    const records = getVisibleRecords();
    el("paa-record-count").textContent = `${records.length} of ${state.records.length} records · ${state.country.toUpperCase()}`;
    if (!records.length) {
      const empty = make("div", "paa-list-empty");
      empty.append(
        make("strong", "", state.records.length ? "No records match these filters." : "No records for this country."),
        make("p", "", state.records.length ? "Clear search or choose another status." : "Nothing has been returned by the platform API.")
      );
      list.append(empty);
      return;
    }
    for (const record of records) {
      const button = make("button", `paa-record${String(record.id) === String(state.selectedId) ? " is-selected" : ""}`);
      button.type = "button";
      button.dataset.testid = `button-platform-record-${text(record.id)}`;
      button.addEventListener("click", () => {
        state.selectedId = record.id;
        renderRecords();
        renderSelectedRecord();
      });
      const top = make("span", "paa-record-top");
      top.append(make("strong", "paa-record-id", `#${text(record.id)}`), make("span", `paa-status paa-status-${statusClass(statusForRecord(record))}`, text(record.status || record.generationStatus || "unknown")));
      const title = make("span", "paa-record-title", text(record.title || record.categoryName || "Untitled platform promotion"));
      const meta = make("span", "paa-record-meta", `${text(record.country || state.country).toUpperCase()} · ${text(record.categoryName || record.categorySlug || record.categoryId || "Category not set")}`);
      button.append(top, title, meta);
      list.append(button);
    }
  }

  function currentRecord() {
    return state.records.find((record) => String(record.id) === String(state.selectedId)) || null;
  }

  function renderGeneration(record) {
    const box = el("paa-generation");
    box.replaceChildren();
    const steps = Array.isArray(record.steps) ? record.steps : Array.isArray(record.generationSteps) ? record.generationSteps : [];
    if (steps.length) {
      const heading = make("h3", "", "Generation steps");
      const list = make("ol", "paa-step-list");
      for (const step of steps) {
        const item = make("li", `paa-step paa-step-${statusClass(step.status)}`);
        item.append(make("strong", "", text(step.step || step.name || "Step")), make("span", "", text(step.status || "unknown")));
        if (step.detail || step.error) item.append(make("p", "", text(step.error || step.detail)));
        list.append(item);
      }
      box.append(heading, list);
    }
    if (record.error) {
      const error = make("p", "paa-generation-error", text(record.error));
      error.setAttribute("role", "alert");
      box.append(error);
    }
    if (!box.childElementCount) box.hidden = true;
    else box.hidden = false;
  }

  function renderPreview(record) {
    const previous=window.PlatformAdsInvoiceSelection;
    if(previous?.id!==record.id||previous?.country!==state.country){
      document.dispatchEvent(new CustomEvent("platform-ad-selected",{detail:{...record,country:state.country,revision:state.revision}}));
    }else previous.revision=state.revision;
    el("paa-preview-own").textContent = text(record.labels?.ownAd || "Platform notice");
    el("paa-preview-category").textContent = text(record.categoryName || record.categorySlug || record.categoryId);
    el("paa-preview-title").textContent = text(record.title);
    el("paa-preview-body").textContent = text(record.body);
    el("paa-preview-brand").textContent = [record.brand, record.domain,record.city].filter(Boolean).map(text).join(" · ");
    const image = el("paa-preview-image");
    const imageUrl = text(record.imageUrl);
    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl, window.location.href);
        if (["http:", "https:"].includes(parsed.protocol)) {
          image.src = parsed.href;
          image.hidden = false;
          image.alt = text(record.brand || record.domain || "Platform brand");
          image.onerror = () => { image.hidden = true; };
        } else image.hidden = true;
      } catch (_) {
        image.hidden = true;
      }
    } else {
      image.removeAttribute("src");
      image.hidden = true;
    }
  }

  function renderAudit(record) {
    const audit = el("paa-audit");
    audit.replaceChildren();
    const entries = state.audit.filter((entry) =>
      entry && (entry.id == null || String(entry.id) === String(record.id))
    );
    if (!entries.length) {
      audit.append(make("li", "paa-audit-empty", "No audit entries were returned."));
      return;
    }
    for (const entry of entries) {
      const item = make("li", "paa-audit-entry");
      const heading = make("div", "paa-audit-heading");
      heading.append(
        make("strong", "", text(entry.step || "Update")),
        make("span", `paa-status paa-status-${statusClass(entry.status)}`, text(entry.status || "unknown"))
      );
      item.append(heading);
      const detail = [entry.at, entry.detail].filter(Boolean).map(text).join(" · ");
      if (detail) item.append(make("p", "", detail));
      audit.append(item);
    }
  }

  function renderSelectedRecord() {
    const record = currentRecord();
    el("paa-empty").hidden = Boolean(record);
    el("paa-editor").hidden = !record;
    if (!record) return;
    el("paa-editor-id").textContent = `ID ${text(record.id)}`;
    el("paa-editor-country").textContent = text(record.country || state.country).toUpperCase();
    el("paa-title").value = text(record.title);
    el("paa-body").value = text(record.body);
    el("paa-edit-status").value = record.status === "paused" ? "paused" : "approved";
    el("paa-save-state").textContent = "";
    renderPreview(record);
    renderGeneration(record);
    renderAudit(record);
  }

  async function loadState(options = {}) {
    if (!state.country) return;
    const isPoll = options.poll === true;
    if (isPoll && (document.visibilityState !== "visible" || hasUnsavedEdits() || state.saving)) return;
    clearProgressPoll();
    clearError();
    if (!isPoll) showLoading(true);
    const url = new URL(endpoint, window.location.href);
    url.searchParams.set("action", "platform-state");
    url.searchParams.set("country", state.country);
    try {
      const response = await fetch(url.toString(), { credentials: "same-origin", cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || payload.ok !== true || !Array.isArray(payload.records) || !Array.isArray(payload.audit)) {
        throw new Error("The platform state response is incomplete.");
      }
      if (isPoll && (document.visibilityState !== "visible" || hasUnsavedEdits())) return;
      const focusSnapshot = isPoll ? focusedEditorState() : null;
      state.records = payload.records;
      state.audit = payload.audit;
      state.progress = payload.progress || {};
      state.revision = payload.revision;
      if (!state.records.some((record) => String(record.id) === String(state.selectedId))) {
        state.selectedId = state.records[0]?.id ?? null;
      }
      renderProgress(state.progress);
      renderRecords();
      renderSelectedRecord();
      restoreEditorFocus(focusSnapshot);
    } catch (error) {
      showError(`Could not load ${state.country.toUpperCase()} records: ${error instanceof Error ? error.message : "Unknown error"}`);
      el("paa-records").replaceChildren();
      el("paa-record-count").textContent = "";
    } finally {
      if (!isPoll) showLoading(false);
      scheduleProgressPoll();
    }
  }

  async function saveRecord(event) {
    event.preventDefault();
    const record = currentRecord();
    if (!record || state.saving) return;
    const saveButton = el("paa-save");
    state.saving = true;
    clearProgressPoll();
    saveButton.disabled = true;
    saveButton.textContent = "Saving…";
    el("paa-save-state").textContent = "";
    try {
      const response = await fetch(`${endpoint}${endpoint.includes("?") ? "&" : "?"}action=platform-save`, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": text(config.csrf),
        },
        body: JSON.stringify({
          country: state.country,
          id: record.id,
          title: el("paa-title").value,
          body: el("paa-body").value,
          status: el("paa-edit-status").value,
          revision: state.revision,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload || payload.ok !== true) {
        throw new Error(text(payload?.error || `HTTP ${response.status}`));
      }
      el("paa-save-state").textContent = "Saved. Reloading current state…";
      await loadState();
      el("paa-save-state").textContent = "Changes saved.";
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      el("paa-save-state").textContent = `Save failed: ${message}`;
    } finally {
      state.saving = false;
      saveButton.disabled = false;
      saveButton.textContent = "Save record";
      scheduleProgressPoll();
    }
  }

  function updatePreviewFromForm() {
    el("paa-preview-title").textContent = el("paa-title").value;
    el("paa-preview-body").textContent = el("paa-body").value;
    scheduleProgressPoll();
  }

  if (!renderCountryOptions()) return;
  countrySelect.addEventListener("change", () => {
    clearProgressPoll();
    state.country = countrySelect.value;
    state.selectedId = null;
    state.records = [];
    state.audit = [];
    loadState();
  });
  el("paa-search").addEventListener("input", renderRecords);
  el("paa-status-filter").addEventListener("change", renderRecords);
  el("paa-edit-form").addEventListener("submit", saveRecord);
  el("paa-title").addEventListener("input", updatePreviewFromForm);
  el("paa-body").addEventListener("input", updatePreviewFromForm);
  el("paa-edit-status").addEventListener("change", scheduleProgressPoll);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") scheduleProgressPoll();
    else clearProgressPoll();
  });
  loadState();
})();
