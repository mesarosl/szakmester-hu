/* Live premium master dialog. Selected-ad public projection only; no onboarding or draft reads. */
(() => {
  "use strict";
  if (window.__smPremiumPublicVersion === "luxury-account-3" || !window.HuAdDetail?.mount) return;
  window.__smPremiumPublicInstalled = true;
  window.__smPremiumPublicVersion = "luxury-account-3";
  let baseMount = window.HuAdDetail.nativeMount || window.HuAdDetail.mount;
  const scriptUrl = document.currentScript?.src || new URL("js/hu-public-repair.js", document.baseURI).href;
  const endpoint = new URL("../php/hu-public-masters.php", scriptUrl);
  const days = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  const cardStatuses = new Map();
  const node = (tag, name, value) => {
    const element = document.createElement(tag);
    if (name) element.className = name;
    if (value != null) element.textContent = String(value);
    return element;
  };
  const minutes = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || "")
    ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : null;
  function schedule(record) {
    const source = Array.isArray(record.openingHours) ? record.openingHours : [];
    return days.map((_, day) => {
      const value = source.find(item => item && item.day === day);
      if (!value) return null;
      if (value.closed === true) return { day, closed: true };
      const sessions = (Array.isArray(value.sessions) ? value.sessions : [value]).map(slot => {
        const from = minutes(slot?.from), to = minutes(slot?.to);
        return from !== null && to !== null && from !== to ? {from, to, label: `${slot.from} – ${slot.to}`} : null;
      }).filter(Boolean).sort((a,b)=>a.from-b.from);
      return sessions.length ? {day, ...sessions[0], sessions, label:sessions.map(slot=>slot.label).join(" · "), closed:false} : null;
    });
  }
  function openingStatus(week, date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const part = type => parts.find(value => value.type === type)?.value;
    const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(part("weekday"));
    const time = Number(part("hour")) * 60 + Number(part("minute"));
    const current = week[day], previous = week[(day + 6) % 7];
    const slots = entry => entry && !entry.closed ? entry.sessions || [entry] : [];
    const overnight = slots(previous).some(slot=>slot.from>slot.to && time<slot.to);
    if (overnight || slots(current).some(slot=>slot.from<slot.to ? time>=slot.from && time<slot.to : time>=slot.from)) return "NYITVA";
    if (!current) return "A mai nyitvatartás nincs megadva";
    const next = slots(current).find(slot=>slot.from>time);
    if (next && slots(current).some(slot=>slot.to<=time && slot.from<slot.to)) {
      const clock = `${String(Math.floor(next.from/60)).padStart(2,"0")}:${String(next.from%60).padStart(2,"0")}`;
      return `SZÜNET – nyitás ${clock}`;
    }
    return "JELENLEG ZÁRVA";
  }
  function printProfile(dialog, signal) {
    document.getElementById("sm-print-master-sheet")?.remove();
    const sheet = document.createElement("div");
    sheet.id = "sm-print-master-sheet";
    sheet.className = "hu-master-dialog hu-master-dialog--premium sm-modal-backdrop sm-print-target";
    sheet.style.cssText = dialog.style.cssText;
    sheet.append(dialog.querySelector(".hu-ad-detail").cloneNode(true));
    sheet.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
    sheet.querySelectorAll("form").forEach(form => form.closest("section")?.remove());
    sheet.querySelectorAll(".sm-recommendation-section,.sm-favorite-feedback,.sm-favorite-help").forEach(element => element.remove());
    document.body.append(sheet);
    document.documentElement.classList.add("sm-print-master");
    const cleanup = () => { sheet.remove(); document.documentElement.classList.remove("sm-print-master"); };
    window.addEventListener("afterprint", cleanup, { once: true, signal });
    signal.addEventListener("abort", cleanup, { once: true });
    try { window.print(); } catch(error) { cleanup(); throw error; }
  }
  function recommendations(dialog, record, signal) {
    const section = node("section", "sm-recommendation-section");
    const heading = node("h3", "sm-box-title", "További elérhető hirdetések");
    const controls = node("div", "sm-carousel-controls");
    const previous = node("button", "sm-carousel-arrow", "‹"), next = node("button", "sm-carousel-arrow", "›");
    previous.type = next.type = "button";
    previous.setAttribute("aria-label", "Előző ajánlások"); next.setAttribute("aria-label", "Következő ajánlások");
    const track = node("div", "sm-recommendation-track");
    track.setAttribute("role", "list"); track.setAttribute("aria-label", "Ajánlott nyilvános hirdetések");
    track.tabIndex = 0;
    const message = node("p", "sm-recommendation-message", "Ajánlások betöltése…");
    message.setAttribute("role", "status");
    const scrollCarousel = direction => track.scrollBy({ left: direction * Math.max(240, track.clientWidth * .8), behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    previous.addEventListener("click", () => scrollCarousel(-1), { signal });
    next.addEventListener("click", () => scrollCarousel(1), { signal });
    const update = () => { previous.disabled = track.scrollLeft <= 1; next.disabled = track.scrollWidth <= track.clientWidth + track.scrollLeft + 2; };
    track.addEventListener("scroll", update, { passive: true, signal });
    controls.append(previous, next); section.append(heading, controls, message, track);
    dialog.querySelector(".hu-ad-detail").append(section);
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update); observer.observe(track);
      signal.addEventListener("abort", () => observer.disconnect(), { once: true });
    }
    const load = async () => {
      try {
        const url = new URL(endpoint); url.searchParams.set("recommendFor", record.id);
        const response = await fetch(url, { cache: "no-store", credentials: "same-origin", signal, headers: { Accept: "application/json" } });
        const data = await response.json();
        if (!response.ok || data.ok !== true || !Array.isArray(data.records)) throw Error("Az ajánlások most nem tölthetők be.");
        if (signal.aborted) return;
        track.replaceChildren();
        data.records.filter(item => item && String(item.id) !== String(record.id)).forEach(item => {
          const card = node("button", "sm-recommendation-card"); card.type = "button"; card.dataset.masterId = item.id;
          card.setAttribute("role", "listitem"); card.setAttribute("aria-haspopup", "dialog");
          if (item.imageUrl) {
            try { const url = new URL(item.imageUrl, location.origin);
              if (["https:", "http:"].includes(url.protocol)) { const image = node("img"); image.src = url.href; image.alt = item.name || ""; image.loading = "lazy"; card.append(image); }
            } catch (_) {}
          }
          card.append(node("strong", "", item.name), node("span", "", item.category || ""), node("span", "", item.city || ""),
            node("small", "", item.kind === "platform" ? "Saját platformhirdetés" : "Jóváhagyott szakember"));
          card.addEventListener("click", () => window.HuPublicRepair?.openMaster(item), { signal });
          track.append(card);
        });
        message.textContent = track.childElementCount ? `${track.childElementCount} elérhető hirdetés` : "Nincs más elérhető nyilvános hirdetés.";
        requestAnimationFrame(update);
      } catch(error) {
        if (!signal.aborted) { message.textContent = "Az ajánlások betöltése nem sikerült."; previous.disabled = next.disabled = true; }
      }
    };
    update(); load();
  }
  function decorate(dialog, record, signal) {
    dialog.classList.add("hu-master-dialog--premium", "sm-modal-backdrop", "sm-premium-modal");
    const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value || "") ? value : fallback;
    dialog.style.setProperty("--master-primary", color(record.colors?.primaryColor, "#D4AF37"));
    dialog.style.setProperty("--master-secondary", color(record.colors?.secondaryColor, "#0B2545"));
    const shell = dialog.querySelector(".hu-ad-detail"), hero = dialog.querySelector(".hu-ad-detail__hero");
    const content = dialog.querySelector(".hu-ad-detail__content");
    if (!shell || !hero || !content) return;
    const country = content.querySelector(".hu-ad-detail__country-platform");
    if (country) {
      country.classList.add("sm-country-header");
      country.querySelector(".hu-ad-detail__country")?.classList.add("sm-country-info");
      country.querySelector(".hu-ad-detail__platform-logo")?.classList.add("sm-site-logo");
      shell.insertBefore(country, hero);
    }
    hero.classList.add("sm-brand-section", "sm-premium-modal-header");
    hero.querySelector(".hu-master-dialog__title")?.classList.add("sm-premium-modal-title");
    const brandLeft = node("div", "sm-brand-left");
    const identity = hero.querySelector(".hu-ad-detail__identity");
    const logo = hero.querySelector(".hu-ad-detail__logo");
    if (logo) { logo.classList.add("sm-modal-logo"); brandLeft.append(logo); }
    if (identity) { identity.classList.add("sm-modal-title-box"); brandLeft.append(identity); }
    const brandActions = node("div", "sm-brand-actions");
    if (window.SMMasterFavorites) brandActions.append(window.SMMasterFavorites.createButton(record.id));
    const close = dialog.querySelector(".hu-master-dialog__close");
    if (close) { close.textContent = "×"; close.classList.add("sm-close-btn"); brandActions.append(close); }
    hero.append(brandLeft, brandActions);
    const sections = Array.from(content.children);
    content.classList.add("sm-modal-body", "sm-premium-modal-body");
    const left = node("div", "hu-premium-left sm-col"), right = node("div", "hu-premium-right sm-col");
    sections.forEach(section => {
      section.classList.add("sm-card-box");
      section.querySelector("h3")?.classList.add("sm-box-title");
      const title = section.querySelector("h3")?.textContent || "";
      (/Kapcsolat|Munkaidő|Nyitvatartás|Elérhetős|kategória|nyilvános adatai|Elhelyezkedés/i.test(title) ? left : right).append(section);
    });
    content.append(left, right);
    let hours = sections.find(section => /^(?:Munkaidő|Nyitvatartás)$/.test(section.querySelector("h3")?.textContent || ""));
    if (!hours) {
      hours = node("section", "hu-ad-detail__section sm-card-box");
      hours.append(node("h3", "hu-ad-detail__section-title sm-box-title", "Nyitvatartás"));
      left.prepend(hours);
    }
    // Keep the existing free-text working-hours information, but replace legacy derived status/table.
    const legacyText = node("p", "hu-ad-detail__hours-note", [record.workingHours?.weekday, record.workingHours?.weekend].filter(Boolean).join(" · "));
    const title = hours.querySelector("h3");
    hours.replaceChildren(title || node("h3", "hu-ad-detail__section-title", "Nyitvatartás"));
    const week = schedule(record), table = node("table", "hu-premium-hours");
    table.setAttribute("aria-label", "Heti nyitvatartás, magyarországi helyi idő szerint");
    const body = node("tbody");
    days.forEach((label, index) => {
      const row = node("tr"), heading = node("th", "", label), entry = week[index];
      heading.scope = "row";
      row.append(heading, node("td", "", entry ? entry.closed ? "ZÁRVA" : entry.label : "Nincs megadva"));
      body.append(row);
    });
    table.append(body);
    const status = node("p", "hu-premium-open-status");
    status.setAttribute("aria-live", "polite");
    const refresh = () => { status.textContent = openingStatus(week); status.dataset.open = String(status.textContent === "NYITVA"); };
    refresh();
    const hoursTimer = setInterval(refresh, 60000);
    signal.addEventListener("abort", () => clearInterval(hoursTimer), { once: true });
    hours.append(status, table);
    if (legacyText.textContent) hours.append(legacyText);
    const thumbs = Array.from(dialog.querySelectorAll(".hu-ad-detail__thumbnails button"));
    if (thumbs.length > 1) {
      let paused = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
      let index = 0;
      thumbs.forEach((button, i) => button.addEventListener("click", () => { index = i; }, { signal }));
      const pause = node("button", "hu-premium-gallery-pause");
      pause.type = "button";
      const label = () => { pause.textContent = paused ? "Képek automatikus váltása" : "Képváltás szüneteltetése"; pause.setAttribute("aria-pressed", String(paused)); };
      label();
      pause.addEventListener("click", () => { paused = !paused; label(); }, { signal });
      thumbs[0].closest("section")?.append(pause);
      const timer = setInterval(() => { if (!paused && !document.hidden && dialog.open) { index = (index + 1) % thumbs.length; thumbs[index].click(); } }, 5000);
      signal.addEventListener("abort", () => clearInterval(timer), { once: true });
    }
    dialog.querySelector(".hu-ad-detail__thumbnails")?.classList.add("sm-thumb-container");
    dialog.querySelectorAll(".hu-ad-detail__thumbnail-image").forEach(image => image.classList.add("sm-thumb-img"));
    const feedback = node("p", "sm-favorite-feedback"); feedback.setAttribute("role", "status");
    const hint = node("p", "sm-favorite-help", "A szív a bejelentkezett fiók Elmentett mesterek listájába ment.");
    shell.append(feedback, hint);
    let actions = shell.querySelector(".hu-ad-detail__actions");
    if (!actions) { actions = node("div", "hu-ad-detail__actions"); shell.append(actions); }
    actions.classList.add("sm-print-action-bar");
    const print = node("button", "sm-print-btn btn-gold", "MESTER ADATLAP NYOMTATÁSA / PDF"); print.type = "button";
    print.addEventListener("click", () => {
      try { printProfile(dialog, signal); }
      catch(error) { feedback.textContent = "A nyomtatás nem indult el. Próbálja újra."; }
    }, { signal });
    actions.append(print);
    recommendations(dialog, record, signal);
  }
  function init(target, record, options = {}) {
    const dialog = typeof target === "string" ? document.querySelector(target) : target;
    if (!(dialog instanceof HTMLDialogElement)) return () => {};
    if (!["master", "platform"].includes(record?.kind)) return baseMount(dialog, record, options);
    const lifecycle = new AbortController(), { signal } = lifecycle;
    let mountedCleanup = null;
    const shell = node("div", "hu-master-dialog__shell");
    const message = node("p", "hu-premium-load-message", "A kiválasztott hirdetés nyilvános adatainak betöltése…");
    message.setAttribute("role", "status");
    const close = node("button", "hu-master-dialog__close", "×");
    close.type = "button"; close.setAttribute("aria-label", "Hirdetés bezárása");
    close.addEventListener("click", () => options.close?.(), { signal });
    dialog.dataset.masterId = String(record.id);
    dialog.classList.add("hu-master-dialog--premium", "sm-premium-modal");
    dialog.setAttribute("aria-label", "Szakmester hirdetés");
    shell.append(close, message); dialog.replaceChildren(shell);
    const load = async () => {
      const url = new URL(endpoint);
      url.searchParams.set("id", record.id);
      try {
        const response = await fetch(url, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal });
        const result = await response.json();
        if (!response.ok || result.ok !== true || !result.record || String(result.record.id) !== String(record.id) || result.country !== "hu") {
          throw new Error("A hirdetés már nem nyilvános, vagy jelenleg nem érhető el.");
        }
        if (signal.aborted || !dialog.isConnected) return;
        mountedCleanup = baseMount(dialog, result.record, options);
        decorate(dialog, result.record, signal);
    dialog.querySelector(".hu-master-dialog__close")?.focus();
      } catch (error) {
        if (signal.aborted) return;
        message.textContent = error?.message?.includes("nem nyilvános") ? error.message : "A hirdetés betöltése nem sikerült. Kérjük, próbálja újra.";
        const retry = node("button", "hu-button", "Újrapróbálás");
        retry.type = "button";
        retry.addEventListener("click", () => { retry.remove(); message.textContent = "Betöltés…"; load(); }, { signal, once: true });
        shell.append(retry);
      }
    };
    load();
    const cleanup = () => { lifecycle.abort(); mountedCleanup?.(); };
    dialog.addEventListener("close", cleanup, { once: true, signal });
    return cleanup;
  }
  const registerCardStatus = (badge, record) => {
    cardStatuses.set(badge, record);
    const status = openingStatus(schedule(record));
    const closed = status === "JELENLEG ZÁRVA" || status.startsWith("SZÜNET");
    badge.textContent = status === "NYITVA" ? "JELENLEG NYITVA" : closed ? status : "Nincs megadva";
    badge.title = status;
    badge.dataset.state = status === "NYITVA" ? "open" : closed ? "closed" : "unknown";
    badge.classList.toggle("closed", badge.dataset.state === "closed");
  };
  setInterval(() => {
    cardStatuses.forEach((record, badge) => {
      if (!badge.isConnected) cardStatuses.delete(badge); else registerCardStatus(badge, record);
    });
  }, 60000);
  window.SMMasterModalComponent = { init, schedule, openingStatus, registerCardStatus };
  const premiumMount = (dialog, record, options) => init(dialog, record, options);
  // Older entry pages/bootstrap loaders can execute the native bundle a second time.
  // Keep one premium owner while accepting refreshed native renderers, including cached legacy ones.
  Object.defineProperty(window.HuAdDetail, "mount", {
    configurable: true,
    enumerable: true,
    get: () => premiumMount,
    set: renderer => { if (typeof renderer === "function" && renderer !== premiumMount) baseMount = renderer; },
  });
})();
