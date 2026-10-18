/* HU-only deterministic repairs; keep the legacy layout, routes and user content. */
(() => {
  "use strict";
  if (window.__huFunctionRepairsV2) return;
  const script = document.currentScript;
  if (!script?.src) return;
  const base = new URL("../", script.src);
  if (location.hostname.replace(/^www\./, "") !== "szakmester.hu") return;
  window.__huFunctionRepairsV2 = true;
  const shop = new URL("premium-shop/index.php", base).href;
  const wired = new WeakSet();
  const readyForms = new WeakSet();
  const observedRoots = new WeakSet();
  let scheduled = false;
  const route = () => {
    try { return decodeURIComponent((location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0]).replace(/\/$/, "") || "/"; }
    catch { return "/"; }
  };
  const knownClientRoute = path => [
    "/", "/kontakt", "/arjegyzek", "/impresszum", "/aszf", "/adatvedelem", "/cookie-kezeles",
    "/szabalyzat", "/rolunk", "/hirdetes-feladasa", "/webshop", "/mesterek-hirdetesei",
    "/munkat-keresok", "/tippek-trukkok", "/szakmestereknak", "/regisztracio",
    "/regisztracio/mester", "/regisztracio/megrendelo", "/regisztracio/munkas",
    "/belepés", "/belépés", "/belepes", "/biztositas", "/reklamanyagok"
  ].includes(path) || /^\/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai|mesterségek)(?:\/[^/]+){0,2}$/.test(path)
    || /^\/(?:szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester|szakmesterek|munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok|munkaborze|tippek-trukkok)(?:\/[^/]+)?$/.test(path)
    || (!location.hash.startsWith("#/") && /\.php$/.test(path));
  const isShop = value => {
    try {
      const u = new URL(value, location.href);
      return u.origin === location.origin && (u.hash.startsWith("#/") ? u.hash.slice(1).split("?")[0] : u.pathname).replace(/\/$/, "") === "/webshop";
    } catch { return false; }
  };
  function wireAdvertising() {
    if (route() !== "/hirdetes-feladasa") return;
    const form = [...document.forms].find(f => f.querySelector('input[placeholder="Kovács János"]') && f.querySelector("select") && f.querySelector("textarea"));
    if (!form) return;
    if (readyForms.has(form)) for (const fieldset of form.querySelectorAll("fieldset[disabled]")) fieldset.disabled = false;
    if (wired.has(form)) return;
    wired.add(form);
    new MutationObserver(schedule).observe(form, { attributes: true, subtree: true, attributeFilter: ["disabled"] });
    const fields = {
      name: form.querySelector('input[placeholder="Kovács János"]'),
      company: form.querySelector('input[placeholder="Kovács Kft."]'),
      phone: form.querySelector('input[placeholder="0630 654 7123"]'),
      email: form.querySelector('input[type="email"]'),
      category: form.querySelector("select"),
      message: form.querySelector("textarea")
    };
    if (Object.values(fields).some(f => !f)) return;
    for (const key of ["name", "phone", "email", "category"]) fields[key].required = true;
    fields.name.maxLength = 160; fields.company.maxLength = 240; fields.phone.type = "tel"; fields.phone.maxLength = 40;
    fields.email.maxLength = 254; fields.message.maxLength = 6000;
    const consentLabel = document.createElement("label");
    consentLabel.className = "text-sm text-gray-700 flex items-start gap-2";
    const consent = document.createElement("input"); consent.type = "checkbox"; consent.required = true;
    const consentText = document.createElement("span");
    consentText.textContent = "Hozzájárulok, hogy a megadott adataimat a hirdetési érdeklődésem megválaszolásához és a kért visszahíváshoz kezeljék. ";
    consent.style.cssText = "width:16px;height:16px;flex-shrink:0;margin-top:3px";
    consentLabel.append(consent, consentText);
    const privacy = document.createElement("a"); privacy.href = new URL("#/adatvedelem", base).href; privacy.textContent = "Adatvédelem"; privacy.className = "underline";
    consentText.append(privacy);
    const status = document.createElement("p"); status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
    const button = form.querySelector('button[type="submit"]');
    if (!button) return;
    button.before(consentLabel); form.append(status); button.disabled = true;
    const notice = [...(form.parentElement?.querySelectorAll("p") || [])].find(p => p.textContent.includes("jelenleg nem menti és nem továbbítja"));
    if (notice) notice.textContent = "Az űrlap hirdetési érdeklődést és visszahívási kérelmet továbbít a szerkesztőségnek; nem tesz közzé hirdetést és nem ad fel munkát.";
    let csrf = "", sending = false, completed = false;
    form.addEventListener("input", () => {
      if (completed) { completed = false; button.disabled = false; status.textContent = "Az adatok változtak. Új érdeklődést küldhet."; }
    });
    fetch(new URL("php/contact.php", base), { credentials: "same-origin", cache: "no-store" })
      .then(async r => {
        const d = await r.json(); if (!r.ok || !d.csrf) throw Error(d.error || "Az üzenetküldés átmenetileg nem érhető el.");
        csrf = d.csrf;
        readyForms.add(form);
        // Only this non-publishing callback form is enabled, after its endpoint is ready.
        for (const fieldset of form.querySelectorAll("fieldset[disabled]")) fieldset.disabled = false;
        fields.phone.inputMode = "tel"; button.disabled = false;
      })
      .catch(e => { status.textContent = e.message; });
    form.addEventListener("submit", async event => {
      event.preventDefault(); event.stopImmediatePropagation();
      if (sending || completed || !csrf || !form.reportValidity()) return;
      const payload = Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.value.trim()]));
      if (payload.name.length < 2 || !/^\+?[0-9 ()/.-]{7,40}$/.test(payload.phone) || payload.phone.replace(/\D/g, "").length < 7 || payload.phone.replace(/\D/g, "").length > 15) {
        status.textContent = "Adjon meg teljes nevet és érvényes telefonszámot."; return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || !payload.category || consent.checked !== true) {
        status.textContent = "Adjon meg érvényes e-mail-címet, válasszon szakmát, és adja meg a kapcsolatfelvételi hozzájárulást."; return;
      }
      payload.channel = "advertising"; payload.consent = consent.checked; payload.website = "";
      sending = true; button.disabled = true; status.textContent = "Érdeklődés küldése…";
      const controls = [...Object.values(fields), consent];
      const disabledBefore = controls.map(f => f.disabled);
      controls.forEach(f => { f.disabled = true; });
      // Do not clear inputs on failure, or discard edits made while sending.
      try {
        const response = await fetch(new URL("php/contact.php", base), {
          method: "POST", credentials: "same-origin",
          headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf }, body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok || data.ok !== true) throw Error(data.error || "A küldés nem sikerült; a beírt adatok megmaradtak.");
        completed = true;
        status.textContent = data.message + " A beküldött adatok megmaradtak; módosítás után új érdeklődést küldhet.";
      } catch (e) { status.textContent = e.message; }
      finally { controls.forEach((f, i) => { f.disabled = disabledBefore[i]; }); sending = false; button.disabled = completed; }
    }, true);
  }
  function update() {
    scheduled = false;
    const roots = [document, document.getElementById("platform-mobile-navigation")?.shadowRoot].filter(Boolean);
    for (const root of roots.slice(1)) if (!observedRoots.has(root)) {
      new MutationObserver(schedule).observe(root, { childList: true, subtree: true }); observedRoots.add(root);
    }
    for (const a of roots.flatMap(root => [...root.querySelectorAll("a[href]")])) {
      // Retain the original /#/webshop page itself and its content.
      if (isShop(a.href) && !a.closest("[data-hu-shop-preview]")) a.setAttribute("href", shop);
    }
    // Suppress only the old homepage caption; retain React-owned nodes and the map information.
    if (route() === "/") for (const caption of document.querySelectorAll('section[role="status"] > p:first-child')) {
      if (/^(?:E-mailes regisztráció\.?|A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek\.)$/iu.test(caption.textContent.trim())) {
        if (!caption.hidden) caption.hidden = true;
        if (caption.style.getPropertyValue("display") !== "none") caption.style.setProperty("display", "none", "important");
      }
    }
    // Remove the unrequested shortcut strip, including one left after SPA navigation.
    for (const entry of document.querySelectorAll("[data-hu-market-entry]")) entry.remove();
    const marker = document.querySelector('meta[name="hu-route-missing"]');
    const headingMissing = [...document.querySelectorAll("main h1")].some(h => !h.closest("[data-hu-missing-page]") && /nem található|nem létezik|nincs ilyen/iu.test(h.textContent));
    const activeMissing = (marker && route() === marker.content) || !knownClientRoute(route()) || headingMissing;
    let missing = document.querySelector("[data-hu-missing-page]");
    if (activeMissing && !missing) {
      const main = document.querySelector("main") || document.getElementById("root");
      if (main) {
        missing = document.createElement("section"); missing.dataset.huMissingPage = ""; missing.className = "p-8";
        const h = document.createElement("h1"); h.textContent = "Az oldal nem található";
        const p = document.createElement("p"); p.textContent = "A keresett cím nem létezik. A főoldalról vagy a szakmakategóriák közül továbbléphet.";
        const a = document.createElement("a"); a.href = new URL("#/", base).href; a.textContent = "Vissza a főoldalra"; a.className = "underline";
        missing.append(h, p, a); main.prepend(missing);
      }
    } else if (!activeMissing && missing) missing.remove();
    if (activeMissing && document.title !== "Az oldal nem található | szakmester.hu — Magyarország") document.title = "Az oldal nem található | szakmester.hu — Magyarország";
    let robots = document.querySelector('meta[name="robots"]');
    if (activeMissing) {
      if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.append(robots); }
      robots.dataset.hu404 = "";
      if (robots.content !== "noindex, follow") robots.content = "noindex, follow";
    } else if (robots?.hasAttribute("data-hu404")) {
      robots.removeAttribute("data-hu404"); robots.content = "index, follow";
    }
    wireAdvertising();
    if(route()==="/regisztracio/mester"&&!document.documentElement.dataset.huMasterEntryRedirecting){
      document.documentElement.dataset.huMasterEntryRedirecting="true";
      location.replace(new URL("mester-adatlap-feladas.php",base).href);
      return;
    }
    const jobRoute = route() === "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" || route() === "/munkaborze";
    if (jobRoute && !document.querySelector("[data-hu-live-job-entry]")) {
      const main = document.querySelector("main") || document.getElementById("root");
      if (main) {
        const p=document.createElement("p");p.dataset.huLiveJobEntry="";p.className="px-6 py-4";
        const a=document.createElement("a");a.href=new URL("munka-feladas.php",base).href;
        a.textContent="Munka feladása – beküldés adminisztrátori ellenőrzésre";a.className="font-bold underline";
        p.append(a);main.prepend(p);
      }
    }
    if (jobRoute) for (const button of document.querySelectorAll("main button")) {
      if (/^(?:Munka meghirdetése|Munkafeladás|Hirdetés feladása|Munkát hirdetek most|Munkát adok fel)$/.test(button.textContent.trim())) {
        button.disabled=false;button.dataset.huLiveJobButton="";
      }
    }
    if(jobRoute) for(const node of document.querySelectorAll("main p,main [role=status]")) {
      if(["A munkahirdetés-feladás jelenleg átmenetileg szünetel.","A munkahirdetés beküldése jelenleg szünetel. Az űrlap kitölthető, de a beküldés le van tiltva, és az adatokat nem továbbítjuk."].includes(node.textContent.trim())) node.textContent="A munkahirdetések beküldése elindult. Igazolt fiókból küldje el hirdetését; nyilvánosan csak adminisztrátori jóváhagyás után jelenhet meg.";
    }
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
  document.addEventListener("click", event => {
    const jobButton=event.composedPath().find(n=>n instanceof Element&&n.hasAttribute("data-hu-live-job-button"));
    if(jobButton){event.preventDefault();event.stopImmediatePropagation();location.assign(new URL("munka-feladas.php",base).href);return;}
    const a = event.composedPath().find(node => node instanceof Element && node.matches("a[href]"));
    if (!a || a.closest("[data-hu-shop-preview]") || !(a.href === shop || isShop(a.href))) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); event.stopImmediatePropagation(); location.assign(shop);
  }, true);
  function start() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(schedule).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
    addEventListener("hashchange", schedule); addEventListener("popstate", schedule); schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true }); else start();
})();
