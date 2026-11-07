/* Adds the worker guide to the older live search without changing its filters or results. */
(() => {
  "use strict";

  const slides = [
    {
      title: "Munkát keresel? Mutasd meg, mit tudsz.",
      intro: "Rövid útmutató a munkakeresői profil tervezett működéséhez.",
      notice: "Jelenleg a jelentkezési űrlap csak adminisztrátori ellenőrzésre küld adatlapot; nem hoz létre belépési fiókot. A külföldi társoldali megjelenés fejlesztés alatt áll, a nyilvános munkafeladat-feladás pedig szünetel.",
    },
    {
      title: "1. Ingyenes regisztráció, valódi adatokkal",
      points: [
        "A munkakeresés, a tervezett fiók és a hirdetésfeladás díjmentes.",
        "A regisztrációhoz valós személyes adatokat adsz meg; ezek nem kerülnek automatikusan a nyilvános profilra.",
        "A nyilvános megjelenésnél te választasz az anonim vagy a névvel megjelenő profil között.",
        "Névvel is megjelenhetsz keresztnévvel vagy becenévvel, vezetéknév nélkül – például: Ilona 26.",
      ],
    },
    {
      title: "2. Csak biztonságos adatot tegyél közzé",
      points: [
        "A nyilvános profilhoz ne tölts fel önéletrajzot.",
        "Ne írj telefonszámot, e-mail-címet, pontos lakcímet vagy más azonosító adatot a bemutatkozásba.",
        "A tervek szerint egy fényképet vagy a rendszer 20 választható ikonjának egyikét használhatod.",
        "Az elérhetőségedet te döntöd el, kivel osztod meg közvetlenül.",
      ],
    },
    {
      title: "3. Írd le, milyen munkát keresel",
      points: [
        "Külön jelölheted, milyen szakmákban dolgoztál korábban, és milyen területen keresel munkát.",
        "Válaszd ki, alkalmi, teljes vagy részmunkaidős munkát keresel-e.",
        "Jelöld a helyzetedet – például tanuló vagy nyugdíjas –, és azt is, ha új munkaterületre váltanál.",
        "A bemutatkozó szöveg 200–800 karakterben foglalja össze a tapasztalatodat és a célodat.",
      ],
    },
    {
      title: "4. Külföldi munkánál válaszd ki a nyelvet",
      points: [
        "Jelöld meg, melyik országban keresel munkát, például Magyarországon, Ausztriában vagy Németországban.",
        "Minden célországhoz az ott használt nyelven is add meg a bemutatkozást; Ausztriában és Németországban németül.",
        "A fordított bemutatkozás is 200–800 karakteres legyen, és pontosan tükrözze a magyar változatot.",
        "A megfelelő nyelvű szöveg nélkül a profil nem jelenik meg az adott célország listáján.",
      ],
    },
    {
      title: "5. Te döntesz a nyilvános megjelenésről",
      points: [
        "A profilod névvel vagy anonim módon jelenhet meg, az általad választott beállítás szerint.",
        "A hirdetés keretén belül látható lesz, melyik országból adtad fel – például: Magyarországról keres munkát.",
        "Csak az általad engedélyezett és adminisztrátor által jóváhagyott profil kerülhet nyilvános listára.",
        "Személyes kapcsolati adatokat a nyilvános lista nem jelenít meg.",
      ],
    },
    {
      title: "6. A munkaadóval közvetlenül egyeztetsz",
      points: [
        "Ha egy munkaadó érdeklődik, a munkáról és a bérről közvetlenül vele beszéled meg a részleteket.",
        "A munkáltatóval való megállapodás nem a Szakmester.hu-n keresztül történik.",
        "A munkakeresés ingyenes; a platform felől nem terhel jutalék, fizetési vagy szerződéskötési kötelezettség.",
        "A Szakmester.hu feladata a hirdetés nyilvánossá tétele, nem a felek közötti tárgyalás.",
      ],
    },
  ];

  const styles = `
    .worker-guide-live { margin: 0 auto 28px; max-width: 1100px; }
    .worker-guide-live__card { position: relative; overflow: hidden; min-height: 410px; display: flex; flex-direction: column; justify-content: center; padding: 32px; border: 1px solid rgba(255,255,255,.16); border-radius: 24px; color: #fff; background: #0d1b3e; box-shadow: 0 18px 50px rgba(16,33,74,.14); }
    .worker-guide-live__card::before { content: ""; position: absolute; inset: 0 0 auto; height: 8px; background: #f97316; }
    .worker-guide-live__eyebrow { width: fit-content; margin: 0 0 18px; padding-bottom: 5px; border-bottom: 2px solid #fbbf24; color: #fbbf24; font-size: 12px; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }
    .worker-guide-live__title { max-width: 850px; margin: 0; color: #fff; font-size: clamp(25px,4vw,40px); font-weight: 900; line-height: 1.12; }
    .worker-guide-live__card[data-slide="0"] .worker-guide-live__title { max-width: 650px; font-size: clamp(31px,5vw,49px); }
    .worker-guide-live__intro { max-width: 700px; margin: 22px 0 0; color: #fff; font-size: clamp(18px,2.4vw,25px); font-weight: 750; line-height: 1.35; }
    .worker-guide-live__notice { max-width: 700px; margin: 22px 0 0; padding: 4px 0 4px 15px; border-left: 4px solid #fbbf24; color: #e2e8f0; font-size: 14px; line-height: 1.7; }
    .worker-guide-live__points { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; margin: 26px 0 0; padding: 0; list-style: none; }
    .worker-guide-live__points li { display: flex; align-items: center; gap: 12px; min-height: 76px; padding: 15px 17px; border: 1px solid rgba(255,255,255,.16); border-radius: 15px; color: #fff; background: rgba(255,255,255,.07); font-size: 15px; font-weight: 700; line-height: 1.45; }
    .worker-guide-live__points li::before { content: ""; width: 10px; height: 10px; flex: 0 0 10px; background: #f97316; }
    .worker-guide-live__points li:nth-child(n+3)::before { background: #fbbf24; }
      .worker-guide-live__controls { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 14px; }
    .worker-guide-live__controls button { min-height: 44px; border: 1px solid #64748b; border-radius: 12px; color: #152750; background: #fff; font: inherit; font-weight: 750; cursor: pointer; }
    .worker-guide-live__controls button:hover:not(:disabled) { background: #eef2f7; }
    .worker-guide-live__controls button:focus-visible { outline: 3px solid #f97316; outline-offset: 3px; }
    .worker-guide-live__controls button:disabled { opacity: .45; cursor: not-allowed; }
    .worker-guide-live__arrow { display: inline-flex; align-items: center; gap: 7px; padding: 0 15px; }
    .worker-guide-live__steps { display: flex; justify-content: center; gap: 6px; }
    .worker-guide-live__steps button { width: 40px; padding: 0; }
    .worker-guide-live__steps button[aria-current="step"] { border-color: #f97316; color: #0d1b3e; background: #f97316; }
    .worker-guide-live__sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    @media (max-width: 680px) {
      .worker-guide-live__card { min-height: 0; padding: 25px 20px; }
      .worker-guide-live__points { grid-template-columns: 1fr; gap: 10px; margin-top: 20px; }
      .worker-guide-live__points li { min-height: 0; padding: 14px; font-size: 14px; }
      .worker-guide-live__controls { gap: 4px; }
      .worker-guide-live__steps { gap: 2px; }
      .worker-guide-live__steps button { width: 28px; min-height: 38px; }
      .worker-guide-live__arrow { padding: 0 7px; }
      .worker-guide-live__arrow span { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { .worker-guide-live__controls button { scroll-behavior: auto; } }
  `;

  function routePath() {
    return location.hash.split("?")[0].startsWith("#/")
      ? location.hash.split("?")[0].slice(1)
      : location.pathname;
  }

  function injectStyles() {
    if (document.getElementById("worker-guide-live-styles")) return;
    const style = document.createElement("style");
    style.id = "worker-guide-live-styles";
    style.textContent = styles;
    document.head.append(style);
  }

  function renderSlide(card, current, announce) {
    const slide = slides[current];
    card.dataset.slide = String(current);
    card.replaceChildren();

    const eyebrow = document.createElement("p");
    eyebrow.className = "worker-guide-live__eyebrow";
    eyebrow.textContent = "Szakmester.hu · Állásbörze";
    card.append(eyebrow);

    const title = document.createElement("h2");
    title.className = "worker-guide-live__title";
    title.id = "worker-guide-live-title";
    title.textContent = slide.title;
    card.append(title);

    if ("intro" in slide) {
      const intro = document.createElement("p");
      intro.className = "worker-guide-live__intro";
      intro.textContent = slide.intro;
      const notice = document.createElement("p");
      notice.className = "worker-guide-live__notice";
      notice.textContent = slide.notice;
      card.append(intro, notice);
    } else {
      const points = document.createElement("ul");
      points.className = "worker-guide-live__points";
      for (const point of slide.points) {
        const item = document.createElement("li");
        item.textContent = point;
        points.append(item);
      }
      card.append(points);
    }
    announce.textContent = `${current + 1}. dia, összesen ${slides.length} dia`;
  }

  function mount(host) {
    if (host.querySelector("[data-worker-seeker-presentation]") || host.querySelector(".worker-guide-live")) return;
    const hero = host.querySelector(".job-live__hero");
    const panel = host.querySelector(".job-live__panel");
    if (!hero || !panel) return;

    injectStyles();
    const guide = document.createElement("section");
    guide.className = "worker-guide-live";
    guide.setAttribute("aria-label", "Tájékoztató a munkakeresői profilról");

    const card = document.createElement("div");
    card.className = "worker-guide-live__card";
    card.tabIndex = 0;
    card.setAttribute("role", "region");
    card.setAttribute("aria-roledescription", "lapozható bemutató");
    card.setAttribute("aria-label", "Munkakeresői profil – lapozható tájékoztató");
    guide.append(card);

    const controls = document.createElement("div");
    controls.className = "worker-guide-live__controls";
    const previous = document.createElement("button");
    previous.className = "worker-guide-live__arrow";
    previous.type = "button";
    previous.setAttribute("aria-label", "Előző dia");
    previous.innerHTML = '<span aria-hidden="true">‹</span><span>Előző</span>';

    const steps = document.createElement("div");
    steps.className = "worker-guide-live__steps";
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", "Dia kiválasztása");
    const announce = document.createElement("span");
    announce.className = "worker-guide-live__sr-only";
    announce.setAttribute("aria-live", "polite");
    announce.setAttribute("aria-atomic", "true");

    const next = document.createElement("button");
    next.className = "worker-guide-live__arrow";
    next.type = "button";
    next.setAttribute("aria-label", "Következő dia");
    next.innerHTML = '<span>Következő</span><span aria-hidden="true">›</span>';

    let current = 0;
    const choose = (index) => {
      current = Math.max(0, Math.min(slides.length - 1, index));
      renderSlide(card, current, announce);
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
      for (const button of steps.querySelectorAll("button")) {
        if (Number(button.dataset.index) === current) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      }
    };

    slides.forEach((slide, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.index = String(index);
      button.setAttribute("aria-label", `${index + 1}. dia: ${slide.title}`);
      button.textContent = String(index + 1);
      button.addEventListener("click", () => choose(index));
      steps.append(button);
    });
    previous.addEventListener("click", () => choose(current - 1));
    next.addEventListener("click", () => choose(current + 1));
    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        choose(current + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        choose(current - 1);
      }
    });

    controls.append(previous, steps, next, announce);
    guide.append(controls);
    choose(0);
    hero.after(guide);
  }

  function scan() {
    if (routePath() !== "/allasborze-allashirdetesek-allas-kereses") return;
    if (document.querySelector("[data-worker-seeker-presentation], .worker-search__panel")) return;
    const host = document.querySelector(".worker-live.job-live");
    if (host) mount(host);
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