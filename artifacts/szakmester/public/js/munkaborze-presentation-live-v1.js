/* Narrow compatibility layer for the older Loopia frontend bundle.
   Inert when the native JobPostingPresentation component is present. */
(function () {
  "use strict";

  var slides = [
    {
      title: "Munka feladása – 3 egyszerű lépésben",
      intro: "Így jut el a feladatod a közeledben dolgozó mesterekhez.",
      notice: "Jelenleg tájékoztató: a nyilvános feladatfeladás átmenetileg szünetel."
    },
    {
      title: "1. Feladod a munkát – ingyen",
      points: [
        "Regisztrálsz, majd leírod, milyen munkát kell elvégezni.",
        "Kiválasztod a szakmát és megadod a települést; utcát és házszámot nem teszünk közzé.",
        "Választasz nevet és kapcsolattartást: telefon vagy e-mail.",
        "A feladat feladása és az ajánlatkérés ingyenes; a munka díjáról később egyeztek meg."
      ]
    },
    {
      title: "2. A helyi mesterek értesülnek róla",
      points: [
        "A rendszer a feladat és a szakma alapján keresi a 60 km-en belüli mestereket.",
        "Az érintett mesterek adatlapjukon és e-mailben kapnak értesítést és linket a feladathoz.",
        "Elsőként ők jelentkezhetnek és tehetnek ajánlatot.",
        "A feladó csak az általa engedélyezett elérhetőséget osztja meg velük."
      ]
    },
    {
      title: "3. Ajánlatokat kapsz, és te döntesz",
      points: [
        "A mesterek jelentkeznek az általad leírt munkára.",
        "Átnézed az ajánlatokat, és kiválasztod azt, amelyik megfelel minden elvárásodnak.",
        "A munka részleteit és díját a választott mesterrel egyezteted.",
        "Nem kötelező elfogadnod a nem megfelelő ajánlatot."
      ]
    },
    {
      title: "Mi történik, ha nincs megfelelő ajánlat?",
      points: [
        "24 óra után egy gombbal szélesebb körben is megjelenítheted a feladatot.",
        "Ha 48 óra után sincs megfelelő ajánlat, a szélesebb megjelenés automatikus.",
        "Ilyenkor más érdeklődők is jelentkezhetnek.",
        "A pontos cím és a nem engedélyezett elérhetőség ekkor sem kerül nyilvánosságra."
      ]
    },
    {
      title: "Te döntesz az adataidról",
      points: [
        "A feladat lényege és a település látható; az utca és a házszám nem.",
        "Használhatsz választott nevet, és megadhatod, hogy telefonon vagy e-mailben keressenek.",
        "Csak az általad engedélyezett kapcsolat kerülhet ki.",
        "A regisztráció és a nyilvános feladatfeladás jelenleg szünetel; ez a tervezett működés bemutatása."
      ]
    }
  ];

  var css = document.createElement("style");
  css.textContent = [
    "section[data-munkaborze-live] > :not(#munkaborze-presentation-live){display:none!important}",
    "#munkaborze-presentation-live{max-width:1024px;margin:0 auto;padding:0 16px;color:#fff;font-family:Inter,system-ui,sans-serif}",
    "#munkaborze-presentation-live *{box-sizing:border-box}",
    ".mbp-title{text-align:center;margin:0 0 28px}.mbp-title small{display:block;color:#f97316;font-size:12px;font-weight:900;letter-spacing:.15em;text-transform:uppercase}",
    ".mbp-title h2{font-size:clamp(26px,4vw,38px);margin:8px 0;color:white;line-height:1.15}",
    ".mbp-title p{color:#cbd5e1;font-size:14px;margin:0}",
    ".mbp-frame{position:relative;aspect-ratio:16/9;min-height:465px;border:1px solid #ffffff30;border-top:8px solid #f97316;border-radius:24px;overflow:hidden;background:#0d1b3e;box-shadow:0 20px 48px #0005;outline-offset:4px}",
    ".mbp-frame:focus-visible,.mbp-nav button:focus-visible{outline:3px solid #fbbf24}",
    ".mbp-frame.cover{background:linear-gradient(90deg,#0d1b3e 0%,#0d1b3ef2 45%,#0d1b3e4d 100%),url('/images/hero-1-1408.webp') right center/cover}",
    ".mbp-content{height:100%;display:flex;flex-direction:column;justify-content:center;padding:6%;position:relative}",
    ".mbp-eyebrow{display:inline-block;align-self:flex-start;border-bottom:2px solid #fbbf24;color:#fbbf24;font-weight:900;letter-spacing:.12em;text-transform:uppercase;font-size:12px;padding-bottom:4px;margin-bottom:18px}",
    ".mbp-content h3{font-size:clamp(25px,4vw,43px);line-height:1.13;font-weight:900;margin:0;max-width:880px;color:#fff}",
    ".mbp-frame.cover h3{max-width:620px;font-size:clamp(32px,5vw,50px)}",
    ".mbp-intro{max-width:650px;margin-top:24px;font-size:clamp(18px,2.5vw,26px);font-weight:800;line-height:1.3}",
    ".mbp-notice{max-width:650px;margin-top:24px;padding-left:18px;border-left:4px solid #fbbf24;font-size:16px;line-height:1.5;color:#e2e8f0}",
    ".mbp-points{list-style:none;padding:0;margin:24px 0 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}",
    ".mbp-points li{display:flex;align-items:center;gap:12px;padding:18px 20px;border:1px solid #ffffff30;background:#ffffff12;border-radius:16px;font-size:clamp(15px,1.65vw,19px);line-height:1.35;font-weight:800}",
    ".mbp-points li:before{content:'';display:block;width:12px;height:12px;flex:none;background:#f97316}",
    ".mbp-points li:nth-child(n+3):before{background:#fbbf24}",
    ".mbp-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:18px}",
    ".mbp-nav button{background:#ffffff1c;color:white;border:1px solid #ffffff45;border-radius:10px;cursor:pointer;font-weight:800;height:44px;min-width:40px;padding:0 12px}",
    ".mbp-nav button:hover:not(:disabled){background:#ffffff33}",
    ".mbp-nav button:disabled{opacity:.4;cursor:not-allowed}",
    ".mbp-pages{display:flex;align-items:center;justify-content:center;gap:6px}",
    ".mbp-pages button{min-width:38px;padding:0 7px}",
    ".mbp-pages button[aria-current=step]{background:#f97316;border-color:#f97316;color:#0d1b3e}",
    "@media(max-width:680px){.mbp-frame{min-height:540px;aspect-ratio:auto}.mbp-content{justify-content:flex-start;padding:28px 22px}.mbp-content h3{font-size:27px}.mbp-frame.cover h3{font-size:34px;margin-top:42px}.mbp-points{grid-template-columns:1fr;gap:9px;margin-top:22px}.mbp-points li{font-size:15px;padding:12px}.mbp-title{margin-bottom:18px}.mbp-nav .mbp-label{display:none}.mbp-pages button{min-width:32px;height:40px;padding:0 4px}.mbp-frame.cover{background-position:center,right center}}"
  ].join("");
  document.head.appendChild(css);

  function node(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function mount(section) {
    var root = node("div");
    root.id = "munkaborze-presentation-live";
    root.setAttribute("data-munkaborze-presentation", "");
    var heading = node("div", "mbp-title");
    heading.appendChild(node("small", "", "Hogy működik?"));
    heading.appendChild(node("h2", "", "Hogyan működik a Munkabörze?"));
    heading.appendChild(node("p", "", "Így működik a szolgáltatás, amikor a hirdetések újra elérhetők"));
    root.appendChild(heading);
    var frame = node("div", "mbp-frame");
    frame.tabIndex = 0;
    frame.setAttribute("role", "region");
    frame.setAttribute("aria-label", "A Munkabörze működése – lapozható bemutató");
    var content = node("div", "mbp-content");
    frame.appendChild(content);
    root.appendChild(frame);
    var nav = node("div", "mbp-nav");
    var previous = node("button", "", "‹");
    previous.type = "button";
    previous.setAttribute("aria-label", "Előző dia");
    var pages = node("div", "mbp-pages");
    pages.setAttribute("role", "group");
    pages.setAttribute("aria-label", "Dia kiválasztása");
    var next = node("button", "", "›");
    next.type = "button";
    next.setAttribute("aria-label", "Következő dia");
    var pageButtons = slides.map(function (slide, index) {
      var button = node("button", "", String(index + 1));
      button.type = "button";
      button.setAttribute("aria-label", (index + 1) + ". dia: " + slide.title);
      button.addEventListener("click", function () { render(index); });
      pages.appendChild(button);
      return button;
    });
    previous.addEventListener("click", function () { render(current - 1); });
    next.addEventListener("click", function () { render(current + 1); });
    frame.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        render(current + (event.key === "ArrowRight" ? 1 : -1));
      }
    });
    nav.appendChild(previous);
    nav.appendChild(pages);
    nav.appendChild(next);
    root.appendChild(nav);

    var current = 0;
    function render(index) {
      if (index < 0 || index >= slides.length) return;
      current = index;
      var slide = slides[index];
      frame.classList.toggle("cover", index === 0);
      content.replaceChildren();
      content.appendChild(node("span", "mbp-eyebrow", "Szakmester.hu · Munkabörze"));
      content.appendChild(node("h3", "", slide.title));
      if (slide.intro) {
        content.appendChild(node("p", "mbp-intro", slide.intro));
        content.appendChild(node("p", "mbp-notice", slide.notice));
      } else {
        var list = node("ul", "mbp-points");
        slide.points.forEach(function (point) { list.appendChild(node("li", "", point)); });
        content.appendChild(list);
      }
      previous.disabled = index === 0;
      next.disabled = index === slides.length - 1;
      pageButtons.forEach(function (button, position) {
        if (position === index) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
    }
    render(0);
    section.appendChild(root);
    section.setAttribute("data-munkaborze-live", "");
  }

  function findSection() {
    if (document.querySelector("[data-munkaborze-presentation]")) return;
    var headings = document.querySelectorAll("section h2");
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].textContent.trim() !== "3 lépés — megrendelőtől a mesterig") continue;
      var section = headings[i].closest("section");
      if (section && !section.hasAttribute("data-munkaborze-live") &&
          section.textContent.indexOf("Így működik a szolgáltatás, amikor a hirdetések újra elérhetők") !== -1) {
        mount(section);
      }
      return;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", findSection);
  else findSection();
  new MutationObserver(findSection).observe(document.documentElement, { childList: true, subtree: true });
})();