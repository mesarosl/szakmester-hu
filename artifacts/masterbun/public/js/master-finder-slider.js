(function () {
  'use strict';
  var searchSelector = 'input[type="search"], input[type="text"], input:not([type])';
  var routePattern = /^\/(?:szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester|vakmensen|handwerker|meister|fachleute|masters-search|majstori|мајстори|meșteri|mesteri|fachowcy|professionisti|specjalisci|specjaliści|meseriasi)$/i;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      routeIsFinder: routeIsFinder,
      findFinderHero: findFinderHero,
      normalizeArt: normalizeArt,
      languageKey: languageKey
    };
    return;
  }
  if (window.__masterFinderSliderV1) return;
  window.__masterFinderSliderV1 = true;

  var script = document.currentScript;
  if (!script || !script.src) return;
  var scriptUrl = new URL(script.src, document.baseURI);
  var assetRoot = new URL('../images/master-finder-scenes/', scriptUrl);
  var cssUrl = new URL('../css/master-finder-slider.css?v=master-finder-3', scriptUrl).href;
  var styleId = 'master-finder-slider-style';
  if (!document.getElementById(styleId)) {
    var stylesheet = document.createElement('link');
    stylesheet.id = styleId;
    stylesheet.rel = 'stylesheet';
    stylesheet.href = cssUrl;
    document.head.appendChild(stylesheet);
  }

  var copy = {
    hu: {
      labels: ['Ház és lakás', 'Autó', 'Egyéb'],
      title: 'Találja meg a megfelelő szakembert',
      intro: 'Keressen olyan szakembert, aki ért a munkájához és garanciát vállal rá. A garancia feltételeit egyeztesse közvetlenül a szakemberrel.',
      descriptions: [
        'Villanyszerelés és konnektorcsere · csap- és vízszerelés · festés · kazánszerviz · padlóburkolás · konyhabútor · beltéri ajtó · klímaszerelés · padlás hőszigetelése · zuhanyzó szilikonozása.',
        'Autódiagnosztika · szélvédőcsere és -beépítés · horpadásjavítás és karosszériamunka.',
        'Virágkötészet · festék és színválasztás · gondozás és mindennapi segítség.'
      ],
      work: ['Gyakori munkák otthon', 'Autójavítás és karbantartás', 'Személyes és egyéb szolgáltatások'],
      aria: 'Szakember keresése munkaterület szerint', previous: 'Előző munkaterület', next: 'Következő munkaterület',
      pause: 'Diavetítés szüneteltetése', resume: 'Diavetítés folytatása', pauseText: 'Szünet', resumeText: 'Folytatás',
      details: 'A garancia pontos feltételeit mindig közvetlenül a kiválasztott szakemberrel beszélje meg.',
      find: 'Szakember keresése'
    },
    de: {
      labels: ['Haus & Wohnung', 'Auto', 'Sonstiges'],
      title: 'Finden Sie den passenden Fachbetrieb',
      intro: 'Suchen Sie nach einem Profi, der sein Handwerk versteht und eine Gewährleistung anbietet. Die Bedingungen vereinbaren Sie direkt mit dem Fachbetrieb.',
      descriptions: [
        'Steckdose und Elektrik · Wasserhahn und Sanitär · Wände streichen · Heizungswartung · Boden verlegen · Küchenmöbel · Innentür · Klimaanlage · Dämmung des Dachbodens · Duschfugen erneuern.',
        'Fahrzeugdiagnose · Windschutzscheibe einsetzen · Dellen und Karosserie reparieren.',
        'Floristik · Beratung im Farbengeschäft · Betreuung und Alltagshilfe.'
      ],
      work: ['Häufige Arbeiten rund ums Haus', 'Reparatur und Pflege am Auto', 'Persönliche und weitere Dienste'],
      aria: 'Fachkräfte nach Arbeitsbereich entdecken', previous: 'Vorheriger Arbeitsbereich', next: 'Nächster Arbeitsbereich',
      pause: 'Diashow anhalten', resume: 'Diashow fortsetzen', pauseText: 'Pause', resumeText: 'Weiter',
      details: 'Besprechen Sie die genauen Gewährleistungsbedingungen direkt mit dem ausgewählten Fachbetrieb.',
      find: 'Fachkräfte suchen'
    },
    ro: {
      labels: ['Casă și locuință', 'Auto', 'Altele'],
      title: 'Găsiți specialistul potrivit',
      intro: 'Căutați un profesionist care își cunoaște meseria și oferă garanție. Stabiliți condițiile garanției direct cu specialistul.',
      descriptions: [
        'Prize și instalații electrice · robinete și instalații sanitare · zugrăvit · service pentru centrală · montaj pardoseală · mobilier de bucătărie · uși de interior · climatizare · izolația podului · etanșarea dușului.',
        'Diagnoză auto · montaj parbriz · îndreptarea loviturilor și reparații de caroserie.',
        'Florărie și aranjamente · consiliere la magazinul de vopsele · îngrijire și ajutor zilnic.'
      ],
      work: ['Lucrări obișnuite pentru locuință', 'Reparații și întreținere auto', 'Servicii personale și diverse'],
      aria: 'Descoperiți profesioniști după domeniu', previous: 'Domeniul anterior', next: 'Domeniul următor',
      pause: 'Opriți prezentarea', resume: 'Reluați prezentarea', pauseText: 'Pauză', resumeText: 'Reluați',
      details: 'Stabiliți condițiile exacte ale garanției direct cu specialistul ales.',
      find: 'Căutați un specialist'
    },
    pl: {
      labels: ['Dom i mieszkanie', 'Samochód', 'Pozostałe'],
      title: 'Znajdź odpowiedniego fachowca',
      intro: 'Szukaj fachowca, który zna się na swojej pracy i oferuje gwarancję. Warunki gwarancji ustal bezpośrednio z wykonawcą.',
      descriptions: [
        'Gniazdka i elektryka · krany i hydraulika · malowanie ścian · serwis kotła · układanie podłóg · meble kuchenne · drzwi wewnętrzne · klimatyzacja · ocieplenie poddasza · uszczelnianie prysznica.',
        'Diagnostyka samochodu · montaż szyby · naprawa wgnieceń i karoserii.',
        'Florystyka · dobór farb w sklepie · opieka i codzienna pomoc.'
      ],
      work: ['Częste prace domowe', 'Naprawa i serwis samochodu', 'Usługi osobiste i pozostałe'],
      aria: 'Wybierz fachowca według rodzaju prac', previous: 'Poprzedni rodzaj prac', next: 'Następny rodzaj prac',
      pause: 'Wstrzymaj pokaz', resume: 'Wznów pokaz', pauseText: 'Pauza', resumeText: 'Wznów',
      details: 'Dokładne warunki gwarancji ustal bezpośrednio z wybranym fachowcem.',
      find: 'Szukaj fachowca'
    },
    nl: {
      labels: ['Huis & woning', 'Auto', 'Overig'],
      title: 'Vind de juiste vakman',
      intro: 'Zoek een vakman die zijn werk verstaat en garantie biedt. Spreek de garantievoorwaarden rechtstreeks met de vakman af.',
      descriptions: [
        'Stopcontacten en elektra · kranen en sanitair · muren schilderen · cv-ketelonderhoud · vloeren leggen · keukenkasten · binnendeur · airco · zolderisolatie · douchevoegen afdichten.',
        'Autodiagnose · voorruit plaatsen · deuk- en carrosserieherstel.',
        'Bloemwerk · kleuradvies in de verfwinkel · zorg en dagelijkse hulp.'
      ],
      work: ['Veelvoorkomende klussen in huis', 'Reparatie en onderhoud van auto’s', 'Persoonlijke en overige diensten'],
      aria: 'Ontdek vakmensen per werkgebied', previous: 'Vorig werkgebied', next: 'Volgend werkgebied',
      pause: 'Diavoorstelling pauzeren', resume: 'Diavoorstelling hervatten', pauseText: 'Pauze', resumeText: 'Verder',
      details: 'Bespreek de exacte garantievoorwaarden rechtstreeks met de gekozen vakman.',
      find: 'Zoek een vakman'
    },
    it: {
      labels: ['Casa e abitazione', 'Auto', 'Altro'],
      title: 'Trova il professionista giusto',
      intro: 'Cerca un professionista competente che offre una garanzia. Concorda i termini della garanzia direttamente con il professionista.',
      descriptions: [
        'Prese ed elettricità · rubinetti e idraulica · tinteggiatura · assistenza caldaia · posa pavimenti · mobili da cucina · porte interne · climatizzazione · isolamento sottotetto · sigillatura doccia.',
        'Diagnostica auto · installazione parabrezza · riparazione ammaccature e carrozzeria.',
        'Composizioni floreali · consulenza in colorificio · assistenza e aiuto quotidiano.'
      ],
      work: ['Lavori frequenti in casa', 'Riparazione e manutenzione auto', 'Servizi alla persona e altri servizi'],
      aria: 'Scopri i professionisti per settore', previous: 'Settore precedente', next: 'Settore successivo',
      pause: 'Metti in pausa la presentazione', resume: 'Riprendi la presentazione', pauseText: 'Pausa', resumeText: 'Riprendi',
      details: 'Concorda i termini esatti della garanzia direttamente con il professionista scelto.',
      find: 'Cerca un professionista'
    },
    srLatn: {
      labels: ['Kuća i stan', 'Automobil', 'Ostalo'],
      title: 'Pronađite pravog majstora',
      intro: 'Potražite majstora koji poznaje svoj posao i daje garanciju. Uslove garancije dogovorite direktno sa majstorom.',
      descriptions: [
        'Utičnice i elektrika · slavine i vodovod · krečenje · servis bojlera · podne obloge · kuhinjski elementi · unutrašnja vrata · klima-uređaj · izolacija tavana · zaptivanje tuša.',
        'Dijagnostika vozila · ugradnja vetrobranskog stakla · popravka udubljenja i karoserije.',
        'Cvećarstvo · izbor boja u farbari · nega i svakodnevna pomoć.'
      ],
      work: ['Česti radovi u domu', 'Popravka i održavanje automobila', 'Lične i ostale usluge'],
      aria: 'Pronađite majstore prema oblasti rada', previous: 'Prethodna oblast rada', next: 'Sledeća oblast rada',
      pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi',
      details: 'Tačne uslove garancije dogovorite direktno sa izabranim majstorom.',
      find: 'Pronađi majstora'
    },
    srCyrl: {
      labels: ['Кућа и стан', 'Аутомобил', 'Остало'],
      title: 'Пронађите правог мајстора',
      intro: 'Потражите мајстора који познаје свој посао и даје гаранцију. Услове гаранције договорите директно са мајстором.',
      descriptions: [
        'Утичнице и електрика · славине и водовод · кречење · сервис бојлера · подне облоге · кухињски елементи · унутрашња врата · клима-уређај · изолација тавана · заптивање туша.',
        'Дијагностика возила · уградња ветробранског стакла · поправка удубљења и каросерије.',
        'Цвећарство · избор боја у фарбари · нега и свакодневна помоћ.'
      ],
      work: ['Чести радови у дому', 'Поправка и одржавање аутомобила', 'Личне и остале услуге'],
      aria: 'Пронађите мајсторе према области рада', previous: 'Претходна област рада', next: 'Следећа област рада',
      pause: 'Паузирај приказ', resume: 'Настави приказ', pauseText: 'Пауза', resumeText: 'Настави',
      details: 'Тачне услове гаранције договорите директно са изабраним мајстором.',
      find: 'Пронађи мајстора'
    },
    hr: {
      labels: ['Kuća i stan', 'Automobil', 'Ostalo'],
      title: 'Pronađite pravog stručnjaka',
      intro: 'Potražite stručnjaka koji poznaje svoj posao i nudi jamstvo. Uvjete jamstva dogovorite izravno sa stručnjakom.',
      descriptions: [
        'Utičnice i električne instalacije · slavine i vodovod · bojanje zidova · servis bojlera · podne obloge · kuhinjski namještaj · sobna vrata · klima-uređaj · izolacija potkrovlja · brtvljenje tuša.',
        'Dijagnostika vozila · ugradnja vjetrobranskog stakla · popravak udubljenja i karoserije.',
        'Cvjećarstvo · odabir boja u trgovini · njega i svakodnevna pomoć.'
      ],
      work: ['Česti kućni radovi', 'Popravak i održavanje automobila', 'Osobne i ostale usluge'],
      aria: 'Pronađite stručnjake prema području rada', previous: 'Prethodno područje rada', next: 'Sljedeće područje rada',
      pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi',
      details: 'Točne uvjete jamstva dogovorite izravno s odabranim stručnjakom.',
      find: 'Pronađite stručnjaka'
    }
  };
  var activeMount = null;
  var scanTimer = 0;
  var observer = null;
  var disposed = false;

  function updateViewport() {
    document.documentElement.style.setProperty('--master-finder-page-width', document.documentElement.clientWidth + 'px');
  }
  updateViewport();
  window.addEventListener('resize', updateViewport);

  function routeIsFinder(pathname, hash) {
    var route = (hash && hash.indexOf('#/') === 0 ? hash.slice(1).split('?')[0] : pathname || '/').replace(/\/+$/, '');
    route = route.replace(/^\/(?:szakmester|fachmeister|mojmajstor|masterbun|dobrymistrz|werkbijons|mastrolavoro)(?=\/)/, '');
    route = route.replace(/^\/(?:hr|sr|rs|sr-cyrl|at|austria|oesterreich)(?=\/)/i, '');
    if (!route || route === '/') return false;
    if (/\/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai|mesters[eé]gek|categorii|kategorie|categorieen|categorie|kategorien|kategorije|zanati|berufe|gewerke)(?:\/|$)/i.test(route)) return false;
    if (/\/(?:admin|auth|login|register|regisztracio|bejelentkezes|munkaborze|burza-rada|tippek|savjeti)(?:\/|$)/i.test(route)) return false;
    return routePattern.test(route);
  }

  function languageKey(doc, host, path) {
    var lang = ((doc.documentElement && doc.documentElement.lang) || '').toLowerCase();
    var address = (host || '').toLowerCase();
    var route = (path || '').toLowerCase();
    if (/fachmeister|fachmeister\.eu/.test(address) || lang.indexOf('de') === 0) return 'de';
    if (/dobrymistrz|\.pl$/.test(address) || lang.indexOf('pl') === 0) return 'pl';
    if (/masterbun|\.ro$/.test(address) || lang.indexOf('ro') === 0) return 'ro';
    if (/werkbijons|\.nl$/.test(address) || lang.indexOf('nl') === 0) return 'nl';
    if (/mastrolavoro|\.it$/.test(address) || lang.indexOf('it') === 0) return 'it';
    if (/(?:^|[\/?&=-])(?:sr|rs|srbija|serbia)(?:[\/?&=-]|$)/i.test(route)) {
      var cyrillicBody = doc.body ? doc.body.textContent.slice(0, 1800) : '';
      return /(?:ћир|cyril|cir|sr-cyrl)/i.test(route + ' ' + lang) || /[А-Яа-яЉЊЋЂЏ]/.test(cyrillicBody) ? 'srCyrl' : 'srLatn';
    }
    if (/mojmajstor\.eu$|\.rs$/.test(address) && !/(?:^|\/)hr(?:\/|$)/.test(route)) {
      return /(?:ћир|cyril|cir|sr-cyrl)/i.test(route + ' ' + lang) || /[А-Яа-яЉЊЋЂЏ]/.test(doc.body ? doc.body.textContent.slice(0, 1800) : '') ? 'srCyrl' : 'srLatn';
    }
    if (/\.hr$/.test(address) || lang.indexOf('hr') === 0 || /(?:^|\/)hr(?:\/|$)/.test(route)) return 'hr';
    if (/mojmajstor|\.rs$/.test(address) || lang.indexOf('sr') === 0) {
      var scriptHint = route + ' ' + lang;
      var bodyText = doc.body ? doc.body.textContent.slice(0, 1800) : '';
      return /(?:ћир|cyril|cir|sr-cyrl)/i.test(scriptHint) || /[А-Яа-яЉЊЋЂЏ]/.test(bodyText) ? 'srCyrl' : 'srLatn';
    }
    return 'hu';
  }

  function findFinderHero(doc) {
    // The finder page exists before its asynchronously populated filters.
    // Waiting for an input let the original title paint before the slider.
    var finder = doc.querySelector && doc.querySelector('main.master-search, main[data-independent-master-filter="true"]');
    if (finder && finder.parentElement && finder.querySelector('h1')) {
      return { hero: finder, before: finder, input: finder.querySelector(searchSelector) };
    }
    var headings = Array.prototype.slice.call(doc.querySelectorAll('h1'));
    for (var i = 0; i < headings.length; i++) {
      var heading = headings[i];
      if (!heading.isConnected || !heading.textContent.trim()) continue;
      var ancestor = heading.parentElement;
      for (var depth = 0; ancestor && depth < 9; depth++, ancestor = ancestor.parentElement) {
        var input = ancestor.querySelector(searchSelector);
        if (!input || !ancestor.contains(heading)) continue;
        var before = ancestor;
        if (before.parentElement) return { hero: ancestor, before: before, input: input };
      }
    }
    return null;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function brandIdentity(key) {
    var live = window.PlatformSlogan;
    if (live && Array.isArray(live.brandParts) && live.brandParts.length >= 2 && live.domainLabel) {
      return { first: live.brandParts[0], second: live.brandParts[1], domain: live.domainLabel };
    }
    var brands = {
      hu: ['SZAK', 'MESTER', '.HU'], de: ['FACH', 'MEISTER', '.EU'], ro: ['MASTER', 'BUN', '.RO'],
      pl: ['DOBRY', 'MISTRZ', '.PL'], nl: ['WER', 'BIJON', '.EU'], it: ['MASTRO', 'LAVORO', '.IT'],
      srLatn: ['MOJ', 'MAJSTOR', '.EU'], srCyrl: ['MOJ', 'MAJSTOR', '.EU'], hr: ['MOJ', 'MAJSTOR', '.EU']
    };
    var parts = brands[key] || brands.hu;
    return { first: parts[0], second: parts[1], domain: parts[2] };
  }

  function brandMarkup(key) {
    var brand = brandIdentity(key);
    return '<div class="master-finder-slider__brand" data-platform-wordmark aria-label="' +
      esc(brand.first + brand.second + ' ' + brand.domain) + '"><span data-brand-part="first">' + esc(brand.first) +
      '</span><span data-brand-part="second">' + esc(brand.second) + '</span><sup data-platform-trademark>®</sup>' +
      '<span class="master-finder-slider__brand-domain" data-brand-domain>' + esc(brand.domain) + '</span></div>';
  }

  function updateBrand(mount, key) {
    var current = mount && mount.querySelector('.master-finder-slider__brand');
    if (!current) return;
    var holder = document.createElement('div');
    holder.innerHTML = brandMarkup(key);
    current.replaceWith(holder.firstElementChild);
  }

  function normalizeArt(manifest, key) {
    var country = manifest && (manifest[key] || (key.indexOf('sr') === 0 && manifest.sr) || manifest);
    if (!country) return [];
    var scenes = country.scenes || country;
    var names = ['home', 'auto', 'services'];
    var result = names.map(function (name, index) {
      var record = scenes[name] || scenes[index] || {};
      return {
        small: record.small || record.thumbnail || record['640'] || '',
        image: record.image || record.large || record['1536'] || ''
      };
    });
    return result.every(function (entry) { return entry.image && entry.small; }) ? result : [];
  }

  function imageUrl(filename) {
    var url = new URL(filename, assetRoot);
    url.searchParams.set('v', 'master-finder-1');
    return url.href;
  }

  function render(mount, key, art, state) {
    var text = copy[key] || copy.hu;
    if (!art || art.length !== 3) return;
    var files = art;
    var active = state.active;
    mount.className = 'master-finder-slider';
    mount.setAttribute('role', 'region');
    mount.setAttribute('aria-label', text.aria);
    mount.setAttribute('data-master-finder-owned', '');
    mount.innerHTML =
      '<div class="master-finder-slider__menu">' +
        '<header class="master-finder-slider__menu-head"><p class="master-finder-slider__kicker">' + esc(text.title) + '</p>' +
          '<p class="master-finder-slider__intro">' + esc(text.intro) + '</p></header>' +
        '<div class="master-finder-slider__tiles" role="group" aria-label="' + esc(text.aria) + '">' +
          text.labels.map(function (label, index) {
            return '<button type="button" class="master-finder-slider__tile' + (index === active ? ' is-active' : '') + '" data-master-finder-index="' + index + '" aria-pressed="' + (index === active) + '" aria-label="' + esc(label + '. ' + text.work[index]) + '">' +
              '<strong>' + esc(label) + '</strong>' +
              '<span class="master-finder-slider__tile-image"><img src="' + imageUrl(files[index].small) + '" alt="" aria-hidden="true" loading="' + (index === 0 ? 'eager' : 'lazy') + '"></span>' +
              '<span class="master-finder-slider__tile-caption"><b>' + esc(text.work[index]) + '</b><span>' + esc(text.intro) + '</span></span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<p class="master-finder-slider__fineprint">' + esc(text.details) + '</p>' +
      '</div>' +
      '<div class="master-finder-slider__feature" aria-live="polite" aria-atomic="true">' +
        '<div class="master-finder-slider__feature-head">' + brandMarkup(key) +
          '<h2>' + esc(text.labels[active]) + '</h2></div>' +
        '<div class="master-finder-slider__art" style="--mfs-art-backdrop: url(&quot;' + imageUrl(files[active].image) + '&quot;)">' +
          '<img class="master-finder-slider__feature-image" src="' + imageUrl(files[active].image) + '" srcset="' + imageUrl(files[active].small) + ' 640w, ' + imageUrl(files[active].image) + ' 1536w" sizes="(max-width: 767px) 100vw, 54vw" alt="' + esc(text.work[active] + ': ' + text.descriptions[active]) + '" fetchpriority="high">' +
        '</div>' +
        '<div class="master-finder-slider__feature-copy"><span class="master-finder-slider__eyebrow">' + esc(text.work[active]) + '</span>' +
          '<p>' + esc(text.descriptions[active]) + '</p>' +
          '<div class="master-finder-slider__controls">' +
            '<button type="button" class="master-finder-slider__arrow" data-master-finder-prev aria-label="' + esc(text.previous) + '"><span aria-hidden="true">←</span></button>' +
            '<span class="master-finder-slider__counter" aria-hidden="true">0' + (active + 1) + ' / 03</span>' +
            '<button type="button" class="master-finder-slider__arrow" data-master-finder-next aria-label="' + esc(text.next) + '"><span aria-hidden="true">→</span></button>' +
            '<button type="button" class="master-finder-slider__pause" aria-label="' + esc(state.paused ? text.resume : text.pause) + '" aria-pressed="' + state.paused + '"><span aria-hidden="true">' + (state.paused ? '▶' : 'Ⅱ') + '</span><span>' + esc(state.paused ? text.resumeText : text.pauseText) + '</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    mount.classList.toggle('is-paused', state.paused || state.reducedMotion);
  }

  function changeActive(mount, key, art, state, index, restoreFocus) {
    state.active = (index + 3) % 3;
    var focused = document.activeElement;
    var focusIndex = focused && mount.contains(focused) ? focused.getAttribute('data-master-finder-index') : null;
    var focusPrev = focused && mount.contains(focused) && focused.hasAttribute('data-master-finder-prev');
    var focusNext = focused && mount.contains(focused) && focused.hasAttribute('data-master-finder-next');
    var focusPause = focused && mount.contains(focused) && focused.classList.contains('master-finder-slider__pause');
    render(mount, key, art, state);
    if (restoreFocus) {
      var focusTarget = focusIndex !== null ? mount.querySelector('[data-master-finder-index="' + focusIndex + '"]') :
        focusPrev ? mount.querySelector('[data-master-finder-prev]') : focusNext ? mount.querySelector('[data-master-finder-next]') :
        focusPause ? mount.querySelector('.master-finder-slider__pause') : null;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }
  }

  function tryChooseExistingGroup(hero, key, index) {
    var aliases = {
      hu: [['ház és lakás', 'ház', 'otthon'], ['autó', 'jármű'], ['egyéb', 'szolgáltatás']],
      de: [['haus & wohnung', 'haus und wohnung', 'haus'], ['auto', 'fahrzeug'], ['sonstiges', 'dienstleistungen']],
      ro: [['casă și locuință', 'casa si locuinta', 'casă', 'casa'], ['auto', 'automobil'], ['altele', 'servicii']],
      pl: [['dom i mieszkanie', 'dom'], ['samochód', 'samochod', 'auto'], ['pozostałe', 'pozostale', 'usługi', 'uslugi']],
      nl: [['huis & woning', 'huis en woning', 'huis'], ['auto', 'voertuig'], ['overig', 'diensten']],
      it: [['casa e abitazione', 'casa'], ['auto', 'automobile'], ['altro', 'servizi']],
      srLatn: [['kuća i stan', 'kuca i stan', 'kuća', 'kuca'], ['automobil', 'auto'], ['ostalo', 'usluge']],
      srCyrl: [['кућа и стан', 'кућа'], ['аутомобил', 'ауто'], ['остало', 'услуге']],
      hr: [['kuća i stan', 'kuca i stan', 'kuća', 'kuca'], ['automobil', 'auto'], ['ostalo', 'usluge']]
    };
    var wanted = (aliases[key] || aliases.hu)[index];
    var buttons = Array.prototype.slice.call(hero.querySelectorAll('button'));
    for (var i = 0; i < buttons.length; i++) {
      var button = buttons[i];
      if (button.closest('[data-master-finder-owned]') || button.type === 'submit') continue;
      var label = (button.innerText || button.textContent || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
      if (wanted.some(function (name) {
        return label === name || (label.indexOf(name) === 0 && label.length - name.length < 24);
      })) {
        button.click();
        return true;
      }
    }
    return false;
  }

  function attach(found, key, art) {
    if (activeMount && activeMount.isConnected && activeMount.parentNode === found.before.parentNode && activeMount.nextSibling === found.before) return;
    stopMount();
    if (!found.before.parentNode) return;
    var mount = document.createElement('section');
    found.before.parentNode.insertBefore(mount, found.before);
    activeMount = mount;
    mount.__masterFinderLanguage = key;
    var media = window.matchMedia('(prefers-reduced-motion: reduce)');
    var state = { active: 0, paused: false, reducedMotion: media.matches, hover: false, focus: false, visible: false };
    var timer = 0;

    function scheduleCycle() {
      if (timer) window.clearTimeout(timer);
      timer = 0;
      mount.classList.toggle('is-paused', state.paused || state.reducedMotion);
      if (!state.paused && !state.reducedMotion && !state.hover && !state.focus && state.visible && !document.hidden) {
        timer = window.setTimeout(function () {
          timer = 0;
          changeActive(mount, key, art, state, state.active + 1, false);
          scheduleCycle();
        }, 6800);
      }
    }
    function redraw(restoreFocus) {
      changeActive(mount, key, art, state, state.active, restoreFocus);
      scheduleCycle();
    }
    mount.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button || !mount.contains(button)) return;
      if (button.hasAttribute('data-master-finder-index')) {
        var index = Number(button.getAttribute('data-master-finder-index'));
        changeActive(mount, key, art, state, index, true);
        tryChooseExistingGroup(found.hero, key, index);
        scheduleCycle();
      } else if (button.hasAttribute('data-master-finder-prev')) {
        changeActive(mount, key, art, state, state.active - 1, true);
        scheduleCycle();
      } else if (button.hasAttribute('data-master-finder-next')) {
        changeActive(mount, key, art, state, state.active + 1, true);
        scheduleCycle();
      } else if (button.classList.contains('master-finder-slider__pause')) {
        state.paused = !state.paused;
        redraw(true);
      }
    });
    mount.addEventListener('keydown', function (event) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); changeActive(mount, key, art, state, state.active + 1, true); scheduleCycle(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); changeActive(mount, key, art, state, state.active - 1, true); scheduleCycle(); }
      else if (event.key === 'Home') { event.preventDefault(); changeActive(mount, key, art, state, 0, true); scheduleCycle(); }
      else if (event.key === 'End') { event.preventDefault(); changeActive(mount, key, art, state, 2, true); scheduleCycle(); }
    });
    mount.addEventListener('mouseenter', function () { state.hover = true; scheduleCycle(); });
    mount.addEventListener('mouseleave', function () { state.hover = false; scheduleCycle(); });
    mount.addEventListener('focusin', function () { state.focus = true; scheduleCycle(); });
    mount.addEventListener('focusout', function (event) {
      if (!mount.contains(event.relatedTarget)) { state.focus = false; scheduleCycle(); }
    });
    var visibilityObserver = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
      state.visible = !!entries[0] && entries[0].isIntersecting;
      scheduleCycle();
    }, { threshold: 0.12 }) : null;
    if (visibilityObserver) visibilityObserver.observe(mount);
    else state.visible = true;
    var motion = function () { state.reducedMotion = media.matches; scheduleCycle(); };
    if (media.addEventListener) media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', scheduleCycle);
    render(mount, key, art, state);
    scheduleCycle();

    mount.__masterFinderDispose = function () {
      if (timer) window.clearTimeout(timer);
      timer = 0;
      if (visibilityObserver) visibilityObserver.disconnect();
      if (media.removeEventListener) media.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', scheduleCycle);
    };
  }

  function stopMount() {
    if (activeMount && activeMount.__masterFinderDispose) activeMount.__masterFinderDispose();
    if (activeMount && activeMount.parentNode) activeMount.parentNode.removeChild(activeMount);
    activeMount = null;
  }

  function update() {
    scanTimer = 0;
    if (disposed) return;
    var path = location.pathname + location.hash;
    if (!routeIsFinder(location.pathname, location.hash)) {
      stopMount();
      return;
    }
    var found = findFinderHero(document);
    if (!found) {
      stopMount();
      return;
    }
    var key = languageKey(document, location.hostname, path);
    var art = normalizeArt(window.__masterFinderArtManifest || {}, key);
    if (art.length !== 3) return;
    attach(found, key, art);
  }

  function schedule() {
    // A MutationObserver callback runs after React commits and before paint.
    // Debouncing all page mutations let the old finder appear first.
    update();
  }
  function platformBrandUpdated() {
    if (activeMount) updateBrand(activeMount, activeMount.__masterFinderLanguage || languageKey(document, location.hostname, location.pathname + location.hash));
  }

  // Small pure helpers are exposed only to the dependency-free node regression test.
  if (window.__MASTER_FINDER_SLIDER_TEST__) {
    window.__MASTER_FINDER_SLIDER_TEST_API__ = {
      routeIsFinder: routeIsFinder,
      findFinderHero: findFinderHero,
      normalizeArt: normalizeArt,
      languageKey: languageKey
    };
  }

  observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('platform-slogan', platformBrandUpdated);
  window.addEventListener('pagehide', function () {
    disposed = true;
    window.removeEventListener('resize', updateViewport);
    window.removeEventListener('resize', schedule);
    window.removeEventListener('popstate', schedule);
    window.removeEventListener('hashchange', schedule);
    window.removeEventListener('platform-slogan', platformBrandUpdated);
    if (observer) observer.disconnect();
    if (scanTimer) window.clearTimeout(scanTimer);
    stopMount();
  }, { once: true });
  function acceptManifest(manifest) {
    var art = normalizeArt(manifest, 'hu');
    var valid = ['home', 'auto', 'services'].every(function (name) {
      var entry = manifest && manifest[name];
      return entry && typeof entry.image === 'string' && typeof entry.small === 'string';
    });
    if (!valid || art.length !== 3 || art.some(function (entry) { return !entry.image || !entry.small; })) {
      throw new Error('Invalid master finder artwork manifest');
    }
    window.__masterFinderArtManifest = manifest;
    update();
  }
  // The release embeds the site's existing manifest: no extra request
  // needs to finish before the first render. Older entries still fetch it.
  var embeddedArt = script.getAttribute('data-master-finder-art');
  if (embeddedArt) {
    try { acceptManifest(JSON.parse(embeddedArt)); }
    catch (error) { console.error('Master finder artwork invalid; existing search left unchanged:', error.message); }
  } else fetch(new URL('assets.json', assetRoot).href)
    .then(function (response) {
      if (!response.ok) throw new Error('Master finder artwork manifest HTTP ' + response.status);
      return response.json();
    })
    .then(acceptManifest)
    .catch(function (error) {
      console.error('Master finder slider artwork unavailable; existing search left unchanged:', error.message);
    });
})();
