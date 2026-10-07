(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
/* Country-independent, additive styling of existing tips and existing admin previews. */
(() => {
  "use strict";
  const tipTitle = /tippek|tipps|tips|savjeti|saveti|савети|совети|nasveti|sfaturi|porady|consigli/i;
  let pending = false;
  function cards(grid) {
    const children = [...grid.children].filter(node =>
      node.matches("article, a, div") && node.querySelector("h2,h3,h4"));
    if (!children.length) return;
    grid.dataset.tipsPaperGrid = "true";
    grid.style.setProperty("--tips-paper-columns", String(Math.min(children.length, 6)));
    grid.style.setProperty("--tips-paper-columns-tablet", String(Math.min(children.length, 3)));
    grid.style.setProperty("--tips-paper-columns-phone", String(Math.min(children.length, 2)));
    children.forEach(node => { node.dataset.tipsPaperCard = "true"; });
  }
  function preview(node) {
    node.dataset.tipsPaperGrid = "true";
    node.dataset.tipsPaperPreview = "true";
    node.dataset.tipsPaperSurface = "true";
    if (node.matches("#articlePreviewModal .modal-body") &&
        !node.querySelector(":scope > [data-tips-paper-preview-body]")) {
      const body = document.createElement("div");
      body.dataset.tipsPaperPreviewBody = "true";
      while (node.firstChild) body.append(node.firstChild);
      node.append(body);
    }
    [...node.children].forEach(child => {
      if (!child.matches(".article-design-picker__preview-label,script,style"))
        child.dataset.tipsPaperCard = "true";
    });
  }
  function scan() {
    pending = false;
    const admin = /(?:^|\/)admin(?:\/|$)/.test(__mirrorPath());
    if (admin) {
      document.querySelectorAll("[data-article-preview], #articlePreviewModal .modal-body").forEach(preview);
      // The older country admins have a custom modal, not Bootstrap's .modal-body.
      const content = document.querySelector("#articlePreviewModal #apContent");
      if (content && !content.closest("[data-tips-paper-preview]")) {
        const frame = document.createElement("div");
        frame.dataset.tipsPaperGrid = "true";
        frame.dataset.tipsPaperPreview = "true";
        frame.dataset.tipsPaperSurface = "true";
        content.before(frame);
        frame.append(content);
        content.dataset.tipsPaperCard = "true";
        content.style.padding = "20px";
      }
      return;
    }
    const route = decodeURI(location.hash.startsWith("#/") ? location.hash.slice(1) : __mirrorPath());
    const tipRoute = /\/(?:tippek-trukkok|tipps-tricks|tips|savjeti|saveti|nasveti|soveti|совети|савети|sfaturi|porady|consigli)(?:\/|$|[?#])/i.test(route);
    const gridSelector = ".country-tips-grid,.country-article-grid,.grid,[class*='tip'][class*='grid'],[class*='article'][class*='grid'],[class*='info'][class*='grid'],[class*='info'][class*='cards']";
    for (const heading of document.querySelectorAll("h1")) {
      if (!tipRoute && !tipTitle.test(heading.textContent || "")) continue;
      let main = heading.closest(".country-tips-page,.country-editorial--tips,main,[data-tips-page]");
      if (!main) {
        let ancestor = heading.parentElement;
        for (let depth = 0; ancestor && depth < 5; depth++, ancestor = ancestor.parentElement) {
          if (ancestor.matches("body,#root")) break;
          if (ancestor.querySelector(gridSelector)) { main = ancestor; break; }
        }
      }
      if (!main) continue;
      main.dataset.tipsPaperSurface = "true";
      const candidates = main.querySelectorAll(gridSelector);
      candidates.forEach(cards);
      if (!main.querySelector("[data-tips-paper-grid]")) {
        main.querySelectorAll("div,section").forEach(node => {
          if (getComputedStyle(node).display === "grid") cards(node);
        });
      }
    }
    // Some country-localized informational tips pages use an article as their root.
    document.querySelectorAll(".country-tips-page").forEach(page => {
      page.dataset.tipsPaperSurface = "true";
      page.querySelectorAll(".country-tips-grid").forEach(cards);
    });
    document.querySelectorAll(".nl-article-archive > a").forEach(card => {
      const grid = document.createElement("div");
      card.before(grid);
      grid.append(card);
      cards(grid);
    });
    document.querySelectorAll(".nl-tyre-article .nl-article-prose").forEach(content => {
      if (content.parentElement.hasAttribute("data-tips-paper-detail-frame")) return;
      const frame = document.createElement("div");
      frame.dataset.tipsPaperDetailFrame = "true";
      frame.dataset.tipsPaperGrid = "true";
      frame.dataset.tipsPaperPreview = "true";
      content.before(frame);
      frame.append(content);
      content.dataset.tipsPaperCard = "true";
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(scan, 100);
  }
  function start() {
    const observer = new MutationObserver(changes => {
      if (changes.some(change => change.type === "characterData" || change.addedNodes.length || change.removedNodes.length)) schedule();
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    addEventListener("hashchange", schedule);
    addEventListener("popstate", schedule);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
/* Approved Hungarian planning notes, localized. Informational snippets, not published articles. */
(() => {
  "use strict";
  const copy = {
    hu: ["Sfaturi și trucuri", "Mici, utile puncte de sprijin pentru o renovare mai liniștită — de la prima întrebare până la ultimul act.", [
      ["Planificare", "Notați sarcinile!", "Lista exactă a sarcinilor ajută ca meșterul și dumneavoastră să aveți în vedere același lucru atunci când se întocmește oferta."],
      ["Ofertă de preț", "Solicitați o ofertă detaliată!", "Costul materialelor și manopera ar trebui să apară separat. Astfel, ofertele sunt mai ușor de comparat."],
      ["Alegerea meșterului", "Consultați referințele!", "Solicitați exemple de lucrări similare și discutați cu specialistul despre experiența sa anterioară."],
      ["Organizare", "Să fie fixate termenele-limită!", "Discutați despre începere, finalizarea estimată și, de asemenea, despre modul în care se semnalează unul altuia în caz de modificare."],
      ["Alegerea materialelor", "Stabiliți împreună materialele!", "Înainte de achiziție, clarificați tipul, cantitatea și cine se ocupă de materiale."],
      ["Predare", "Păstrați documentele!", "Păstrați împreună factura, oferta și documentele de garanție, într-un loc ușor de găsit."]
    ]],
    de: ["Tipps & Tricks", "Indicații practice pentru un proiect bine pregătit.", [
      ["Planung", "Schreiben Sie die Aufgaben auf!", "Eine genaue Aufgabenliste hilft Ihnen und dem Fachbetrieb, bei der Angebotserstellung dasselbe Vorhaben zu verstehen."],
      ["Angebot", "Bitten Sie um ein detailliertes Angebot!", "Costurile materialelor și costurile de manoperă ar trebui prezentate separat. Astfel, ofertele pot fi comparate mai ușor."],
      ["Betriebsauswahl", "Verificați referințele!", "Fragen Sie nach vergleichbaren Arbeiten und besprechen Sie die bisherigen Erfahrungen des Fachbetriebs."],
      ["Organisation", "Vereinbaren Sie die Termine!", "Klären Sie Beginn, voraussichtlichen Abschluss und die gegenseitige Information bei Änderungen."],
      ["Material", "Stimmen Sie die Materialien ab!", "Stabiliți înainte de achiziție cantitățile și calitățile necesare, precum și cine este responsabil de procurare."],
      ["Predare", "Bewahren Sie die Unterlagen auf!", "Halten Sie Rechnung, Angebot und Garantieunterlagen zusammen an einem leicht auffindbaren Ort."]
    ]],
    nl: ["Tips & trucs", "Praktische tips om je werkzaamheden goed voor te bereiden.", [
      ["Planning", "Schrijf de werkzaamheden op!", "Een duidelijke takenlijst helpt jou en de vakmens om bij het maken van een offerte hetzelfde voor ogen te hebben."],
      ["Offerte", "Vraag een gespecificeerde offerte!", "Laat materiaal- en arbeidskosten apart vermelden. Zo kun je offertes gemakkelijker vergelijken."],
      ["Vakmens kiezen", "Bekijk eerdere werkzaamheden!", "Vraag naar vergelijkbare projecten en bespreek de eerdere ervaring van de vakmens."],
      ["Organisatie", "Leg de planning vast!", "Spreek de start, de verwachte afronding en de communicatie bij wijzigingen af."],
      ["Materialen", "Overleg over de materialen!", "Discutați înainte de cumpărare cantitățile, calitatea și cine cumpără materialele."],
      ["Oplevering", "Bewaar de documenten!", "Bewaar factuur, offerte en garantiedocumenten bij elkaar op een gemakkelijk terug te vinden plek."]
    ]],
    hr: ["Savjeti i trikovi", "Praktični savjeti za mirniju pripremu radova.", [
      ["Planiranje", "Zapišite sve zadatke!", "Precizan popis zadataka pomaže da vi i majstor pri izradi ponude imate isti plan."],
      ["Ponuda", "Zatražite detaljnu ponudu!", "Troškovi materijala i rada trebaju biti odvojeni. Tako je ponude lakše usporediti."],
      ["Odabir majstora", "Provjerite prethodne radove!", "Zatražite primjere sličnih radova i razgovarajte o dosadašnjem iskustvu majstora."],
      ["Organizacija", "Dogovorite rokove!", "Dogovorite početak, očekivani završetak i način obavještavanja u slučaju promjena."],
      ["Materijali", "Dogovorite izbor materijala!", "Prije kupnje uskladite količine, kvalitetu i odgovornost za nabavu materijala."],
      ["Primopredaja", "Sačuvajte dokumente!", "Račun, ponudu i jamstvene dokumente držite zajedno na mjestu gdje ih lako možete pronaći."]
    ]],
    sr: ["Saveti i trikovi", "Praktični saveti za mirniju pripremu radova.", [
      ["Planiranje", "Zapišite sve zadatke!", "Precizan spisak zadataka pomaže da vi i majstor pri izradi ponude imate isti plan."],
      ["Ponuda", "Zatražite detaljnu ponudu!", "Troškovi materijala i rada treba da budu odvojeni. Tako je ponude lakše uporediti."],
      ["Izbor majstora", "Proverite prethodne radove!", "Zatražite primere sličnih radova i razgovarajte o dosadašnjem iskustvu majstora."],
      ["Organizacija", "Dogovorite rokove!", "Dogovorite početak, očekivani završetak i način obaveštavanja u slučaju promena."],
      ["Materijali", "Dogovorite izbor materijala!", "Pre kupovine usaglasite količine, kvalitet i odgovornost za nabavku materijala."],
      ["Primopredaja", "Sačuvajte dokumente!", "Račun, ponudu i garantne dokumente držite zajedno na mestu gde ih lako možete pronaći."]
    ]],
    "sr-Cyrl": ["Савети и трикови", "Практични савети за мирнију припрему радова.", [
      ["Планирање", "Запишите све задатке!", "Прецизан списак задатака помаже да ви и мајстор при изради понуде имате исти план."],
      ["Понуда", "Затражите детаљну понуду!", "Трошкови материјала и рада треба да буду одвојени. Тако је понуде лакше упоредити."],
      ["Избор мајстора", "Проверите претходне радове!", "Затражите примере сличних радова и разговарајте о досадашњем искуству мајстора."],
      ["Организација", "Договорите рокове!", "Договорите почетак, очекивани завршетак и начин обавештавања у случају промена."],
      ["Материјали", "Договорите избор материјала!", "Пре куповине усагласите количине, квалитет и одговорност за набавку материјала."],
      ["Примопредаја", "Сачувајте документе!", "Рачун, понуду и гарантне документе држите заједно на месту где их лако можете пронаћи."]
    ]],
    sl: ["Nasveti in triki", "Praktični nasveti za mirnejšo pripravo del.", [
      ["Načrtovanje", "Zapišite vse naloge!", "Natančen seznam nalog pomaga, da imata vi in mojster pri pripravi ponudbe enak načrt."],
      ["Ponudba", "Prosite za podrobno ponudbo!", "Stroški materiala in dela naj bodo ločeni. Tako boste ponudbe lažje primerjali."],
      ["Izbira mojstra", "Preverite reference!", "Prosite za primere podobnih del in se pogovorite o dosedanjih izkušnjah mojstra."],
      ["Organizacija", "Dogovorite se o rokih!", "Določite začetek, predvideni zaključek in način obveščanja ob spremembah."],
      ["Materiali", "Dogovorite se o materialih!", "Pred nakupom uskladite količine, kakovost in odgovornost za nabavo materiala."],
      ["Predaja", "Shranite dokumente!", "Račun, ponudbo in garancijske dokumente hranite skupaj na lahko dostopnem mestu."]
    ]],
    bs: ["Savjeti i trikovi", "Praktični savjeti za mirniju pripremu radova.", [
      ["Planiranje", "Zapišite sve zadatke!", "Precizan spisak zadataka pomaže da vi i majstor pri izradi ponude imate isti plan."],
      ["Ponuda", "Zatražite detaljnu ponudu!", "Troškovi materijala i rada trebaju biti odvojeni. Tako je ponude lakše uporediti."],
      ["Izbor majstora", "Provjerite prethodne radove!", "Zatražite primjere sličnih radova i razgovarajte o dosadašnjem iskustvu majstora."],
      ["Organizacija", "Dogovorite rokove!", "Dogovorite početak, očekivani završetak i način obavještavanja u slučaju promjena."],
      ["Materijali", "Dogovorite izbor materijala!", "Prije kupovine usaglasite količine, kvalitet i odgovornost za nabavku materijala."],
      ["Primopredaja", "Sačuvajte dokumente!", "Račun, ponudu i garantne dokumente držite zajedno na mjestu gdje ih lako možete pronaći."]
    ]],
    mk: ["Совети и трикови", "Практични совети за помирна подготовка на работите.", [
      ["Планирање", "Запишете ги сите задачи!", "Прецизниот список на задачи помага вие и мајсторот да имате ист план при подготовката на понудата."],
      ["Понуда", "Побарајте детална понуда!", "Трошоците за материјали и работа треба да бидат одделни. Така полесно ќе ги споредите понудите."],
      ["Избор на мајстор", "Проверете ги претходните работи!", "Побарајте примери за слични работи и разговарајте за досегашното искуство на мајсторот."],
      ["Организација", "Договорете ги роковите!", "Договорете го почетокот, очекуваното завршување и известувањето во случај на промени."],
      ["Материјали", "Договорете го изборот на материјали!", "Пред купувањето усогласете ги количините, квалитетот и одговорноста за набавката."],
      ["Примопредавање", "Зачувајте ги документите!", "Чувајте ги фактурата, понудата и гарантните документи заедно на лесно достапно место."]
    ]],
    ro: ["Sfaturi și trucuri", "Sfaturi practice pentru pregătirea lucrărilor fără griji.", [
      ["Planificare", "Notați toate lucrările!", "O listă precisă vă ajută pe dumneavoastră și pe meșter să aveți același plan la pregătirea ofertei."],
      ["Ofertă", "Cereți o ofertă detaliată!", "Costurile materialelor și manopera trebuie indicate separat. Astfel, ofertele sunt mai ușor de comparat."],
      ["Alegerea meșterului", "Verificați lucrările anterioare!", "Cereți exemple de lucrări similare și discutați despre experiența meșterului."],
      ["Organizare", "Stabiliți termenele!", "Conveniți data începerii, finalizarea estimată și modul de comunicare în cazul unor schimbări."],
      ["Materiale", "Discutați despre materiale!", "Înainte de cumpărare, stabiliți cantitățile, calitatea și cine se ocupă de achiziție."],
      ["Predare", "Păstrați documentele!", "Păstrați factura, oferta și documentele de garanție împreună, într-un loc ușor de găsit."]
    ]],
    pl: ["Sfaturi și indicații", "Indicații practice care ușurează pregătirea lucrărilor.", [
      ["Planowanie", "Spisz wszystkie zadania!", "Dokładna lista zadań pomaga Tobie i fachowcowi uzgodnić ten sam zakres prac przy przygotowaniu wyceny."],
      ["Wycena", "Cereți o ofertă detaliată!", "Costurile materialelor și ale manoperei ar trebui menționate separat. Astfel, ofertele pot fi comparate mai ușor."],
      ["Alegerea specialistului", "Sprawdź wcześniejsze realizacje!", "Poproś o przykłady podobnych prac i porozmawiaj o dotychczasowym doświadczeniu fachowca."],
      ["Organizacja", "Ustal terminy!", "Stabiliți începutul, sfârșitul preconizat și modul de informare despre modificări."],
      ["Materiały", "Stabiliți alegerea materialelor!", "Înainte de cumpărare, stabiliți cantitățile, calitatea și cine răspunde de achiziția materialelor."],
      ["Recepție", "Zachowaj dokumenty!", "Przechowuj fakturę, ofertę i dokumenty gwarancyjne razem, w łatwo dostępnym miejscu."]
    ]],
    it: ["Consigli e suggerimenti", "Consigli pratici per preparare i lavori con tranquillità.", [
      ["Pianificazione", "Elencate tutti i lavori!", "Un elenco preciso aiuta voi e l'artigiano a condividere lo stesso progetto quando viene preparato il preventivo."],
      ["Preventivo", "Chiedete un preventivo dettagliato!", "Materiali e manodopera devono essere indicati separatamente. Così i preventivi sono più facili da confrontare."],
      ["Scelta dell'artigiano", "Verificate i lavori precedenti!", "Chiedete esempi di lavori simili e parlate dell'esperienza dell'artigiano."],
      ["Organizzazione", "Concordate le scadenze!", "Definite l'inizio, la conclusione prevista e come comunicarvi eventuali cambiamenti."],
      ["Materiali", "Concordate i materiali!", "Prima dell'acquisto chiarite quantità, qualità e chi si occupa dell'approvvigionamento."],
      ["Consegna", "Conservate i documenti!", "Tenete fattura, preventivo e documenti di garanzia insieme, in un luogo facile da ritrovare."]
    ]]
  };
  const source = document.currentScript?.src;
  const assetRoot = source ? new URL("../../", source).pathname.replace(/\/$/, "") : "";
  function context() {
    let route = location.hash.startsWith("#/") ? location.hash.slice(1) : __mirrorPath();
    try { route = decodeURI(route); } catch (_) { return null; }
    route = route.split(/[?#]/)[0].replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
    if (assetRoot && route.startsWith(assetRoot + "/")) route = route.slice(assetRoot.length);
    else if (route === assetRoot) route = "/";
    if (/(?:^|\/)admin(?:\/|$)/.test(route)) return null;
    const site = location.hostname + assetRoot;
    const list = /^\/(?:[^/]+\/)?(?:tippek-trukkok|tipps-tricks|tips|savjeti|saveti|савети|nasveti|soveti|совети|sfaturi|porady|consigli)$/.test(route);
    if (/szakmester/.test(site)) return list ? { locale: "hu", route, list } : null; // Keep the Hungarian homepage's existing approved block.
    if (/fachmeister/.test(site)) return list || /^\/(?:at|de)?$/.test(route) ? { locale: "de", route, list } : null;
    if (/mojmajstor/.test(site)) {
      const countries = { "/": "hr", "/hrvatska": "hr", "/srbija": "sr", "/slovenija": "sl",
        "/bosna": "bs", "/crna-gora": "sr", "/makedonija": "mk" };
      const countryRoute = list ? "/" + route.split("/")[1] : route;
      let locale = countries[countryRoute] || (list && route.split("/").length === 2 ? "hr" : null);
      if (!locale) return null;
      if (countryRoute === "/srbija" && (document.querySelector('[lang="sr-Cyrl"]') || /(?:script|pismo)=(?:cyr|cir|cyrl)/i.test(location.hash + location.search))) locale = "sr-Cyrl";
      if (countryRoute === "/crna-gora") locale = "bs"; // Existing Montenegrin pages use Ijekavian.
      return { locale, route, list };
    }
    for (const [name, locale] of [["werkbijons", "nl"], ["masterbun", "ro"], ["dobrymistrz", "pl"], ["mastrolavoro", "it"]]) {
      if (site.includes(name)) return list || ["/", "/index.html"].includes(route) ? { locale, route, list } : null;
    }
    return null;
  }
  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  let pending = false;
  function scan() {
    pending = false;
    const current = context();
    document.querySelectorAll("[data-country-home-created],[data-country-tips-created]").forEach(node => {
      if (!current || node.dataset.notesRoute !== current.route || node.lang !== current.locale) node.remove();
    });
    document.querySelectorAll("[data-country-home-notes],[data-country-tip-notes]").forEach(node => {
      if (!current || node.dataset.notesRoute !== current.route || node.lang !== current.locale) node.remove();
    });
    if (!current || document.querySelector(current.list ? "[data-country-tip-notes]" : "[data-country-home-notes]")) return;
    const main = document.querySelector(".country-tips-page,.country-article-hub,main");
    if (!main || !main.querySelector("h1,h2")) return;
    const data = copy[current.locale];
    const promo = current.list ? null : main.querySelector(".country-home-tips,.country-tips-promo");
    const section = promo || element("section", "", "country-home-notes-section");
    section.dataset.countryHomeTips = "true";
    if (!promo) {
      section.lang = current.locale;
      section.dataset[current.list ? "countryTipsCreated" : "countryHomeCreated"] = "true";
      section.dataset.notesRoute = current.route;
      if (current.list) section.dataset.tipsShortGuide = "true";
      section.append(element("h2", data[0]), element("p", data[1], "tips-home-description"));
      const news = [...main.querySelectorAll("h2")].find(node => /nieuws|neuigkeiten|vijesti|новости|știri|wiadomości|notizie/i.test(node.textContent));
      const anchor = news?.closest("section");
      if (current.list) {
        const header = main.querySelector("h1")?.closest("header");
        if (header && header !== main) header.after(section);
        else main.prepend(section);
      } else if (anchor) anchor.before(section);
      else main.append(section);
    }
    const grid = element("div");
    grid.dataset[current.list ? "countryTipNotes" : "countryHomeNotes"] = "true";
    grid.dataset.notesRoute = current.route;
    grid.dataset.tipsPaperGrid = "true";
    grid.lang = current.locale;
    for (const [index, note] of data[2].entries()) {
      const card = element("article", "", "tips-home-note");
      card.dataset.tipsPaperCard = "true";
      const number = element("span", String(index + 1).padStart(2, "0"), "tips-home-number");
      number.setAttribute("aria-hidden", "true");
      card.append(number, element("p", note[0], "tips-home-category"), element("h3", note[1]), element("p", note[2], "tips-home-excerpt"));
      grid.append(card);
    }
    section.append(grid);
    if (!current.list && ["ro", "pl", "it"].includes(current.locale)) {
      const paths = { ro: "sfaturi", pl: "porady", it: "consigli" };
      const link = element("a", data[0], "tips-home-description");
      link.href = assetRoot + "/" + paths[current.locale] + "/" + (assetRoot ? "index.html" : "");
      section.append(link);
    }
  }
  function schedule() {
    if (pending) return;
    pending = true; setTimeout(scan, 150);
  }
  function start() {
    new MutationObserver(changes => {
      if (changes.some(change => change.addedNodes.length || change.removedNodes.length)) schedule();
    }).observe(document.body, { subtree: true, childList: true });
    addEventListener("hashchange", schedule); addEventListener("popstate", schedule); schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();

})();