/* Compact, progressive information guides for the older Szakmester.hu bundle. */
(() => {
  "use strict";
  let scheduled = false;

  const CATEGORY_BASE = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
  const MASTER_PATH = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  const WORKER_PATH = "/__worker__";
  const JOB_PATH = "/__jobs__";
  const workerSlides = [
    {title:"Arbeitssuchend im Handwerk?",intro:"So findest du passende Stellen und Betriebe.",image:"worker-profile.svg",alt:"Profil für Arbeitssuchende",takeaways:["Zeige Erfahrung, Qualifikationen und gewünschte Arbeitszeiten.","Du entscheidest, welche Angaben öffentlich sichtbar sind."],details:["Beschreibe konkrete Aufgaben und deinen eigenen Beitrag.","Teile Kontaktdaten nur über einen geprüften Kanal."]},
    {title:"Privatsphäre zuerst",intro:"Ein öffentliches Profil braucht keine sensiblen Daten.",image:"job-privacy.svg",alt:"Datenschutz für das Profil",takeaways:["Keine Bankdaten, Ausweisnummern oder genaue Privatadresse veröffentlichen.","Wähle bewusst zwischen anonymem und öffentlichem Namen."],details:["Ein Lebenslauf enthält persönliche Angaben. Teile ihn nur mit einem passenden Betrieb.","Erfinde keine Zeugnisse oder Zertifikate."]},
    {title:"Sicher bewerben",intro:"Prüfe ein Angebot, bevor du Daten weitergibst.",image:"worker-path.svg",alt:"Sichere Bewerbung",takeaways:["Kläre Aufgaben, Arbeitszeit und Vergütung direkt mit dem Betrieb.","Vorsicht bei Vorauszahlungen oder Druck zur sofortigen Entscheidung."],details:["Überweise keine Gebühren für ein Vorstellungsgespräch oder eine Arbeitszusage.","Lass dir Vereinbarungen schriftlich bestätigen."]}
  ];
  const jobSlides = [
    {title:"Einen Auftrag klar beschreiben",intro:"Gute Angaben helfen Fachbetrieben, den Aufwand einzuschätzen.",image:"job-steps.svg",alt:"Auftragsbeschreibung",takeaways:["Gewerk, Ort und gewünschte Arbeiten nennen.","Die genaue Privatadresse muss nicht öffentlich erscheinen."],details:["Ergänze Maße, Material und den gewünschten Zeitraum, soweit bekannt.","Fotos nur ohne fremde Personen oder private Dokumente teilen."]},
    {title:"Angebote in Ruhe prüfen",intro:"Entscheide anhand von Leistungsumfang und Konditionen.",image:"worker-profile.svg",alt:"Angebote vergleichen",takeaways:["Lass Arbeitsumfang und Preis schriftlich festhalten.","Kläre, was nicht im Angebot enthalten ist."],details:["Frage nach Zahlungsplan, Gewährleistung und Änderungen am Auftrag.","Ein Angebot ist nicht automatisch eine Verpflichtung zur Annahme."]},
    {title:"Vor Arbeitsbeginn abstimmen",intro:"Ein kurzes Gespräch verhindert Missverständnisse.",image:"job-privacy.svg",alt:"Sichere Auftragsabstimmung",takeaways:["Termin, Zugang, Material und Schutzmaßnahmen absprechen.","Änderungen am Umfang schriftlich bestätigen."],details:["Lege fest, wer Material beschafft und wie Zusatzarbeiten freigegeben werden.","Nutze sichere Kontaktwege und prüfe Empfänger vor dem Versand."]}
  ];
  function routePath() {
    const hashPath = location.hash.split("?")[0];
    return hashPath.startsWith("#/") ? hashPath.slice(1) : location.pathname;
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function ensureStyles() {
    if (document.getElementById("information-hub-live-styles")) return;
    const style = node("style", "");
    style.id = "information-hub-live-styles";
    style.textContent = css;
    document.head.append(style);
  }
  function clearOwned() {
    mounted.forEach((controller, element) => {
      controller.abort();
      if (element.isConnected) element.remove();
    });
    mounted.clear();
  }
  function hasNativeGuide(kind) {
    if (kind === "worker") return !!document.querySelector("[data-worker-seeker-presentation]");
    if (kind === "job") return !!document.querySelector("[data-munkaborze-presentation]");
    return false;
  }
  function buildGuide(kind, slides) {
    const controller = new AbortController();
    const signal = controller.signal;
    const guide = node("section", `ih-live-guide ih-live-guide--${kind}`);
    guide.setAttribute("aria-label", kind === "worker" ? "Tájékoztató a munkakeresői profilról" : "Tájékoztató a Munkabörze tervezett működéséről");
    const card = node("div", "ih-live-guide__card");
    card.tabIndex = 0;
    card.setAttribute("role", "region");
    card.setAttribute("aria-roledescription", "interaktive Anleitung");
    card.setAttribute("aria-label", kind === "worker" ? "Munkakeresői profil – lapozható tájékoztató" : "A Munkabörze működése – lapozható tájékoztató");
    const warning = node("p", "ih-live-guide__warning", kind === "worker"
      ? "Fontos: ez a tervezett munkakeresői profil bemutatója. Az adatlap nem hoz létre fiókot, a nyilvános munkafeladat-feladás pedig szünetel."
      : "Fontos: a nyilvános munkafeladat-feladás jelenleg szünetel. A 24/48 órás szélesebb megjelenés csak tervezett működés, most nem aktív.");
    const pricing = node("div", "ih-live-guide__pricing");
    warning.hidden = document.documentElement.lang.toLowerCase().startsWith("de");
    pricing.hidden = document.documentElement.lang.toLowerCase().startsWith("de");
    const pricingCopy = node("div", "ih-live-guide__pricing-text");
    pricingCopy.append(
      node("strong", "", kind === "worker" ? "Munkakeresői hirdetés és munkakeresés" : "Munka meghirdetése és ajánlatkérés"),
      node("span", "", kind === "worker" ? "Mindkettő díjmentes a munkát keresőnek · a nyilvános megjelenés most szünetel." : "Mindkettő díjmentes a megrendelőnek · a munka elvégzése nem ingyenes.")
    );
    pricing.append(node("span", "ih-live-guide__price", "0 Ft"), pricingCopy);
    const body = node("div", "ih-live-guide__body");
    const copy = node("div", "ih-live-guide__copy");
    const art = node("div", "ih-live-guide__art");
    const image = node("img", "");
    image.decoding = "async";
    art.append(image);
    const controls = node("div", "ih-live-guide__controls");
    const previous = node("button", "ih-live-guide__arrow");
    previous.type = "button";
    previous.setAttribute("aria-label", "Vorheriger Schritt");
    previous.append(node("span", "", "‹"), node("span", "ih-live-guide__arrow-label", "Előző"));
    const steps = node("div", "ih-live-guide__steps");
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", "Dia kiválasztása");
    const next = node("button", "ih-live-guide__arrow");
    next.type = "button";
    next.setAttribute("aria-label", "Nächster Schritt");
    next.append(node("span", "ih-live-guide__arrow-label", "Következő"), node("span", "", "›"));
    const announce = node("span", "ih-live-guide__sr");
    announce.setAttribute("aria-live", "polite");
    announce.setAttribute("aria-atomic", "true");
    let current = 0;
    function render(index) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      const slide = slides[current];
      const eyebrow = node("p", "ih-live-guide__eyebrow", kind === "worker" ? "Szakmester.hu · Munkát keresők" : "Szakmester.hu · Munkabörze");
      const title = node("h2", "ih-live-guide__title", slide.title);
      const list = node("ul", "ih-live-guide__takeaways");
      slide.takeaways.forEach((point) => list.append(node("li", "", point)));
      copy.replaceChildren(eyebrow, title, list);
      if (slide.intro) {
        const intro = node("p", "", slide.intro);
        intro.style.cssText = "margin:10px 0 0;color:inherit;font-size:14px;font-weight:750;line-height:1.45";
        copy.insertBefore(intro, list);
      }
      const details = node("details", "ih-live-guide__details");
      const summary = node("summary", "", "Részletek és feltételek");
      const detailCopy = node("div", "ih-live-guide__detail-copy");
      slide.details.forEach((text) => detailCopy.append(node("p", "", text)));
      details.append(summary, detailCopy);
      copy.append(details);
      image.src = `/images/information-hub/${slide.image}`;
      image.alt = slide.alt;
      image.onerror = () => { image.hidden = true; };
      image.onload = () => { image.hidden = false; };
      body.replaceChildren(copy, art);
      card.dataset.slide = String(current);
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
      Array.from(steps.children).forEach((button, position) => {
        if (position === current) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      announce.textContent = `${current + 1}. dia, összesen ${slides.length} dia. ${slide.title}`;
    }
    slides.forEach((slide, index) => {
      const button = node("button", "", String(index + 1));
      button.type = "button";
      button.setAttribute("aria-label", `${index + 1}. dia: ${slide.title}`);
      button.addEventListener("click", () => render(index), { signal });
      steps.append(button);
    });
    previous.addEventListener("click", () => render(current - 1), { signal });
    next.addEventListener("click", () => render(current + 1), { signal });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      render(current + (event.key === "ArrowRight" ? 1 : -1));
    }, { signal });
    controls.append(previous, steps, next, announce);
    card.append(warning, pricing, body);
    guide.append(card, controls);
    render(0);
    mounted.set(guide, controller);
    return guide;
  }
  function removeByClass(className) {
    document.querySelectorAll(className).forEach((element) => {
      const controller = mounted.get(element);
      if (controller) controller.abort();
      mounted.delete(element);
      element.remove();
    });
  }
  function placeGuide(kind, slides, target, where) {
    if (!target || hasNativeGuide(kind)) return;
    const existing = document.querySelector(`.ih-live-guide--${kind}`);
    if (existing) {
      const desiredParent = where === "before" ? target.parentNode : target.parentNode;
      const desiredNext = where === "before" ? target : target.nextSibling;
      if (desiredParent && (existing.parentNode !== desiredParent || existing.nextSibling !== desiredNext)) {
        desiredParent.insertBefore(existing, desiredNext);
      }
      return;
    }
    const guide = buildGuide(kind, slides);
    if (where === "before") target.parentNode.insertBefore(guide, target);
    else target.parentNode.insertBefore(guide, target.nextSibling);
  }

  function scanMaster(path) {
    const masterRoutes = ["/regisztracio/mester", MASTER_PATH, "/mesterek", "/szakmesterek"];
    if (!masterRoutes.includes(path) || path === "/regisztracio/mester") { removeByClass(".ih-master-quote"); return; }
    if (document.querySelector("[data-master-registration-presentation]")) return;
    const guide = document.querySelector(".master-guide-live");
    const availability = document.querySelector(".master-search__availability, .master-live__availability, .master-search__status");
    const panel = document.querySelector(".master-search__panel, .master-live__panel, .master-search-panel, [data-testid='master-search-filters']");
    const destination = availability || panel;
    if (!guide || !destination || !destination.parentNode) return;
    guide.classList.add("ih-upgraded-master");
    const next = destination.nextSibling;
    if (guide.parentNode !== destination.parentNode || guide !== next) {
      destination.parentNode.insertBefore(guide, next);
    }
    if (!destination.parentNode.querySelector(".ih-master-quote")) {
      const quote = node("div", "ih-master-quote");
      quote.append(node("strong", "", "Ajánlatkérés: 0 Ft"), node("span", "", "A megrendelőnek az ajánlatkérés díjmentes; a munka díját a mesterrel egyezteti. A nyilvános mesterprofilok jelenleg szünetelnek."));
      destination.parentNode.insertBefore(quote, guide);
    }
  }
  function scanWorker(path) {
    if (!/(?:^|\/)(?:at|de)\/arbeitssuchende$/.test(path.replace(/\/$/, ""))) { removeByClass(".ih-live-guide--worker"); return; }
    if (hasNativeGuide("worker")) { removeByClass(".ih-live-guide--worker"); return; }
    const availability = document.querySelector(".worker-search__availability, .worker-live__availability, .job-live__availability");
    const results = document.querySelector(".worker-search__results");
    const panel = document.querySelector(".worker-search__panel, .worker-live__panel, .job-live__panel");
    const hero = document.querySelector(".worker-search__hero, .worker-live__hero, .job-live__hero");
    const target = availability || results || panel || hero;
    const headingSibling = hero?.querySelector("h1")?.nextElementSibling;
    const lead = headingSibling?.tagName === "P" ? headingSibling : hero?.querySelector(".worker-search__lead, .worker-live__lead, p");
    if (lead && !hero.querySelector(".ih-worker-fee") && !document.documentElement.lang.toLowerCase().startsWith("de")) {
      const fee = node("p", "ih-worker-fee");
      fee.append(node("strong", "", "0 Ft"), node("span", "", "A munkát kereső hirdetése és munkakeresése díjmentes. A nyilvános megjelenés jelenleg szünetel."));
      lead.after(fee);
    }
    if (target) placeGuide("worker", workerSlides, target, "after");
  }
  function scanJob(path) {
    const jobRoutes = [JOB_PATH, "/munkaborze"];
    if (!/(?:^|\/)(?:at|de)\/auftraege$/.test(path.replace(/\/$/, ""))) { removeByClass(".ih-live-guide--job"); return; }
    if (hasNativeGuide("job")) { removeByClass(".ih-live-guide--job"); return; }
    const hero = document.querySelector(".job-search__hero, .job-live__hero");
    if (hero) placeGuide("job", jobSlides, hero, "before");
  }
  function childContaining(root, element) {
    let child = element;
    while (child && child.parentElement !== root) child = child.parentElement;
    return child?.parentElement === root ? child : null;
  }
  function categoryContent(host, pageRoot, categorySegments, pageHeading) {
    if (!categorySegments.length) {
      const categoryLink = Array.from(host.querySelectorAll("a[href]")).find((link) => {
        const href = (link.getAttribute("href") || "").split(/[?#]/)[0];
        const segments = href.startsWith(`${CATEGORY_BASE}/`)
          ? href.slice(CATEGORY_BASE.length + 1).split("/").filter(Boolean)
          : [];
        return segments.length === 1;
      });
      if (categoryLink) {
        return categoryLink.closest(".space-y-10") || categoryLink.closest(".py-10") || categoryLink;
      }
      return Array.from(pageRoot.querySelectorAll("div")).find((element) =>
        element.classList.contains("py-10")
      ) || null;
    }

    const subcategories = host.querySelector('section[aria-labelledby="subcategories-heading"]');
    if (subcategories) return subcategories;

    const detailHeading = Array.from(host.querySelectorAll("h2")).find((heading) =>
      heading.textContent?.trim() === "Részletes leírás"
    );
    if (detailHeading) {
      return detailHeading.closest(".grid.grid-cols-1") ||
        detailHeading.closest(".whitespace-pre-line") ||
        detailHeading;
    }

    const detailCopy = host.querySelector(".whitespace-pre-line");
    if (detailCopy) {
      let content = detailCopy;
      while (content.parentElement && content.parentElement !== pageRoot &&
        !content.classList.contains("py-10")) {
        content = content.parentElement;
      }
      return content;
    }

    return pageHeading.closest('[class*="bg-[#0f1f4a]"]') || pageHeading;
  }
  function scanCategory(path) {
    if (!path.startsWith(CATEGORY_BASE)) { removeByClass(".ih-category-info"); return; }
    const host = document.querySelector("#root") || document.body;
    const guide = host.querySelector(".ih-category-info");
    if (document.querySelector("[data-category-information], [data-category-info], [data-category-info-section], [data-category-contextual-info], .category-information-section, .category-info-section")) {
      removeByClass(".ih-category-info");
      return;
    }
    const pageHeading = host.querySelector("h1");
    if (!pageHeading) {
      guide?.remove();
      return;
    }
    const categorySegments = path.slice(CATEGORY_BASE.length).split("/").filter(Boolean);
    const pageRoot = pageHeading.closest(".min-h-screen, main") || host;
    const categoryHero = pageHeading.closest('[class*="bg-[#0f1f4a]"]');
    if (categorySegments.length && categoryHero &&
      !categoryHero.hasAttribute("data-ih-category-detail-hero")) {
      categoryHero.setAttribute("data-ih-category-detail-hero", "");
    }
    const primaryContent = categoryContent(host, pageRoot, categorySegments, pageHeading);
    const anchor = childContaining(pageRoot, primaryContent) ||
      childContaining(pageRoot, categoryHero) ||
      childContaining(pageRoot, pageHeading);
    if (guide) {
      if (anchor?.parentNode && (guide.parentNode !== anchor.parentNode || anchor.nextElementSibling !== guide)) {
        anchor.parentNode.insertBefore(guide, anchor.nextSibling);
      }
      return;
    }

    const profession = categorySegments.length ? pageHeading?.textContent?.trim() : "";
    const context = profession ? `${profession}: ` : "";
    const categoryQuery = categorySegments.length
      ? `?category=${encodeURIComponent(categorySegments[0])}${categorySegments[1] ? `&subcategory=${encodeURIComponent(categorySegments[1])}` : ""}`
      : "";
    ensureStyles();
    const section = node("section", "ih-category-info");
    section.setAttribute("aria-labelledby", "ih-category-info-title");
    section.setAttribute("data-information-hub-category", "");
    const heading = node("h2", "", profession ? `Három út a szakmához: ${profession}` : "Három út a megfelelő szakmai segítséghez");
    heading.id = "ih-category-info-title";
    section.append(node("p", "ih-category-info__eyebrow", "Szakmester.hu · tájékoztató"), heading);
    section.append(node("p", "ih-category-info__intro", "A kategóriák segítenek eligazodni a szakmák között. Az alábbi oldalak különböző célokra adnak tájékoztatást; a jelenlegi szüneteltetéseket és feltételeket minden esetben érdemes figyelembe venni."));
    const topics = node("div", "ih-category-info__topics");
    const items = [
      ["Szakemberek", `${context}a szakemberkeresőben a megrendelő ajánlatkérése 0 Ft; a mesterek csomagjai ettől külön fizetősek. A nyilvános mesterprofilok és az új regisztráció jelenleg szünetelnek.`, "Mesterek tájékoztatója", `${MASTER_PATH}${categoryQuery}`],
      ["Munkát keresők", `${context}a munkakeresői hirdetés 0 Ft, a munkakeresés 0 Ft. A jelentkezési adatlap jelenleg nem hoz létre belépési fiókot, a nyilvános megjelenés szünetel.`, "Munkakeresők keresőoldala", `${WORKER_PATH}${categoryQuery}`],
      ["Munkabörze", `${context}a munka meghirdetése 0 Ft, az ajánlatkérés 0 Ft a megrendelőnek; a munka díja külön megállapodás. A nyilvános feladatfeladás most szünetel.`, "Munkabörze tájékoztató", `${JOB_PATH}${categoryQuery}`]
    ];
    items.forEach(([title, text, label, href], index) => {
      const topic = node("article", "ih-category-info__topic");
      topic.append(node("span", `ih-category-info__fee${index === 0 ? " ih-category-info__fee--master" : ""}`, index === 0 ? "AJÁNLATKÉRÉS · 0 Ft" : index === 1 ? "HIRDETÉS · 0 Ft" : "FELADÁS + AJÁNLAT · 0 Ft"));
      topic.append(node("h3", "", title), node("p", "", text));
      const link = node("a", "", label);
      link.href = href;
      topic.append(link);
      topics.append(topic);
    });
    section.append(topics);
    if (anchor?.parentNode) anchor.parentNode.insertBefore(section, anchor.nextSibling);
  }
  function scan() {
    mounted.forEach((controller, element) => {
      if (!element.isConnected) { controller.abort(); mounted.delete(element); }
    });
    ensureStyles();
    const path = routePath();
    scanMaster(path);
    scanWorker(path);
    scanJob(path);
    scanCategory(path);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; scan(); });
  }
  const root = document.getElementById("root") || document.body;
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  schedule();
})();