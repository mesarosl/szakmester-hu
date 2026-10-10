(function () {
  'use strict';
  if (window.__categoryScenesEightV1) return;
  window.__categoryScenesEightV1 = true;

  var script = document.currentScript || document.querySelector('script[src*="category-scenes-slider.js"]');
  if (!script) return;
  var scriptUrl = new URL(script.src || document.baseURI, document.baseURI);
  var assetsUrl = new URL('../images/category-scenes/', scriptUrl);
  var cssUrl = new URL('../css/category-scenes-slider.css?v=category-scenes-eight-10', scriptUrl).href;
  var manifest = null;
  var mount = null;
  var timer = 0;
  var artTag = document.querySelector('script[data-category-scenes-art]');

  function inlineArtwork() {
    if (!artTag) return null;
    var raw = artTag.getAttribute('data-category-scenes-art');
    if (!raw || raw === 'true') raw = artTag.textContent || '';
    try { return JSON.parse(raw); } catch (error) {
      try { return JSON.parse(artTag.textContent || ''); } catch (ignored) { return null; }
    }
  }
  function imageUrl(name) {
    var url = new URL(name, assetsUrl);
    url.searchParams.set('v', 'category-scenes-eight-9');
    return url.href;
  }
  function addStyle() {
    var existing = document.getElementById('category-scenes-slider-style');
    if (existing) {
      if (existing.href !== cssUrl) existing.href = cssUrl;
      return;
    }
    var link = document.createElement('link');
    link.id = 'category-scenes-slider-style';
    link.rel = 'stylesheet';
    link.href = cssUrl;
    document.head.appendChild(link);
  }
  function syncReactStyles() {
    document.querySelectorAll('link[data-category-scenes-style]').forEach(function (link) {
      if (link.href !== cssUrl) link.href = cssUrl;
    });
  }
  syncReactStyles();
  var styleObserver = new MutationObserver(syncReactStyles);
  styleObserver.observe(document.head, { childList: true });
  function language() {
    var lang = (document.documentElement.lang || '').toLowerCase();
    var host = location.hostname.toLowerCase();
    var route = (location.pathname + location.hash).toLowerCase();
    if (/fachmeister/.test(host) || lang.indexOf('de') === 0) return 'de';
    if (/dobrymistrz|\.pl(?:$|:)/.test(host) || lang.indexOf('pl') === 0) return 'pl';
    if (/masterbun|\.ro(?:$|:)/.test(host) || lang.indexOf('ro') === 0) return 'ro';
    if (/werkbijons|werbijon|\.nl(?:$|:)/.test(host) || lang.indexOf('nl') === 0) return 'nl';
    if (/mojmajstor|\.rs(?:$|:)/.test(host) || lang.indexOf('sr') === 0 || lang.indexOf('hr') === 0 || /(?:^|\/)hr(?:\/|$)/.test(route)) {
      if (/(?:^|\/)(?:sr|rs|sr-cyrl)(?:\/|$)/.test(route)) {
        return /(?:ћир|cyril|cir|sr-cyrl)/i.test(route + ' ' + lang) ? 'srCyrl' : 'srLatn';
      }
      if (/\.hr(?:$|:)/.test(host) || lang.indexOf('hr') === 0 || /(?:^|\/)hr(?:\/|$)/.test(route)) return 'hr';
      return /(?:ћир|cyril|cir|sr-cyrl)/i.test(route + ' ' + lang) || /[А-Яа-яЉЊЋЂЏ]/.test((document.body ? document.body.textContent : '').slice(0, 1500)) ? 'srCyrl' : 'srLatn';
    }
    return 'hu';
  }
  function copyFor(key) {
    var copies = {
      hu: { eyebrow: 'Találja meg a megfelelő szakembert', aria: 'Válasszon szakmát', group: 'Szakma kiválasztása', pause: 'Diavetítés szüneteltetése', resume: 'Diavetítés folytatása', pauseText: 'Szünet', resumeText: 'Folytatás', captions: ['Szegélyezés és ereszmunka családi házakon.','Precíz csempézés fürdőszobákban és otthonokban.','Tiszta, gondos festés minden helyiségben.','Gumicsere és kerékszerviz a műhelyben.','Átvizsgálás és javítás a motorháztető alatt.','Személyre szabott segítség a tanuláshoz.','Figyelmes gyermekfelügyelet a család otthonában.','Megbízható kutyasétáltatás a környéken.'] },
      de: { eyebrow: 'Finden Sie den passenden Fachbetrieb', aria: 'Wählen Sie einen Beruf', group: 'Beruf auswählen', pause: 'Diashow anhalten', resume: 'Diashow fortsetzen', pauseText: 'Pause', resumeText: 'Weiter', captions: ['Dachrinnen und Blech arbeiten am Wohnhaus.','Präzise Fliesenarbeiten für Bad und Zuhause.','Saubere, sorgfältige Anstriche für jeden Raum.','Reifenwechsel und Radservice in der Werkstatt.','Prüfung und Reparatur direkt am Motor.','Individuelle Unterstützung beim Lernen.','Aufmerksame Kinderbetreuung im Familienalltag.','Zuverlässige Spaziergänge und Betreuung für Hunde.'] },
      pl: { eyebrow: 'Znajdź odpowiedniego fachowca', aria: 'Wybierz zawód', group: 'Wybierz zawód', pause: 'Wstrzymaj pokaz', resume: 'Wznów pokaz', pauseText: 'Pauza', resumeText: 'Wznów', captions: ['Obróbki blacharskie i rynny przy domu.','Precyzyjne układanie płytek w domu i łazience.','Starannie pomalowane ściany w każdym pomieszczeniu.','Wymiana opon i serwis kół w warsztacie.','Diagnostyka i naprawa samochodu pod maską.','Indywidualna pomoc w nauce.','Uważna opieka nad dzieckiem w domu.','Spokojne spacery i opieka nad psem.'] },
      ro: { eyebrow: 'Găsiți specialistul potrivit', aria: 'Alegeți o meserie', group: 'Alegeți o meserie', pause: 'Opriți prezentarea', resume: 'Reluați prezentarea', pauseText: 'Pauză', resumeText: 'Reluați', captions: ['Lucrări de tinichigerie și jgheaburi pentru locuințe.','Montaj atent de faianță și gresie în locuință.','Vopsire îngrijită pentru fiecare cameră.','Schimb de anvelope și service pentru roți.','Diagnosticare și reparații la motor.','Ajutor individual pentru învățare.','Îngrijire atentă a copiilor acasă.','Plimbări și îngrijire de încredere pentru câini.'] },
      nl: { eyebrow: 'Vind de juiste vakman', aria: 'Kies een beroep', group: 'Kies een beroep', pause: 'Diavoorstelling pauzeren', resume: 'Diavoorstelling hervatten', pauseText: 'Pauze', resumeText: 'Verder', captions: ['Dakgoten en plaatwerk voor woningen.','Vakkundig tegelwerk in badkamer en huis.','Netjes geschilderde muren in elke kamer.','Banden wisselen en wielservice in de werkplaats.','Diagnose en reparatie onder de motorkap.','Persoonlijke hulp bij het leren.','Aandachtige kinderopvang bij gezinnen thuis.','Betrouwbare wandelingen en zorg voor honden.'] },
      srLatn: { eyebrow: 'Pronađite pravog majstora', aria: 'Izaberite zanimanje', group: 'Izaberite zanimanje', pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi', captions: ['Oluci i limarski radovi na kućama.','Precizno postavljanje pločica u domu.','Pažljivo krečenje i farbanje prostorija.','Zamena guma i servis točkova.','Dijagnostika i popravke ispod haube.','Individualna pomoć pri učenju.','Pažljivo čuvanje dece u porodičnom domu.','Pouzdano šetanje i čuvanje pasa.'] },
      srCyrl: { eyebrow: 'Пронађите правог мајстора', aria: 'Изаберите занимање', group: 'Изаберите занимање', pause: 'Паузирај приказ', resume: 'Настави приказ', pauseText: 'Пауза', resumeText: 'Настави', captions: ['Олуци и лимарски радови на кућама.','Прецизно постављање плочица у дому.','Пажљиво кречење и фарбање просторија.','Замена гума и сервис точкова.','Дијагностика и поправке испод хаубе.','Индивидуална помоћ при учењу.','Пажљиво чување деце у породичном дому.','Поуздано шетање и чување паса.'] },
      hr: { eyebrow: 'Pronađite pravog stručnjaka', aria: 'Odaberite zanimanje', group: 'Odaberite zanimanje', pause: 'Pauziraj prikaz', resume: 'Nastavi prikaz', pauseText: 'Pauza', resumeText: 'Nastavi', captions: ['Oluci i limarski radovi na kućama.','Precizno postavljanje pločica u domu.','Pažljivo bojanje i ličenje prostorija.','Zamjena guma i servis kotača.','Dijagnostika i popravci ispod poklopca motora.','Individualna pomoć pri učenju.','Pažljivo čuvanje djece u obiteljskom domu.','Pouzdane šetnje i briga za pse.'] }
    };
    return copies[key] || copies.hu;
  }
  function categoryRoute() {
    var route = location.hash.indexOf('#/') === 0 ? location.hash.slice(1).split('?')[0] : location.pathname;
    route = route.replace(/\/+$/, '').replace(/^\/(?:szakmester|fachmeister|mojmajstor|masterbun|dobrymistrz|werkbijons)(?=\/)/, '');
    route = route.replace(/^\/(?:hr|sr|rs|sr-cyrl|at|austria|oesterreich)(?=\/)/i, '');
    return /^\/(?:szakember-kategoria-mester-kategoriak-mestersegek-leirasai|mesters[eé]gek|categorii|kategorie|categorieen|categorie|kategorien|kategorije|zanati|berufe|gewerke)$/.test(route);
  }
  function findHeading() {
    var headings = Array.prototype.slice.call(document.querySelectorAll('h1'));
    if (categoryRoute()) return headings.find(function (el) {
      return el.isConnected && !el.closest('[data-category-scenes-legacy]');
    }) || null;
    // Similar profession words occur on the finder and other pages.
    // Only the explicitly named category landing may receive this slider.
    return null;
  }
  function destroyMount() {
    if (timer) window.clearTimeout(timer);
    timer = 0;
    if (mount && mount.parentNode) mount.parentNode.removeChild(mount);
    mount = null;
  }
  function redraw(state, key, copy, artwork) {
    var count = artwork.scenes.length;
    var current = document.activeElement;
    var focusedIndex = current && mount.contains(current) ? current.getAttribute('data-scene-index') : null;
    var pauseFocused = current && mount.contains(current) && current.classList.contains('category-scenes__pause');
    var scene = artwork.scenes[state.active];
    mount.className = 'category-scenes';
    mount.setAttribute('role', 'region');
    mount.setAttribute('aria-label', copy.aria);
    var imgs = artwork.scenes.map(function (entry, i) {
      var alt = entry.alt || entry.altText || entry.label || '';
      return '<img class="category-scenes__feature-image' + (i === state.active ? ' is-active' : '') + '" src="' + imageUrl(entry.image) + '" srcset="' + imageUrl(entry.small) + ' 640w, ' + imageUrl(entry.image) + ' 1024w" sizes="(max-width: 767px) 100vw, 52vw" alt="' + (i === state.active ? alt : '') + '"' + (i !== state.active ? ' aria-hidden="true"' : '') + ' loading="' + (i === 0 ? 'eager' : 'lazy') + '" width="1024" height="576">';
    }).join('');
    var selectors = artwork.scenes.map(function (entry, i) {
      var label = entry.label || entry.trade || 'Beruf ' + (i + 1);
      var alt = entry.alt || entry.altText || label;
      return '<button type="button" class="category-scenes__selector' + (i === state.active ? ' is-active' : '') + '" data-scene-index="' + i + '" aria-pressed="' + (i === state.active) + '" aria-label="' + label + ': ' + alt + '"><img src="' + imageUrl(entry.thumbnail || entry.small) + '" alt="" aria-hidden="true" loading="lazy" width="640" height="360"><span class="category-scenes__selector-shade" aria-hidden="true"></span><img class="category-scenes__selector-logo" src="' + imageUrl(artwork.logo) + '" alt="" aria-hidden="true"><span class="category-scenes__selector-number" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span><strong>' + label + '</strong></button>';
    }).join('');
    mount.innerHTML = '<div class="category-scenes__feature" aria-live="polite" aria-atomic="true">' + imgs + '<div class="category-scenes__shade" aria-hidden="true"></div><div class="category-scenes__feature-copy"><span class="category-scenes__eyebrow">' + copy.eyebrow + '</span><h2>' + scene.label + '</h2><p>' + copy.captions[state.active % copy.captions.length] + '</p></div><span class="category-scenes__counter" aria-hidden="true">' + String(state.active + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0') + '</span></div><div class="category-scenes__bottom"><div class="category-scenes__selectors" role="group" aria-label="' + copy.group + '">' + selectors + '</div><button type="button" class="category-scenes__pause" aria-label="' + (state.paused ? copy.resume : copy.pause) + '" aria-pressed="' + state.paused + '"><span aria-hidden="true">' + (state.paused ? '▶' : 'Ⅱ') + '</span><span>' + (state.paused ? copy.resumeText : copy.pauseText) + '</span></button></div>';
    var featureLogo = document.createElement('img');
    featureLogo.className = 'category-scenes__feature-logo';
    featureLogo.src = imageUrl(artwork.logo);
    featureLogo.alt = '';
    featureLogo.setAttribute('aria-hidden', 'true');
    mount.querySelector('.category-scenes__feature').appendChild(featureLogo);
    mount.querySelector('.category-scenes__feature').appendChild(mount.querySelector('.category-scenes__pause'));
    mount.classList.toggle('is-paused', state.paused || state.reducedMotion);
    if (focusedIndex !== null) {
      var next = mount.querySelector('[data-scene-index="' + focusedIndex + '"]');
      if (next) next.focus({ preventScroll: true });
    } else if (pauseFocused) mount.querySelector('.category-scenes__pause').focus({ preventScroll: true });
  }
  function attach(heading, key, copy, artwork) {
    if (document.querySelector('[data-category-scenes-eight]')) { destroyMount(); return; }
    var target = heading.parentElement;
    if (!target) return;
    if (mount && mount.isConnected && mount.parentNode === target && mount === target.firstElementChild) return;
    destroyMount();
    var existingOwned = target.querySelector(':scope > [data-category-scenes-legacy]');
    mount = existingOwned || document.createElement('section');
    mount.setAttribute('data-category-scenes-legacy', '');
    // Walk to the first content child, explicitly stepping over our own mount;
    // this keeps observer-driven discovery from treating the slider as its anchor.
    var anchor = target.firstElementChild;
    while (anchor && anchor.matches('[data-category-scenes-legacy]')) {
      anchor = anchor.nextElementSibling;
    }
    target.insertBefore(mount, anchor || heading);
    var media = window.matchMedia('(prefers-reduced-motion: reduce)');
    var state = { active: 0, paused: false, reducedMotion: media.matches, hover: false, focus: false };
    function schedule() {
      if (timer) window.clearTimeout(timer);
      timer = 0;
      mount.classList.toggle('is-paused', state.paused || state.reducedMotion);
      if (!state.paused && !state.reducedMotion && !state.hover && !state.focus) timer = window.setTimeout(function () {
        state.active = (state.active + 1) % artwork.scenes.length;
        draw();
      }, 6500);
    }
    function draw() { redraw(state, key, copy, artwork); schedule(); }
    mount.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button || !mount.contains(button)) return;
      if (button.hasAttribute('data-scene-index')) state.active = Number(button.getAttribute('data-scene-index'));
      else if (button.classList.contains('category-scenes__pause')) state.paused = !state.paused;
      draw();
    });
    mount.addEventListener('keydown', function (event) {
      if (event.target.closest('button[data-scene-index]')) {
        if (event.key === 'ArrowRight') { event.preventDefault(); state.active = (state.active + 1) % artwork.scenes.length; draw(); }
        else if (event.key === 'ArrowLeft') { event.preventDefault(); state.active = (state.active + artwork.scenes.length - 1) % artwork.scenes.length; draw(); }
        else if (event.key === 'Home') { event.preventDefault(); state.active = 0; draw(); }
        else if (event.key === 'End') { event.preventDefault(); state.active = artwork.scenes.length - 1; draw(); }
      }
    });
    mount.addEventListener('mouseenter', function () { state.hover = true; schedule(); });
    mount.addEventListener('mouseleave', function () { state.hover = false; schedule(); });
    mount.addEventListener('focusin', function () { state.focus = true; schedule(); });
    mount.addEventListener('focusout', function (event) { if (!mount.contains(event.relatedTarget)) { state.focus = false; schedule(); } });
    function motionChanged() { state.reducedMotion = media.matches; schedule(); }
    if (media.addEventListener) media.addEventListener('change', motionChanged);
    mount.__dispose = function () { if (media.removeEventListener) media.removeEventListener('change', motionChanged); if (timer) window.clearTimeout(timer); timer = 0; };
    draw();
  }
  function update() {
    addStyle();
    var key = language();
    if (!manifest || !manifest[key]) return;
    if (document.querySelector('[data-category-scenes-eight]')) { destroyMount(); return; }
    var heading = findHeading();
    if (!heading) { destroyMount(); return; }
    attach(heading, key, copyFor(key), manifest[key]);
  }
  var originalDestroy = destroyMount;
  destroyMount = function () {
    if (mount && mount.__dispose) mount.__dispose();
    originalDestroy();
  };
  var supplied = inlineArtwork();
  if (supplied) manifest = supplied;
  var observer = new MutationObserver(update);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', update);
  window.addEventListener('hashchange', update);
  window.addEventListener('pagehide', function () { observer.disconnect(); styleObserver.disconnect(); destroyMount(); }, { once: true });
  if (manifest) update();
  else fetch(new URL('assets.json?v=category-scenes-eight-9', assetsUrl).href)
    .then(function (response) { if (!response.ok) throw new Error('Category artwork manifest HTTP ' + response.status); return response.json(); })
    .then(function (data) { manifest = data; update(); })
    .catch(function (error) { console.error('Category slider artwork failed:', error.message); });
})();
