(function () {
  'use strict';
  if (window.__categoryScenesSliderV1) return;
  window.__categoryScenesSliderV1 = true;

  var script = document.currentScript;
  if (!script || !script.src) return;
  var scriptUrl = new URL(script.src, document.baseURI);
  var assets = new URL('../images/category-scenes/', scriptUrl);
  var cssUrl = new URL('../css/category-scenes-slider.css?v=category-scenes-8', scriptUrl).href;
  var imageCatalog = null;
  function sceneImage(filename) {
    var url = new URL(filename, assets);
    url.searchParams.set('v', 'category-scenes-7');
    return url.href;
  }
  var styleId = 'category-scenes-slider-style';
  if (!document.getElementById(styleId)) {
    var style = document.createElement('link');
    style.id = styleId;
    style.rel = 'stylesheet';
    style.href = cssUrl;
    document.head.appendChild(style);
  }
  // Existing live React bundles can append their older stylesheet after this
  // public loader. Keep those marked links on the same reviewed layout version.
  function syncReactStyles() {
    document.querySelectorAll('link[data-category-scenes-style]').forEach(function (link) {
      if (link.href !== cssUrl) link.href = cssUrl;
    });
  }
  syncReactStyles();
  new MutationObserver(syncReactStyles).observe(document.head, { childList: true });

  var catalog = {
    hu: {
      labels: ['Ház és lakás', 'Autó', 'Egyéb'],
      title: 'Találja meg a megfelelő szakembert',
      captions: [
        'Bádogos, burkoló, festő – és még több szakma a kategóriában.',
        'Autószerelő, gumis, karosszériás – és még több szakma a kategóriában.',
        'Korrepetitor, bébiszitter, kutyaszitter – és még több szakma a kategóriában.'
      ],
      aria: 'Válasszon munkaterületet', group: 'Munkaterület kiválasztása', pause: 'Diavetítés szüneteltetése', resume: 'Diavetítés folytatása', pauseText: 'Szünet', resumeText: 'Folytatás'
    },
    de: {
      labels: ['Haus & Wohnung', 'Auto', 'Sonstiges'],
      title: 'Finden Sie den passenden Fachbetrieb',
      captions: ['Klempner, Fliesenleger, Maler – und weitere Berufe in dieser Kategorie.', 'Mechaniker, Reifentechniker, Karosseriebauer – und weitere Berufe in dieser Kategorie.', 'Nachhilfelehrer, Babysitter, Hundesitter – und weitere Berufe in dieser Kategorie.'],
      aria: 'Arbeitsbereich auswählen', group: 'Arbeitsbereich auswählen', pause: 'Diashow anhalten', resume: 'Diashow fortsetzen', pauseText: 'Pause', resumeText: 'Weiter'
    },
    pl: {
      labels: ['Dom i mieszkanie', 'Samochód', 'Pozostałe'],
      title: 'Znajdź odpowiedniego fachowca',
      captions: ['Blacharz, glazurnik, malarz – i więcej zawodów w tej kategorii.', 'Mechanik, wulkanizator, blacharz samochodowy – i więcej zawodów w tej kategorii.', 'Korepetytor, opiekunka, petsitter – i więcej zawodów w tej kategorii.'],
      aria: 'Wybierz rodzaj prac', group: 'Wybierz rodzaj prac', pause: 'Wstrzymaj pokaz', resume: 'Wznów pokaz', pauseText: 'Pauza', resumeText: 'Wznów'
    },
    ro: {
      labels: ['Casă și locuință', 'Auto', 'Altele'],
      title: 'Găsiți specialistul potrivit',
      captions: ['Tinichigiu, faianțar, zugrav – și mai multe meserii în această categorie.', 'Mecanic, vulcanizator, tinichigiu auto – și mai multe meserii în această categorie.', 'Meditator, bonă, îngrijitor de câini – și mai multe meserii în această categorie.'],
      aria: 'Alegeți domeniul de lucru', group: 'Alegeți domeniul de lucru', pause: 'Opriți prezentarea', resume: 'Reluați prezentarea', pauseText: 'Pauză', resumeText: 'Reluați'
    },
    nl: {
      labels: ['Huis & woning', 'Auto', 'Overig'],
      title: 'Vind de juiste vakman',
      captions: ['Loodgieter, tegelzetter, schilder – en meer beroepen in deze categorie.', 'Monteur, bandenspecialist, schadehersteller – en meer beroepen in deze categorie.', 'Bijlesdocent, oppas, hondenoppas – en meer beroepen in deze categorie.'],
      aria: 'Kies een werkgebied', group: 'Kies een werkgebied', pause: 'Diavoorstelling pauzeren', resume: 'Diavoorstelling hervatten', pauseText: 'Pauze', resumeText: 'Verder'
    },
    it: {
      labels: ['Casa e abitazione', 'Auto', 'Altro'],
      title: 'Trova il professionista giusto',
      captions: ['Lattoniere, piastrellista, imbianchino – e altri mestieri nella categoria.', 'Meccanico, gommista, carrozziere – e altri mestieri nella categoria.', 'Tutor, babysitter, dog sitter – e altri mestieri nella categoria.'],
      aria: 'Scegli un settore', group: 'Scegli un settore', pause: 'Metti in pausa la presentazione', resume: 'Riprendi la presentazione', pauseText: 'Pausa', resumeText: 'Riprendi'
    },
    srLatn: {
      labels: ['Kuća i stan', 'Automobil', 'Ostalo'],
      title: 'Pronađite pravog majstora',
      captions: ['Limar, keramičar, moler – i još zanimanja u ovoj kategoriji.', 'Automehaničar, vulkanizer, autolimar – i još zanimanja u ovoj kategoriji.', 'Instruktor, bebisiter, čuvar pasa – i još zanimanja u ovoj kategoriji.'],
      aria: 'Izaberite oblast rada', group: 'Izaberite oblast rada', pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi'
    },
    srCyrl: {
      labels: ['Кућа и стан', 'Аутомобил', 'Остало'],
      title: 'Пронађите правог мајстора',
      captions: ['Лимар, керамичар, молер – и још занимања у овој категорији.', 'Аутомеханичар, вулканизер, аутолимар – и још занимања у овој категорији.', 'Инструктор, бебиситер, чувар паса – и још занимања у овој категорији.'],
      aria: 'Изаберите област рада', group: 'Изаберите област рада', pause: 'Паузирај приказ', resume: 'Настави приказ', pauseText: 'Пауза', resumeText: 'Настави'
    },
    hr: {
      labels: ['Kuća i stan', 'Automobil', 'Ostalo'],
      title: 'Pronađite pravog stručnjaka',
      captions: ['Limar, keramičar, soboslikar – i još zanimanja u ovoj kategoriji.', 'Automehaničar, vulkanizer, autolimar – i još zanimanja u ovoj kategoriji.', 'Instruktor, dadilja, čuvar pasa – i još zanimanja u ovoj kategoriji.'],
      aria: 'Odaberite područje rada', group: 'Odaberite područje rada', pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi'
    }
  };
  var altTexts = {
    hu: ['Tetőfedő cserepeket és bádogos szegélyt illeszt egy családi házon', 'Autószerelő kipufogót javít egy emelőn álló autó alatt', 'Korrepetitor segít egy diáknak otthoni tanulás közben'],
    de: ['Dachdecker verlegt Dachziegel an einem Wohnhaus', 'Mechaniker repariert den Auspuff eines angehobenen Autos', 'Nachhilfelehrerin unterstützt ein Kind beim Lernen'],
    pl: ['Dekarz układa dachówki na domu', 'Mechanik naprawia układ wydechowy samochodu', 'Korepetytor pomaga dziecku w nauce'],
    ro: ['Acoperișar montează țigle pe o casă', 'Mecanic repară evacuarea unei mașini ridicate', 'Meditator ajută un elev să învețe'],
    nl: ['Dakdekker legt dakpannen op een woonhuis', 'Monteur repareert de uitlaat van een opgeheven auto', 'Bijlesdocent helpt een leerling met huiswerk'],
    it: ['Un copritetto posa tegole su una casa', 'Meccanico ripara lo scarico di un’auto sollevata', 'Un tutor aiuta uno studente con i compiti'],
    sr: ['Krovopokrivač postavlja crep na kuću', 'Mehaničar popravlja auspuh podignutog automobila', 'Instruktor pomaže učeniku pri učenju'],
    hr: ['Krovopokrivač postavlja crijep na kuću', 'Mehaničar popravlja ispušni sustav podignutog automobila', 'Instruktor pomaže učeniku pri učenju']
  };
  var headingTokens = /mesters[eé]gek|szakm[aá]k|berufe|handwerker|fachbetrieb|fachleute|zawod[yó]w|specjali[sś]t[oó]w|profesioni[sș]ti|meseria[sș]i|vakmensen|beroepen|professionisti|mest[eè]ri|majstor[a-zа-яё]*|stru[čc]njak[a-z]*|usluge|services|kategorie\s+fach|op[ćc]e\s+usluge|odaberite\s+majstora|finde\s+handwerker|fachleute\s+finden|занат|мајстор|мајстори|услуг|стручњак/i;
  var searchTokens = /keres[eé]s|szakma|suche|beruf|profession|wyszuk|szukaj|căut|cauta|zoeken|zoek|cerca|ricerca|pretr[aá]|traži|traz[iž]|поиск|занима|професи|претра|мајстор/i;
  var observer;
  var debounceTimer = 0;
  var cycleTimer = 0;
  var activeMount = null;
  function updateViewport() {
    document.documentElement.style.setProperty('--category-scenes-page-width', document.documentElement.clientWidth + 'px');
  }
  updateViewport();
  window.addEventListener('resize', updateViewport);

  function language() {
    var lang = (document.documentElement.lang || '').toLowerCase();
    var host = location.hostname.toLowerCase();
    var path = (location.pathname + location.hash).toLowerCase();
    if (/(?:^|[.-])fachmeister|fachmeister/.test(host + path) || lang.indexOf('de') === 0) return 'de';
    if (/dobrymistrz|\.pl(?:$|:)/.test(host) || lang.indexOf('pl') === 0) return 'pl';
    if (/masterbun|\.ro(?:$|:)/.test(host) || lang.indexOf('ro') === 0) return 'ro';
    if (/werkbijons|werbijon|\.nl(?:$|:)/.test(host) || lang.indexOf('nl') === 0) return 'nl';
    if (/mastrolavoro|\.it(?:$|:)/.test(host) || lang.indexOf('it') === 0) return 'it';
    if (/mojmajstor\.eu$|\.rs$/.test(host) && !/(?:^|\/)hr(?:\/|$)/.test(path)) {
      return /(?:ћир|cyril|cir|sr-cyrl)/i.test(path + ' ' + lang) || /[А-Яа-яЉЊЋЂЏ]/.test(document.body.textContent.slice(0, 3000)) ? 'srCyrl' : 'srLatn';
    }
    if (/\.hr(?:$|:)/.test(host) || lang.indexOf('hr') === 0 || /(?:^|\/)hr(?:\/|$)/.test(path)) return 'hr';
    if (/mojmajstor|\.rs(?:$|:)/.test(host) || lang.indexOf('sr') === 0) {
      return /(?:ћир|cyril|cir|sr-cyrl)/i.test(path + ' ' + lang) || /[А-Яа-яЉЊЋЂЏ]/.test(document.body.textContent.slice(0, 3000)) ? 'srCyrl' : 'srLatn';
    }
    return 'hu';
  }

  function isCategoryLanding() {
    var route = location.hash.indexOf('#/') === 0 ? location.hash.slice(1).split('?')[0] : location.pathname;
    route = route.replace(/\/+$/, '').replace(/^\/(?:szakmester|fachmeister|mojmajstor|masterbun|dobrymistrz|werkbijons|mastrolavoro)(?=\/)/, '');
    return /^\/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai|mesterségek|categorii|kategorie|categorieen|categorie|kategorien|kategorije|zanati|berufe|gewerke)$/.test(route);
  }
  function categoryHeading(heading) {
    return heading.isConnected && !!heading.textContent.trim()
      && (isCategoryLanding() || !!heading.parentElement.querySelector('svg.lucide-book-open'));
  }
  function hasCategorySignature() {
    var headings = Array.prototype.slice.call(document.querySelectorAll('h1'));
    return headings.some(function (heading) {
      if (!heading.isConnected) return false;
      if (!categoryHeading(heading)) return false;
      var ancestor = heading.parentElement;
      for (var depth = 0; ancestor && depth < 7; depth++, ancestor = ancestor.parentElement) {
        var input = ancestor.querySelector('input[type="search"], input[type="text"], input:not([type])');
        if (input && (isCategoryLanding() || searchTokens.test((input.getAttribute('placeholder') || '') + ' ' + (input.getAttribute('aria-label') || '') + ' ' + (ancestor.textContent || '')))) return true;
      }
      return false;
    });
  }

  function findHero() {
    if (!hasCategorySignature()) return null;
    var heading = Array.prototype.slice.call(document.querySelectorAll('h1')).find(function (el) {
      return categoryHeading(el);
    });
    if (!heading) return null;
    var ancestor = heading.parentElement;
    for (var depth = 0; ancestor && depth < 7; depth++, ancestor = ancestor.parentElement) {
      var input = ancestor.querySelector('input[type="search"], input[type="text"], input:not([type])');
      if (!input) continue;
      // Insert before the entire existing search/tools group, not inside its
      // flex row. This preserves React ownership across native catalog shells.
      var fieldWrap = input;
      while (fieldWrap.parentElement && fieldWrap.parentElement !== ancestor) fieldWrap = fieldWrap.parentElement;
      if (fieldWrap.contains(heading)) continue;
      if (fieldWrap && fieldWrap.parentElement) return { hero: ancestor, before: fieldWrap };
    }
    return null;
  }

  function stopMount() {
    if (cycleTimer) window.clearTimeout(cycleTimer);
    cycleTimer = 0;
    if (activeMount && activeMount.parentNode) activeMount.parentNode.removeChild(activeMount);
    activeMount = null;
  }

  function render(mount, languageKey, state) {
    if (!mount.isConnected) return;
    var copy = catalog[languageKey] || catalog.hu;
    var artwork = imageCatalog[languageKey];
    if (!artwork) throw new Error('Missing category artwork for country: ' + languageKey);
    var visibleName = languageKey === 'srCyrl' ? 'sr' : languageKey === 'srLatn' ? 'sr' : languageKey;
    var active = state.active;
    mount.className = 'category-scenes';
    mount.setAttribute('aria-label', copy.aria);
    mount.setAttribute('role', 'region');
    mount.innerHTML = '<div class="category-scenes__feature" aria-live="polite" aria-atomic="true">' +
      [0, 1, 2].map(function (index) {
        return '<img class="category-scenes__feature-image' + (index === active ? ' is-active' : '') + '" src="' + sceneImage(artwork.scenes[index].image) + '" srcset="' + sceneImage(artwork.scenes[index].small) + ' 640w, ' + sceneImage(artwork.scenes[index].image) + ' 1024w" sizes="(max-width: 600px) 100vw, 760px" alt="' + (index === active ? altTexts[visibleName][index] : '') + '"' + (index !== active ? ' aria-hidden="true"' : '') + ' loading="' + (index === 0 ? 'eager' : 'lazy') + '">';
      }).join('') +
      '<div class="category-scenes__shade" aria-hidden="true"></div>' +
      '<div class="category-scenes__feature-copy"><span class="category-scenes__eyebrow">' + copy.title + '</span><h2>' + copy.labels[active] + '</h2><p>' + copy.captions[active] + '</p></div>' +
      '<span class="category-scenes__counter" aria-hidden="true">0' + (active + 1) + ' / 03</span></div>' +
      '<div class="category-scenes__bottom"><div class="category-scenes__selectors" role="group" aria-label="' + copy.group + '">' +
      copy.labels.map(function (label, index) {
        return '<button type="button" class="category-scenes__selector' + (index === active ? ' is-active' : '') + '" data-scene-index="' + index + '" aria-pressed="' + (index === active ? 'true' : 'false') + '" aria-label="' + label + ': ' + copy.captions[index] + '">' +
          '<img src="' + sceneImage(artwork.scenes[index].thumbnail) + '" alt="" aria-hidden="true" loading="eager"><span class="category-scenes__selector-shade" aria-hidden="true"></span><img class="category-scenes__selector-logo" src="' + sceneImage(artwork.logo) + '" alt="" aria-hidden="true"><span class="category-scenes__selector-number" aria-hidden="true">0' + (index + 1) + '</span><strong>' + label + '</strong><span class="category-scenes__selector-caption">' + copy.captions[index] + '</span></button>';
      }).join('') + '</div>' +
      '<button type="button" class="category-scenes__pause" aria-label="' + (state.paused ? copy.resume : copy.pause) + '" aria-pressed="' + state.paused + '"><span aria-hidden="true">' + (state.paused ? '▶' : 'Ⅱ') + '</span><span>' + (state.paused ? copy.resumeText : copy.pauseText) + '</span></button></div>';
    mount.classList.toggle('is-paused', state.paused || state.reducedMotion);
  }

  function attach(found) {
    if (document.querySelector('[data-category-scenes-react]')) {
      stopMount();
      return;
    }
    if (activeMount && activeMount.isConnected && activeMount.parentNode === found.before.parentNode && activeMount.nextSibling === found.before) return;
    stopMount();
    if (!found.before.parentNode) return;
    var mount = document.createElement('section');
    mount.setAttribute('data-category-scenes-legacy', '');
    found.before.parentNode.insertBefore(mount, found.before);
    activeMount = mount;
    var languageKey = language();
    var state = { active: 0, paused: false, reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches, hover: false, focus: false };
    function scheduleCycle() {
      if (cycleTimer) window.clearTimeout(cycleTimer);
      cycleTimer = 0;
      mount.classList.toggle('is-paused', state.paused || state.reducedMotion);
      if (!state.paused && !state.reducedMotion && !state.hover && !state.focus) {
        cycleTimer = window.setTimeout(function () {
          state.active = (state.active + 1) % 3;
          redraw(false);
        }, 6500);
      }
    }
    function redraw(restoreFocus) {
      var currentFocus = document.activeElement;
      var restoreIndex = currentFocus && mount.contains(currentFocus) ? currentFocus.getAttribute('data-scene-index') : null;
      var restorePause = currentFocus && mount.contains(currentFocus) && currentFocus.classList.contains('category-scenes__pause');
      render(mount, languageKey, state);
      if (restoreFocus) {
        var nextFocus = restorePause ? mount.querySelector('.category-scenes__pause') :
          restoreIndex !== null ? mount.querySelector('[data-scene-index="' + restoreIndex + '"]') : null;
        if (nextFocus) nextFocus.focus({ preventScroll: true });
      }
      scheduleCycle();
    }
    mount.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button || !mount.contains(button)) return;
      if (button.hasAttribute('data-scene-index')) state.active = Number(button.getAttribute('data-scene-index'));
      else if (button.classList.contains('category-scenes__pause')) state.paused = !state.paused;
      redraw(true);
    });
    mount.addEventListener('keydown', function (event) {
      var target = event.target.closest('button[data-scene-index]');
      if (!target) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); state.active = (state.active + 1) % 3; redraw(true); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); state.active = (state.active + 2) % 3; redraw(true); }
      else if (event.key === 'Home') { event.preventDefault(); state.active = 0; redraw(true); }
      else if (event.key === 'End') { event.preventDefault(); state.active = 2; redraw(true); }
    });
    mount.addEventListener('mouseenter', function () { state.hover = true; scheduleCycle(); });
    mount.addEventListener('mouseleave', function () { state.hover = false; scheduleCycle(); });
    mount.addEventListener('focusin', function () { state.focus = true; scheduleCycle(); });
    mount.addEventListener('focusout', function (event) {
      if (!mount.contains(event.relatedTarget)) { state.focus = false; scheduleCycle(); }
    });
    var media = window.matchMedia('(prefers-reduced-motion: reduce)');
    var motion = function () { state.reducedMotion = media.matches; scheduleCycle(); };
    if (media.addEventListener) media.addEventListener('change', motion);
    redraw(false);
    mount.__categorySceneDispose = function () {
      if (media.removeEventListener) media.removeEventListener('change', motion);
      if (cycleTimer) window.clearTimeout(cycleTimer);
      cycleTimer = 0;
    };
  }

  function update() {
    debounceTimer = 0;
    if (!imageCatalog) return;
    updateViewport();
    var found = findHero();
    if (!found) {
      if (activeMount && !document.querySelector('[data-category-scenes-react]')) stopMount();
      return;
    }
    if (document.querySelector('[data-category-scenes-react]')) {
      stopMount();
      return;
    }
    attach(found);
  }
  function schedule() {
    if (debounceTimer) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(update, 90);
  }
  stopMount = (function (original) {
    return function () {
      if (activeMount && activeMount.__categorySceneDispose) activeMount.__categorySceneDispose();
      original();
    };
  })(stopMount);
  observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pagehide', function () {
    window.removeEventListener('resize', updateViewport);
    observer.disconnect();
    if (debounceTimer) window.clearTimeout(debounceTimer);
    stopMount();
  }, { once: true });
  fetch(new URL('assets.json?v=category-scenes-7', assets).href)
    .then(function (response) {
      if (!response.ok) throw new Error('Category artwork manifest HTTP ' + response.status);
      return response.json();
    }).then(function (manifest) {
      if (!manifest[language()]) throw new Error('Missing country category artwork');
      imageCatalog = manifest;
      update();
    }).catch(function (error) { console.error('Category slider artwork failed:', error.message); });
})();
