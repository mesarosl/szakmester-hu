/* HU helper: approved knowledge; private last-100 question review; external AI only with consent. */
(() => {
  "use strict";
  if (document.getElementById("szakmester-ibox")) return;
  const source = document.currentScript;
  if (!source?.src) return;
  const base = new URL("../", source.src);
  if (!/(^|\.)szakmester\.hu$/i.test(location.hostname) && base.pathname !== "/szakmester/") return;
  if (/^\/(?:admin|moderator|private|account)(?:\/|$)/i.test(location.pathname)) return;
  const styleKey = "szakmester-ibox-style";
  const host = document.createElement("aside");
  host.id = "szakmester-ibox";
  host.hidden = true;
  host.setAttribute("aria-label", "Szakmester.hu weboldali segítő");
  const root = host.attachShadow({ mode: "open" });
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("css/hu-ibox.css?v=hu-helper-native-hu-quiet-20261104", base).href;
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
  const title = make("h2", "Max és Lea · virtuális segítők");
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
  let characterStyle = "modern";
  try {
    if (localStorage.getItem(styleKey) === "folk") characterStyle = "folk";
  } catch { /* Style preference is optional. */ }
  const figures = make("div", null, "characters");
  const portrait = make("img", null, "character-image");
  portrait.id = "helper-portrait";
  portrait.width = 260;
  portrait.height = 112;
  portrait.decoding = "async";
  portrait.alt = "Max és Lea, a Szakmester.hu fiatal virtuális segítőpárja";
  const figureCaption = make("span", "Max és Lea · virtuális segítők", "character-name");
  figures.append(portrait, figureCaption);
  const characterTools = make("div", null, "character-tools");
  const styleLabel = make("span", "Válasszon segítőpárt", "style-label");
  const styleChoices = make("div", null, "style-choices");
  styleChoices.setAttribute("role", "group");
  styleChoices.setAttribute("aria-label", "Válasszon segítőpárt");
  const styleButtons = {};
  for (const [id, text] of [["modern", "Max és Lea · Fiatalok"], ["folk", "Illés és Anna · Idősebbek"]]) {
    const button = make("button", text);
    button.type = "button";
    button.dataset.style = id;
    styleButtons[id] = button;
    styleChoices.append(button);
  }
  const motionButton = make("button", "Mozgás kikapcsolása", "motion-toggle");
  motionButton.type = "button";
  motionButton.setAttribute("aria-pressed", "true");
  const motionTools = make("div", null, "motion-tools");
  motionTools.append(motionButton);
  characterTools.append(styleLabel, styleChoices, motionTools);
  const note = make("p", "Jóváhagyott weboldali tudás · nem élő ügyfélszolgálat", "helper-note");
  const aiChoice = make("label", null, "ai-choice");
  aiChoice.hidden = true;
  const aiConsent = make("input");
  aiConsent.type = "checkbox";
  aiChoice.append(aiConsent, document.createTextNode("Külső AI engedélyezése (Groq)"));
  aiChoice.title = "Bekapcsolva a kérdését a Groq feldolgozhatja.";
  const aiStatus = make("p", "", "ai-status");
  aiStatus.setAttribute("role", "status");
  aiStatus.hidden = true;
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
  const socialControls = make("div", null, "social-controls");
  const soundButton = make("button", "Hang bekapcsolása");
  soundButton.type = "button";
  soundButton.disabled = true;
  soundButton.title = "A kiválasztott segítőpár hangjának be- vagy kikapcsolása";
  const soundPreviewButton = make("button", "Hangpróba", "sound-preview");
  soundPreviewButton.type = "button";
  soundPreviewButton.title = "A kiválasztott segítőpár hangjának kipróbálása";
  soundPreviewButton.setAttribute("aria-label", "Hangpróba a kiválasztott segítőpárral");
  const socialStatus = make("span", "", "social-status");
  socialStatus.setAttribute("role", "status");
  socialStatus.setAttribute("aria-live", "polite");
  socialStatus.hidden = true;
  socialControls.append(soundButton, soundPreviewButton, socialStatus);
  const privacy = make("p", "Az elküldött kérdést és a megjelenített választ a főadmin a segítő javításához tárolja: utolsó 100 kérdés és gyakorisági összesítés. Ne írjon nevet, e-mailt, telefonszámot, pontos címet, jelszót vagy bizalmas adatot. A város megadása önkéntes.", "privacy-note");
  panel.append(top, figures, characterTools, note, aiChoice, messages, quick, form, aiStatus, socialControls, privacy);
  const launcher = make("button", null, "launcher");
  const launcherMark = make("img", null, "launcher-mark");
  launcherMark.src = new URL("media/ibox/szakmester-magyarorszag-ai-fenygyuru.webp?v=hu-helper-sound-scenes-20261103", base).href;
  launcherMark.alt = "";
  launcherMark.setAttribute("aria-hidden", "true");
  const launcherLabel = make("span", "Segítő megnyitása", "launcher-label");
  launcher.append(launcherMark, launcherLabel);
  launcher.id = "i-box-launcher";
  launcher.type = "button";
  launcher.title = "Segítő megnyitása rövid hanggal";
  launcher.setAttribute("aria-label", "Szakmester.hu segítőablak megnyitása rövid hanggal");
  launcher.setAttribute("aria-controls", panel.id);
  root.append(panel, launcher);
  document.body.append(host);
  let closed = true;
  let greeted = false;
  let welcomeSpeaker = "modern";
  let motionEnabled = true;
  let social = null;
  let socialStatusTimer;
  let viewportHelper = null, welcomeLine = null;
  import(new URL("js/hu-ibox-viewport.js?v=hu-helper-native-hu-quiet-20261104", base).href).then(module => {
    viewportHelper = module.installHelperViewport({ host, panel, input, root });
    viewportHelper.update();
  }).catch(() => { /* CSS viewport sizing remains available if the optional enhancement fails. */ });
  const socialReady = import(new URL("js/hu-ibox-social.js?v=hu-helper-native-hu-quiet-20261104", base).href).then(module => {
    social = module.createSocialHelper({
      base, soundButton, soundPreviewButton,
      isOpen: () => !closed,
      getCharacterStyle: () => characterStyle,
      onSound: ({ style, label, durationMs }) => {
        if (style !== characterStyle || closed) return;
        animateFigures(null, "state-beszel", 3000);
        socialStatus.textContent = label ? "Most szól: " + label : "Hangpróba";
        socialStatus.hidden = false;
        clearTimeout(socialStatusTimer);
        socialStatusTimer = setTimeout(() => { socialStatus.hidden = true; }, Math.min(3000, Math.max(1200, durationMs || 2200)));
      }
    });
    social?.setStyle(characterStyle);
    social?.setOpen(!closed);
    refreshWelcome();
    return social;
  }).catch(() => {
    soundButton.textContent = "A hang és az időjárás most nem tölthető be";
    soundPreviewButton.disabled = true;
    soundPreviewButton.title = "A hangpróba most nem tölthető be";
    return null;
  });
  function visibility(next, focus = false, remember = true) {
    closed = next;
    social?.setOpen(!closed);
    panel.hidden = closed;
    launcher.hidden = !closed;
    host.toggleAttribute("data-closed", closed);
    launcher.setAttribute("aria-expanded", String(!closed));
    if (focus) {
      // Opening the helper must not immediately raise the phone keyboard over the faces.
      const target = closed ? launcher : window.matchMedia("(max-width:600px)").matches ? close : input;
      target.focus({ preventScroll: true });
    }
    viewportHelper?.update();
    if (!closed) {
      refreshWelcome();
      loadKnowledge(true);
      if (!greeted) {
        greeted = true;
         animateFigures(welcomeSpeaker, "state-koszon", 1900);
        // Initial messages were added while hidden, when scrollHeight was zero.
        requestAnimationFrame(() => { messages.scrollTop = messages.scrollHeight; });
      }
    } else if (greeted) {
      clearTimeout(animationTimer);
      clearTimeout(socialStatusTimer);
      socialStatus.hidden = true;
      resetFigures();
    }
  }
  visibility(true, false, false);
  close.addEventListener("click", () => visibility(true, true));
  minimize.addEventListener("click", () => visibility(true, true));
  launcher.addEventListener("click", () => {
    visibility(false, true);
    if (social) { social.openWithSound(); return; }
    // Unlock inside the real opening click, even if the sound module is still loading.
    const NativeAudio = window.AudioContext || window.webkitAudioContext;
    let unlocked;
    try {
      if (NativeAudio) {
        unlocked = new NativeAudio();
        unlocked.resume().catch(() => { /* The sound controller exposes a retry control if blocked. */ });
      }
    } catch { /* Chat remains usable; the sound controller provides the retry state. */ }
    socialReady.then(helper => {
      if (!closed && helper) helper.openWithSound(unlocked);
      else unlocked?.close();
    });
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || closed) return;
    // Do not consume Escape intended for the site's existing modal dialogs.
    if (document.querySelector("dialog[open], [role='dialog'][data-state='open']")) return;
    visibility(true, host.contains(document.activeElement));
  });
  const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // BEGIN MENU NAVIGATION
  const navigationLinks = new WeakMap();
  const menuText = value => normalize(value).replace(/\s+/g, " ").trim();
  function menuAnchor(label, fallback) {
    const labels = [menuText(label)];
    if (fallback === "regisztracio") labels.push("szakember vagyok");
    if (fallback === "kontakt") labels.push("kontakt");
    const candidates = [...document.querySelectorAll("header a[href], footer a[href]")].filter(anchor => {
      if (!labels.includes(menuText(anchor.textContent))) return false;
      const href = anchor.getAttribute("href")?.trim();
      if (!href || href === "#") return false;
      try {
        const url = new URL(href, location.href);
        return url.origin === location.origin && ["http:", "https:"].includes(url.protocol);
      } catch { return false; }
    });
    return candidates.find(anchor => anchor.getClientRects?.().length) || candidates[0] || null;
  }
  function appRoute(fallback) {
    const path = fallback === "regisztracio" ? "regisztracio/mester" : fallback;
    const destination = new URL(path, base);
    if (destination.origin !== location.origin || !["http:", "https:"].includes(destination.protocol)) return base.href;
    // The preview uses paths; the published application uses its root hash router.
    // Never fall back to a separately served legacy HTML page.
    if (base.pathname !== "/") return destination.href;
    const app = new URL(base);
    app.hash = destination.pathname + destination.search;
    return app.href;
  }
  function route(label, fallback) {
    const anchor = menuAnchor(label, fallback);
    return anchor ? new URL(anchor.getAttribute("href"), location.href).href : appRoute(fallback);
  }
  function followMenu(event, label, fallback, link = event.currentTarget) {
    // Menus can be updated after the answer appeared. Resolve again at activation.
    link.href = route(label, fallback);
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    visibility(true);
    const anchor = menuAnchor(label, fallback);
    // Shadow DOM retargets clicks to the helper host. Clicking the real menu
    // anchor preserves its existing router and site-specific navigation handlers.
    if (anchor) anchor.click();
    else location.assign(appRoute(fallback));
  }
  function captureMenu(event) {
    const link = event.composedPath().find(node => navigationLinks.has(node));
    if (!link) return;
    // Some existing document capture handlers inspect composedPath() and would
    // redirect this shadow-root link before its target listener could run.
    // Intercept only our own navigation links, then forward to the real menu.
    event.stopPropagation();
    const rule = navigationLinks.get(link);
    if (event.type === "auxclick") link.href = route(rule.label, rule.path);
    else followMenu(event, rule.label, rule.path, link);
  }
  // END MENU NAVIGATION
  window.addEventListener("click", captureMenu, true);
  window.addEventListener("auxclick", captureMenu, true);
  let rules = [];
  let aiEnabled = false;
  let knowledgeRequest = null;
  let knowledgeAt = 0;
  let busy = false;
  function loadKnowledge(force = false) {
    if (knowledgeRequest) return knowledgeRequest;
    if (!force && Date.now() - knowledgeAt < 15000) return Promise.resolve();
    knowledgeRequest = fetch(new URL("php/ibox-knowledge.php", base), { cache: "no-store", signal: AbortSignal.timeout(7000) })
      .then(async response => {
        if (!response.ok) throw new Error("knowledge");
        const data = await response.json();
        if (!Array.isArray(data.rules)) throw new Error("knowledge");
        rules = data.rules;
        aiEnabled = data.aiEnabled === true;
        aiChoice.hidden = !aiEnabled;
        if (!aiEnabled) aiConsent.checked = false;
        note.textContent = aiEnabled ? "Jóváhagyott weboldali tudás · választható külső AI" : "Jóváhagyott weboldali tudás · nem élő ügyfélszolgálat";
        knowledgeAt = Date.now();
      }).catch(() => {
        rules = [];
        aiEnabled = false;
        aiConsent.checked = false;
        aiChoice.hidden = true;
        note.textContent = "A tudásanyag most nem érhető el. Próbálja újra később.";
      }).finally(() => { knowledgeRequest = null; });
    return knowledgeRequest;
  }
  const turns = ["Nézzük meg.", "Ezt érdemes tudni.", "Vegyük sorra.", "Íme a tudnivaló.", "Mutatjuk a választ."];
  let turn = Math.floor(Math.random() * turns.length);
  function withoutGreeting(text) {
     return text.replace(/^(?:(?:Illés|Anna|Max|Lea|Mester|Segítő|Mester és segítő|Max és Lea):\s*)?(?:(?:Adjon az Isten|Békességes|Jó napot|Jó reggelt|Jó estét|Üdvözlöm)[^.!?\n]*[.!?]\s*)?/iu, "").trim();
  }
  // BEGIN CONTEXT SEARCH: pure sentence scoring, also exercised by Node tests.
  function bestContextAnswer(question, articles) {
    const norm = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const ignored = new Set(["hogyan", "milyen", "mennyi", "mennyibe", "mikor", "miert", "hogy", "hogyha", "vagy", "van", "vannak", "volt", "lesz", "egy", "ezt", "azt", "ennek", "annak", "amit", "ami", "hol", "mit", "meg", "nem", "igen", "szeretnek", "kerem", "lehet"]);
    const words = [...new Set(norm(question).split(/[^\p{L}\p{N}]+/u))]
      .filter(word => word.length > 2 && !ignored.has(word));
    if (!words.length) return null;
    let best = null;
    let highest = 0;
    let ambiguous = false;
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
          ambiguous = false;
        } else if (score > 0 && score === highest && best && best.question !== article.question) {
          ambiguous = true;
        }
      }
    }
    return highest >= 2 && !ambiguous ? best : null;
  }
  // END CONTEXT SEARCH
  // Exact approved questions always outrank broad keywords and generated answers.
  function approvedMatch(question, articles) {
    const norm = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const q = norm(question);
    const exact = articles.find(a => norm(a.question) === q);
    if (exact) return { rule: exact, exact: true };
    const ranked = articles.map(rule => {
      const scores = (rule.keys || []).map(key => norm(key)).filter(key => key.length >= 3 &&
        (" " + q + " ").includes(" " + key + " ")).map(key => key.length + key.split(" ").length * 5);
      return { rule, score: scores.length ? Math.max(...scores) + scores.length : 0 };
    }).filter(row => row.score > 0).sort((a, b) => b.score - a.score);
    if (!ranked.length || (ranked[1] && ranked[0].score === ranked[1].score)) return null;
    return { rule: ranked[0].rule, exact: false };
  }
  function recordQuestion(question, answer, source) {
    fetch(new URL("php/ibox-feedback.php", base), {
      method: "POST", headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(7000), keepalive: true,
      body: JSON.stringify({ question, answer, source, noticeShown: true,
        requestId: crypto.randomUUID().replaceAll("-", "") })
    }).then(response => { if (!response.ok) throw new Error("history"); }).catch(() => {
      privacy.textContent = "A válasz megjelent, de a kérdésnapló mentése most nem sikerült. Személyes vagy bizalmas adatot ne írjon ide.";
    });
  }
  let animationTimer;
  const figurePoses = {
    "state-koszon": "idle",
    "state-fulel": "listen",
    "state-beszel": "speak",
    "state-figyel": "listen",
    "state-nemtudja": "idle"
  };
  function figureAsset(pose) {
    const prefix = characterStyle === "folk" ? "illes-anna" : "max-lea";
    const suffix = (pose === "listen" ? "figyel" : pose === "speak" ? "beszel" : "piheno") + "-arcok";
    const version = "hu-helper-sound-scenes-20261103";
    return new URL("media/ibox/szakmester-magyarorszag-" + prefix + "-" + suffix + ".webp?v=" + version, base).href;
  }
  function updateCharacterStyle() {
    title.textContent = characterStyle === "folk" ? "Illés és Anna" : "Max és Lea";
    figureCaption.textContent = title.textContent;
    portrait.alt = characterStyle === "folk"
      ? "Illés és Anna, az idősebb virtuális segítőpár"
      : "Max és Lea, a Szakmester.hu fiatal virtuális segítőpárja";
    for (const [id, button] of Object.entries(styleButtons)) {
      button.setAttribute("aria-pressed", String(characterStyle === id));
    }
    portrait.src = figureAsset("idle");
  }
  updateCharacterStyle();
  for (const [id, button] of Object.entries(styleButtons)) {
    button.addEventListener("click", () => {
      characterStyle = id;
      try { localStorage.setItem(styleKey, characterStyle); } catch { /* Preference is optional. */ }
      clearTimeout(animationTimer);
      updateCharacterStyle();
      resetFigures();
      social?.setStyle(characterStyle);
      refreshWelcome();
    });
  }
  motionButton.addEventListener("click", () => {
    motionEnabled = !motionEnabled;
    motionButton.textContent = motionEnabled ? "Mozgás kikapcsolása" : "Mozgás bekapcsolása";
    motionButton.setAttribute("aria-pressed", String(motionEnabled));
    figures.classList.toggle("motion-enabled", motionEnabled);
    host.toggleAttribute("data-motion-off", !motionEnabled);
    if (!motionEnabled) {
      clearTimeout(animationTimer);
      resetFigures();
    }
  });
  figures.classList.add("motion-enabled");
  function setFigurePose(pose, state = "") {
    const reducedMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
    const activePose = motionEnabled && !reducedMotion ? pose : "idle";
    portrait.className = "character-image" + (activePose !== "idle" && state ? " " + state : "");
    const src = figureAsset(activePose);
    if (portrait.src !== src) {
      portrait.src = src;
      if (motionEnabled && !reducedMotion) {
        portrait.classList.remove("frame-arrive");
        void portrait.offsetWidth;
        portrait.classList.add("frame-arrive");
      }
    }
  }
  const resetFigures = () => setFigurePose("idle");
  const reducedMotionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  reducedMotionQuery?.addEventListener?.("change", event => {
    if (event.matches) {
      clearTimeout(animationTimer);
      resetFigures();
    }
  });
  function animateFigures(active, state, duration = state === "state-fulel" ? 1400 : 4500) {
    clearTimeout(animationTimer);
    const reducedMotion = reducedMotionQuery?.matches;
    if (!motionEnabled || reducedMotion || closed) {
      resetFigures();
      return;
    }
    const basePose = figurePoses[state] || "idle";
    const scenes = state === "state-koszon"
      ? ["listen", "speak", "idle", "speak"]
      : state === "state-fulel"
        ? ["listen", "idle", "listen"]
        : state === "state-beszel"
          ? ["speak", "listen", "speak", "idle"]
          : [basePose, "listen", basePose];
    let frame = 0;
    const startedAt = Date.now();
    const showNext = () => {
      if (closed || !motionEnabled || reducedMotionQuery?.matches) {
        resetFigures();
        return;
      }
      setFigurePose(scenes[frame % scenes.length], state);
      frame += 1;
      const elapsed = Date.now() - startedAt;
      if (elapsed >= duration) {
        resetFigures();
        return;
      }
      animationTimer = setTimeout(showNext, Math.min(1150, duration - elapsed));
    };
    showNext();
  }
  input.addEventListener("input", () => animateFigures(null, "state-fulel"));
  function message(text, type, rule) {
    const line = make("div", null, "msg " + type);
     if (type === "bot") {
       const modernSpeaker = rule?.pair ? "Max és Lea" : rule?.who === "illes" ? "Max" : rule?.who === "anna" ? "Lea" : "Max és Lea";
       const folkSpeaker = rule?.pair ? "Illés és Anna" : rule?.who === "illes" ? "Illés" : "Anna";
       line.append(make("strong", characterStyle === "folk" ? folkSpeaker + ": " : modernSpeaker + ": "));
     }
    line.append(document.createTextNode(text));
    if (rule?.label) {
      const link = make("a", rule.label + " megnyitása");
      link.href = route(rule.label, rule.path);
      navigationLinks.set(link, rule);
      link.addEventListener("pointerdown", () => { link.href = route(rule.label, rule.path); });
      link.addEventListener("click", event => followMenu(event, rule.label, rule.path));
      line.append(link);
    }
    if (rule?.sources) {
      const attribution = make("small", null, "message-sources");
      for (const [label, href] of rule.sources) {
        const link = make("a", label);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        if (attribution.childNodes.length) attribution.append(document.createTextNode(" · "));
        attribution.append(link);
      }
      line.append(attribution);
    }
    messages.append(line);
    while (messages.children.length > 41) messages.firstElementChild.remove();
    messages.scrollTop = messages.scrollHeight;
    return line;
  }
  async function ask(raw) {
    const text = raw.trim().slice(0, 600);
    if (!text || busy) return;
    busy = true;
    form.setAttribute("aria-busy", "true");
    const submit = form.querySelector("button");
    submit.disabled = true;
    message(text, "user");
    input.value = "";
    aiStatus.hidden = true;
    try {
       await loadKnowledge(true);
      const normalized = normalize(text);
       const approved = approvedMatch(text, rules);
       const rule = approved?.rule || bestContextAnswer(text, rules);
       let answerSource = approved ? "approved" : rule ? "context" : "fallback";
      const styleIndex = turn++ % turns.length;
      let answer = rule ? turns[styleIndex] + " " + withoutGreeting(rule.text) : "";
     const who = rule?.who || (turn % 2 ? "anna" : "illes");
      const extras = await socialReady;
      if (extras) {
         const smallTalk = approved?.exact ? null : await extras.respond(text, { known: Boolean(rule) });
        if (smallTalk) {
          animateFigures(smallTalk.uncertain ? null : who, smallTalk.uncertain ? "state-nemtudja" : "state-beszel");
          message(smallTalk.text, "bot", { who, sources: smallTalk.sources });
           recordQuestion(text, smallTalk.text, "social");
          return;
        }
      }
       if (aiEnabled && aiConsent.checked && !approved?.exact) {
        animateFigures(who, "state-fulel", 24000);
        try {
          const response = await fetch(new URL("php/ibox-chat.php", base), { method: "POST",
            headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(22000),
            body: JSON.stringify({ question: text, who, styleIndex, consent: true }) });
          const data = await response.json();
          if (!response.ok || typeof data.answer !== "string" || !data.answer.trim()) throw new Error("AI");
          answer = withoutGreeting(data.answer);
           answerSource = data.source === "approved" ? "approved" : "groq";
        } catch {
          aiStatus.hidden = false;
          aiStatus.textContent = "Az AI nem elérhető; saját tudásbázisból válaszolunk.";
        }
      }
       if (!answer && /^(?:szia|hello|jo napot|koszon|udvoz)/.test(normalized)) {
         answer = "Kérdezzen bátran a regisztrációról, szakemberkeresésről, állásokról vagy a gépbérlésről.";
      }
      animateFigures(answer ? who : null, answer ? "state-beszel" : "state-nemtudja",
        answer ? Math.min(9000, Math.max(3000, answer.length * 20)) : 4500);
       const displayedAnswer = answer || "Erről nincs biztos, jóváhagyott tájékoztatásunk. Próbálja más szavakkal, vagy keresse a Kapcsolat oldalt.";
       message(displayedAnswer, "bot",
        rule || { who, label: "Kapcsolat", path: "kontakt" });
       recordQuestion(text, displayedAnswer, answerSource);
    } finally {
      busy = false;
      form.removeAttribute("aria-busy");
      submit.disabled = false;
    }
  }
  form.addEventListener("submit", event => { event.preventDefault(); ask(input.value); });
  for (const text of ["Regisztráció", "Munkát keresek", "Gépbérlés"]) {
    const button = make("button", text);
    button.type = "button";
    button.addEventListener("click", () => ask(text));
    quick.append(button);
  }
  function refreshWelcome() {
    if (!welcomeLine?.isConnected) return;
    const pair = characterStyle === "folk" ? "Illés és Anna" : "Max és Lea";
    const greeting = social?.currentGreeting().text || "Üdvözöljük!";
    const speaker = make("strong", pair + ": ");
    welcomeLine.replaceChildren(speaker, document.createTextNode(greeting + " " + pair +
      " vagyunk, a Szakmester.hu virtuális segítői. Segítünk eligazodni az oldalon. Ha szeretné, írja meg a városát az időjáráshoz és a névnaphoz; ez önkéntes. Miben segíthetünk?"));
  }
  welcomeLine = message("Üdvözöljük!", "bot", { who: welcomeSpeaker, pair: true });
  refreshWelcome();
  loadKnowledge();
  css.addEventListener("load", () => {
    host.hidden = false;
    // The helper is always closed on page load and opens only on launcher activation.
    visibility(true, false, false);
  });
  css.addEventListener("error", () => { host.remove(); console.warn("A Szakmester segítő stílusa nem tölthető be."); });
})();
