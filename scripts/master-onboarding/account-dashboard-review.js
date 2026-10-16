/* Isolated account landing-page review. Reuses the existing form and media flows. */
(() => {
  "use strict";

  const form = document.querySelector("szakmester-registration-form");
  if (!form || form.__accountDashboardReviewInstalled) return;
  form.__accountDashboardReviewInstalled = true;

  const baseRenderApp = form.renderApp.bind(form);
  const baseOwnerDashboard = form.renderOwnerDashboard.bind(form);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const plans = {
    minimalista: { name: "Minimalista", ownAds: 0, shop: 0, rentals: false },
    profi: { name: "Profi", ownAds: 3, shop: 0, rentals: false },
    maximalista: { name: "Maximalista", ownAds: 15, shop: 50, rentals: true },
  };
  const destinations = {
    sos: "/sos-mentoszolgalat.php?view=master",
    ads: "/hirdetes-feladasa",
    brigades: "/master/dashboard.php",
    shop: "/premium-shop/index.php",
    rental: "/premium-shop/index.php?type=rental",
    work: "/munkaborze",
    support: "/kapcsolat",
    security: "/master/dashboard.php",
  };
  const pictograms = {
    profile: `<path d="M4 6.5h16v13H4z"/><path d="M7 16.5a4 4 0 0 1 8 0M11 12a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM17 10h1.5M17 13h1.5"/>`,
    tools: `<path d="M14.5 6.2a4.2 4.2 0 0 0-5.7 5.7l-4.6 4.6a1.8 1.8 0 0 0 2.5 2.5l4.6-4.6a4.2 4.2 0 0 0 5.7-5.7l-2.4 2.4-2.5-2.5z"/>`,
    company: `<path d="M4 20V8l7-4v16M11 9h9v11M7 10h1M7 13h1M7 16h1M14 12h1M17 12h1M14 15h1M17 15h1M3 20h18"/>`,
    package: `<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4.3 7.7 12 12l7.7-4.3M12 12v9M8 5.2l8 4.5"/>`,
    gallery: `<rect x="4" y="5" width="16" height="15" rx="1"/><circle cx="9" cy="10" r="1.5"/><path d="m5 18 5-5 3 3 2-2 4 4"/>`,
    sos: `<path d="M12 21s7-3.8 7-10V5l-7-2-7 2v6c0 6.2 7 10 7 10Z"/><path d="M12 7v5M12 16h.01"/>`,
    video: `<rect x="3.5" y="5" width="17" height="14" rx="1"/><path d="m10 9 5 3-5 3zM7 3v2M17 3v2"/>`,
    download: `<path d="M12 3v11M8 10l4 4 4-4M5 17v3h14v-3"/>`,
    print: `<path d="M6 8V4h12v4M6 17H4V9h16v8h-2M7 14h10v6H7zM17 11h.01"/>`,
    ads: `<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>`,
    shop: `<path d="M4 9 5.5 4h13L20 9M5 9v11h14V9M4 9a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0M10 20v-6h4v6"/>`,
    rental: `<path d="M3 19h18M5 16l2-7h10l2 7M8 9l2-4h4l2 4M9 13h.01M15 13h.01"/>`,
    team: `<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M14 15.2a4.3 4.3 0 0 1 6.5 3.8"/>`,
    work: `<path d="M4 8h16v12H4zM9 8V5h6v3M4 12h16M10 12v2h4v-2"/>`,
    support: `<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 12H3v5h4v-5H4ZM20 12h1v5h-4v-5h3ZM17 20c-1 1-2.5 1-4 1"/>`,
  };

  form.__adView = "overview";
  form.__adModule = "";
  if (["#zene", "#videominta", "#hirdetes"].includes(location.hash)) {
    form.__adView = "editor";
    form.state.step = 3;
  }

  function packageInfo() {
    const application = form.state.application || {};
    const approved = application.status === "approved";
    const tier = approved ? application.package?.tier : form.state.draft?.plan;
    return {
      application,
      approved,
      tier,
      plan: plans[tier] || null,
      name: plans[tier]?.name || (tier ? String(tier) : "Nincs kiválasztva"),
    };
  }

  function featureCard({ icon, title, copy, action, label = "Megnyitás", note = "", locked = false, href = "" }) {
    return `<article class="ad-tile${locked ? " is-locked" : ""}">
      <span class="ad-tile-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${pictograms[icon] || pictograms.tools}</svg></span>
      <div class="ad-tile-copy"><h3>${title}</h3><p>${copy}</p>${note ? `<small>${note}</small>` : ""}</div>
      <button class="ad-tile-action" type="button" data-action="${action}"${href ? ` data-href="${esc(href)}"` : ""}>${label}<span aria-hidden="true">↗</span></button>
    </article>`;
  }

  function printMiniGallery() {
    return `<section class="ad-print-showcase" aria-labelledby="ad-print-title">
      <div class="ad-print-intro"><p class="ad-eyebrow">A hirdetése, kézzelfogható formában</p>
        <h2 id="ad-print-title">A márka kilép a műhelyből.</h2>
        <p>QR-minta, jól olvasható ajtótábla és naptár-előnézet. A nyomtatványok a kitalált adatlaphoz kapcsolódnak.</p></div>
      <div class="ad-print-objects">
        <a class="ad-print-object ad-print-object--qr" href="print/latvanyterv.html#doors" target="_blank" rel="noopener">
          <span class="ad-object-art"><img src="images/qr-demo.svg" alt="A kitalált mintahirdetéshez vezető QR-kód" loading="eager"></span>
          <span class="ad-object-label"><strong>QR-matricák</strong><small>ajtó · jármű · kirakat</small></span><span class="ad-object-arrow" aria-hidden="true">↗</span>
        </a>
        <a class="ad-print-object ad-print-object--sign" href="print/latvanyterv.html#doors" target="_blank" rel="noopener">
          <span class="ad-sign-preview" aria-hidden="true"><span class="ad-sign-pictogram"><svg viewBox="0 0 32 32"><path d="M7 27V14c0-2 3-2 3 0v5-12c0-2.5 4-2.5 4 0v11-13c0-2.5 4-2.5 4 0v13-10c0-2.5 4-2.5 4 0v12l3-3c2-2 4 0 2 2l-5 7c-1 1-2 1-4 1H13c-3 0-6-2-6-5Z"/></svg></span><span class="ad-sign-copy"><b>TOLNI</b><small>NYITÁS</small></span></span>
          <span class="ad-object-label"><strong>Ajtótáblák</strong><small>nagy, egyértelmű jelzés</small></span><span class="ad-object-arrow" aria-hidden="true">↗</span>
        </a>
        <a class="ad-print-object ad-print-object--calendar" href="print/latvanyterv.html#calendar" target="_blank" rel="noopener">
          <span class="ad-calendar-preview" aria-hidden="true"><span class="ad-calendar-top">SZAKMESTER</span><span class="ad-calendar-month">MÁRCIUS <i>2026</i></span><span class="ad-calendar-days"><i>H</i><i>K</i><i>SZ</i><i>CS</i><i>P</i><i>SZ</i><i>V</i><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b><b>7</b><b>8</b><b>9</b><b>10</b><b>11</b><b>12</b><b>13</b><b>14</b><b>15</b></span></span>
          <span class="ad-object-label"><strong>Naptár és névjegy</strong><small>A4 · A5 · kártya</small></span><span class="ad-object-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
      <p class="ad-print-note">A QR-kód bemutatóadatlapra vezet; nem jóváhagyott mesterkód. <a href="print/latvanyterv.html#cards" target="_blank" rel="noopener">Névjegykártyák megtekintése</a></p>
      <div id="ajtomatrica" data-imported-door-account></div>
    </section>`;
  }

  function overviewMarkup() {
    const { application, approved, tier, plan, name } = packageInfo();
    const business = form.state.draft?.business || {};
    const listing = form.state.draft?.listings?.[0] || {};
    const status = application.status === "pending" ? "Elbírálás alatt"
      : application.status === "approved" ? "Jóváhagyott csomag"
        : application.status === "rejected" ? "Javításra vár" : "Előkészítés";
    const statusText = approved
      ? "A jóváhagyott jogosultságok jelennek meg. Ez kizárólag kitalált előnézeti fiók."
      : "A szolgáltatások a jóváhagyás és aktiválás után nyílnak meg. Ez a bemutató nem végez valódi fiókműveletet.";
    const dateRange = approved && application.package?.startsAt
      ? `${esc(application.package.startsAt)} – ${esc(application.package.endsAt || "nyitott időszak")}` : "Aktiválásra vár";
    const cap = plan ? `${plan.ownAds} saját B2B hirdetés · ${plan.shop} webshop-termék${plan.rentals ? " · bérbeadás" : ""}` : "A jogosultság a jóváhagyott csomagtól függ.";
    const limited = !approved;
    const moduleHint = "Csak megjelenési előnézet, nem valódi ügyintézés.";
    const baseAccountPanel = baseOwnerDashboard();
    const moduleDialog = form.__adModule ? `<section class="ad-module-message" id="ad-module-message" role="status" aria-live="polite">
      <div><span class="ad-eyebrow">Következő felület</span><h2>${esc(form.__adModule)}</h2>
        ${form.__adModule === "Kijelentkezés"
          ? `<p>A kijelentkezés ebben az elkülönített bemutatóban nem hajt végre valódi fiókműveletet.</p>`
          : `<p>Tervezett cél: <code>${esc(destinations[form.__adModuleKey] || "/master/dashboard.php")}</code></p>
            <p>${moduleHint} A bemutató nem lép át valódi fiókba, és nem jelenít meg nem létező adatokat.</p>`}</div>
      <button type="button" class="ad-close" data-action="ad-dismiss" aria-label="Panel bezárása">Bezárás</button>
    </section>` : "";

    return `<main class="ad-page">
      <header class="ad-topbar">
        <a class="ad-brand" href="#attekintes" aria-label="Szakmester fiók áttekintése">
          <img src="images/szakmester-logo.png" alt="Szakmester.hu">
        </a>
        <nav class="ad-topnav" aria-label="Fióknavigáció">
          <a href="#munka">Munkaterület</a><a href="#eszkozok">Eszközök</a><a href="#csomag">Csomag</a>
        </nav>
        <div class="ad-user"><span class="ad-avatar" aria-hidden="true">MM</span><span><strong>Minta_mester</strong><small>Fiók-előnézet</small></span>
          <button type="button" class="ad-signout" data-action="ad-logout">Kijelentkezés</button></div>
      </header>

      <div class="ad-wrap" id="attekintes">
        <div class="ad-welcome">
          <div class="ad-welcome-copy"><p class="ad-eyebrow">Mesteri munkatér <span>·</span> csak előnézet</p>
            <h1>Dolgozzunk együtt<span>.</span></h1>
            <p class="ad-lede">Egy helyen a hirdetése, a vállalkozás adatai és minden eszköz, amivel munkát találhat.</p>
            <div class="ad-welcome-actions">
              <button type="button" class="ad-primary" data-action="ad-edit" data-step="3">Hirdetésem szerkesztése <span aria-hidden="true">→</span></button>
              <button type="button" class="ad-secondary" data-action="ad-profile">Nyilvános adatlap előnézete <span aria-hidden="true">↗</span></button>
            </div>
          </div>
          <aside class="ad-status-card" aria-label="Fiók és csomag állapota">
            <div class="ad-status-line"><span class="ad-status-dot${approved ? " is-live" : ""}"></span><span>${status}</span><span class="ad-demo-tag">KITALÁLT FIÓK</span></div>
            <h2>${esc(name)}<small>csomag</small></h2>
            <p>${esc(statusText)}</p>
            <div class="ad-status-foot"><span>Időszak</span><strong>${dateRange}</strong></div>
            <button type="button" class="ad-text-action" data-action="ad-edit" data-step="2">Csomag részletei <span aria-hidden="true">→</span></button>
          </aside>
        </div>

        ${moduleDialog}

        <section class="ad-section" id="munka" aria-labelledby="ad-work-title">
          <div class="ad-section-heading"><div><p class="ad-eyebrow">01 / Napi munkatér</p><h2 id="ad-work-title">A vállalkozása</h2></div>
            <p>Az adatlap és a működéshez szükséges beállítások.</p></div>
          <div class="ad-grid ad-grid--work">
            ${featureCard({ icon: "profile", title: "Nyilvános szakember-adatlap", copy: `${esc(listing.displayName || business.companyName || "Vállalkozás neve")} · ${esc(listing.city || business.city || "Település nincs megadva")}`, action: "ad-profile", label: "Előnézet" })}
            ${featureCard({ icon: "tools", title: "Hirdetés és munkaterületek", copy: "Szakmák, országok, nyelvek, elérhetőségek és nyitvatartás.", action: "ad-edit", label: "Szerkesztés", note: "A teljes eredeti űrlap megmarad." })}
            ${featureCard({ icon: "company", title: "Saját vállalkozás és számlázás", copy: `${esc(business.companyName || "Vállalkozási adatok")} · privát adatok`, action: "ad-edit", label: "Adatok megtekintése", note: "Csak a mintaadatok láthatók." , href: "1" })}
            ${featureCard({ icon: "package", title: "Csomag és érvényesség", copy: esc(name), action: "ad-edit", label: "Csomag áttekintése", note: `${esc(dateRange)} · ${esc(cap)}`, href: "2" })}
            ${featureCard({ icon: "gallery", title: "Logó, referenciafotók és videó", copy: "Médiák és videó-hozzájárulások beállítása.", action: "ad-edit", label: "Médiák kezelése", href: "4" })}
            ${featureCard({ icon: "sos", title: "SOS szolgálat beállításai", copy: "Sürgősségi elérhetőség és vállalási beállítások.", action: "ad-module", label: "Előnézet megnyitása", note: approved ? moduleHint : "Jóváhagyás után érhető el.", locked: limited, href: "sos" })}
          </div>
        </section>

        <section class="ad-section" id="eszkozok" aria-labelledby="ad-tools-title">
          <div class="ad-section-heading"><div><p class="ad-eyebrow">02 / Láthatóság és növekedés</p><h2 id="ad-tools-title">Több munka. Jobb megjelenés.</h2></div>
            <p>Hirdessen, mutassa meg a munkáját, és készítsen saját nyomtatványokat.</p></div>
          <div class="ad-grid ad-grid--tools">
            ${featureCard({ icon: "video", title: "Saját videó és mintavideó", copy: "A saját anyagok beállítása mellett 40 mp-es kitalált bemutató is megtekinthető.", action: "ad-edit", label: "Zene és minta", href: "music" })}
            ${featureCard({ icon: "download", title: "Videó letöltése és megosztása", copy: "Helyi mintafájl készítése, letöltés vagy megosztás — nem saját ügyfélvideó.", action: "ad-media", label: "Videóeszközök", note: "Csak ebben a böngészőben készülő kitalált minta." })}
            ${featureCard({ icon: "print", title: "QR-kódos táblák és nyomtatás", copy: "Ajtótábla, névjegykártya, A4–A5 naptár és további minták.", action: "ad-print", label: "Nyomtatási galéria" })}
            ${featureCard({ icon: "ads", title: "Saját B2B hirdetések", copy: approved ? `${plan?.ownAds || 0} hirdetési hely a jóváhagyott csomag szerint.` : "A keret a csomag jóváhagyása után aktiválódik.", action: "ad-module", label: "Hirdetések előnézete", note: approved ? moduleHint : "Jelenleg zárolt.", locked: limited || !plan?.ownAds, href: "ads" })}
            ${featureCard({ icon: "shop", title: "Online webshop", copy: approved && plan?.shop ? `${plan.shop} termékhely a jóváhagyott csomag szerint.` : "Csomagfeltétel: Maximalista.", action: "ad-module", label: "Webshop előnézete", note: approved && plan?.shop ? moduleHint : "Maximalista csomaghoz kötött.", locked: limited || !plan?.shop, href: "shop" })}
            ${featureCard({ icon: "rental", title: "Eszköz- és gépbérlés", copy: "Saját gépek és eszközök bérbeadása.", action: "ad-module", label: "Bérbeadás előnézete", note: approved && plan?.rentals ? moduleHint : "Maximalista csomaghoz kötött.", locked: limited || !plan?.rentals, href: "rental" })}
          </div>
        </section>

        <section class="ad-section ad-section--compact" aria-labelledby="ad-community-title">
          <div class="ad-section-heading"><div><p class="ad-eyebrow">03 / Kapcsolódás</p><h2 id="ad-community-title">Munkatársak és segítség</h2></div>
            <p>Új lehetőségek a szakmai közösségben.</p></div>
          <div class="ad-grid ad-grid--short">
            ${featureCard({ icon: "team", title: "Mestercsapat és brigádok", copy: "Saját csapat létrehozása, közös munkavégzés.", action: "ad-module", label: "Brigádok előnézete", note: moduleHint, locked: limited, href: "brigades" })}
            ${featureCard({ icon: "work", title: "Munkabörze", copy: "Szakmai feladatok és munkalehetőségek.", action: "ad-module", label: "Munkabörze előnézete", note: moduleHint, href: "work" })}
            ${featureCard({ icon: "support", title: "Partnerségek és kapcsolat", copy: "Együttműködés, ügyféltámogatás, kapcsolatfelvétel.", action: "ad-module", label: "Kapcsolat előnézete", note: moduleHint, href: "support" })}
          </div>
        </section>

        <section class="ad-account-band" id="csomag">
          <div><p class="ad-eyebrow">Fiók és hozzáférés</p><h2>${esc(business.contactName || "Minta kapcsolattartó")}</h2>
            <p>${esc(business.email || "ceg@example.invalid")} <span>·</span> Privát vállalkozási és számlázási adatok</p></div>
          <div class="ad-account-actions">
            <button type="button" data-action="ad-edit" data-step="1">Cégadatok szerkesztése</button>
            <button type="button" data-action="ad-security">Fiók és biztonság</button>
            <button type="button" data-action="ad-logout">Kijelentkezés</button>
          </div>
        </section>

        <details class="ad-legacy-details"${location.hash === "#letoltes" || form.__adOpenDetails ? " open" : ""}>
          <summary><span><strong>Fiókeszközök és helyi letöltések</strong><small>Mintavideó exportálása · nyomtatható sablonok</small></span><span class="ad-detail-toggle" aria-hidden="true">+</span></summary>
          <div class="ad-legacy-content">${baseAccountPanel}</div>
        </details>
        ${printMiniGallery()}
        <div id="nyomtatas" class="ad-print-anchor" aria-hidden="true"></div>
      </div>
      <footer class="ad-footer"><a href="#attekintes" class="ad-footer-brand">Szak<span>Mester</span>.hu</a><span>Dolgozzunk együtt.</span><button type="button" data-action="ad-logout">Kijelentkezés</button></footer>
    </main>`;
  }

  form.renderOwnerDashboard = function () {
    if (this.__adView === "overview" && this.state.account) return overviewMarkup();
    return "";
  };

  form.renderApp = function (...args) {
    if (this.state.account && this.__adView === "overview") return overviewMarkup();
    const markup = baseRenderApp(...args);
    if (!this.state.account || this.__adView !== "editor") return markup;
    return markup.replace('<header class="sm-head">', `<div class="ad-editor-toolbar"><button type="button" data-action="ad-back">← Vissza a fiók áttekintéséhez</button><span>Hirdetés és vállalkozás szerkesztése</span></div><header class="sm-head">`);
  };

  form.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action^='ad-']");
    if (!button || !form.contains(button)) return;
    const action = button.dataset.action;
    if (action === "ad-back") {
      form.__adView = "overview";
      form.__adModule = "";
      form.render();
    } else if (action === "ad-edit") {
      const destination = button.dataset.href;
      form.__adView = "editor";
      form.__adModule = "";
      form.state.step = destination === "music" ? 3 : Number(destination || button.dataset.step || 3);
      form.state.error = "";
      form.render();
      if (destination === "music") requestAnimationFrame(() => document.getElementById("zene")?.scrollIntoView({ block: "start" }));
    } else if (action === "ad-media") {
      form.__adView = "overview";
      form.__adOpenDetails = true;
      form.render();
      requestAnimationFrame(() => document.getElementById("letoltes")?.scrollIntoView({ block: "start" }));
    } else if (action === "ad-print") {
      window.open("print/latvanyterv.html#doors", "_blank", "noopener");
    } else if (action === "ad-profile") {
      window.open("../mester-megjelenes-20261015/adatlap.html", "_blank", "noopener");
    } else if (action === "ad-module") {
      const key = button.dataset.href || "";
      const labels = { sos: "SOS szolgálat", ads: "Saját B2B hirdetések", shop: "Online webshop", rental: "Eszköz- és gépbérlés", brigades: "Mestercsapat és brigádok", work: "Munkabörze", support: "Partnerség és kapcsolat" };
      form.__adModule = labels[key] || "Fiókeszköz";
      form.__adModuleKey = key;
      form.render();
      requestAnimationFrame(() => document.getElementById("ad-module-message")?.scrollIntoView({ block: "center", behavior: "smooth" }));
    } else if (action === "ad-security") {
      form.__adModule = "Fiók és biztonság";
      form.__adModuleKey = "security";
      form.render();
      requestAnimationFrame(() => document.getElementById("ad-module-message")?.scrollIntoView({ block: "center", behavior: "smooth" }));
    } else if (action === "ad-dismiss") {
      form.__adModule = "";
      form.render();
    } else if (action === "ad-logout") {
      form.__adModule = "Kijelentkezés";
      form.__adModuleKey = "security";
      form.render();
      requestAnimationFrame(() => document.getElementById("ad-module-message")?.scrollIntoView({ block: "center", behavior: "smooth" }));
    }
  });

  form.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="edit-step"]')) form.__adView = "editor";
  }, true);

  document.addEventListener("click", (event) => {
    const reviewStep = event.target.closest("[data-review-step]");
    if (reviewStep) {
      form.__adView = "editor";
      form.state.step = Number(reviewStep.dataset.reviewStep);
      requestAnimationFrame(() => form.render());
    }
    if (event.target.closest("#show-account")) {
      form.__adView = "overview";
      requestAnimationFrame(() => form.render());
    }
  });

  window.addEventListener("hashchange", () => {
    if (["#zene", "#videominta", "#hirdetes"].includes(location.hash)) {
      form.__adView = "editor";
      form.state.step = 3;
      form.render();
    } else if (location.hash === "#nyomtatas" || location.hash === "#letoltes") {
      form.__adView = "overview";
      form.__adOpenDetails = true;
      form.render();
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" }));
    }
  });

  form.render();
  if (["#letoltes", "#nyomtatas"].includes(location.hash)) {
    requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" }));
  }
})();
