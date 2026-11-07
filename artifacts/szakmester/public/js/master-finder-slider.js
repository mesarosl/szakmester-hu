(function () {
  'use strict';
  var searchSelector = 'input[type="search"], input[type="text"], input:not([type])';
  var routePattern = /^\/(?:szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester|vakmensen|handwerker|meister|fachleute|masters-search|majstori|мајстори|meșteri|mesteri|fachowcy|professionisti|specjalisci|specjaliści|meseriasi)$/i;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { routeIsFinder: routeIsFinder, findFinderHero: findFinderHero, normalizeArt: normalizeArt, languageKey: languageKey, regionKey: regionKey, categoryUrl: categoryUrl };
    return;
  }
  if (window.__masterFinderSliderV1) return;
  window.__masterFinderSliderV1 = true;
  var script = document.currentScript;
  if (!script || !script.src) return;
  var scriptUrl = new URL(script.src, document.baseURI);
  var assetRoot = new URL('../images/master-finder-scenes/', scriptUrl);
  var scriptPath = scriptUrl.pathname;
  var artifactBase = /\/js\/[^/]*$/.test(scriptPath) ? scriptPath.replace(/\/js\/[^/]*$/, '') : scriptPath.replace(/\/[^/]*$/, '');
  var cssUrl = new URL('../css/master-finder-slider.css?v=master-finder-4', scriptUrl).href;
  if (!document.getElementById('master-finder-slider-style')) {
    var stylesheet = document.createElement('link');
    stylesheet.id = 'master-finder-slider-style';
    stylesheet.rel = 'stylesheet';
    stylesheet.href = cssUrl;
    document.head.appendChild(stylesheet);
  }

  var copy = {
    hu: { labels: ['Ház és lakás szakemberek', 'Autó szakemberek', 'Egyéb kategória'], title: 'Találja meg a megfelelő szakembert', intro: 'Helyi szakemberek mindennapi munkákhoz. A munka részleteit és feltételeit egyeztesse közvetlenül a kiválasztott szakemberrel.', work: ['Otthon és lakás', 'Autó és közlekedés', 'Személyes és egyéb szolgáltatások'], aria: 'Szakember keresése munkaterület szerint', previous: 'Előző szakember', next: 'Következő szakember', pause: 'Diavetítés szüneteltetése', resume: 'Diavetítés folytatása', pauseText: 'Szünet', resumeText: 'Folytatás', details: 'A feltételeket és az esetleges garanciát mindig közvetlenül a szakemberrel beszélje meg.' },
    de: { labels: ['Haus & Wohnung', 'Auto', 'Sonstiges'], title: 'Finden Sie passende lokale Fachkräfte', intro: 'Praktische Hilfe aus Ihrer Nähe. Besprechen Sie Umfang und Bedingungen direkt mit dem ausgewählten Betrieb.', work: ['Rund ums Haus', 'Auto und Mobilität', 'Persönliche und weitere Dienste'], aria: 'Fachkräfte nach Arbeitsbereich entdecken', previous: 'Vorherige Fachkraft', next: 'Nächste Fachkraft', pause: 'Diashow anhalten', resume: 'Diashow fortsetzen', pauseText: 'Pause', resumeText: 'Weiter', details: 'Besprechen Sie Umfang und mögliche Gewährleistung direkt mit dem ausgewählten Betrieb.' },
    ro: { labels: ['Casă și locuință', 'Auto', 'Altele'], title: 'Găsiți specialiști locali', intro: 'Ajutor practic în apropiere. Stabiliți detaliile și condițiile direct cu specialistul ales.', work: ['Casă și locuință', 'Auto și mobilitate', 'Servicii personale și diverse'], aria: 'Descoperiți specialiști după domeniu', previous: 'Specialistul anterior', next: 'Specialistul următor', pause: 'Opriți prezentarea', resume: 'Reluați prezentarea', pauseText: 'Pauză', resumeText: 'Reluați', details: 'Stabiliți detaliile și eventualele condiții de garanție direct cu specialistul ales.' },
    pl: { labels: ['Dom i mieszkanie', 'Samochód', 'Pozostałe'], title: 'Znajdź lokalnego fachowca', intro: 'Praktyczna pomoc w okolicy. Zakres prac i warunki ustal bezpośrednio z wybranym fachowcem.', work: ['Dom i mieszkanie', 'Samochód i mobilność', 'Usługi osobiste i pozostałe'], aria: 'Wybierz fachowca według rodzaju prac', previous: 'Poprzedni fachowiec', next: 'Następny fachowiec', pause: 'Wstrzymaj pokaz', resume: 'Wznów pokaz', pauseText: 'Pauza', resumeText: 'Wznów', details: 'Zakres prac i ewentualne warunki gwarancji ustal bezpośrednio z fachowcem.' },
    nl: { labels: ['Huis & woning', 'Auto', 'Overig'], title: 'Vind lokale vakmensen', intro: 'Praktische hulp in de buurt. Bespreek de werkzaamheden en voorwaarden rechtstreeks met de gekozen vakman.', work: ['Huis en woning', 'Auto en mobiliteit', 'Persoonlijke en overige diensten'], aria: 'Ontdek vakmensen per werkgebied', previous: 'Vorige vakman', next: 'Volgende vakman', pause: 'Diavoorstelling pauzeren', resume: 'Diavoorstelling hervatten', pauseText: 'Pauze', resumeText: 'Verder', details: 'Bespreek de werkzaamheden en eventuele garantievoorwaarden rechtstreeks met de gekozen vakman.' },
    it: { labels: ['Casa e abitazione', 'Auto', 'Altro'], title: 'Trova professionisti locali', intro: 'Aiuto pratico nella tua zona. Concorda lavori e condizioni direttamente con il professionista scelto.', work: ['Casa e abitazione', 'Auto e mobilità', 'Servizi alla persona e altri servizi'], aria: 'Scopri i professionisti per settore', previous: 'Professionista precedente', next: 'Professionista successivo', pause: 'Metti in pausa la presentazione', resume: 'Riprendi la presentazione', pauseText: 'Pausa', resumeText: 'Riprendi', details: 'Concorda i lavori e le eventuali condizioni di garanzia direttamente con il professionista scelto.' },
    srLatn: { labels: ['Kuća i stan', 'Automobil', 'Ostalo'], title: 'Pronađite lokalne majstore', intro: 'Praktična pomoć u vašoj blizini. Dogovorite obim posla i uslove direktno sa izabranim majstorom.', work: ['Kuća i stan', 'Automobil i prevoz', 'Lične i ostale usluge'], aria: 'Pronađite majstore prema oblasti rada', previous: 'Prethodni majstor', next: 'Sledeći majstor', pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi', details: 'Obim posla i eventualnu garanciju dogovorite direktno sa izabranim majstorom.' },
    srCyrl: { labels: ['Кућа и стан', 'Аутомобил', 'Остало'], title: 'Пронађите локалне мајсторе', intro: 'Практична помоћ у вашој близини. Обим посла и услове договорите директно са изабраним мајстором.', work: ['Кућа и стан', 'Аутомобил и превоз', 'Личне и остале услуге'], aria: 'Пронађите мајсторе према области рада', previous: 'Претходни мајстор', next: 'Следећи мајстор', pause: 'Паузирај приказ', resume: 'Настави приказ', pauseText: 'Пауза', resumeText: 'Настави', details: 'Обим посла и евентуалну гаранцију договорите директно са изабраним мајстором.' },
    hr: { labels: ['Kuća i stan', 'Automobil', 'Ostalo'], title: 'Pronađite lokalne stručnjake', intro: 'Praktična pomoć u vašoj blizini. Opseg posla i uvjete dogovorite izravno s odabranim stručnjakom.', work: ['Kuća i stan', 'Automobil i prijevoz', 'Osobne i ostale usluge'], aria: 'Pronađite stručnjake prema području rada', previous: 'Prethodni stručnjak', next: 'Sljedeći stručnjak', pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi', details: 'Opseg posla i eventualno jamstvo dogovorite izravno s odabranim stručnjakom.' }
  };
  var activeMount = null, observer = null, disposed = false;

  function routeIsFinder(pathname, hash) {
    var route = (hash && hash.indexOf('#/') === 0 ? hash.slice(1).split('?')[0] : pathname || '/').replace(/\/+$/, '');
    route = route.replace(/^\/(?:szakmester|fachmeister|mojmajstor|masterbun|dobrymistrz|werkbijons|mastrolavoro)(?=\/)/, '');
    route = route.replace(/^\/(?:hr|sr|rs|sr-cyrl|at|de|ba|si|me|mk|rs-lat|rs-cyr|srbija|hrvatska|bosna|slovenija|crna-gora|makedonija|austria|oesterreich)(?=\/)/i, '');
    if (!route || route === '/' || /\/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai|mesters[eé]gek|categorii|kategorie|categorieen|categorie|kategorien|kategorije|zanati|berufe|gewerke)(?:\/|$)/i.test(route)) return false;
    if (/\/(?:admin|auth|login|register|regisztracio|bejelentkezes|munkaborze|burza-rada|tippek|savjeti)(?:\/|$)/i.test(route)) return false;
    return routePattern.test(route);
  }
  function languageKey(doc, host, path) {
    var lang = ((doc.documentElement && doc.documentElement.lang) || '').toLowerCase().replace(/_/g, '-');
    var address = (host || '').toLowerCase().replace(/^www\./, ''), route = (path || '').toLowerCase();
    if (address === 'fachmeister.eu' || address === 'fachmeister.at' || /^de(?:-|$)/.test(lang)) return 'de';
    if (address === 'dobrymistrz.pl' || /^pl(?:-|$)/.test(lang)) return 'pl';
    if (address === 'masterbun.ro' || /^ro(?:-|$)/.test(lang)) return 'ro';
    if (address === 'werkbijons.eu' || /^nl(?:-|$)/.test(lang)) return 'nl';
    if (address === 'mastrolavoro.it' || /^it(?:-|$)/.test(lang)) return 'it';
    if (/(?:^|\/)(?:sr-cyrl|rs-cyr)(?:\/|$)/.test(route) || /^sr-cyrl(?:-|$)/.test(lang)) return 'srCyrl';
    if (/(?:^|\/)(?:hr|hrvatska)(?:\/|$)/.test(route) || address === 'mojmajstor.hr') return 'hr';
    if (/(?:^|\/)(?:sr|rs)(?:\/|$)/.test(route) || address === 'mojmajstor.eu' || address === 'mojmajstor.rs' || address === 'mojmajstor.com') {
      return 'srLatn';
    }
    if (/^hr(?:-|$)/.test(lang)) return 'hr';
    if (/^sr(?:-|$)/.test(lang)) return 'srLatn';
    return 'hu';
  }
  function regionKey(pathname, hash, key) {
    var route = hash && hash.indexOf('#/') === 0 ? hash.slice(1).split('?')[0] : pathname || '/';
    route = route.toLowerCase().replace(/\/+$/, '');
    route = route.replace(/^\/(?:szakmester|fachmeister|mojmajstor|masterbun|dobrymistrz|werkbijons|mastrolavoro)(?=\/)/, '');
    var token = route.split('/').filter(Boolean)[0] || '';
    var regions = { at: 'at', de: 'de', srbija: 'rs-lat', 'rs-lat': 'rs-lat', 'rs-cyr': 'rs-cyr', hr: 'hr', hrvatska: 'hr', bosna: 'ba', slovenija: 'si', 'crna-gora': 'me', makedonija: 'mk' };
    if (token === 'sr' || token === 'rs' || token === 'srbija') return key === 'srCyrl' ? 'rs-cyr' : 'rs-lat';
    return regions[token] || '';
  }
  function findFinderHero(doc) {
    var finder = doc.querySelector && doc.querySelector('main.master-search, main[data-independent-master-filter="true"]');
    if (finder && finder.parentElement && (finder.querySelector('h1') || finder.hasAttribute('data-hu-map-replaces-intro'))) return { hero: finder, before: finder, input: finder.querySelector(searchSelector) };
    // Standalone paused country finders deliberately have no input fields.
    // The caller already restricts this discovery to master-finder routes.
    var paused = doc.querySelector && doc.querySelector('main');
    if (paused && paused.parentElement && paused.querySelector('h1') && !paused.querySelector(searchSelector)) {
      return { hero: paused, before: paused, input: null };
    }
    var headings = Array.prototype.slice.call(doc.querySelectorAll('h1'));
    for (var i = 0; i < headings.length; i++) {
      var heading = headings[i], ancestor = heading.parentElement;
      if (!heading.isConnected || !heading.textContent.trim()) continue;
      for (var depth = 0; ancestor && depth < 9; depth++, ancestor = ancestor.parentElement) {
        var input = ancestor.querySelector(searchSelector);
        if (input && ancestor.contains(heading) && ancestor.parentElement) return { hero: ancestor, before: ancestor, input: input };
      }
    }
    return null;
  }
  function validFile(name) { return typeof name === 'string' && /\.webp$/i.test(name) && !/^(?:[a-z]+:|\/|\\)/i.test(name) && name.split('/').indexOf('..') < 0; }
  function completeRotation(trades) {
    return !!trades && ['home', 'auto', 'services'].every(function (group) {
      var rows = trades[group];
      return Array.isArray(rows) && rows.length === 8 && rows.every(function (record) {
        return record && typeof record.key === 'string' && !!record.key && typeof record.label === 'string' && !!record.label &&
          validFile(record.image) && validFile(record.small) && typeof record.href === 'string' && /^\/[^?#]*$/.test(record.href);
      });
    });
  }
  function normalizeArt(manifest, key, region) {
    if (!manifest) return null;
    var root = manifest.art || manifest;
    var country = root[key] || (key.indexOf('sr') === 0 && root.sr) || root;
    var localized = country.tradesByLanguage || root.tradesByLanguage;
    var regional = root.tradesByRegion || manifest.tradesByRegion;
    var regionalTrades = region && regional && regional[region];
    var languageTrades = localized && localized[key];
    var trades = completeRotation(regionalTrades) ? regionalTrades : completeRotation(languageTrades) ? languageTrades : country.trades || root.trades;
    if (!trades && key.indexOf('sr') === 0 && localized) trades = localized.srLatn;
    if (!trades) return null;
    var groups = {};
    ['home', 'auto', 'services'].forEach(function (group) {
      var rows = trades[group];
      if (!Array.isArray(rows) || rows.length !== 8) return;
      var normalized = rows.map(function (record) {
        if (!record || typeof record.key !== 'string' || !record.key || typeof record.label !== 'string' || !record.label || !validFile(record.image) || !validFile(record.small) || typeof record.href !== 'string' || !/^\/[^?#]*$/.test(record.href)) return null;
        return { key: record.key, label: record.label, image: record.image, small: record.small, href: record.href };
      });
      if (normalized.every(Boolean)) groups[group] = normalized;
    });
    if (!groups.home || !groups.auto || !groups.services) return null;
    var scenes = country.scenes || root.scenes || country;
    if (!scenes.home && manifest !== root) scenes = manifest.scenes || manifest;
    ['home', 'auto', 'services'].forEach(function (group) {
      var record = scenes[group] || {};
      var sceneImage = record.image || record.large || record['1536'] || '';
      var sceneSmall = record.small || record.thumbnail || record['640'] || '';
      groups[group].scene = sceneImage && sceneSmall ? { image: sceneImage, small: sceneSmall } : null;
    });
    if (!groups.home.scene || !groups.auto.scene || !groups.services.scene) return null;
    return groups;
  }
  function imageUrl(filename) { var url = new URL(filename, assetRoot); url.searchParams.set('v', 'master-finder-1'); return url.href; }
  function categoryUrl(href, base) {
    var prefix='/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/';
    if(typeof document!=='undefined' && languageKey(document,location.hostname,location.pathname)==='hu' && href.indexOf(prefix)===0){
      var slug=href.slice(prefix.length).split(/[/?#]/)[0];
      href='/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?category='+encodeURIComponent(slug);
    }
    return (base === undefined ? (artifactBase || '') : base).replace(/\/$/, '') + href;
  }
  function esc(value) { return String(value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function brandMarkup(key) {
    var live = window.PlatformSlogan, brands = { hu: ['SZAK', 'MESTER', '.HU'], de: ['FACH', 'MEISTER', '.EU'], ro: ['MASTER', 'BUN', '.RO'], pl: ['DOBRY', 'MISTRZ', '.PL'], nl: ['WERK', 'BIJONS', '.EU'], it: ['MASTRO', 'LAVORO', '.IT'], srLatn: ['MOJ', 'MAJSTOR', '.EU'], srCyrl: ['MOJ', 'MAJSTOR', '.EU'], hr: ['MOJ', 'MAJSTOR', '.EU'] };
    var b = live && Array.isArray(live.brandParts) && live.brandParts.length >= 2 && live.domainLabel ? [live.brandParts[0], live.brandParts[1], live.domainLabel] : brands[key] || brands.hu;
    return '<div class="master-finder-slider__brand" data-platform-wordmark aria-label="' + esc(b.join('')) + '"><span data-brand-part="first">' + esc(b[0]) + '</span><span data-brand-part="second">' + esc(b[1]) + '</span><sup data-platform-trademark>®</sup><span class="master-finder-slider__brand-domain" data-brand-domain>' + esc(b[2]) + '</span></div>';
  }
  function render(mount, key, groups, state) {
    var text = copy[key] || copy.hu, groupNames = ['home', 'auto', 'services'], group = groupNames[state.group], items = groups[group], active = state.active, item = items[active];
    var scene = groups[group].scene || item;
    mount.className = 'master-finder-slider' + (state.paused || state.reducedMotion || state.hover || state.focus || !state.visible || document.hidden ? ' is-paused' : '');
    mount.setAttribute('role', 'region'); mount.setAttribute('aria-label', text.aria); mount.setAttribute('data-master-finder-owned', '');
    mount.innerHTML = '<div class="master-finder-slider__frame"><div class="master-finder-slider__menu"><header class="master-finder-slider__menu-head"><p class="master-finder-slider__kicker">' + esc(text.title) + '</p><p class="master-finder-slider__intro">' + esc(text.intro) + '</p></header><nav class="master-finder-slider__trade-list" aria-label="' + esc(text.work[state.group]) + '">' +
      items.map(function (trade, index) { return '<a href="' + esc(categoryUrl(trade.href)) + '" class="master-finder-slider__trade' + (index === active ? ' is-active' : '') + '" data-trade-index="' + index + '" aria-current="' + (index === active ? 'true' : 'false') + '" aria-label="' + esc(trade.label) + '"><span class="master-finder-slider__trade-photo"><img src="' + imageUrl(trade.small) + '" alt="" aria-hidden="true" loading="' + (index === active ? 'eager' : 'lazy') + '"></span><span class="master-finder-slider__trade-label">' + esc(trade.label) + '</span><span class="master-finder-slider__trade-number" aria-hidden="true">0' + (index + 1) + '</span></a>'; }).join('') +
      '</nav><p class="master-finder-slider__fineprint">' + esc(text.details) + '</p></div><div class="master-finder-slider__feature" aria-live="polite" aria-atomic="true"><div class="master-finder-slider__feature-head">' + brandMarkup(key) + '<span class="master-finder-slider__counter" aria-hidden="true">0' + (active + 1) + ' / 08</span></div><a class="master-finder-slider__feature-link" href="' + esc(categoryUrl(item.href)) + '" aria-label="' + esc(item.label) + '"><img class="master-finder-slider__feature-image" src="' + imageUrl(item.image) + '" srcset="' + imageUrl(item.small) + ' 640w, ' + imageUrl(item.image) + ' 1536w" sizes="(max-width: 767px) 100vw, 54vw" alt="' + esc(item.label) + '" fetchpriority="high"><span class="master-finder-slider__feature-shade" aria-hidden="true"></span><span class="master-finder-slider__feature-caption"><span>' + esc(text.work[state.group]) + '</span><strong>' + esc(item.label) + '</strong><small>Megnézem a kategóriát <i aria-hidden="true">↗</i></small></span></a><div class="master-finder-slider__controls"><button type="button" class="master-finder-slider__arrow" data-prev aria-label="' + esc(text.previous) + '"><span aria-hidden="true">←</span></button><button type="button" class="master-finder-slider__arrow" data-next aria-label="' + esc(text.next) + '"><span aria-hidden="true">→</span></button><button type="button" class="master-finder-slider__pause" aria-label="' + esc(state.paused ? text.resume : text.pause) + '" aria-pressed="' + state.paused + '"><span aria-hidden="true">' + (state.paused ? '▶' : 'Ⅱ') + '</span><span>' + esc(state.paused ? text.resumeText : text.pauseText) + '</span></button></div></div></div><nav class="master-finder-slider__groups" aria-label="' + esc(text.aria) + '">' +
      groupNames.map(function (name, index) { var groupScene = groups[name].scene || groups[name][0]; return '<button type="button" class="master-finder-slider__group' + (state.group === index ? ' is-active' : '') + '" data-group-index="' + index + '" aria-pressed="' + (state.group === index) + '"><img src="' + imageUrl(groupScene.small || groupScene.image) + '" alt="" aria-hidden="true" loading="lazy"><span>' + esc(text.labels[index]) + '</span><i aria-hidden="true">↗</i></button>'; }).join('') +
      '</nav><span class="master-finder-slider__progress" aria-hidden="true"></span>';
    var link = mount.querySelector('.master-finder-slider__feature-link');
    var actions = { hu: 'Hirdetések megtekintése', de: 'Kategorie ansehen', ro: 'Vezi categoria',
      pl: 'Zobacz kategorię', nl: 'Bekijk de categorie', it: 'Vedi la categoria',
      srLatn: 'Pogledaj kategoriju', srCyrl: 'Погледај категорију', hr: 'Pogledaj kategoriju' };
    mount.querySelector('.master-finder-slider__feature-caption small').firstChild.nodeValue = (actions[key] || actions.hu) + ' ';
    link.addEventListener('click', function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // Native category routes are site-relative, including artifact previews.
    });
  }
  function attach(found, key, groups) {
    var before=found.before;
    var promo=key==='hu'&&document.querySelector('#hirdetes-1[data-hu-promo-page="masters"]');
    if(promo && promo.parentNode===before.parentNode && promo.nextSibling===before)before=promo;
    if (activeMount && activeMount.isConnected && activeMount.parentNode === before.parentNode && activeMount.nextSibling === before && activeMount.__masterFinderLanguage === key) return;
    stopMount();
    if (!before.parentNode) return;
    var mount = document.createElement('section'); before.parentNode.insertBefore(mount, before); activeMount = mount; mount.__masterFinderLanguage = key;
    var media = window.matchMedia('(prefers-reduced-motion: reduce)'), state = { group: 0, active: 0, paused: false, reducedMotion: media.matches, hover: false, focus: false, visible: false, remaining: 5000, startedAt: 0 };
    var timer = 0, disposedLocal = false;
    function scheduleCycle() {
      if (timer) {
        window.clearTimeout(timer);
        state.remaining = Math.max(0, state.remaining - (Date.now() - state.startedAt));
      }
      timer = 0;
      state.startedAt = 0;
      var blocked = state.paused || state.reducedMotion || state.hover || state.focus || !state.visible || document.hidden;
      mount.classList.toggle('is-paused', blocked);
      if (!disposedLocal && !blocked) {
        var delay = Math.max(0, state.remaining);
        state.startedAt = Date.now();
        timer = window.setTimeout(function () {
          timer = 0; state.startedAt = 0; state.remaining = 5000;
          state.active++;
          if (state.active === 8) { state.active = 0; state.group = (state.group + 1) % 3; }
          render(mount, key, groups, state); scheduleCycle();
        }, delay);
      }
      mount.style.setProperty('--mfs-progress-duration', '5s');
    }
    function redraw() {
      if (timer) window.clearTimeout(timer);
      timer = 0;
      state.startedAt = 0;
      state.remaining = 5000;
      render(mount, key, groups, state);
      scheduleCycle();
    }
    mount.addEventListener('click', function (event) {
      var button = event.target.closest('button'); if (!button || !mount.contains(button)) return;
      if (button.hasAttribute('data-trade-index')) state.active = Number(button.getAttribute('data-trade-index'));
      else if (button.hasAttribute('data-group-index')) { state.group = Number(button.getAttribute('data-group-index')); state.active = 0; }
      else if (button.hasAttribute('data-prev')) state.active = (state.active + 7) % 8;
      else if (button.hasAttribute('data-next')) state.active = (state.active + 1) % 8;
      else if (button.classList.contains('master-finder-slider__pause')) state.paused = !state.paused;
      else return;
      redraw();
    });
    mount.addEventListener('keydown', function (event) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); state.active = (state.active + 1) % 8; redraw(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); state.active = (state.active + 7) % 8; redraw(); }
      else if (event.key === 'Home') { event.preventDefault(); state.active = 0; redraw(); }
      else if (event.key === 'End') { event.preventDefault(); state.active = 7; redraw(); }
    });
    mount.addEventListener('mouseenter', function () { state.hover = true; scheduleCycle(); });
    mount.addEventListener('mouseleave', function () { state.hover = false; scheduleCycle(); });
    mount.addEventListener('focusin', function () { state.focus = true; scheduleCycle(); });
    mount.addEventListener('focusout', function (event) { if (!mount.contains(event.relatedTarget)) { state.focus = false; scheduleCycle(); } });
    var visibilityObserver = window.IntersectionObserver ? new IntersectionObserver(function (entries) { state.visible = !!entries[0] && entries[0].isIntersecting; scheduleCycle(); }, { threshold: .12 }) : null;
    if (visibilityObserver) visibilityObserver.observe(mount); else state.visible = true;
    var motion = function () { state.reducedMotion = media.matches; scheduleCycle(); };
    if (media.addEventListener) media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', scheduleCycle);
    render(mount, key, groups, state); scheduleCycle();
    mount.__masterFinderDispose = function () { disposedLocal = true; if (timer) window.clearTimeout(timer); if (visibilityObserver) visibilityObserver.disconnect(); if (media.removeEventListener) media.removeEventListener('change', motion); document.removeEventListener('visibilitychange', scheduleCycle); };
  }
  function stopMount() { if (activeMount && activeMount.__masterFinderDispose) activeMount.__masterFinderDispose(); if (activeMount && activeMount.parentNode) activeMount.parentNode.removeChild(activeMount); activeMount = null; }
  function update() {
    if (disposed) return;
    if (!routeIsFinder(location.pathname, location.hash)) { stopMount(); return; }
    var found = findFinderHero(document);
    if (!found) { stopMount(); return; }
    var key = languageKey(document, location.hostname, location.pathname + location.hash);
    var region = regionKey(location.pathname, location.hash, key);
    var groups = normalizeArt(window.__masterFinderArtManifest || {}, key, region);
    if (!groups) return;
    attach(found, key, groups);
  }
  function acceptManifest(manifest) {
    var normalized = normalizeArt(manifest, 'hu');
    if (!normalized) throw new Error('Invalid master finder trade artwork manifest; expected eight records in each group');
    window.__masterFinderArtManifest = manifest; update();
  }
  function schedule() { update(); }
  var platformBrandUpdated = function () { if (activeMount) update(); };
  window.addEventListener('resize', function () { document.documentElement.style.setProperty('--master-finder-page-width', document.documentElement.clientWidth + 'px'); });
  observer = new MutationObserver(schedule); observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', schedule); window.addEventListener('hashchange', schedule); window.addEventListener('platform-slogan', platformBrandUpdated);
  window.addEventListener('pagehide', function () { disposed = true; window.removeEventListener('popstate', schedule); window.removeEventListener('hashchange', schedule); window.removeEventListener('platform-slogan', platformBrandUpdated); if (observer) observer.disconnect(); stopMount(); }, { once: true });
  var embeddedArt = script.getAttribute('data-master-finder-art');
  if (embeddedArt) { try { acceptManifest(JSON.parse(embeddedArt)); } catch (error) { console.error('Master finder artwork invalid; existing search left unchanged:', error.message); } }
  // Fetch authoritative full rotations even when an older inline bootstrap manifest exists.
  fetch(new URL('assets.json', assetRoot).href).then(function (response) {
    if (!response.ok) throw new Error('Master finder artwork manifest HTTP ' + response.status);
    return response.json();
  }).then(acceptManifest).catch(function (error) { console.error('Master finder slider artwork unavailable; existing search left unchanged:', error.message); });
})();
