/* Visitor-only I-Box, adapted from the owner's supplied example. No network chat or logs. */
(() => {
  "use strict";
  if (document.getElementById("szakmester-ibox")) return;
  const source = document.currentScript;
  if (!source?.src) return;
  const base = new URL("../", source.src);
  if (!/(^|\.)szakmester\.hu$/i.test(location.hostname) && base.pathname !== "/szakmester/") return;
  if (/^\/(?:admin|moderator|private|account)(?:\/|$)/i.test(location.pathname)) return;
  const key = "szakmester-ibox-closed";
  const host = document.createElement("aside");
  host.id = "szakmester-ibox";
  host.hidden = true;
  host.setAttribute("aria-label", "Illés bátyja és Anna néne weboldali segítő");
  const root = host.attachShadow({ mode: "open" });
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("css/hu-ibox.css?v=4", base).href;
  root.append(css);
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const panel = make("section", null, "i-box");
  panel.id = "i-box";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "ibox-title");
  const top = make("header", null, "box-header");
  const title = make("h2", "Illés bátyja és Anna néne");
  title.id = "ibox-title";
  const close = make("button", "×", "close-btn");
  close.type = "button";
  close.setAttribute("aria-label", "Segítőablak bezárása");
  const minimize = make("button", "−", "minimize-btn");
  minimize.type = "button";
  minimize.setAttribute("aria-label", "Segítőablak kicsinyítése");
  const controls = make("div", null, "window-controls");
  controls.append(minimize, close);
  top.append(title, controls);
  const figures = make("div", null, "characters");
  const portraits = {};
  for (const [id, name, file] of [
    ["illes", "Illés bátyja", "illes-batyja-szakmester-segito.svg"],
    ["anna", "Anna néne", "anna-nene-szakmester-segito.svg"]
  ]) {
    const wrapper = make("div", null, "character");
    const image = make("img", null, "character-image");
    image.id = "img-" + id;
    image.src = new URL("media/ibox/" + file, base).href;
    image.alt = name + " fekete-fehér rajzfigurája";
    image.width = 88;
    image.height = 68;
    image.decoding = "async";
    portraits[id] = image;
    wrapper.append(image, make("span", name, "character-name"));
    figures.append(wrapper);
  }
  const note = make("p", "Kulcsszavas weboldali segítő · nem élő ügyfélszolgálat", "helper-note");
  const messages = make("div", null, "chat-area");
  messages.id = "chat-messages";
  messages.setAttribute("role", "log");
  messages.setAttribute("aria-live", "polite");
  messages.setAttribute("aria-relevant", "additions");
  const quick = make("div", null, "quick-actions");
  const form = make("form", null, "input-area");
  const input = make("input");
  input.id = "user-input";
  input.type = "text";
  input.placeholder = "Írja ide a kérdését…";
  input.maxLength = 600;
  input.autocomplete = "off";
  input.setAttribute("aria-label", "Kérdés a weboldal használatáról");
  const send = make("button", "Küldés");
  send.id = "send-btn";
  send.type = "submit";
  form.append(input, send);
  const privacy = make("p", "A beszélgetés csak ebben a böngészőlapon él. Jelszót vagy személyes adatot ne írjon ide.", "privacy-note");
  panel.append(top, figures, note, messages, quick, form, privacy);
  const launcher = make("button", "A", "launcher");
  launcher.id = "i-box-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Illés bátyja és Anna néne segítőablak megnyitása");
  launcher.setAttribute("aria-controls", panel.id);
  root.append(panel, launcher);
  document.body.append(host);
  let closed = true;
  let dismissed = false;
  let autoOpenTimer;
  try { dismissed = sessionStorage.getItem(key) === "1"; } catch { /* Storage is optional. */ }
  function visibility(next, focus = false, remember = true) {
    clearTimeout(autoOpenTimer);
    closed = next;
    panel.hidden = closed;
    launcher.hidden = !closed;
    host.toggleAttribute("data-closed", closed);
    launcher.setAttribute("aria-expanded", String(!closed));
    if (remember) {
      try { sessionStorage.setItem(key, closed ? "1" : "0"); } catch { /* No messages are persisted. */ }
    }
    if (focus) (closed ? launcher : input).focus();
  }
  visibility(true, false, false);
  close.addEventListener("click", () => visibility(true, true));
  minimize.addEventListener("click", () => visibility(true, true));
  launcher.addEventListener("click", () => visibility(false, true));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || closed) return;
    // Do not consume Escape intended for the site's existing modal dialogs.
    if (document.querySelector("dialog[open], [role='dialog'][data-state='open']")) return;
    visibility(true, host.contains(document.activeElement));
  });
  const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function route(label, fallback) {
    const anchor = [...document.querySelectorAll("header a[href], nav a[href]")].find(a => normalize(a.textContent).includes(normalize(label)));
    if (anchor) {
      const url = new URL(anchor.getAttribute("href"), location.href);
      if (url.origin === location.origin && ["http:", "https:"].includes(url.protocol)) return url.href;
    }
    return new URL(fallback, base).href;
  }
  const rules = [
    { keys: ["regisztr", "fiok", "belep"], who: "illes", label: "Regisztráció", path: "regisztracio",
      text: "Adjon az Isten jó napot! A fejléc Regisztráció menüjében választhatja ki a megfelelő szerepkört. Ha már van fiókja, a Belépés menüpontot használja. A nyilvános adatlap és hirdetés megjelenése jóváhagyáshoz, illetve az adott csomag feltételeihez kötött." },
    { keys: ["berles", "kolcson", "berel", "gepet"], who: "anna", label: "Online piac és bérlés", path: "webshop",
      text: "Békességes jó napot kívánok! Gépet az Online piac és bérlés menüpontban kereshet. Az elérhetőséget, díjat, kauciót, átadást és használati feltételeket a bérbeadóval egyeztesse; az érdeklődés még nem visszaigazolt foglalás." },
    { keys: ["webshop", "bolt", "vasar", "piacter", "szerszam"], who: "illes", label: "Online piac és bérlés", path: "webshop",
      text: "A boltunkat keresi? Az Online piac és bérlés menüpontban nézheti meg az aktuális ajánlatokat. Vásárlás előtt az eladót, a termék állapotát, a teljes árat és a szállítás feltételeit is ellenőrizze." },
    { keys: ["allast", "allasker", "allashird", "munkat keres", "munkakeres", "turizmus", "allasborze"], who: "anna", label: "Állásbörze", path: "munkat-keresok",
      text: "Az Állásbörzén az aktuális munkáltatói ajánlatokat és a munkakeresés lehetőségeit érdemes megnézni. A tapasztalat, nyelvtudás és vállalt helyszín pontos megadása segíti az egyeztetést. A hirdetés nem garantál elhelyezkedést." },
    { keys: ["munkaborze", "megbizas", "munkafeladat", "munkat ad", "munkafeladas"], who: "illes", label: "Munkabörze",
      path: "munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
      text: "A Munkabörze a javítási, szerelési és más szakmai feladatokhoz való. A helyszínt és a feladatot pontosan írja le; a munka részleteiről és az árról a felek egyeztetnek. Ez nem ugyanaz, mint a munkaviszonyra szóló álláshirdetés." },
    { keys: ["mester", "szakember", "szaki", "vizszerel", "villanyszerel", "burkolo", "acs", "teto"], who: "illes", label: "Szakmesterek",
      path: "szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",
      text: "No, szakembert keres? A Szakmesterek menüpontban a szakma és a helyszín alapján kereshet. A hirdető adatlapján a közzétett referenciákat és az általa engedélyezett elérhetőségeket találja." },
    { keys: ["tipp", "trukk", "hirek", "cikk", "teli", "szelved"], who: "anna", label: "Tippek és trükkök", path: "tippek-trukkok",
      text: "A Tippek és trükkök közös gyűjtőjében a napi tanácsokat és a közzétett híreket is megtalálja. A cikkek teljes leírással nyithatók meg; a téli autózásról is készült külön útmutató." },
    { keys: ["telefon", "elerhetoseg", "kapcsolat", "email"], who: "anna", label: "Kapcsolat", path: "kontakt",
      text: "A Kapcsolat oldalon érheti el a Szakmester csapatát. A hirdetők adatlapján csak az általuk nyilvánosságra engedett kapcsolati adatok jelennek meg; privát adatot ez a segítő nem ad ki." },
    { keys: ["koszon", "szia", "jo napot", "hello", "udvoz"], who: "anna",
      text: "Adjon az Isten szerencsés jó napot! Illés bátyjával a portán segítünk eligazodni. Kérdezzen a regisztrációról, szakemberkeresésről, munkalehetőségekről, a piactérről vagy a gépbérlésről." }
  ];
  // BEGIN CONTEXT SEARCH: pure sentence scoring, also exercised by Node tests.
  function bestContextAnswer(question, articles) {
    const norm = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const ignored = new Set(["hogyan", "milyen", "mennyi", "mennyibe", "mikor", "miert", "hogy", "hogyha", "vagy", "van", "vannak", "volt", "lesz", "egy", "ezt", "azt", "ennek", "annak", "amit", "ami", "hol", "mit", "meg", "nem", "igen", "szeretnek", "kerem", "lehet"]);
    const words = [...new Set(norm(question).split(/[^\p{L}\p{N}]+/u))]
      .filter(word => word.length > 2 && !ignored.has(word));
    if (!words.length) return null;
    let best = null;
    let highest = 0;
    for (const article of articles) {
      for (const sentence of article.text.match(/[^.!?]+(?:[.!?]+|$)/gu) || []) {
        const plain = norm(sentence);
        let score = 0;
        for (const word of words) {
          if (plain.includes(word.slice(0, 5))) score += 2;
        }
        if (score > highest) {
          highest = score;
          best = { ...article, text: sentence.trim() };
        }
      }
    }
    return highest >= 2 ? best : null;
  }
  // END CONTEXT SEARCH
  let animationTimer;
  const resetFigures = () => Object.values(portraits).forEach(image => {
    image.className = "character-image";
  });
  function animateFigures(active, state) {
    clearTimeout(animationTimer);
    resetFigures();
    if (active) {
      portraits[active].classList.add(state);
      portraits[active === "illes" ? "anna" : "illes"].classList.add("state-figyel");
    } else {
      Object.values(portraits).forEach(image => image.classList.add(state));
    }
    animationTimer = setTimeout(resetFigures, state === "state-fulel" ? 800 : 4000);
  }
  input.addEventListener("input", () => animateFigures(null, "state-fulel"));
  function message(text, type, rule) {
    const line = make("div", null, "msg " + type);
    if (type === "bot") line.append(make("strong", (rule?.who === "illes" ? "Illés bátyja" : "Anna néne") + ": "));
    line.append(document.createTextNode(text));
    if (rule?.label) {
      const link = make("a", rule.label + " megnyitása");
      link.href = route(rule.label, rule.path);
      // Keep the destination usable on small screens, including hash navigation.
      link.addEventListener("click", () => visibility(true));
      line.append(link);
    }
    messages.append(line);
    while (messages.children.length > 41) messages.firstElementChild.remove();
    messages.scrollTop = messages.scrollHeight;
  }
  function ask(raw) {
    const text = raw.trim().slice(0, 600);
    if (!text) return;
    message(text, "user");
    input.value = "";
    const normalized = normalize(text);
    // Keep explicit answers first; otherwise rank sentences from the same
    // public, curated knowledge. Never scrape private/account page contents.
    const rule = rules.find(r => r.keys.some(k => normalized.includes(k)))
      || bestContextAnswer(text, rules.filter(r => r.label));
    animateFigures(rule?.who || null, rule ? "state-beszel" : "state-nemtudja");
    message(rule?.text || "Erről nem találok biztos tájékoztatást. Próbálja meg más szavakkal, vagy keresse a Kapcsolat oldalt. Ez a segítő csak a weboldal használatában ad előre összeállított tájékoztatást.", "bot",
      rule || { who: "anna", label: "Kapcsolat", path: "kontakt" });
  }
  form.addEventListener("submit", event => { event.preventDefault(); ask(input.value); });
  for (const text of ["Regisztráció", "Munkát keresek", "Gépbérlés"]) {
    const button = make("button", text);
    button.type = "button";
    button.addEventListener("click", () => ask(text));
    quick.append(button);
  }
  message("Adjon az Isten szerencsés jó napot! Illés bátyjával tanulmányozzuk a portát. Miben segíthetünk?", "bot", { who: "anna" });
  css.addEventListener("load", () => {
    host.hidden = false;
    // Initially show only the A mark; never reopen a dismissed window.
    if (!dismissed) autoOpenTimer = setTimeout(() => visibility(false, false, false), 3000);
  });
  css.addEventListener("error", () => { host.remove(); console.warn("A Szakmester segítő stílusa nem tölthető be."); });
})();
