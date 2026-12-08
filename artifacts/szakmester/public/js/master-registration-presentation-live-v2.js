/* Compact guide for the older Loopia bundle. Keep forms, filters and bundles untouched. */
(() => {
  "use strict";
  const slides = [
    {
      title: "Mesterként itt kezdődik a bemutatkozás.",
      image: "profil",
      alt: "Szakember profilját jelképező ház és alak illusztrációja",
      takeaways: [
        "Az új regisztrációk jelenleg szünetelnek.",
        "A csomagválasztás önmagában nem aktivál profilt vagy szolgáltatást.",
      ],
      details: [
        "Mutasd meg, mivel foglalkozol, hol vállalsz munkát, és hogyan találhatnak meg a leendő ügyfeleid.",
        "Ez a bemutató a tervezett lehetőségeket ismerteti. Profil vagy szolgáltatás csak adminisztrátori jóváhagyással és a szüneteltetés feloldása után válhat elérhetővé.",
      ],
    },
    {
      title: "1. Egy profil, több szakterület",
      image: "profil",
      alt: "Szakember profilját jelképező ház és alak illusztrációja",
      takeaways: [
        "Vállalkozásod és munkád egy bemutatkozásban.",
        "Több szakmakategóriát és alkategóriát is megadhatsz.",
      ],
      details: [
        "A regisztrációban megadhatod a vállalkozás adatait és a bemutatkozásodat.",
        "Több szakmakategóriát és azok alkategóriáit is kiválaszthatod, hogy pontosabban leírhasd a munkádat.",
        "Megadhatod a weboldaladat és közösségi elérhetőségeidet.",
        "Több külön vállalkozás kezelése egy fiókból későbbi lehetőség; jelenleg nem elérhető.",
      ],
    },
    {
      title: "2. Ott jelenj meg, ahol dolgozol",
      image: "terulet",
      alt: "Munkavégzési területet és helyszíneket jelölő térkép illusztrációja",
      takeaways: [
        "Megjelölheted a munkavégzés megyéjét vagy tervezett területi körét.",
        "A külföldi megjelenés és a gyors helyi láthatóság még csak terv.",
      ],
      details: [
        "A más országban való megjelenés külön nyelvű bemutatkozást és jóváhagyást igényelhet; jelenleg nem aktív publikációs lehetőség.",
        "A szakmakategórián belüli, tervezett 60 km-es és 24–48 órás első láthatóság még nincs bevezetve.",
      ],
    },
    {
      title: "3. Három csomag, 12 hónapos időtartammal",
      image: "csomagok",
      alt: "Három csomagot és egy naptárt szemléltető illusztráció",
      takeaways: [
        "Minimalista, Profi és Maximalista: három tervezett fizetős csomag, egyenként 12 hónapra.",
        "Az árak és jogosultságok még nincsenek jóváhagyva.",
      ],
      details: [
        "A pontos árak és csomagonkénti jogosultságok még nincsenek jóváhagyva; itt nem szerepel végleges ajánlat.",
        "A meglévő Szerencsés ajánlat külön lehetőség, nem része ennek a három csomagnak, és nem kerül megszüntetésre e bemutató miatt.",
      ],
    },
    {
      title: "4. További megjelenési lehetőségek",
      image: "lehetosegek",
      alt: "Termékkatalógust szemléltető polc illusztrációja",
      takeaways: [
        "Saját termékek katalógusa és munkatárskeresés is felmerült.",
        "Ezek még tervek, nem működő webshop vagy elérhető hirdetési szolgáltatás.",
      ],
      details: [
        "Csomagtól függően később felmerülhet szakmai termékkatalógus a saját termékeidhez, jutalék nélkül. Ez tervezett lehetőség, nem jelenleg működő webshop.",
        "A tervek szerint más városban is adhatsz fel munkatárskereső hirdetést; a megkeresőnek nem feltétlenül kell regisztrált tagnak lennie.",
        "Ezek pontos feltételeit és csomaghoz kapcsolódó elérhetőségét később véglegesítik.",
      ],
    },
    {
      title: "5. Az ügyféllel te egyeztetsz",
      image: "egyeztetes",
      alt: "Két fél közvetlen egyeztetését szemléltető illusztráció",
      takeaways: [
        "Az érdeklődő közvetlenül kereshet meg; a munkáról és az árról ti állapodtok meg.",
        "A megjelenés nem garantál megkeresést vagy munkát.",
      ],
      details: [
        "Az érdeklődők akár regisztráció nélkül is közvetlenül felvehetik veled a kapcsolatot.",
        "A munkáról, árról és feltételekről ti állapodtok meg egymással. A Szakmester.hu nem közvetít szerződést a felek között.",
        "A megjelenés nem garantál megkeresést vagy munkát; igazolt nagy forgalomra vonatkozó ígéretet sem teszünk.",
      ],
    },
    {
      title: "6. Előbb elbírálás, csak utána megjelenés",
      image: "jovahagyas",
      alt: "Jóváhagyást jelképező dokumentum és pajzs illusztrációja",
      takeaways: [
        "A regisztráció és az új kérelmek fogadása jelenleg szünetel.",
        "A csomag kiválasztása nem megrendelés és nem aktivál semmit.",
      ],
      details: [
        "Amikor a jelentkezés újra elérhető lesz, a beküldött adatokat adminisztrátor ellenőrzi.",
        "Nyilvános profil vagy külön szolgáltatás csak jóváhagyás és a szüneteltetés feloldása után válhat elérhetővé.",
      ],
    },
  ];
  const css = `
    .master-guide-live{box-sizing:border-box;width:100%;max-width:850px;margin:0 auto 24px;color:#102a4a;font-family:inherit}
    .master-guide-live *{box-sizing:border-box}
    main.master-guide-live-host{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;max-width:1140px;width:100%;gap:16px}
    main.master-guide-live-host>.master-guide-live{flex:none;margin-bottom:0}
    main.master-guide-live-host>section:not(.master-guide-live){width:100%;max-width:768px;flex:none}
    .master-guide-live__card{overflow:hidden;padding:19px 25px 22px;border:1px solid #d9dfdf;border-top:4px solid #e96b16;border-radius:16px;background:#fbf7ed;color:#102a4a;box-shadow:0 10px 28px rgba(16,42,74,.08)}
    .master-guide-live__top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:13px}
    .master-guide-live__eyebrow{margin:0;color:#a34a13;font-size:10px;font-weight:850;text-transform:uppercase;letter-spacing:.13em}
    .master-guide-live__count{color:#5b6e7f;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums}
    .master-guide-live__body{display:grid;grid-template-columns:minmax(0,1fr) 192px;align-items:center;gap:24px}
    .master-guide-live__copy{min-width:0}
    .master-guide-live__title{margin:0;color:#102a4a;font-size:clamp(20px,2.5vw,26px);font-weight:850;line-height:1.18;letter-spacing:-.025em}
    .master-guide-live__takeaways{display:grid;gap:7px;margin:13px 0 0;padding:0;list-style:none}
    .master-guide-live__takeaways li{display:flex;align-items:flex-start;gap:9px;color:#263e58;font-size:14px;font-weight:600;line-height:1.4}
    .master-guide-live__takeaways li:before{content:"";flex:0 0 6px;width:6px;height:6px;margin-top:7px;border-radius:50%;background:#e96b16}
    .master-guide-live__card[data-slide="0"] .master-guide-live__takeaways li:first-child,.master-guide-live__card[data-slide="6"] .master-guide-live__takeaways li:first-child{color:#a44913;font-weight:800}
    .master-guide-live__details{margin-top:13px}
    .master-guide-live__details summary{display:inline-flex;align-items:center;gap:5px;width:fit-content;color:#9b4613;font-size:12px;font-weight:800;cursor:pointer;list-style:none;text-decoration:underline;text-decoration-color:#d5a68c;text-underline-offset:3px}
    .master-guide-live__details summary::-webkit-details-marker{display:none}
    .master-guide-live__details[open] .master-guide-live__caret{transform:rotate(180deg)}
    .master-guide-live__detail-copy{margin-top:12px;padding:10px 14px;border-left:2px solid #e96b16;border-radius:0 8px 8px 0;background:#f3ede2}
    .master-guide-live__detail-copy p{margin:0 0 8px;color:#334960;font-size:12px;line-height:1.5}
    .master-guide-live__detail-copy p:last-child{margin-bottom:0}
    .master-guide-live__art{display:flex;flex-direction:column;align-items:center;justify-content:center;align-self:stretch;min-height:178px;padding:16px;border-radius:12px;background:#e9eff0}
    .master-guide-live__art img{display:block;width:100%;height:125px;object-fit:contain}
    .master-guide-live__art span{margin-top:5px;color:#52677a;font-size:10px;font-weight:650;text-align:center;letter-spacing:.02em}
    .master-guide-live__controls{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
    .master-guide-live__steps{display:flex;justify-content:center;gap:5px}
    .master-guide-live__controls button{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:38px;min-height:38px;padding:0 12px;border:1px solid #b8c6cd;border-radius:8px;background:#fbf7ed;color:#102a4a;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
    .master-guide-live__controls button:hover:not(:disabled){background:#e6eced}
    .master-guide-live__controls button:disabled{opacity:.46;cursor:not-allowed}
    .master-guide-live__controls button[aria-current="step"]{border-color:#102a4a;background:#102a4a;color:#fbf7ed}
    .master-guide-live__controls button:focus-visible,.master-guide-live__card:focus-visible,.master-guide-live__details summary:focus-visible{outline:3px solid #e96b16;outline-offset:3px}
    .master-guide-live__progress{height:2px;margin-top:10px;background:#d7e0e2;overflow:hidden}
    .master-guide-live__progress span{display:block;height:100%;background:#e96b16}
    .master-guide-live__sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    .master-guide-live+.master-search__panel{margin-top:10px}
    @media(max-width:600px){
      .master-guide-live__card{padding:16px 17px 18px}.master-guide-live__top{margin-bottom:10px}
      .master-guide-live__body{grid-template-columns:minmax(0,1fr) 104px;align-items:start;gap:10px}
      .master-guide-live__title{font-size:clamp(18px,4.5vw,23px)}
      .master-guide-live__takeaways{margin-top:10px}.master-guide-live__takeaways li{font-size:12px}
      .master-guide-live__art{min-height:108px;padding:8px 5px}.master-guide-live__art img{height:86px}
      .master-guide-live__art span{font-size:8px;line-height:1.2}
      .master-guide-live__details{margin-top:12px}.master-guide-live__detail-copy{width:calc(100% + 114px)}
      .master-guide-live__controls{gap:4px}.master-guide-live__steps{gap:3px}
      .master-guide-live__steps button{min-width:29px;min-height:36px;padding:0 2px;font-size:11px}
      .master-guide-live__arrow-label{display:none}.master-guide-live__controls>.master-guide-live__arrow{min-width:36px;min-height:36px;padding:0 5px}
    }
    @media(max-width:370px){
      .master-guide-live__body{grid-template-columns:minmax(0,1fr) 78px;gap:7px}
      .master-guide-live__art img{height:68px}.master-guide-live__art{min-height:88px}
      .master-guide-live__detail-copy{width:calc(100% + 85px)}
      .master-guide-live__steps{gap:1px}.master-guide-live__steps button{min-width:27px}
    }
    @media(prefers-reduced-motion:reduce){.master-guide-live__progress span{transition:none}}
  `;
  function routePath() {
    const hash = location.hash.split("?")[0];
    return hash.startsWith("#/") ? hash.slice(1) : location.pathname;
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function mount(before) {
    if (!before || document.querySelector("[data-master-registration-presentation], .master-guide-live")) return;
    if (!document.getElementById("master-guide-live-styles")) {
      const style = node("style", "");
      style.id = "master-guide-live-styles";
      style.textContent = css;
      document.head.append(style);
    }
    const guide = node("section", "master-guide-live");
    guide.setAttribute("aria-label", "Tájékoztató a mester regisztrációról");
    const card = node("div", "master-guide-live__card");
    card.tabIndex = 0;
    card.setAttribute("role", "region");
    card.setAttribute("aria-roledescription", "lapozható bemutató");
    card.setAttribute("aria-label", "Mester regisztráció – lapozható tájékoztató");
    card.setAttribute("aria-describedby", "master-guide-live-instructions");
    const instructions = node("p", "master-guide-live__sr", "A bemutató fókuszában a bal és jobb nyílbillentyűkkel is lapozhatsz.");
    instructions.id = "master-guide-live-instructions";
    const controls = node("div", "master-guide-live__controls");
    const previous = node("button", "master-guide-live__arrow");
    previous.type = "button";
    previous.setAttribute("aria-label", "Előző dia");
    previous.append(node("span", "", "‹"), node("span", "master-guide-live__arrow-label", "Előző"));
    const steps = node("div", "master-guide-live__steps");
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", "Dia kiválasztása");
    const next = node("button", "master-guide-live__arrow");
    next.type = "button";
    next.setAttribute("aria-label", "Következő dia");
    next.append(node("span", "master-guide-live__arrow-label", "Következő"), node("span", "", "›"));
    const progress = node("div", "master-guide-live__progress");
    progress.setAttribute("aria-hidden", "true");
    const bar = node("span", "");
    progress.append(bar);
    const announce = node("span", "master-guide-live__sr");
    announce.setAttribute("role", "status");
    announce.setAttribute("aria-live", "polite");
    announce.setAttribute("aria-atomic", "true");
    let current = typeof window.__huMasterGuideSlide === "number" ? window.__huMasterGuideSlide : 0;
    function choose(index) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      window.__huMasterGuideSlide = current;
      const slide = slides[current];
      card.dataset.slide = String(current);
      const top = node("div", "master-guide-live__top");
      top.append(
        node("p", "master-guide-live__eyebrow", "Szakmester.hu / Mestereknek"),
        node("span", "master-guide-live__count", `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`)
      );
      const copy = node("div", "master-guide-live__copy");
      copy.append(node("h2", "master-guide-live__title", slide.title));
      const takeaways = node("ul", "master-guide-live__takeaways");
      slide.takeaways.forEach((point) => takeaways.append(node("li", "", point)));
      copy.append(takeaways);
      const details = node("details", "master-guide-live__details");
      const summary = node("summary", "", "Részletek és feltételek");
      summary.append(node("span", "master-guide-live__caret", "⌄"));
      const detailCopy = node("div", "master-guide-live__detail-copy");
      slide.details.forEach((point) => detailCopy.append(node("p", "", point)));
      details.append(summary, detailCopy);
      copy.append(details);
      const art = node("div", "master-guide-live__art");
      const image = node("img", "");
      image.src = `/images/master-guide/${slide.image}.svg`;
      image.alt = slide.alt;
      image.decoding = "async";
      art.append(image, node("span", "", "Tájékoztató illusztráció"));
      const body = node("div", "master-guide-live__body");
      body.append(copy, art);
      card.replaceChildren(top, body);
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
      steps.querySelectorAll("button").forEach((button, i) => {
        if (i === current) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      bar.style.width = `${((current + 1) / slides.length) * 100}%`;
      announce.textContent = `${current + 1}. dia, összesen ${slides.length} dia. ${slide.title}`;
    }
    slides.forEach((slide, i) => {
      const button = node("button", "", String(i + 1));
      button.type = "button";
      button.setAttribute("aria-label", `${i + 1}. dia: ${slide.title}`);
      button.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); choose(i); });
      steps.append(button);
    });
    previous.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); choose(current - 1); });
    next.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); choose(current + 1); });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      choose(current + (event.key === "ArrowRight" ? 1 : -1));
    });
    controls.append(previous, steps, next);
    guide.append(card, instructions, controls, progress, announce);
    before.parentNode.insertBefore(guide, before);
    choose(current);
  }
  function scan() {
    if (document.querySelector("[data-master-registration-presentation]")) {
      document.querySelectorAll(".master-guide-live").forEach((element) => element.remove());
      document.querySelectorAll(".master-guide-live-host").forEach((element) => element.classList.remove("master-guide-live-host"));
      return;
    }
    const path = routePath();
    if (path !== "/regisztracio/mester" && path !== "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester" && path !== "/mesterek" && path !== "/szakmesterek") {
      document.querySelectorAll(".master-guide-live").forEach((element) => element.remove());
      document.querySelectorAll(".master-guide-live-host").forEach((element) => element.classList.remove("master-guide-live-host"));
      return;
    }
    if (path === "/regisztracio/mester") {
      const host = document.querySelector("main") || document.querySelector("#root > div");
      if (host && /mester regisztráció|regisztráció és belépés átmenetileg szünetel/i.test(host.textContent || "")) {
        if (host.tagName === "MAIN") host.classList.add("master-guide-live-host");
        const form = host.querySelector("form");
        const wizard = form && form.closest("section, article, .rounded-3xl, .max-w-3xl");
        const before = wizard && host.contains(wizard) && wizard !== host ? wizard : host.firstElementChild;
        if (before && before.parentNode) mount(before);
      }
    } else {
      const panel = document.querySelector(".master-search__panel, .master-live__panel, .master-search-panel, [data-testid='master-search-filters']");
      if (panel) mount(panel);
    }
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scan();
    });
  }
  const root = document.getElementById("root");
  if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  schedule();
})();