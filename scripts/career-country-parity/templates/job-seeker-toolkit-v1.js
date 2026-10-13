(function () {
  'use strict';

  var script = document.currentScript;
  var parity = window.CareerCountryParity;
  var config = parity && parity.config || window.__careerCountryParity || {};
  var baseUrl;
  try {
    baseUrl = parity ? parity.assetBase(script, '../') :
      new URL(script && script.getAttribute('data-base') || '../', script && script.src ? script.src : window.location.href);
  } catch (error) { baseUrl = new URL('../', window.location.href); }
  if (!baseUrl.pathname.endsWith('/')) baseUrl.pathname += '/';

  var ROOT_ID = 'jst-job-seeker-toolkit-v1';
  var careerSlider = null;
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
    if (parity) return parity.isWorkerRoute();
    return /\/munkat-keresok$/i.test(path) || /^\/munkat-keresok(?:\/|$)/i.test(hash);
  }

  function assetUrl(relativePath) {
    if (typeof relativePath !== 'string' || !relativePath.trim()) return null;
    try {
      relativePath = config.imageMap && config.imageMap[relativePath] || relativePath;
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
    var manifestUrl = new URL(config.resourcesManifest || 'job-seeker-resources/manifest.json?v=matching-cvs-3', baseUrl).href;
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
          var valid = item && typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            typeof item.pdf === 'string' &&
            typeof item.preview === 'string' &&
            (item.subtitle === undefined || typeof item.subtitle === 'string');
          if (!valid) return false;
          if (item.docx || item.doc || item.rtf) {
            if (item.formatSet !== 'matching' || item.pdfEditable !== true) return false;
            var stem = item.preview.replace(/\.png$/, '');
            return ['pdf', 'docx', 'doc', 'rtf'].every(function (format) {
              return item[format] === stem + '.' + format && assetUrl(item[format]);
            });
          }
          return true;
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
    thumb.appendChild(el('span', 'jst-thumb-type', kind === 'cv' ? 'ÖNÉLETRAJZ' : 'LEVÉL'));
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
    cvSection.id = 'jst-cv-gallery';
    cvSection.tabIndex = -1;
    cvSection.setAttribute('aria-labelledby', 'jst-cv-heading');
    var cvHeading = sectionHeading('10 szerkeszthető önéletrajzminta', 'Önéletrajz, ami rólad szól', 'Válassz egy kiindulópontot. A színes minták Wordben és Pagesben is szerkeszthetők; a kitölthető PDF-ek továbbra is elérhetők.', '10 minta');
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
      if (kind === 'cv' && item.designLabel) {
        copy.appendChild(el('p', 'jst-design-label', item.designLabel + ' · szerkeszthető Word/Pages sablon'));
      }
      var formats = el('div', 'jst-download-options');
      function addDownload(field, label, className) {
        var url = assetUrl(item[field]);
        if (!url) return false;
        var link = el('a', className || 'jst-download-option', label);
        link.href = url;
        link.setAttribute('data-template-id', item.id);
        link.setAttribute('data-template-format', field);
        link.setAttribute('download', '');
        link.setAttribute('rel', 'noopener');
        link.setAttribute('target', '_blank');
        formats.appendChild(link);
        return true;
      }
      var hasNewCv = kind === 'cv' && (item.docx || item.doc || item.rtf);
      if (hasNewCv) {
        addDownload('docx', 'Word / Mac · DOCX', 'jst-download jst-download-primary');
        addDownload('doc', 'Régebbi Word · DOC', 'jst-download-option');
        addDownload('rtf', 'Mac / TextEdit · RTF', 'jst-download-option');
        addDownload('pdf', item.pdfEditable ? 'Ugyanez a minta · kitölthető PDF' : 'Színes nyomtatási PDF', 'jst-download-option jst-download-pdf');
      } else {
        addDownload('pdf', 'PDF letöltése', 'jst-download jst-download-primary');
      }
      if (formats.childNodes.length) copy.appendChild(formats);
      else copy.appendChild(el('p', 'jst-state-error', 'Ehhez a mintához nem érhető el letöltési hivatkozás.'));
      if (hasNewCv) {
        copy.appendChild(el('p', 'jst-design-label', 'Minden fenti formátum az itt látható önéletrajzhoz tartozik.'));
        if (item.legacyPdf && item.legacyPreview) {
          var older = el('button', 'jst-download-option', 'Korábbi PDF-minta · saját előnézet megnyitása');
          older.type = 'button';
          older.addEventListener('click', function () {
            openDocumentModal({
              id: item.id + '-legacy',
              title: item.title + ' – korábbi PDF-változat',
              subtitle: 'Ez a korábbi elrendezés. Az itt látható PDF-minta tölthető le és tölthető ki.',
              pdf: item.legacyPdf,
              preview: item.legacyPreview
            }, kind);
          });
          copy.appendChild(older);
        }
      }

      if (kind === 'cv' && hasNewCv) {
        addListBlock(copy, 'Word és Mac · saját gépen szerkeszd', [
          'DOCX-ben a nevet, elérhetőségeket, fényképet és az összes szöveget közvetlenül szerkesztheted. A portré opcionális: Wordben kattints a képre, majd Kép módosítása vagy törlés; Pagesben jelöld ki és töröld vagy cseréld le.',
          'A munkatapasztalat minden blokkja külön tartalmazza a Kezdés, Befejezés, Munkahely, Helyszín, Munkakör és Feladatok és eredmények mezőket. További álláshoz másold le a teljes munkatapasztalat-blokkot.',
          'Mac / Pages: nyisd meg a letöltött Word-fájlt Pagesben. Mentsd a Mac helyi mappájába a Fájl > Mentés menüvel; ha saját Pages-dokumentumot szeretnél, a Maceden ments .pages formátumban. PDF-hez válaszd a Fájl > Exportálás > PDF, szerkeszthető Wordhöz a Fájl > Exportálás > Word lehetőséget.',
          'Windows / Word: nyisd meg a DOCX-et, cseréld le a mintaadatokat, majd Fájl > Mentés másként segítségével ments új példányt a saját gépedre. A DOCX Wordben és Apple Pagesben is szerkeszthető; az RTF széles körben megnyitható alternatíva.',
          item.pdfEditable ? 'A PDF is ugyanezt a kiválasztott mintát tartalmazza, kitölthető szövegmezőkkel. Adobe Acrobat Readerben, Edge-ben vagy Macen Előnézetben töltsd ki, majd ments helyi másolatot. A mezők helye és mérete rögzített: hosszabb szövegnél ellenőrizd a mentett és nyomtatott változatot. A fénykép cseréjéhez és új munkatapasztalat-blokkok hozzáadásához a Word/Pages változatot használd.' : 'A színes PDF nyomtatásra készült; szövegszerkesztésre a Word/Pages fájlt használd.',
          'A portré személyes döntés, nem feltétel. Ha használsz képet, válassz friss, professzionális fotót; ha nem szeretnél fényképet, töröld az opcionális képet.'
        ]);
        addListBlock(copy, 'Minta, nem hivatalos EU-sablon', [
          'A tartalom kitalált példa, nem Europass-minősítés és nem EU-tanúsítvány. A tagolt, fordított időrendet és lényegre törő, releváns eredményeket bemutató szerkezetet az európai szakmai önéletrajzok bevett útmutatásai ihlették.',
          'Tartsd önéletrajzodat általában egy-két A4-es oldalon. Minden mintanevet, munkahelyet, dátumot, elérhetőséget, portrét és állítást cseréld valós, rád illő információra.',
          'A „Dolgozzunk együtt! www.szakmester.hu” lábléc normál, szerkeszthető dokumentumszöveg — nem kitöltőmező és nem ígérjük, hogy eltávolíthatatlan.'
        ]);
      } else addListBlock(copy, 'Kitöltés és offline mentés', [
        'Saját adataid megadása után töröld a kitölthető mintajelölést és a mintaadatokra utaló lábjegyzeteket is: kattints a szövegmezőbe, jelöld ki a szöveget és töröld. A „Dolgozzunk együtt! www.szakmester.hu” márkajelzés viszont a lap állandó része, nem kitöltőmező.',
        'Windows: a letöltött fájlt Microsoft Edge-ben vagy Adobe Acrobat Readerben nyisd meg. Töltsd ki, majd Ctrl+S segítségével ments új példányt az Ez a gép helyi Letöltések mappájába, ne OneDrive-ba vagy Adobe-felhőbe. Nyomtatáshoz a Microsoft Print to PDF használható.',
        'MacBook vagy Mac: az Előnézet (Preview) alkalmazásban töltsd ki, majd Cmd+S segítségével ments másolatot a gép helyi Letöltések mappájába, ne iCloud Drive-ba. A Fájl > Nyomtatás > PDF menüvel készíthetsz végleges PDF-másolatot.',
        'iPhone vagy iPad: Megosztás > Mentés a Fájlokba, majd az Az iPhone-on vagy Az iPaden helyi mappát válaszd, ne az iCloud Drive-ot. Ha az olvasó nem engedi a mezők kitöltését, használj megbízható, valóban offline PDF-szerkesztőt; ne engedélyezd a felhőfeltöltést.',
        'A szövegmezők mérete rögzített: a hosszú szöveg nem kerül automatikusan új oldalra. Mentés és PDF-nyomtatás után nyisd meg újra a fájlt, és ellenőrizd, hogy minden adat és teljes szöveg látható. Szükség esetén rövidíts.',
        'Android: töltsd le a Fájlok vagy Letöltések mappába, nyisd meg kompatibilis offline PDF-olvasóban, és ments másolatot. Nyomtatáskor válaszd a PDF mentése lehetőséget.'
      ]);
      addListBlock(copy, 'A mintát személyre kell szabni', [
        'Minden kitalált nevet, elérhetőséget, dátumot, munkahelyet, készséget és példát cserélj le a saját, valós adataidra, vagy töröld, ha nem rád vonatkozik.',
        hasNewCv ? 'A Word/Pages fájl szövege és képe szerkeszthető. A kiválasztott minta PDF-jének szövegmezői is helyben kitölthetők; a PDF fényképe és oldaltördelése rögzített.' : 'A PDF kitölthető mezői helyben szerkeszthetők. A márka és a rögzített oldalelrendezés nem kitölthető mező; összetettebb PDF-szerkesztés módosíthatja a megjelenést.',
        'A fájl nem tartalmaz makrót, JavaScriptet vagy jelszavas védelmet. Használj naprakész, megbízható dokumentumszerkesztőt.'
      ]);
      addListBlock(copy, 'Adatvédelem — maradjon nálad', [
        'A kitöltött önéletrajzot ne töltsd fel erre az oldalra, és ne küldd be véletlenszerű weboldalakra vagy felhőszolgáltatásba.',
        'Csak akkor oszd meg, ha tudatosan jelentkezel, és ellenőrizted, hogy megbízható munkáltató kéri. A kérés önmagában nem jelenti, hogy minden adatot át kell adnod.',
        'Ne szerepeljen benne bankszámla- vagy kártyaadat, PIN, CVV, jelszó, személyazonosító szám, TAJ- vagy adóazonosító jel, okmánymásolat vagy okmányszám, teljes lakcím, érzékeny egészségügyi, vallási vagy családi adat.',
        'Születési dátumot alapértelmezés szerint ne adj meg. A fénykép opcionális, személyes döntés — nem kötelező elem. Banki adatot kizárólag később, ellenőrzött és biztonságos HR-folyamatban adj meg, ha valóban szükséges.'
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

  function makeCareerSlider() {
    var hub = el('section', 'jst-career-hub jst-career-slider');
    hub.id = 'jst-career-slider-v1';
    hub.setAttribute('aria-label', 'Munkakeresői lehetőségek és segítség');
    var inner = el('div', 'jst-career-slider-inner');
    var tabs = el('div', 'jst-career-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Válasszon munkakeresői témát');
    tabs.setAttribute('aria-orientation', 'horizontal');
    var stage = el('div', 'jst-career-stage');
    var live = el('p', 'jst-career-live');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.hidden = true;
    var slides = [
      {
        title: '1. Toborzás és ingyenes hirdetés',
        headline: 'Szakember és Munkakereső Adatbázis – Biztonságos Hirdetésfeladás 0 Ft-ért',
        cta: 'HIRDETÉS FELADÁSA 0 FT-ÉRT',
        target: 'registration',
        image: 'job-seeker-resources/career-slide-1.jpg',
        alt: 'Mosolygó munkavállaló telefonnal — illusztratív fénykép, nem valós tag.',
        paragraph: 'Itt a legjobb helyen jár, ha stabil megélhetést, megbízható szakmunkát vagy hosszú távú vállalkozói megbízást keres! Ez a felület a Munkakeresők és a Munkakereső Keresés hivatalos központja. Rendszerünkben a cégek, generálkivitelezők és lakossági megrendelők közvetlenül toborozhatnak szakembereket, vagy megtalálhatják azt a precíz személyt, akire már régóta vártak a ház körüli feladatokhoz vagy ipari projektekhez. A munkakeresők a regisztráció után teljesen ingyenesen, 0 Ft-os fix áron, rejtett költségek nélkül készíthetik el hirdetésüket. Amennyiben jelenlegi munkahelye mellett diszkréten keres új lehetőségeket, személyes adatai nyilvánosságát saját döntése és az elérhető profilbeállítások szerint szabályozhatja.'
      },
      {
        title: '2. Álláskeresők',
        headline: 'Jóváhagyott Álláskeresői Profilok és Szakmunkások Közvetlen Elérése Magyarországon',
        cta: 'BÖNGÉSZÉS A KATEGÓRIÁKBAN',
        target: 'search',
        image: 'job-seeker-resources/career-jobseekers-group-20261008.jpg',
        alt: 'Férfi munkás, tanuló lány, ápolónő és idősebb ember közös képen — MI-val készített illusztráció, nem valós tagok.',
        caption: 'MI-val készített illusztráció — nem valós tagok.',
        paragraph: 'Ezen a felületen kényelmesen és átláthatóan böngészhet az aktív, jóváhagyott álláskeresői profilok és szabadúszó szakemberek között, akik Magyarország területén vagy külföldi kiküldetésben szeretnének dolgozni. A kereső szakmai kategóriákkal segít: az építőipari ács, kőműves és asztalos mesterektől kezdve a logisztikai sofőrökön és mezőgazdasági idénymunkásokon át egészen az informatikai szakemberekig több terület kínál lehetőséget. Nincs közvetítői díj, nincs ügynökségi jutalék! A kiválasztott embereket Ön mint munkaadó közvetlenül elérheti telefonon, e-mailben, vagy bármely olyan elérhetőségen, amit a feladó nyilvánossá tesz az azonnali megegyezés és a gyors munkakezdés érdekében!'
      },
      {
        title: '3. Önéletrajz segítség',
        headline: 'Karrier Tanácsadás Pályakezdőknek – Letölthető Word és MacBook Kompatibilis Önéletrajzok',
        cta: 'PRÉMIUM ÖNÉLETRAJZMINTÁK LETÖLTÉSE',
        target: 'jst-cv-gallery',
        image: 'job-seeker-resources/career-slide-3.jpg',
        alt: 'Magabiztos üzletasszony dossziéval — illusztratív fénykép, nem valós tag.',
        paragraph: 'Maximális szakmai segítséget nyújtunk a pályakezdőknek és az újrakezdőknek a sikeres elhelyezkedéshez! Lépésről lépésre megmutatjuk, hogyan kell egy modern, figyelemfelkeltő önéletrajzot vagy motivációs levelet megírni. Megmutatjuk, hogyan kell magabiztosan bemutatnia magát egy telefonos egyeztetés során, mire figyeljen a személyes állásinterjún, és mire érdemes figyelnie, ha egy megrendelő cég felkeresi Önt. A felületről teljesen ingyenesen tölthet le 10 professzionális, előre formázott önéletrajzmintát és 5 motivációslevél-mintát Microsoft Word és Apple Pages használatához; a tördelés programonként eltérhet, a PDF rögzített elrendezést ad. Önnek a saját, valós adataival kell kitöltenie a mintát, majd tudatosan eldöntheti, kinek küldi el, ha egy cég megkeresi, vagy ha Ön talál egy új munkaerőt kereső vállalkozást!'
      },
      {
        title: 'Gyakorló tesztek',
        headline: 'Gyakorló tesztek',
        cta: 'GYAKORLÓ TESZTEK MEGTEKINTÉSE',
        target: 'quiz',
        image: 'job-seeker-resources/career-slide-4.jpg',
        alt: 'Laptopon jegyzetelő, koncentráló munkavállaló — illusztratív fénykép, nem valós vizsgaeredmény.',
        paragraph: 'Készítettünk Önnek egy interaktív tesztrendszert, amellyel elősegítheti a felkészülését, vagy egyszerűen csak gyakorlás és önfejlesztés céljából, több témakörben tesztelheti a tudását. Ha felkészült, válasszon ki egy tesztet; fiókhoz mentett eredményhez jelentkezzen be, és a feltételek elfogadása után indítsa el a gyakorlókört! Minden kérdésre pontosan 18 másodperce van, és az oldal elhagyása megszakítja a kört; másik eszköz vagy AI használatának teljes kizárását ez nem garantálja. A teljes kitöltés után a fiókhoz mentett eredmény privát marad, és külön döntéssel, százalékos formában megjeleníthető a jóváhagyott nyilvános profilján. Az eredmény nem hitelesített vizsga, munkáltatói alkalmassági igazolás vagy önálló munkavégzés bizonyítéka. A gyakorlás lehetőséget ad arra, hogy megismerje erősségeit és a fejleszthető területeket. Dolgozzunk össze!'
      }
    ];
    function findDestination(kind) {
      if (kind === 'registration') return document.querySelector('#worker-registration, [data-worker-registration], .worker-search__hero, .worker-search__availability, .worker-live__availability, a[href*="munkakereso-jelentkezes"]');
      if (kind === 'search') return document.querySelector('.worker-search__panel, .worker-live .job-live__panel, [data-worker-search]');
      if (kind === 'quiz') return document.querySelector('#jst-quiz-v1 .jst-quiz-categories, #jst-quiz-v1, .jst-quiz-categories');
      return document.getElementById(kind);
    }
    function navigate(kind, cardStatus) {
      var tries = 0;
      cardStatus.hidden = false;
      cardStatus.textContent = 'A kiválasztott rész megnyitása…';
      function seek() {
        var target = findDestination(kind);
        if (target && document.contains(target)) {
          var focusTarget = target.matches('a[href]') ? target : target.querySelector('h1, h2, h3, [tabindex]') || target;
          if (!focusTarget.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(focusTarget.tagName)) focusTarget.setAttribute('tabindex', '-1');
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          focusTarget.focus({ preventScroll: true });
          window.setTimeout(function () { cardStatus.hidden = true; }, 1200);
          return;
        }
        tries += 1;
        if (tries < 16) {
          window.setTimeout(seek, 350);
        } else {
          cardStatus.textContent = 'Ez a rész most nem érhető el. Próbálja újra később.';
          var retry = el('button', 'jst-hub-retry', 'Újrapróbálás');
          retry.type = 'button';
          retry.addEventListener('click', function () { navigate(kind, cardStatus); });
          cardStatus.appendChild(retry);
        }
      }
      seek();
    }
    slides.forEach(function (slide, index) {
      var tab = el('button', 'jst-career-tab', '');
      tab.type = 'button';
      tab.id = 'jst-career-tab-' + (index + 1);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'jst-career-panel-' + (index + 1));
      tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      tab.tabIndex = index === 0 ? 0 : -1;
      var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 40 40');
      icon.setAttribute('aria-hidden', 'true');
      icon.setAttribute('focusable', 'false');
      var svgTitle = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      svgTitle.textContent = slide.title;
      icon.appendChild(svgTitle);
      var number = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      number.setAttribute('x', '20');
      number.setAttribute('y', '27');
      number.setAttribute('text-anchor', 'middle');
      number.textContent = String(index + 1);
      icon.appendChild(number);
      tab.appendChild(icon);
      tab.appendChild(el('span', '', slide.title));
      tab.addEventListener('click', function () { selectSlide(index, true); });
      tab.addEventListener('keydown', function (event) {
        var next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % slides.length;
        else if (event.key === 'ArrowLeft') next = (index + slides.length - 1) % slides.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = slides.length - 1;
        else return;
        event.preventDefault();
        selectSlide(next, true);
        tabs.children[next].focus();
      });
      tabs.appendChild(tab);

      var panel = el('article', 'jst-career-panel');
      panel.id = 'jst-career-panel-' + (index + 1);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      panel.hidden = index !== 0;
      var imageWrap = el('figure', 'jst-career-photo');
      var image = document.createElement('img');
      image.src = assetUrl(slide.image);
      image.alt = slide.alt;
      if (index === 3) image.style.objectPosition = 'right center';
      image.loading = index === 0 ? 'eager' : 'lazy';
      image.decoding = 'async';
      imageWrap.appendChild(image);
      var brand = el('figcaption', 'jst-career-photo-brand');
      brand.setAttribute('role', 'img');
      brand.setAttribute('aria-label', (config.brand || 'Szakmester.hu') + ' logó');
      var sourceBrand = document.querySelector('header [data-brand-part="first"]');
      var sourceLogo = sourceBrand && sourceBrand.closest('a');
      if (sourceLogo) {
        Array.prototype.forEach.call(sourceLogo.childNodes, function (child) { brand.appendChild(child.cloneNode(true)); });
      } else {
        var first = el('span', '', 'SZAK');
        first.setAttribute('data-brand-part', 'first');
        var second = el('span', '', 'MESTER');
        second.setAttribute('data-brand-part', 'second');
        brand.appendChild(first);
        brand.appendChild(second);
      }
      if (!brand.querySelector('[data-brand-domain]')) {
        var domain = el('span', '', config.brand || '.HU');
        domain.setAttribute('data-brand-domain', '');
        brand.appendChild(domain);
      }
      imageWrap.appendChild(brand);
      panel.appendChild(imageWrap);
      var copy = el('div', 'jst-career-copy');
      copy.appendChild(el('p', 'jst-career-eyebrow', 'SZAKMESTER.HU · MUNKAKERESŐKNEK'));
      copy.appendChild(el('h2', '', slide.headline));
      copy.appendChild(el('p', 'jst-career-paragraph', slide.paragraph));
      var action = el('button', 'jst-career-cta', slide.cta);
      action.type = 'button';
      action.addEventListener('click', function () {
        var registration = parity && parity.registrationUrl();
        if (slide.target === 'registration' && registration) {
          window.location.assign(registration);
          return;
        }
        if (slide.target === 'registration' && config.country && config.country !== 'hu') {
          live.hidden = false;
          live.textContent = config.labels && config.labels.registrationUnavailable ||
            'Local registration URL is not configured.';
          return;
        }
        navigate(slide.target, live);
      });
      copy.appendChild(action);
      panel.appendChild(copy);
      stage.appendChild(panel);
    });
    function selectSlide(index, announce) {
      Array.prototype.forEach.call(tabs.children, function (tab, tabIndex) {
        var selected = tabIndex === index;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.tabIndex = selected ? 0 : -1;
        stage.children[tabIndex].hidden = !selected;
      });
      if (announce) live.textContent = slides[index].title;
    }
    inner.appendChild(tabs);
    inner.appendChild(stage);
    inner.appendChild(live);
    hub.appendChild(inner);
    return hub;
  }

  function makeToolkit() {
    var root = el('section', 'js-toolkit');
    root.id = ROOT_ID;
    root.setAttribute('aria-label', 'Munkakeresői önéletrajz- és jelentkezési útmutató');
    var hub = careerSlider || (careerSlider = makeCareerSlider());
    root.appendChild(hub);
    var hero = el('header', 'jst-hero');
    var heroInner = el('div', 'jst-wrap jst-hero-inner');
    heroInner.appendChild(el('p', 'jst-kicker', config.labels && config.labels.brandLine || 'Szakmester.hu · Munkakeresőknek'));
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

  function findWorkerMain() {
    var workerMain = document.querySelector('main.worker-search');
    if (workerMain) return workerMain;
    var countryMain = document.querySelector('main.country-public-main, main.country-worker-main');
    if (countryMain && routeIsActive()) {
      countryMain.classList.add('worker-search');
      return countryMain;
    }
    var mains = document.querySelectorAll('main');
    for (var i = 0; i < mains.length; i += 1) {
      if (mains[i].matches('.worker-search') || mains[i].querySelector('.worker-live, .worker-search__panel')) return mains[i];
    }
    return null;
  }

  function placeCareerSlider() {
    var root = document.getElementById(ROOT_ID);
    var hub = careerSlider || (root && root.querySelector('.jst-career-slider')) ||
      document.querySelector('.jst-career-slider[data-jst-relocated]');
    var main = findWorkerMain();
    if (!hub || !main) return;
    main.classList.add('jst-hierarchy-active');
    hub.setAttribute('data-jst-relocated', 'true');
    if (main.firstElementChild !== hub) main.insertBefore(hub, main.firstElementChild);
    var searchBody = main.querySelector(':scope > .worker-search__body');
    if (searchBody && hub.nextElementSibling !== searchBody) {
      // The search retains its React parent; only sibling order changes.
      main.insertBefore(searchBody, hub.nextSibling);
    }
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
      placeCareerSlider();
      mountedRoute = true;
      return;
    }
    var footer = findFooter();
    if (!footer || !footer.parentNode) return;
    var root = makeToolkit();
    footer.parentNode.insertBefore(root, footer);
    placeCareerSlider();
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
    var main = findWorkerMain();
    var relocated = document.querySelector('.jst-career-slider[data-jst-relocated]');
    if (relocated) relocated.remove();
    if (careerSlider) careerSlider.remove();
    careerSlider = null;
    if (main) main.classList.remove('jst-hierarchy-active');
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

  if (parity) parity.onRoute(scheduleRouteCheck);
  else {
    window.addEventListener('hashchange', scheduleRouteCheck);
    window.addEventListener('popstate', scheduleRouteCheck);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleRouteCheck, { once: true });
  } else {
    scheduleRouteCheck();
  }
  if (window.MutationObserver && document.documentElement) {
    var observer = new MutationObserver(function (changes) {
      var relevant = changes.some(function (change) {
        if (change.target.nodeType === 1 && change.target.closest && change.target.closest('#' + ROOT_ID)) return false;
        var changedNodes = Array.prototype.slice.call(change.addedNodes).concat(Array.prototype.slice.call(change.removedNodes));
        if (changedNodes.length && changedNodes.every(function (node) {
          return node.nodeType === 1 && (node.id === ROOT_ID ||
            (node.matches && node.matches('.jst-career-slider[data-jst-relocated]')) ||
            (node.closest && node.closest('#' + ROOT_ID)));
        })) return false;
        return true;
      });
      if (!relevant) return;
      if (observerTimer) return;
      scheduleRouteCheck();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
}());
