(() => {
  "use strict";
  if (window.__szakmesterMuseHelperLoaded) return;
  window.__szakmesterMuseHelperLoaded = true;

  const scriptEl = document.currentScript || document.querySelector('script[data-muse-context]');
  const context = (scriptEl && scriptEl.dataset.museContext) || detectContext();

  function detectContext() {
    const p = location.pathname.toLowerCase();
    if (p.includes("mester-adatlap")) return "master-profile";
    if (p.includes("munka-feladas")) return "job-post";
    if (p.includes("munkakereso")) return "worker-profile";
    if (p.includes("master-suite") || p.includes("premium-shop")) return "webshop";
    return "registration";
  }

  const TITLES = {
    "registration": "Muse segítség · Regisztráció és fiók",
    "master-profile": "Muse segítség · Mesterprofil, kategóriák és csomag",
    "job-post": "Muse segítség · Munkafeladás",
    "worker-profile": "Muse segítség · Álláskereső profil és fordítás",
    "webshop": "Muse segítség · Webshop / gépbérlés adatlap",
  };

  const LANG_TEMPLATES = {
    HU: (role, city, exp) => `Tapasztalt ${role} szakemberként megbízható, precíz munkát vállalok${city ? " " + city + " környékén" : ""}. ${exp || "Rugalmas időbeosztással, pontos határidőkkel és igényes kivitelezéssel állok rendelkezésre."}`,
    DE: (role, city, exp) => `Als zuverlässiger Fachmann im Bereich ${role} biete ich sorgfältige und termingerechte Arbeit${city ? " im Raum " + city : ""} an. ${exp || "Flexible Terminvereinbarung, saubere Ausführung und direkte Abstimmung."}`,
    AT: (role, city, exp) => `Als verlässlicher Facharbeiter im Bereich ${role} übernehme ich genaue und pünktliche Aufträge${city ? " in und um " + city : ""}. ${exp || "Handschlagqualität, flexible Zeiten und saubere Arbeit."}`,
    RO: (role, city, exp) => `Ca specialist cu experiență în domeniul ${role}, ofer lucrări curate, corecte și la timp${city ? " în zona " + city : ""}. ${exp || "Disponibilitate flexibilă și comunicare directă."}`,
    PL: (role, city, exp) => `Jako doświadczony fachowiec w branży ${role} wykonuję solidne i terminowe prace${city ? " w okolicy " + city : ""}. ${exp || "Elastyczne terminy i dokładne wykonanie."}`,
    NL: (role, city, exp) => `Als ervaren vakman op het gebied van ${role} lever ik betrouwbaar en netjes werk${city ? " in de regio " + city : ""}. ${exp || "Flexibele planning en duidelijke afspraken."}`,
    HR: (role, city, exp) => `Kao iskusan majstor za ${role} nudim pouzdan, uredan i pravovremen rad${city ? " na području " + city : ""}. ${exp || "Fleksibilni termini i direktan dogovor."}`,
    RS: (role, city, exp) => `Kao iskusan majstor za ${role} nudim pouzdan, precizan i uredan rad${city ? " na području " + city : ""}. ${exp || "Fleksibilni termini i direktan dogovor."}`,
    SI: (role, city, exp) => `Kot izkušen mojster za ${role} zagotavljam zanesljivo, natančno in pravočasno delo${city ? " na območju " + city : ""}. ${exp || "Prilagodljivi termini in jasen dogovor."}`,
    IT: (role, city, exp) => `Come professionista esperto nel settore ${role}, offro lavori precisi, puliti e puntuali${city ? " nella zona di " + city : ""}. ${exp || "Disponibilità flessibile e accordo diretto."}`,
  };

  function firstValue(selectors) {
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && typeof el.value === "string" && el.value.trim()) return el.value.trim();
    }
    return "";
  }

  function findTargetField(preferredSelectors) {
    for (const sel of preferredSelectors) {
      const el = document.querySelector(sel);
      if (el && !el.disabled && !el.readOnly && el.offsetParent !== null) return el;
    }
    for (const sel of preferredSelectors) {
      const el = document.querySelector(sel);
      if (el && !el.disabled && !el.readOnly) return el;
    }
    return null;
  }

  function insertIntoField(el, text) {
    if (!el) return false;
    el.focus();
    el.value = text;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function buildSuggestion(mode, targetLang) {
    const name = firstValue(['input[name*="company"]', 'input[name*="displayName"]', 'input[name*="title"]', 'input[name*="name"]', 'input[data-model*="displayName"]']);
    const city = firstValue(['input[name*="city"]', 'input[name*="settlement"]', 'input[data-model*="city"]']);
    const category = firstValue(['select[name*="category"] option:checked', 'input[name*="profession"]', 'input[name*="category"]']);

    if (mode === "master-bio" || (context === "master-profile" && mode === "default")) {
      return `${name ? name + " – " : ""}Megbízható, többéves tapasztalattal rendelkező szakemberként precíz és határidőre elvégzett munkát vállalok${city ? " " + city + " és 60 km-es körzetében" : ""}. Ingyenes előzetes egyeztetéssel, átlátható árazással és garanciával várom megkeresését.`;
    }
    if (mode === "master-plan") {
      return "Csomagválasztási útmutató:\n• Minimalista: legfeljebb 3 szakmakategória (Magyarország).\n• Profi: legfeljebb 6 szakmakategória (+3 további ország).\n• Maximalista: legfeljebb 12 szakmakategória (minden elérhető ország).\nHa a jelenlegi csomag kereténél több kategóriát szeretne bejelölni, a rendszer jelzi: „Ez másik csomagot igényel”, és választhat csomagváltást vagy maradhat a jelenleginél.";
    }
    if (mode === "job-desc" || (context === "job-post" && mode === "default")) {
      return `Elvégzendő munka rövid leírása${city ? " (" + city + ")" : ""}:\n• Feladat tárgya: ${name || "[pl. villanyszerelés / fürdőszoba burkolás / tetőjavítás]"}\n• Tervezett kezdés: egyeztetés szerint\n• Anyagbiztosítás: megbeszélés alapján\n• Kérés a szakemberhez: kérem, küldjön irányárat és lehetséges kezdési időpontot.`;
    }
    if (mode === "worker-translate" || context === "worker-profile") {
      const lang = LANG_TEMPLATES[targetLang] ? targetLang : "HU";
      const currentBio = firstValue(['textarea[name*="bio"]', 'textarea[name*="description"]', 'textarea[name*="intro"]', 'textarea']);
      const roleText = category || name || "szakmunka / karbantartás";
      return LANG_TEMPLATES[lang](roleText, city, currentBio && lang === "HU" ? currentBio : "");
    }
    if (mode === "webshop-desc" || context === "webshop") {
      return `Termék / gép megnevezése: ${name || "[Terméknév]"}\n• Színek: [pl. antracit, fehér, narancs]\n• Méretek: [pl. 120 × 60 × 45 cm / S–XXL]\n• Csomagolás: gyári, sérülésmentes csomagolásban\n• Szállítás és átvétel: futárszolgálattal (2–4 munkanap) vagy személyes átvétellel${city ? " (" + city + ")" : ""}.`;
    }
    return "Regisztrációs útmutató:\n1. Válassza ki a megfelelő szerepkört (Szakember / Cég, Megrendelő vagy Munkakereső).\n2. Adja meg valós e-mail-címét és fogadja el az adatvédelmi tájékoztatót.\n3. A megerősítő levél után a profiljában tudja kiválasztani a szakmakategóriákat (Minimalista: max. 3, Profi: max. 6, Maximalista: max. 12).";
  }

  function mount() {
    if (!document.body || document.getElementById("muse-helper-fab")) return;

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "muse-helper-fab";
    fab.className = "muse-helper-fab";
    fab.setAttribute("aria-controls", "muse-helper-panel");
    fab.setAttribute("aria-expanded", "false");
    fab.textContent = "Muse segítség";

    const panel = document.createElement("aside");
    panel.id = "muse-helper-panel";
    panel.className = "muse-helper-panel";
    panel.setAttribute("aria-label", TITLES[context] || "Muse segítség");
    panel.hidden = true;

    const head = document.createElement("div");
    head.className = "muse-helper-head";
    const title = document.createElement("h2");
    title.className = "muse-helper-title";
    title.textContent = TITLES[context] || "Muse segítség";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "muse-helper-close";
    closeBtn.textContent = "Bezárás";
    head.append(title, closeBtn);

    const body = document.createElement("div");
    body.className = "muse-helper-body";

    const note = document.createElement("p");
    note.className = "muse-helper-note";
    note.textContent = "A Muse a kitöltött mezők alapján ad javaslatot. Soha nem küld be és nem tesz közzé semmit az Ön jóváhagyása nélkül.";

    const actions = document.createElement("div");
    actions.className = "muse-helper-actions";

    const output = document.createElement("textarea");
    output.className = "muse-helper-output";
    output.setAttribute("aria-label", "Muse javaslat szövege");

    const status = document.createElement("p");
    status.className = "muse-helper-status";
    status.setAttribute("role", "status");

    let langSelect = null;
    if (context === "worker-profile") {
      langSelect = document.createElement("select");
      langSelect.className = "muse-helper-select";
      langSelect.setAttribute("aria-label", "Célország nyelve");
      [
        ["HU", "Magyar (HU)"], ["DE", "Német – Németország (DE)"], ["AT", "Német – Ausztria (AT)"],
        ["RO", "Román (RO)"], ["PL", "Lengyel (PL)"], ["NL", "Holland (NL)"],
        ["HR", "Horvát (HR)"], ["RS", "Szerb (RS)"], ["SI", "Szlovén (SI)"], ["IT", "Olasz (IT)"]
      ].forEach(([code, label]) => {
        const opt = document.createElement("option");
        opt.value = code;
        opt.textContent = label;
        langSelect.append(opt);
      });
      langSelect.addEventListener("change", () => {
        output.value = buildSuggestion("worker-translate", langSelect.value);
        status.textContent = "Fordítási javaslat frissítve a választott nyelvre.";
      });
    }

    const buttonDefs = context === "master-profile" ? [
      ["Bemutatkozás javaslat", "master-bio"],
      ["Csomag- és kategóriakeret", "master-plan"],
    ] : context === "job-post" ? [
      ["Munkaleírás minta", "job-desc"],
    ] : context === "worker-profile" ? [
      ["Szöveg generálása / fordítása", "worker-translate"],
    ] : context === "webshop" ? [
      ["Termékadatlap javaslat", "webshop-desc"],
    ] : [
      ["Regisztrációs útmutató", "default"],
      ["Bemutatkozás minta", "master-bio"],
      ["Csomagkeretek", "master-plan"],
    ];

    buttonDefs.forEach(([label, mode]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "muse-helper-btn";
      btn.textContent = label;
      btn.addEventListener("click", () => {
        output.value = buildSuggestion(mode, langSelect ? langSelect.value : "HU");
        status.textContent = "Javaslat elkészült. Átírhatja, vagy egy kattintással beillesztheti.";
      });
      actions.append(btn);
    });

    const footerActions = document.createElement("div");
    footerActions.className = "muse-helper-actions";
    const insertBtn = document.createElement("button");
    insertBtn.type = "button";
    insertBtn.className = "muse-helper-btn muse-helper-btn--primary";
    insertBtn.textContent = "Beillesztés a mezőbe";
    insertBtn.addEventListener("click", () => {
      const target = findTargetField([
        'textarea[data-model*="shortBio"]',
        'textarea[data-model*="longBio"]',
        'textarea[name*="description"]',
        'textarea[name*="bio"]',
        'textarea[name*="intro"]',
        'textarea',
      ]);
      if (insertIntoField(target, output.value)) {
        status.textContent = "Beillesztve az űrlap szövegmezőjébe (még nincs beküldve).";
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(output.value).then(() => {
          status.textContent = "Ezen a lépésen nincs szövegmező — a javaslatot a vágólapra másoltam.";
        }).catch(() => {
          status.textContent = "Jelölje ki és másolja ki a fenti javaslatot a kívánt mezőbe.";
        });
      } else {
        status.textContent = "Jelölje ki és másolja ki a fenti javaslatot a kívánt mezőbe.";
      }
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "muse-helper-btn";
    copyBtn.textContent = "Másolás";
    copyBtn.addEventListener("click", () => {
      output.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(output.value).then(() => {
          status.textContent = "A javaslat a vágólapra másolva.";
        }).catch(() => {});
      }
    });
    footerActions.append(insertBtn, copyBtn);

    body.append(note, actions);
    if (langSelect) body.append(langSelect);
    body.append(output, footerActions, status);
    panel.append(head, body);

    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !output.value) {
        output.value = buildSuggestion("default", langSelect ? langSelect.value : "HU");
      }
    }

    fab.addEventListener("click", () => setOpen(panel.hidden));
    closeBtn.addEventListener("click", () => setOpen(false));

    document.body.append(fab, panel);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
