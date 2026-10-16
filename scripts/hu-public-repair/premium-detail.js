/* Live premium master dialog. Public selected-ID projection only; no onboarding/account requests. */
(() => {
  "use strict";
  if (window.__smPremiumPublicInstalled || !window.HuAdDetail?.mount) return;
  window.__smPremiumPublicInstalled = true;
  let baseMount = window.HuAdDetail.mount;
  const scriptUrl = document.currentScript?.src || new URL("js/hu-public-repair.js", document.baseURI).href;
  const endpoint = new URL("../php/hu-public-masters.php", scriptUrl);
  const days = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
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
      const from = minutes(value.from), to = minutes(value.to);
      return from !== null && to !== null && from !== to ? { day, from, to, label: `${value.from} – ${value.to}`, closed: false } : null;
    });
  }
  function openingStatus(week, date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const part = type => parts.find(value => value.type === type)?.value;
    const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(part("weekday"));
    const time = Number(part("hour")) * 60 + Number(part("minute"));
    const current = week[day], previous = week[(day + 6) % 7];
    const overnight = previous && !previous.closed && previous.from > previous.to && time < previous.to;
    if (overnight || (current && !current.closed && (current.from < current.to ? time >= current.from && time < current.to : time >= current.from))) return "NYITVA";
    if (!current) return "A mai nyitvatartás nincs megadva";
    return "JELENLEG ZÁRVA";
  }
  function decorate(dialog, record, signal) {
    dialog.classList.add("hu-master-dialog--premium");
    const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value || "") ? value : fallback;
    dialog.style.setProperty("--master-primary", color(record.colors?.primaryColor, "#F1C40F"));
    dialog.style.setProperty("--master-secondary", color(record.colors?.secondaryColor, "#1A1A1A"));
    const shell = dialog.querySelector(".hu-ad-detail"), hero = dialog.querySelector(".hu-ad-detail__hero");
    const content = dialog.querySelector(".hu-ad-detail__content");
    if (!shell || !hero || !content) return;
    const country = content.querySelector(".hu-ad-detail__country-platform");
    if (country) shell.insertBefore(country, hero);
    const close = dialog.querySelector(".hu-master-dialog__close");
    if (close) { close.textContent = "×"; hero.append(close); }
    const sections = Array.from(content.children);
    const left = node("div", "hu-premium-left"), right = node("div", "hu-premium-right");
    sections.forEach(section => {
      const title = section.querySelector("h3")?.textContent || "";
      (/Kapcsolat|Munkaidő|Nyitvatartás|Elérhetős|kategória|nyilvános adatai|Elhelyezkedés/i.test(title) ? left : right).append(section);
    });
    content.append(left, right);
    let hours = sections.find(section => /^(?:Munkaidő|Nyitvatartás)$/.test(section.querySelector("h3")?.textContent || ""));
    if (!hours) {
      hours = node("section", "hu-ad-detail__section");
      hours.append(node("h3", "hu-ad-detail__section-title", "Nyitvatartás"));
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
    dialog.classList.add("hu-master-dialog--premium");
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
  window.SMMasterModalComponent = { init, schedule, openingStatus };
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
