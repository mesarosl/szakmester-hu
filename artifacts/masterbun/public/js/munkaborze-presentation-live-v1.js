/* Narrow compatibility layer for the older Loopia frontend bundle.
   Inert when the native JobPostingPresentation component is present. */
(function () {
  "use strict";

  var slides = [
    {
      title: "Publicarea unei lucrări – în 3 pași simpli",
      intro: "Așa ajunge lucrarea ta la meșterii care lucrează în apropierea ta.",
      notice: "Informație în prezent: publicarea publică a lucrărilor este suspendată temporar."
    },
    {
      title: "1. Publici lucrarea – gratuit",
      points: [
        "Te înregistrezi, apoi descrii ce lucrare trebuie efectuată.",
        "Alegi meseria și introduci localitatea; strada și numărul casei nu le publicăm.",
        "Alegi un nume și date de contact: telefon sau e-mail.",
        "Publicarea lucrării și solicitarea de oferte sunt gratuite; despre prețul lucrării vă înțelegeți ulterior."
      ]
    },
    {
      title: "2. Meșterii locali află despre ea",
      points: [
        "Sistemul caută meșterii dintr-un perimetru de 60 km, în funcție de lucrare și de meserie.",
        "Meșterii vizați primesc notificare în profilul lor și prin e-mail, împreună cu un link către lucrare.",
        "Ei pot aplica și pot face ofertă primii.",
        "Persoana care publică împărtășește cu ei doar datele de contact pe care le-a permis."
      ]
    },
    {
      title: "3. Primești oferte, iar tu decizi",
      points: [
        "Meșterii aplică pentru lucrarea descrisă de tine.",
        "Analizezi ofertele și o alegi pe cea care corespunde tuturor așteptărilor tale.",
        "Detaliile lucrării și tariful le stabilești împreună cu meșterul ales.",
        "Nu ești obligat să accepți oferta nepotrivită."
      ]
    },
    {
      title: "Ce se întâmplă dacă nu există o ofertă potrivită?",
      points: [
        "După 24 de ore poți afișa sarcina și unui cerc mai larg, cu un buton.",
        "Dacă nici după 48 de ore nu există o ofertă potrivită, afișarea extinsă devine automată.",
        "În astfel de cazuri se pot înscrie și alți interesați.",
        "Adresa exactă și datele de contact nepermise nu vor fi nici atunci făcute publice."
      ]
    },
    {
      title: "Tu decizi asupra datelor tale",
      points: [
        "Sunt vizibile esența sarcinii și localitatea; strada și numărul casei nu.",
        "Poți folosi un nume ales și poți indica dacă să fii contactat telefonic sau prin e-mail.",
        "Doar contactul pe care l-ai permis poate fi publicat.",
        "Înregistrarea și publicarea publică a lucrărilor sunt în prezent suspendate; aceasta este prezentarea funcționării planificate."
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
    heading.appendChild(node("small", "", "Cum funcționează?"));
    heading.appendChild(node("h2", "", "Cum funcționează Târgul de Muncă?"));
    heading.appendChild(node("p", "", "Așa funcționează serviciul, atunci când anunțurile devin din nou disponibile"));
    root.appendChild(heading);
    var frame = node("div", "mbp-frame");
    frame.tabIndex = 0;
    frame.setAttribute("role", "region");
    frame.setAttribute("aria-label", "Funcționarea Târgului de Muncă – prezentare cu pagini răsfoibile");
    var content = node("div", "mbp-content");
    frame.appendChild(content);
    root.appendChild(frame);
    var nav = node("div", "mbp-nav");
    var previous = node("button", "", "‹");
    previous.type = "button";
    previous.setAttribute("aria-label", "Diapozitivul anterior");
    var pages = node("div", "mbp-pages");
    pages.setAttribute("role", "group");
    pages.setAttribute("aria-label", "Selectarea diapozitivului");
    var next = node("button", "", "›");
    next.type = "button";
    next.setAttribute("aria-label", "Diapozitivul următor");
    var pageButtons = slides.map(function (slide, index) {
      var button = node("button", "", String(index + 1));
      button.type = "button";
      button.setAttribute("aria-label", (index + 1) + ". dia:  " + slide.title);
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
      content.appendChild(node("span", "mbp-eyebrow", "MasterBun.ro · Târg de muncă"));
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
      if (headings[i].textContent.trim() !== "3 pași — de la solicitant la meșter") continue;
      var section = headings[i].closest("section");
      if (section && !section.hasAttribute("data-munkaborze-live") &&
          section.textContent.indexOf("Așa funcționează serviciul, atunci când anunțurile devin din nou disponibile") !== -1) {
        mount(section);
      }
      return;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", findSection);
  else findSection();
  new MutationObserver(findSection).observe(document.documentElement, { childList: true, subtree: true });
})();