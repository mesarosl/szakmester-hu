/* HU audit corrections. Preserve all existing page structures and user-owned data. */
(() => {
  "use strict";
  const current = document.currentScript;
  if (!current?.src || window.HuAuditFixes) return;
  const base = new URL("../", current.src);
  const host = location.hostname.replace(/^www\./, "");
  if (host !== "szakmester.hu" && !(/\.replit\.dev$/.test(host) && /^\/szakmester\//.test(base.pathname))) return;
  window.HuAuditFixes = true;
  const login = new URL("registration.php?country=hu&role=master&mode=login", base).href;
  const register = new URL("registration.php?country=hu&role=master", base).href;
  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = new URL("css/hu-audit-fixes.css?v=20261017-1", base).href;
  document.head.append(css);
  let queued = false, categoryCount = null;
  const contactStates = new WeakMap();
  function wireContact() {
    const path = decodeURIComponent(location.hash.slice(1).split("?")[0] || location.pathname);
    if (!/\/kontakt\/?$/.test(path)) return;
    const form = [...document.forms].find(f => f.querySelector('[name="name"]') && f.querySelector('[name="email"]') && f.querySelector('[name="message"]'));
    if (!form || contactStates.has(form)) return;
    const state = { csrf: "", sending: false };
    contactStates.set(form, state);
    const fieldset = form.querySelector("fieldset");
    if (fieldset) fieldset.disabled = false;
    const status = document.createElement("p"); status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
    form.append(status);
    const button = form.querySelector('[type="submit"]'); if (button) button.disabled = true;
    fetch(new URL("php/contact.php", base), { credentials: "same-origin", cache: "no-store" })
      .then(async response => { const data = await response.json(); if (!response.ok || !data.csrf) throw Error(data.error || "Az üzenetküldés nem érhető el."); state.csrf = data.csrf; if (button) button.disabled = false; })
      .catch(error => { status.textContent = error.message; });
    form.addEventListener("submit", async event => {
      event.preventDefault(); event.stopImmediatePropagation();
      if (state.sending || !state.csrf || !form.reportValidity()) return;
      const payload = Object.fromEntries(["name", "email", "message"].map(name => [name, form.elements.namedItem(name)?.value || ""]));
      if (payload.name.trim().length < 2 || payload.message.trim().length < 10) { status.textContent = "Adjon meg nevet és legalább 10 karakteres üzenetet."; return; }
      state.sending = true; if (button) button.disabled = true; status.textContent = "Üzenet küldése…";
      try {
        const response = await fetch(new URL("php/contact.php", base), {
          method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRF-Token": state.csrf }, body: JSON.stringify(payload)
        });
        const data = await response.json(); if (!response.ok || data.ok !== true) throw Error(data.error || "A küldés nem sikerült.");
        status.textContent = data.message;
        for (const name of ["name", "email", "message"]) {
          const input = form.elements.namedItem(name);
          const prototype = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(prototype, "value").set.call(input, "");
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } catch (error) { status.textContent = error.message; }
      finally { state.sending = false; if (button) button.disabled = false; }
    }, true);
  }
  function isOldLogin(value) {
    try {
      const url = new URL(value, location.href);
      if (url.origin !== location.origin) return false;
      const route = decodeURIComponent(url.hash.startsWith("#/") ? url.hash.slice(1).split("?")[0] : url.pathname);
      return /^\/(?:belépés|belepes)\/?$/i.test(route);
    } catch { return false; }
  }
  function link(label, href) {
    const a = document.createElement("a"); a.textContent = label; a.href = href; return a;
  }
  function update() {
    queued = false;
    const viewportWidth = document.documentElement.clientWidth + "px";
    if (document.documentElement.style.getPropertyValue("--hu-viewport-content-width") !== viewportWidth) document.documentElement.style.setProperty("--hu-viewport-content-width", viewportWidth);
    wireContact();
    for (const a of document.querySelectorAll("a[href]")) {
      if (isOldLogin(a.href)) a.setAttribute("href", login);
    }
    if (isOldLogin(location.href)) { location.replace(login); return; }
    const header = document.querySelector("header");
    if (header && !header.querySelector("[data-hu-mobile-account-access]")) {
      const row = document.createElement("nav");
      row.dataset.huMobileAccountAccess = "";
      row.setAttribute("aria-label", "Telefon és saját fiók");
      row.append(link("Telefon", "tel:+36306547123"), link("Belépés", login), link("Regisztráció", register));
      header.append(row);
    }
    for (const node of document.querySelectorAll("header span,header p,header em,header i")) {
      if (!node.children.length && node.textContent.trim() === "DOLGOZZUNK EGYÜTT!") node.textContent = "Dolgozzunk együtt!";
    }
    if (categoryCount !== null) {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          return node.parentElement?.closest("script,style,textarea,input,[contenteditable=true]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      let node;
      while ((node = walker.nextNode())) {
        const next = node.nodeValue.replace(/\b139(\s+szakmakategória)/g, categoryCount + "$1");
        if (next !== node.nodeValue) node.nodeValue = next;
      }
    }
    for (const frame of document.querySelectorAll('iframe[src*="youtube.com/embed/"],iframe[src*="youtube-nocookie.com/embed/"]')) {
      const id = new URL(frame.src).pathname.split("/embed/")[1]?.split("/")[0];
      if (!id || !/^[A-Za-z0-9_-]+$/.test(id) || frame.parentElement.querySelector("[data-hu-video-external]")) continue;
      const a = link("Videó megnyitása a YouTube-on", "https://www.youtube.com/watch?v=" + id);
      a.dataset.huVideoExternal = ""; a.target = "_blank"; a.rel = "noopener noreferrer";
      frame.after(a);
    }
  }
  function schedule() {
    if (queued) return;
    queued = true; requestAnimationFrame(update);
  }
  document.addEventListener("click", event => {
    const a = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!a || (a.href !== login && !isOldLogin(a.href)) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); event.stopImmediatePropagation(); location.assign(login);
  }, true);
  async function summary() {
    try {
      const response = await fetch(new URL("php/public-catalog-summary.php", base), { credentials: "omit" });
      if (!response.ok) return;
      const data = await response.json();
      if (data.ok === true && Number.isSafeInteger(data.count) && data.count > 0) { categoryCount = data.count; schedule(); }
    } catch { /* Leave existing text visible if the public summary is unavailable. */ }
  }
  function start() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    addEventListener("hashchange", schedule); addEventListener("popstate", schedule); addEventListener("resize", schedule);
    schedule(); summary();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true }); else start();
})();
