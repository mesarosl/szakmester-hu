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
      <span class="ad-tile-icon" aria-hidden="true">${icon}</span>
      <div class="ad-tile-copy"><h3>${title}</h3><p>${copy}</p>${note ? `<small>${note}</small>` : ""}</div>
      <button class="ad-tile-action" type="button" data-action="${action}"${href ? ` data-href="${esc(href)}"` : ""}>${label}<span aria-hidden="true">↗</span></button>
    </article>`;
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
            ${featureCard({ icon: "01", title: "Nyilvános szakember-adatlap", copy: `${esc(listing.displayName || business.companyName || "Vállalkozás neve")} · ${esc(listing.city || business.city || "Település nincs megadva")}`, action: "ad-profile", label: "Előnézet" })}
            ${featureCard({ icon: "02", title: "Hirdetés és munkaterületek", copy: "Szakmák, országok, nyelvek, elérhetőségek és nyitvatartás.", action: "ad-edit", label: "Szerkesztés", note: "A teljes eredeti űrlap megmarad." })}
            ${featureCard({ icon: "03", title: "Saját vállalkozás és számlázás", copy: `${esc(business.companyName || "Vállalkozási adatok")} · privát adatok`, action: "ad-edit", label: "Adatok megtekintése", note: "Csak a mintaadatok láthatók." , href: "1" })}
            ${featureCard({ icon: "04", title: "Csomag és érvényesség", copy: esc(name), action: "ad-edit", label: "Csomag áttekintése", note: `${esc(dateRange)} · ${esc(cap)}`, href: "2" })}
            ${featureCard({ icon: "05", title: "Logó, referenciafotók és videó", copy: "Médiák és videó-hozzájárulások beállítása.", action: "ad-edit", label: "Médiák kezelése", href: "4" })}
            ${featureCard({ icon: "06", title: "SOS szolgálat beállításai", copy: "Sürgősségi elérhetőség és vállalási beállítások.", action: "ad-module", label: "Előnézet megnyitása", note: approved ? moduleHint : "Jóváhagyás után érhető el.", locked: limited, href: "sos" })}
          </div>
        </section>

        <section class="ad-section" id="eszkozok" aria-labelledby="ad-tools-title">
          <div class="ad-section-heading"><div><p class="ad-eyebrow">02 / Láthatóság és növekedés</p><h2 id="ad-tools-title">Több munka. Jobb megjelenés.</h2></div>
            <p>Hirdessen, mutassa meg a munkáját, és készítsen saját nyomtatványokat.</p></div>
          <div class="ad-grid ad-grid--tools">
            ${featureCard({ icon: "07", title: "Saját videó és mintavideó", copy: "A saját anyagok beállítása mellett 40 mp-es kitalált bemutató is megtekinthető.", action: "ad-edit", label: "Zene és minta", href: "music" })}
            ${featureCard({ icon: "08", title: "Videó letöltése és megosztása", copy: "Helyi mintafájl készítése, letöltés vagy megosztás — nem saját ügyfélvideó.", action: "ad-media", label: "Videóeszközök", note: "Csak ebben a böngészőben készülő kitalált minta." })}
            ${featureCard({ icon: "09", title: "QR-kódos táblák és nyomtatás", copy: "Ajtótábla, névjegykártya, A4–A5 naptár és további minták.", action: "ad-print", label: "Nyomtatási galéria" })}
            ${featureCard({ icon: "10", title: "Saját B2B hirdetések", copy: approved ? `${plan?.ownAds || 0} hirdetési hely a jóváhagyott csomag szerint.` : "A keret a csomag jóváhagyása után aktiválódik.", action: "ad-module", label: "Hirdetések előnézete", note: approved ? moduleHint : "Jelenleg zárolt.", locked: limited || !plan?.ownAds, href: "ads" })}
            ${featureCard({ icon: "11", title: "Online webshop", copy: approved && plan?.shop ? `${plan.shop} termékhely a jóváhagyott csomag szerint.` : "Csomagfeltétel: Maximalista.", action: "ad-module", label: "Webshop előnézete", note: approved && plan?.shop ? moduleHint : "Maximalista csomaghoz kötött.", locked: limited || !plan?.shop, href: "shop" })}
            ${featureCard({ icon: "12", title: "Eszköz- és gépbérlés", copy: "Saját gépek és eszközök bérbeadása.", action: "ad-module", label: "Bérbeadás előnézete", note: approved && plan?.rentals ? moduleHint : "Maximalista csomaghoz kötött.", locked: limited || !plan?.rentals, href: "rental" })}
          </div>
        </section>

        <section class="ad-section ad-section--compact" aria-labelledby="ad-community-title">
          <div class="ad-section-heading"><div><p class="ad-eyebrow">03 / Kapcsolódás</p><h2 id="ad-community-title">Munkatársak és segítség</h2></div>
            <p>Új lehetőségek a szakmai közösségben.</p></div>
          <div class="ad-grid ad-grid--short">
            ${featureCard({ icon: "13", title: "Mestercsapat és brigádok", copy: "Saját csapat létrehozása, közös munkavégzés.", action: "ad-module", label: "Brigádok előnézete", note: moduleHint, locked: limited, href: "brigades" })}
            ${featureCard({ icon: "14", title: "Munkabörze", copy: "Szakmai feladatok és munkalehetőségek.", action: "ad-module", label: "Munkabörze előnézete", note: moduleHint, href: "work" })}
            ${featureCard({ icon: "15", title: "Partnerségek és kapcsolat", copy: "Együttműködés, ügyféltámogatás, kapcsolatfelvétel.", action: "ad-module", label: "Kapcsolat előnézete", note: moduleHint, href: "support" })}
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
        <section class="ad-print-shortcut" id="nyomtatas">
          <div><p class="ad-eyebrow">Műhely · nyomtatás</p><h2>Kézzelfogható megjelenés</h2>
            <p>Ajtótábla, névjegykártya és A4–A5 naptár látványtervei egy helyen. A minták QR-kódjai nem hivatalosak.</p></div>
          <a href="print/latvanyterv.html#doors" target="_blank" rel="noopener">Nyomtatási galéria <span aria-hidden="true">↗</span></a>
        </section>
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
