(function () {
  'use strict';

  var script = document.currentScript;
  var baseValue = script && script.getAttribute('data-base');
  var baseUrl;
  try {
    baseUrl = new URL(baseValue || '../', script && script.src ? script.src : window.location.href);
  } catch (error) {
    baseUrl = new URL('../', window.location.href);
  }
  if (!baseUrl.pathname.endsWith('/')) baseUrl.pathname += '/';

  var ROOT_ID = 'jst-job-seeker-toolkit-v1';
  var MODAL_ID = 'jst-job-seeker-modal-v1';
  var cachedManifest = null;
  var loadingPromise = null;
  var observerTimer = null;
  var currentModal = null;
  var previousFocus = null;
  var previousBodyOverflow = '';
  var mountedRoute = false;

  var guideContent = [
    {
      title: 'Beszélgetés az állásinterjún',
      intro: 'A jó beszélgetés nem előadás: figyelj a kérdésre, és a saját tapasztalatodból válaszolj.',
      points: [
        'Hallgasd végig a kérdést, válaszolj röviden és őszintén. Hozz egy konkrét, valós példát arra, mit csináltál és mi lett az eredménye.',
        'A fizetésről tisztelettel és egyenesen egyeztess. Kérdezz rá a bérre, a munkaidőre és a feltételekre, ha valami nem világos.',
        'Ne állíts olyan szakértelmet, amellyel nem rendelkezel. Mondd el pontosan, mit tudsz önállóan, és miben kérnél betanítást.',
        'Kerüld a sértegetést, pletykát, megkülönböztető megjegyzéseket, káromkodást és a másik fél félbeszakítását.',
        'Ne oszd meg a szükségesnél jobban a magánéletedet. A szemkontaktus nem kötelező; beszélj úgy, ahogy neked természetes és kényelmes.',
        'A büntetett előélet nem rutin önéletrajzi adat. Ha jogszerű és indokolt, munkakörhöz kapcsolódó kérdés merül fel, arra tényszerűen válaszolj; érzékeny adatot indokolatlanul ne adj ki.'
      ]
    },
    {
      title: 'Érkezés az interjúra',
      intro: 'A felkészülés és az időben érkezés segít, hogy a beszélgetésre figyelhess.',
      points: [
        'Előzőleg ellenőrizd a pontos címet, a bejutást és az időpontot. Számolj útvonallal és tartalékidővel.',
        'Érkezz körülbelül 5–10 perccel korábban. Ha késel, amint lehet, hívd fel a kapcsolattartót, és mondd meg őszintén, mikorra érsz oda.',
        'Válassz tiszta, a munkához és a helyzethez illő ruhát; ügyelj az alapvető személyes higiéniára.',
        'A telefonodat némítsd le. Ne menj interjúra alkohol vagy más bódító szer hatása alatt.',
        'Beszélj érthetően és valóságosan a nyelvtudásodról, szakmai készségeidről és tapasztalatodról. Ne ígérj olyat, amit nem tudsz teljesíteni.',
        'A szemkontaktus nem kötelező feltétel. A nyugodt, tiszteletteljes kommunikáció többféle módon működhet.',
        'Büntetett előéletről nem kell rutinszerűen beszámolni az önéletrajzban. Csak jogszerű, indokolt és a munkakörhöz kapcsolódó kérdésre válaszolj tényszerűen; ne tárj fel indokolatlanul érzékeny adatot.'
      ]
    },
    {
      title: 'Jelentkezés online hirdetésre',
      intro: 'Mielőtt elküldesz bármit, ellenőrizd, ki kereste meg, és milyen adatot kér.',
      points: [
        'Nézd meg a cég nevét, saját webdomainjét és a kapcsolattartó elérhetőségét. Gyanús eltérésnél külön, megbízható csatornán ellenőrizd a hirdetést.',
        'Ne fizess előre jelentkezési, közvetítési, eszköz- vagy „regisztrációs” díjat. Ne add meg banki belépőkódodat, PIN-kódodat, CVV-kódodat vagy jelszavadat.',
        'Ne küldj személyazonosító számot, okmányképet vagy teljes lakcímet egy ismeretlen jelentkezési űrlapon. A munkáltató csak ténylegesen szükséges adatot kérjen, ellenőrzött, biztonságos csatornán.',
        'Igazítsd az önéletrajzot a munkához, és írj rövid, személyes üzenetet arról, miért jelentkezel. Kövesd a kért fájlformátumot és tárgymezőt.',
        'Ellenőrizd a link célját, mentsd el a hirdetés és a jelentkezés másolatát. Váratlan, gyanús csatolmányt ne nyiss meg, makrót ne engedélyezz.',
        'Ha hiányzik, kérdezz rá a feladatokra, a bérezésre, a munkahelyre és a munkarendre. A munkáltató kérésére sem kell minden személyes adatodat átadnod.'
      ]
    }
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function routeIsActive() {
    var path = (window.location.pathname || '').replace(/\/+$/, '');
    var hash = (window.location.hash || '').replace(/^#/, '').replace(/\/+$/, '');
    return /\/munkat-keresok$/i.test(path) || /^\/munkat-keresok(?:\/|$)/i.test(hash);
  }

  function assetUrl(relativePath) {
    if (typeof relativePath !== 'string' || !relativePath.trim()) return null;
    try {
      var clean = relativePath.trim().replace(/^\/+/, '');
      var resolved = new URL(clean, baseUrl);
      if ((resolved.protocol !== 'https:' && resolved.protocol !== 'http:') ||
          resolved.origin !== baseUrl.origin ||
          !resolved.pathname.startsWith(baseUrl.pathname)) return null;
      return resolved.href;
    } catch (error) {
      return null;
    }
  }

  function fetchManifest(force) {
    if (cachedManifest && !force) return Promise.resolve(cachedManifest);
    if (loadingPromise && !force) return loadingPromise;
    var manifestUrl = new URL('job-seeker-resources/manifest.json', baseUrl).href;
    loadingPromise = fetch(manifestUrl, { credentials: 'same-origin', cache: force ? 'reload' : 'default' })
      .then(function (response) {
        if (!response.ok) throw new Error('A fájlok listája most nem érhető el. Ellenőrizd a kapcsolatot, majd próbáld újra.');
        return response.json();
      })
      .then(function (manifest) {
        if (!manifest || !Array.isArray(manifest.cv) || !Array.isArray(manifest.letters) ||
            manifest.cv.length !== 10 || manifest.letters.length !== 5) {
          throw new Error('A dokumentumlista hiányos vagy nem megfelelő formátumú. Próbáld újra később.');
        }
        var allItems = manifest.cv.concat(manifest.letters);
        if (!allItems.every(function (item) {
          return item && typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            typeof item.pdf === 'string' &&
            typeof item.preview === 'string' &&
            (item.subtitle === undefined || typeof item.subtitle === 'string');
        })) {
          throw new Error('Egy dokumentumminta adatai hiányosak. Próbáld újra később.');
        }
        cachedManifest = manifest;
        loadingPromise = null;
        return manifest;
      })
      .catch(function (error) {
        loadingPromise = null;
        throw error;
      });
    return loadingPromise;
  }

  function makeCard(item, kind, index) {
    var card = el('article', 'jst-doc-card');
    var open = el('button', 'jst-doc-open');
    open.type = 'button';
    open.setAttribute('aria-label', (kind === 'cv' ? 'Önéletrajz-minta: ' : 'Motivációslevél-minta: ') + item.title + ', előnézet megnyitása');

    var thumb = el('span', 'jst-thumb');
    if (assetUrl(item.preview)) {
      var image = document.createElement('img');
      image.src = assetUrl(item.preview);
      image.alt = 'A dokumentumminta oldalának előnézete';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', function () {
        image.remove();
        thumb.appendChild(el('span', 'jst-thumb-placeholder'));
      }, { once: true });
      thumb.appendChild(image);
    } else {
      thumb.appendChild(el('span', 'jst-thumb-placeholder'));
    }
    thumb.appendChild(el('span', 'jst-thumb-type', kind === 'cv' ? 'CV' : 'LEVÉL'));
    open.appendChild(thumb);
    open.appendChild(el('span', 'jst-doc-title', item.title || (kind === 'cv' ? 'Önéletrajz-minta ' + (index + 1) : 'Motivációslevél-minta ' + (index + 1))));
    if (item.subtitle) open.appendChild(el('span', 'jst-doc-subtitle', item.subtitle));
    var action = el('span', 'jst-doc-action');
    action.appendChild(el('span', '', 'Előnézet és útmutató'));
    action.appendChild(el('span', '', '↗'));
    open.appendChild(action);
    open.addEventListener('click', function () { openDocumentModal(item, kind); });
    card.appendChild(open);
    return card;
  }

  function loadingState() {
    var wrapper = el('div', '');
    wrapper.setAttribute('role', 'status');
    wrapper.setAttribute('aria-live', 'polite');
    wrapper.appendChild(el('p', 'jst-loading-label', 'Dokumentumminták betöltése…'));
    var grid = el('div', 'jst-skeleton-grid');
    for (var i = 0; i < 5; i += 1) {
      var skeleton = el('div', 'jst-skeleton');
      skeleton.setAttribute('aria-hidden', 'true');
      grid.appendChild(skeleton);
    }
    wrapper.appendChild(grid);
    return wrapper;
  }

  function sectionHeading(kicker, heading, intro, count) {
    var wrap = el('div', 'jst-section-head');
    var copy = document.createElement('div');
    copy.appendChild(el('p', 'jst-section-kicker', kicker));
    copy.appendChild(el('h3', '', heading));
    if (intro) copy.appendChild(el('p', 'jst-section-intro', intro));
    wrap.appendChild(copy);
    if (count) wrap.appendChild(el('span', 'jst-count', count));
    return wrap;
  }

  function renderDocumentSets(target, manifest) {
    target.replaceChildren();
    var cvSection = el('section', 'jst-section');
    cvSection.setAttribute('aria-labelledby', 'jst-cv-heading');
    var cvHeading = sectionHeading('10 szerkeszthető PDF-minta', 'Önéletrajz, ami rólad szól', 'Válassz egy letisztult kiindulópontot. A mintákban szereplő összes kitalált adatot cseréld le a saját, valós adataidra.', '10 minta');
    cvHeading.querySelector('h3').id = 'jst-cv-heading';
    cvSection.appendChild(cvHeading);
    var cvGrid = el('div', 'jst-doc-grid');
    manifest.cv.forEach(function (item, index) { cvGrid.appendChild(makeCard(item, 'cv', index)); });
    cvSection.appendChild(cvGrid);
    target.appendChild(cvSection);

    var letterSection = el('section', 'jst-section');
    letterSection.setAttribute('aria-labelledby', 'jst-letter-heading');
    var letterHeading = sectionHeading('5 motivációslevél-minta', 'Röviden: miért te, miért ez a munka', 'A jó levél nem ismétli meg az önéletrajzot: kapcsolja a tapasztalatodat a konkrét feladathoz, és maradjon tényszerű.', '5 minta');
    letterHeading.querySelector('h3').id = 'jst-letter-heading';
    letterSection.appendChild(letterHeading);
    var letterGrid = el('div', 'jst-doc-grid');
    manifest.letters.forEach(function (item, index) { letterGrid.appendChild(makeCard(item, 'letter', index)); });
    letterSection.appendChild(letterGrid);
    target.appendChild(letterSection);
  }

  function closeModal() {
    if (!currentModal) return;
    document.removeEventListener('keydown', currentModal.keydown, true);
    currentModal.backdrop.remove();
    currentModal = null;
    document.body.classList.remove('jst-modal-locked');
    document.body.style.overflow = previousBodyOverflow;
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    previousFocus = null;
  }

  function addModalShell(kicker, title, buildContent) {
    closeModal();
    previousFocus = document.activeElement;
    previousBodyOverflow = document.body.style.overflow;
    document.body.classList.add('jst-modal-locked');
    document.body.style.overflow = 'hidden';

    var backdrop = el('div', 'jst-modal-backdrop');
    backdrop.id = MODAL_ID;
    backdrop.setAttribute('data-jst-owned', 'modal');
    var dialog = el('section', 'jst-modal');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'jst-modal-title');
    dialog.setAttribute('tabindex', '-1');
    var head = el('header', 'jst-modal-head');
    var titleWrap = document.createElement('div');
    titleWrap.appendChild(el('p', 'jst-modal-kicker', kicker));
    var heading = el('h2', '', title);
    heading.id = 'jst-modal-title';
    titleWrap.appendChild(heading);
    head.appendChild(titleWrap);
    var close = el('button', 'jst-modal-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Ablak bezárása');
    close.addEventListener('click', closeModal);
    head.appendChild(close);
    dialog.appendChild(head);

    var content = el('div', 'jst-modal-content');
    buildContent(content);
    dialog.appendChild(content);
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);

    var keydown = function (event) {
      if (!currentModal) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      var focusables = dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      var available = Array.prototype.filter.call(focusables, function (node) { return !node.hidden && node.offsetParent !== null; });
      if (!available.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      var first = available[0];
      var last = available[available.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
        event.preventDefault();
        first.focus();
      }
    };
    currentModal = { backdrop: backdrop, keydown: keydown };
    document.addEventListener('keydown', keydown, true);
    close.focus();
  }

  function addListBlock(parent, title, lines, warning) {
    var block = el('section', 'jst-modal-block' + (warning ? ' jst-warning-block' : ''));
    block.appendChild(el('h4', '', title));
    var list = document.createElement('ul');
    lines.forEach(function (line) { list.appendChild(el('li', '', line)); });
    block.appendChild(list);
    parent.appendChild(block);
  }

  function openDocumentModal(item, kind) {
    var label = kind === 'cv' ? 'Önéletrajz-minta' : 'Motivációslevél-minta';
    addModalShell(label, item.title || label, function (content) {
      var layout = el('div', 'jst-modal-document');
      var previewUrl = assetUrl(item.preview);
      if (previewUrl) {
        var preview = document.createElement('img');
        preview.className = 'jst-large-preview';
        preview.src = previewUrl;
        preview.alt = item.title ? item.title + ' dokumentum előnézete' : 'Dokumentumminta előnézete';
        preview.addEventListener('error', function () {
          var fallback = el('div', 'jst-preview-missing', 'Az előnézeti kép most nem tölthető be. A PDF-et ettől még letöltheted és megnyithatod.');
          if (preview.parentNode) preview.parentNode.replaceChild(fallback, preview);
        }, { once: true });
        layout.appendChild(preview);
      } else {
        layout.appendChild(el('div', 'jst-preview-missing', 'Ehhez a mintához most nem érhető el előnézeti kép.'));
      }
      var copy = el('div', 'jst-modal-copy');
      copy.appendChild(el('h3', '', item.title || label));
      if (item.subtitle) copy.appendChild(el('p', '', item.subtitle));
      else copy.appendChild(el('p', '', kind === 'cv'
        ? 'Töltsd le a PDF-et, majd helyben, a saját eszközödön töltsd ki.'
        : 'Válaszd a helyzetedhez illő mintát, és személyre szabás után helyben mentsd el.'));
      var pdfUrl = assetUrl(item.pdf);
      if (pdfUrl) {
        var download = el('a', 'jst-download', 'PDF letöltése');
        download.href = pdfUrl;
        download.setAttribute('download', '');
        download.setAttribute('rel', 'noopener');
        download.setAttribute('target', '_blank');
        copy.appendChild(download);
      } else {
        var missing = el('p', 'jst-state-error', 'Ehhez a mintához nem érhető el letöltési hivatkozás.');
        copy.appendChild(missing);
      }

      addListBlock(copy, 'Kitöltés és offline mentés', [
        'Saját adataid megadása után töröld a kitölthető mintajelölést és a mintaadatokra utaló lábjegyzeteket is: kattints a szövegmezőbe, jelöld ki a szöveget és töröld. A „Dolgozzunk együtt! www.szakmester.hu” márkajelzés viszont a lap állandó része, nem kitöltőmező.',
        'Windows: a letöltött fájlt Microsoft Edge-ben vagy Adobe Acrobat Readerben nyisd meg. Töltsd ki, majd Ctrl+S segítségével ments új példányt az Ez a gép helyi Letöltések mappájába, ne OneDrive-ba vagy Adobe-felhőbe. Nyomtatáshoz a Microsoft Print to PDF használható.',
        'MacBook vagy Mac: az Előnézet (Preview) alkalmazásban töltsd ki, majd Cmd+S segítségével ments másolatot a gép helyi Letöltések mappájába, ne iCloud Drive-ba. A Fájl > Nyomtatás > PDF menüvel készíthetsz végleges PDF-másolatot.',
        'iPhone vagy iPad: Megosztás > Mentés a Fájlokba, majd az Az iPhone-on vagy Az iPaden helyi mappát válaszd, ne az iCloud Drive-ot. Ha az olvasó nem engedi a mezők kitöltését, használj megbízható, valóban offline PDF-szerkesztőt; ne engedélyezd a felhőfeltöltést.',
        'A szövegmezők mérete rögzített: a hosszú szöveg nem kerül automatikusan új oldalra. Mentés és PDF-nyomtatás után nyisd meg újra a fájlt, és ellenőrizd, hogy minden adat és teljes szöveg látható. Szükség esetén rövidíts.',
        'Android: töltsd le a Fájlok vagy Letöltések mappába, nyisd meg kompatibilis offline PDF-olvasóban, és ments másolatot. Nyomtatáskor válaszd a PDF mentése lehetőséget.'
      ]);
      addListBlock(copy, 'A mintát személyre kell szabni', [
        'Minden kitalált nevet, elérhetőséget, dátumot, munkahelyet, készséget és példát cserélj le a saját, valós adataidra, vagy töröld, ha nem rád vonatkozik.',
        'A PDF kitölthető mezői helyben szerkeszthetők. A márka és a rögzített oldalelrendezés nem kitölthető mező; összetettebb PDF-szerkesztés módosíthatja a megjelenést, ezért ezt ne tekintsd abszolút védelemnek.',
        'A fájl nem tartalmaz makrót, JavaScriptet vagy jelszavas védelmet. Használj naprakész, megbízható PDF-olvasót.'
      ]);
      addListBlock(copy, 'Adatvédelem — maradjon nálad', [
        'A kitöltött önéletrajzot ne töltsd fel erre az oldalra, és ne küldd be véletlenszerű weboldalakra vagy felhőszolgáltatásba.',
        'Csak akkor oszd meg, ha tudatosan jelentkezel, és ellenőrizted, hogy megbízható munkáltató kéri. A kérés önmagában nem jelenti, hogy minden adatot át kell adnod.',
        'Ne szerepeljen benne bankszámla- vagy kártyaadat, PIN, CVV, jelszó, személyazonosító szám, TAJ- vagy adóazonosító jel, okmánymásolat vagy okmányszám, teljes lakcím, érzékeny egészségügyi, vallási vagy családi adat.',
        'Születési dátumot és fényképet alapértelmezés szerint ne adj meg. Banki adatot kizárólag később, ellenőrzött és biztonságos HR-folyamatban adj meg, ha valóban szükséges.'
      ], true);
      layout.appendChild(copy);
      content.appendChild(layout);
    });
  }

  function openGuideModal(guide, index) {
    addModalShell('Útmutató ' + String(index + 1).padStart(2, '0'), guide.title, function (content) {
      var copy = el('div', 'jst-guide-modal-content');
      copy.appendChild(el('p', '', guide.intro));
      var list = document.createElement('ul');
      guide.points.forEach(function (point) { list.appendChild(el('li', '', point)); });
      copy.appendChild(list);
      content.appendChild(copy);
    });
  }

  function createGuideSection(parent) {
    var section = el('section', 'jst-section');
    section.setAttribute('aria-labelledby', 'jst-guides-heading');
    var heading = sectionHeading('Gyakorlati útmutató', 'Jelentkezz felkészülten', 'Három külön útmutató, amelyet megnyithatsz, átolvashatsz, majd visszatérhetsz a mintákhoz.');
    heading.querySelector('h3').id = 'jst-guides-heading';
    section.appendChild(heading);
    var grid = el('div', 'jst-guide-grid');
    guideContent.forEach(function (guide, index) {
      var card = el('article', 'jst-guide-card');
      card.appendChild(el('span', 'jst-guide-index', '0' + (index + 1) + ' / 03'));
      card.appendChild(el('h4', '', guide.title));
      card.appendChild(el('p', '', guide.intro));
      var button = el('button', '', '');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      button.appendChild(el('span', '', 'Útmutató megnyitása'));
      button.appendChild(el('span', '', '↗'));
      button.addEventListener('click', function () { openGuideModal(guide, index); });
      card.appendChild(button);
      grid.appendChild(card);
    });
    section.appendChild(grid);
    parent.appendChild(section);
  }

  function createTipsSection(parent) {
    var section = el('section', 'jst-section jst-tips');
    var copy = document.createElement('div');
    copy.appendChild(el('p', 'jst-section-kicker', 'Önéletrajz röviden'));
    copy.appendChild(el('h3', '', 'Tények, jó sorrend, könnyű olvasni'));
    var list = document.createElement('ul');
    list.className = 'jst-tips-list';
    [
      'Legyen lényegre törő: a releváns tapasztalat és készség általában egy-két oldalon is áttekinthető.',
      'A legutóbbi, a megpályázott munkához kapcsolódó tapasztalatot emeld ki. Írd le konkrétan, mit végeztél, milyen eszközzel és milyen felelősséggel.',
      'Az iskolát, képzést, jogosítványt és nyelvtudást valós adatokkal tüntesd fel. Nyelvi szintnél a tényleges tudásodat jelöld.',
      'Használj áttekinthető címsorokat, következetes dátumokat és könnyen olvasható fájlnevet, például: Vezeteknev_Keresztnev_CV.pdf.',
      'Minden jelentkezés előtt ellenőrizd az elérhetőséget, az elírásokat és azt, hogy valóban a megfelelő fájlt csatolod.'
    ].forEach(function (line) { list.appendChild(el('li', '', line)); });
    copy.appendChild(list);
    section.appendChild(copy);
    var safety = el('aside', 'jst-safety-box');
    safety.appendChild(el('strong', '', 'Ami nem való az önéletrajzba'));
    safety.appendChild(el('p', '', 'Ne adj meg banki vagy kártyaadatot, PIN-t, CVV-t, jelszót, azonosító számokat, TAJ-t, adóazonosítót, okmányadatot vagy -másolatot, teljes lakcímet, illetve érzékeny egészségügyi, vallási vagy családi információt. Születési dátum és fénykép sem szükséges alapértelmezés szerint.'));
    section.appendChild(safety);
    parent.appendChild(section);
  }

  function makeToolkit() {
    var root = el('section', 'js-toolkit');
    root.id = ROOT_ID;
    root.setAttribute('aria-label', 'Munkakeresői önéletrajz- és jelentkezési útmutató');
    var hero = el('header', 'jst-hero');
    var heroInner = el('div', 'jst-wrap jst-hero-inner');
    heroInner.appendChild(el('p', 'jst-kicker', 'Szakmester.hu · Munkakeresőknek'));
    var h = document.createElement('h2');
    h.appendChild(document.createTextNode('Készülj fel. '));
    var accent = document.createElement('em');
    accent.textContent = 'Mutasd meg, mit tudsz.';
    h.appendChild(accent);
    heroInner.appendChild(h);
    heroInner.appendChild(el('p', 'jst-hero-lead', 'Letölthető, helyben kitölthető önéletrajz- és motivációslevél-minták, valamint rövid útmutatók az álláskeresés fontos lépéseihez.'));
    var note = el('div', 'jst-hero-note');
    note.appendChild(el('span', 'jst-hero-note-mark'));
    note.appendChild(el('span', '', 'A mintákat a saját eszközödre töltöd le. A kitöltött dokumentumot nem kell ide feltöltened.'));
    heroInner.appendChild(note);
    hero.appendChild(heroInner);
    root.appendChild(hero);

    var body = el('div', 'jst-wrap jst-body');
    var docs = el('div', '');
    docs.setAttribute('data-jst-document-area', '');
    docs.appendChild(loadingState());
    body.appendChild(docs);
    createGuideSection(body);
    createTipsSection(body);
    var privacy = el('aside', 'jst-section jst-privacy');
    privacy.appendChild(el('h3', '', 'A jelentkezésed adatai a te döntésed'));
    privacy.appendChild(el('p', '', 'Munkáltatóval csak tudatosan és ellenőrzött csatornán oszd meg a szükséges információkat. Egy álláshirdetés vagy kérés nem jogosít fel minden személyes adatod elkérésére. Banki adatokra a jelentkezéskor nincs szükség; ezeket legfeljebb később, ellenőrzött HR-folyamatban add meg.'));
    body.appendChild(privacy);
    root.appendChild(body);
    return root;
  }

  function findFooter() {
    return document.querySelector('footer, [data-site-footer], .site-footer, #site-footer, #footer');
  }

  function showError(container, error) {
    container.replaceChildren();
    var state = el('div', 'jst-state jst-state-error');
    state.setAttribute('role', 'alert');
    state.appendChild(el('strong', '', 'A minták most nem tölthetők be'));
    state.appendChild(el('span', '', error && error.message ? error.message : 'Ellenőrizd a kapcsolatot, majd próbáld újra.'));
    var retry = el('button', '', 'Újrapróbálás');
    retry.type = 'button';
    retry.addEventListener('click', function () {
      state.replaceChildren(el('strong', '', 'Újrapróbálás folyamatban'), el('span', '', 'Betöltjük a dokumentummintákat…'));
      fetchManifest(true).then(function (manifest) {
        if (!routeIsActive() || !document.contains(container)) return;
        renderDocumentSets(container, manifest);
      }).catch(function (retryError) {
        if (document.contains(container)) showError(container, retryError);
      });
    });
    state.appendChild(retry);
    container.appendChild(state);
  }

  function mount() {
    if (!routeIsActive()) {
      unmount();
      return;
    }
    var existing = document.getElementById(ROOT_ID);
    if (existing) {
      var currentFooter = findFooter();
      if (currentFooter && currentFooter.parentNode &&
          (existing.parentNode !== currentFooter.parentNode || existing.nextElementSibling !== currentFooter)) {
        currentFooter.parentNode.insertBefore(existing, currentFooter);
      }
      mountedRoute = true;
      return;
    }
    var footer = findFooter();
    if (!footer || !footer.parentNode) return;
    var root = makeToolkit();
    footer.parentNode.insertBefore(root, footer);
    mountedRoute = true;
    var area = root.querySelector('[data-jst-document-area]');
    fetchManifest(false).then(function (manifest) {
      if (!routeIsActive() || !document.contains(root)) return;
      renderDocumentSets(area, manifest);
    }).catch(function (error) {
      if (routeIsActive() && document.contains(root)) showError(area, error);
    });
  }

  function unmount() {
    var root = document.getElementById(ROOT_ID);
    if (root) root.remove();
    var modal = document.getElementById(MODAL_ID);
    if (modal) closeModal();
    mountedRoute = false;
  }

  function scheduleRouteCheck() {
    if (observerTimer) window.clearTimeout(observerTimer);
    observerTimer = window.setTimeout(function () {
      observerTimer = null;
      if (routeIsActive()) mount();
      else if (mountedRoute || document.getElementById(ROOT_ID) || document.getElementById(MODAL_ID)) unmount();
    }, 90);
  }

  window.addEventListener('hashchange', scheduleRouteCheck);
  window.addEventListener('popstate', scheduleRouteCheck);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleRouteCheck, { once: true });
  } else {
    scheduleRouteCheck();
  }
  if (window.MutationObserver && document.documentElement) {
    var observer = new MutationObserver(function () {
      if (observerTimer) return;
      scheduleRouteCheck();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
}());
