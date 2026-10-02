/* Standalone guide for the older Loopia bundle. No changes to forms, filters or bundles. */
(() => {
  "use strict";

  const slides = [
    {
      title: "Mesterként itt kezdődik a bemutatkozás.",
      intro: "Mutasd meg, mivel foglalkozol, hol vállalsz munkát, és hogyan találhatnak meg a leendő ügyfeleid.",
      notice: "Az új regisztrációk jelenleg szünetelnek. Ez a bemutató a tervezett lehetőségeket ismerteti; a csomag választása nem aktivál profilt vagy szolgáltatást adminisztrátori jóváhagyás nélkül.",
    },
    {
      title: "1. Egy profil, több szakterület",
      points: [
        "A regisztrációban megadhatod a vállalkozás adatait és a bemutatkozásodat.",
        "Több szakmakategóriát és azok alkategóriáit is kiválaszthatod, hogy pontosabban leírhasd a munkádat.",
        "Megadhatod a weboldaladat és közösségi elérhetőségeidet.",
        "Több külön vállalkozás kezelése egy fiókból későbbi lehetőség; jelenleg nem elérhető.",
      ],
    },
    {
      title: "2. Ott jelenj meg, ahol dolgozol",
      points: [
        "Jelöld meg a munkavégzés megyéjét vagy tervezett területi körét.",
        "A más országban való megjelenés külön nyelvű bemutatkozást és jóváhagyást igényelhet.",
        "A külföldi megjelenés fejlesztési terv, jelenleg nem aktív publikációs lehetőség.",
        "A szakmakategórián belüli, tervezett 60 km-es és 24–48 órás első láthatóság még nincs bevezetve.",
      ],
    },
    {
      title: "3. Három csomag, 12 hónapos időtartammal",
      points: [
        "A tervezett fizetős csomagok neve: Minimalista, Profi és Maximalista.",
        "Mindhárom csomag tervezett időtartama 12 hónap.",
        "A pontos árak és csomagonkénti jogosultságok még nincsenek jóváhagyva; itt nem szerepel végleges ajánlat.",
        "A meglévő Szerencsés ajánlat külön lehetőség, nem része ennek a három csomagnak, és nem kerül megszüntetésre e bemutató miatt.",
      ],
    },
    {
      title: "4. További megjelenési lehetőségek",
      points: [
        "Csomagtól függően később felmerülhet szakmai termékkatalógus a saját termékeidhez, jutalék nélkül.",
        "A termékkatalógus tervezett lehetőség, nem jelenleg működő webshop.",
        "A tervek szerint más városban is adhatsz fel munkatárskereső hirdetést; a megkeresőnek nem feltétlenül kell regisztrált tagnak lennie.",
        "Ezek pontos feltételeit és csomaghoz kapcsolódó elérhetőségét később véglegesítik.",
      ],
    },
    {
      title: "5. Az ügyféllel te egyeztetsz",
      points: [
        "A bemutatkozás célja, hogy az érdeklődők – akár regisztráció nélkül – közvetlenül felvehessék veled a kapcsolatot.",
        "A munkáról, árról és feltételekről ti állapodtok meg egymással.",
        "A Szakmester.hu nem közvetít szerződést a felek között.",
        "A megjelenés nem garantál megkeresést vagy munkát; igazolt nagy forgalomra vonatkozó ígéretet sem teszünk.",
      ],
    },
    {
      title: "6. Előbb elbírálás, csak utána megjelenés",
      points: [
        "A regisztráció és az új kérelmek fogadása jelenleg szünetel.",
        "A bemutatóban szereplő csomag kiválasztása önmagában nem rendel meg és nem aktivál semmit.",
        "Amikor a jelentkezés újra elérhető lesz, a beküldött adatokat adminisztrátor ellenőrzi.",
        "Nyilvános profil vagy külön szolgáltatás csak jóváhagyás és a szüneteltetés feloldása után válhat elérhetővé.",
      ],
    },
  ];
  const css = `
    .master-guide-live{box-sizing:border-box;max-width:1100px;width:100%;margin:0 auto 30px;color:#10244a;font-family:inherit}
    .master-guide-live *{box-sizing:border-box}
    main.master-guide-live-host{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;max-width:1140px;width:100%;gap:16px}
    main.master-guide-live-host>.master-guide-live{flex:none;margin-bottom:0}
    main.master-guide-live-host>section:not(.master-guide-live){width:100%;max-width:768px;flex:none}
    .master-guide-live__card{position:relative;overflow:hidden;min-height:390px;padding:clamp(24px,4.5vw,52px);border:1px solid rgba(255,255,255,.15);border-radius:26px;background:#11254e;color:#faf8f2;box-shadow:0 20px 50px rgba(8,20,44,.16)}
    .master-guide-live__card:before{content:"";position:absolute;inset:0 0 auto;height:7px;background:#e96b16}
    .master-guide-live__top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:30px}
    .master-guide-live__eyebrow{margin:0;color:#f6bf58;font-size:12px;font-weight:850;text-transform:uppercase;letter-spacing:.14em}
    .master-guide-live__count{color:#d4dded;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
    .master-guide-live__title{max-width:760px;margin:0;color:#faf8f2;font-size:clamp(28px,4.4vw,46px);font-weight:900;line-height:1.13;letter-spacing:-.035em}
    .master-guide-live__card[data-slide="0"] .master-guide-live__title{max-width:720px;font-size:clamp(34px,5vw,56px)}
    .master-guide-live__intro{max-width:690px;margin:22px 0 0;color:#eef1f7;font-size:clamp(18px,2.3vw,23px);font-weight:700;line-height:1.42}
    .master-guide-live__notice{max-width:740px;margin:26px 0 0;padding:3px 0 3px 17px;border-left:3px solid #f6bf58;color:#d8e1ed;font-size:15px;line-height:1.6}
    .master-guide-live__points{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin:26px 0 0;padding:0;list-style:none}
    .master-guide-live__points li{display:flex;align-items:flex-start;gap:12px;min-height:74px;padding:17px;border:1px solid rgba(255,255,255,.16);border-radius:15px;background:rgba(255,255,255,.065);color:#f3f5f9;font-size:15px;font-weight:650;line-height:1.45}
    .master-guide-live__points li:before{content:"";flex:0 0 9px;width:9px;height:9px;margin-top:6px;background:#e96b16;transform:rotate(45deg)}
    .master-guide-live__points li:nth-child(n+3):before{background:#f6bf58}
    .master-guide-live__controls{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:15px}
    .master-guide-live__steps{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}
    .master-guide-live__controls button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;min-height:44px;padding:0 14px;border:1px solid #8291a9;border-radius:10px;background:#faf8f2;color:#10244a;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
    .master-guide-live__controls button:hover:not(:disabled){background:#e6ecf3}
    .master-guide-live__controls button:disabled{opacity:.46;cursor:not-allowed}
    .master-guide-live__controls button[aria-current="step"]{border-color:#e96b16;background:#e96b16;color:#10244a}
    .master-guide-live__controls button:focus-visible,.master-guide-live__card:focus-visible{outline:3px solid #e96b16;outline-offset:3px}
    .master-guide-live__progress{height:3px;margin-top:15px;border-radius:2px;background:#d5ddea;overflow:hidden}
    .master-guide-live__progress span{display:block;height:100%;background:#e96b16}
    .master-guide-live__sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    @media(max-width:700px){.master-guide-live__card{min-height:0;padding:27px 20px 30px}.master-guide-live__top{margin-bottom:25px}.master-guide-live__points{grid-template-columns:1fr;margin-top:20px}.master-guide-live__points li{min-height:0;padding:13px 14px;font-size:14px}.master-guide-live__controls{gap:5px}.master-guide-live__steps{gap:2px}.master-guide-live__steps button{min-width:32px;min-height:40px;padding:0 3px;font-size:12px}.master-guide-live__arrow-label{display:none}.master-guide-live__controls>.master-guide-live__arrow{min-width:42px;padding:0 9px}}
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
    let current = 0;
    function choose(index) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      const slide = slides[current];
      card.dataset.slide = String(current);
      const top = node("div", "master-guide-live__top");
      top.append(node("p", "master-guide-live__eyebrow", "Szakmester.hu / Mestereknek"), node("span", "master-guide-live__count", `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`));
      const title = node("h2", "master-guide-live__title", slide.title);
      card.replaceChildren(top, title);
      if (slide.intro) card.append(node("p", "master-guide-live__intro", slide.intro), node("p", "master-guide-live__notice", slide.notice));
      else {
        const list = node("ul", "master-guide-live__points");
        slide.points.forEach((point) => list.append(node("li", "", point)));
        card.append(list);
      }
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
      button.addEventListener("click", () => choose(i));
      steps.append(button);
    });
    previous.addEventListener("click", () => choose(current - 1));
    next.addEventListener("click", () => choose(current + 1));
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      choose(current + (event.key === "ArrowRight" ? 1 : -1));
    });
    controls.append(previous, steps, next);
    guide.append(card, instructions, controls, progress, announce);
    before.parentNode.insertBefore(guide, before);
    choose(0);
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
        // Insert before the registration content, never inside its form or navigation.
        const form = host.querySelector("form");
        const wizard = form && form.closest("section, article, .rounded-3xl, .max-w-3xl");
        const before = wizard && host.contains(wizard) && wizard !== host ? wizard : host.firstElementChild;
        if (before && before.parentNode) mount(before);
      }
    } else if (path === "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester" || path === "/mesterek" || path === "/szakmesterek") {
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