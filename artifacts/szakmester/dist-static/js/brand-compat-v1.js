(function () {
  'use strict';
  if (window.SzakmesterBrandCompatV1) return;
  window.SzakmesterBrandCompatV1 = true;

  var script = document.currentScript;
  var assetRoot;
  var logicLinkHandled = false;
  try {
    assetRoot = new URL('../job-seeker-resources/portraits/', script && script.src ? script.src : window.location.href);
  } catch (error) {
    assetRoot = new URL('/job-seeker-resources/portraits/', window.location.href);
  }

  var languages = {
    hu: {
      kicker: 'ILLUSZTRÁCIÓS PROFILOK · DEMÓ PÉLDÁK',
      title: 'Jó profil, átgondolt felkészülés',
      intro: 'Portré- és jelvényillusztrációk az önéletrajz- és gyakorlóteszt-felület bemutatásához.',
      note: 'Minden arc és jelvény bemutató illusztráció. Nem valós profil, regisztrált felhasználó, eredmény, pontszám vagy visszajelzés.',
      badges: ['Önéletrajz elkészült · demó', 'Teszt kész · demó', 'Új állás · példa', 'Jelentkezés · demó', 'Profil frissítve · demó'],
      captions: ['Önéletrajz példa', 'Készség bemutatása', 'Gyakorlás bemutatása', 'Tapasztalat példa', 'Profil példa']
    },
    de: {
      kicker: 'ILLUSTRIERTE PROFILE · DEMO-BEISPIELE',
      title: 'Ein klares Profil, gut vorbereitet',
      intro: 'Porträt- und Abzeichenillustrationen zur Darstellung von Lebenslauf und Übungstests.',
      note: 'Alle Gesichter und Abzeichen sind Illustrationen. Keine echten Profile, registrierten Personen, Ergebnisse, Punktzahlen oder Erfahrungsberichte.',
      badges: ['CV fertig · Demo', 'Test fertig · Demo', 'Neuer Job · Beispiel', 'Bewerbung · Demo', 'Profil aktualisiert · Demo'],
      captions: ['Lebenslauf-Beispiel', 'Kompetenzen zeigen', 'Übung veranschaulicht', 'Erfahrung darstellen', 'Profil veranschaulicht']
    },
    pl: {
      kicker: 'PROFILE ILUSTRACYJNE · PRZYKŁADY DEMO',
      title: 'Czytelny profil, dobre przygotowanie',
      intro: 'Ilustracje portretów i odznak prezentujące CV oraz testy treningowe.',
      note: 'Wszystkie twarze i odznaki są ilustracjami. Nie przedstawiają prawdziwych profili, zarejestrowanych osób, wyników, punktacji ani opinii.',
      badges: ['CV gotowe · demo', 'Test ukończony · demo', 'Nowa praca · przykład', 'Zgłoszenie · demo', 'Profil odświeżony · demo'],
      captions: ['Przykład życiorysu', 'Prezentacja umiejętności', 'Przykład ćwiczenia', 'Przykład doświadczenia', 'Przykład profilu']
    },
    ro: {
      kicker: 'PROFILURI ILUSTRATIVE · EXEMPLE DEMO',
      title: 'Profil clar, pregătire atentă',
      intro: 'Ilustrații de portrete și insigne pentru prezentarea CV-ului și a testelor de exercițiu.',
      note: 'Toate portretele și insignele sunt ilustrații. Nu reprezintă profiluri reale, utilizatori înregistrați, rezultate, scoruri sau mărturii.',
      badges: ['CV finalizat · demo', 'Test finalizat · demo', 'Job nou · exemplu', 'Candidatură · demo', 'Profil actualizat · demo'],
      captions: ['Exemplu de CV', 'Prezentarea competențelor', 'Exemplu de exercițiu', 'Exemplu de experiență', 'Exemplu de profil']
    },
    it: {
      kicker: 'PROFILI ILLUSTRATIVI · ESEMPI DEMO',
      title: 'Un profilo chiaro, una buona preparazione',
      intro: 'Ritratti e distintivi illustrativi per presentare CV e test di esercitazione.',
      note: 'Volti e distintivi sono illustrazioni. Non rappresentano profili, utenti registrati, risultati, punteggi o testimonianze reali.',
      badges: ['CV pronto · demo', 'Test completato · demo', 'Nuovo lavoro · esempio', 'Candidatura · demo', 'Profilo aggiornato · demo'],
      captions: ['Esempio curriculum', 'Competenze in evidenza', 'Esempio esercitazione', 'Esempio esperienza', 'Esempio profilo']
    },
    nl: {
      kicker: 'GEÏLLUSTREERDE PROFIELEN · DEMO-VOORBEELDEN',
      title: 'Een helder profiel, goed voorbereid',
      intro: 'Portret- en badge-illustraties voor cv- en oefentoetsvoorbeelden.',
      note: 'Alle gezichten en badges zijn illustraties. Geen echte profielen, geregistreerde gebruikers, resultaten, scores of getuigenissen.',
      badges: ['CV gereed · demo', 'Toets klaar · demo', 'Nieuwe baan · voorbeeld', 'Sollicitatie · demo', 'Profiel bijgewerkt · demo'],
      captions: ['Voorbeeld cv', 'Vaardigheden tonen', 'Oefenen in beeld', 'Ervaring tonen', 'Profiel in beeld']
    },
    sr: {
      kicker: 'ILUSTRACIJE PROFILA · DEMO PRIMERI',
      title: 'Jasan profil i dobra priprema',
      intro: 'Ilustracije portreta i oznaka za prikaz CV-a i probnih testova.',
      note: 'Sva lica i oznake su ilustracije. Ne predstavljaju stvarne profile, registrovane korisnike, rezultate, poene ili izjave.',
      badges: ['CV završen · demo', 'Test završen · demo', 'Novi posao · primer', 'Prijava · demo', 'Profil ažuriran · demo'],
      captions: ['Primer biografije', 'Predstavljanje veštine', 'Primer vežbe', 'Primer iskustva', 'Primer profila']
    },
    tr: {
      kicker: 'TEMSİLİ PROFİLLER · DEMO ÖRNEKLERİ',
      title: 'Net bir profil, iyi hazırlık',
      intro: 'Özgeçmiş ve alıştırma testleri için temsili portre ve rozet örnekleri.',
      note: 'Tüm yüzler ve rozetler örnektir. Gerçek profilleri, kayıtlı kullanıcıları, sonuçları, puanları veya yorumları temsil etmez.',
      badges: ['CV hazır · demo', 'Test bitti · demo', 'Yeni iş · örnek', 'Başvuru · demo', 'Profil güncel · demo'],
      captions: ['Özgeçmiş örneği', 'Beceri örneği', 'Alıştırma örneği', 'Deneyim örneği', 'Profil örneği']
    },
    es: {
      kicker: 'PERFILES ILUSTRATIVOS · EJEMPLOS DEMO',
      title: 'Un perfil claro, una buena preparación',
      intro: 'Retratos e insignias ilustrativos para mostrar el CV y las pruebas de práctica.',
      note: 'Todos los rostros e insignias son ejemplos. No representan perfiles, usuarios registrados, resultados, puntuaciones ni testimonios reales.',
      badges: ['CV listo · demo', 'Prueba lista · demo', 'Nuevo empleo · ejemplo', 'Solicitud · demo', 'Perfil actualizado · demo'],
      captions: ['Ejemplo de CV', 'Ejemplo de habilidades', 'Ejemplo de práctica', 'Ejemplo de experiencia', 'Ejemplo de perfil']
    }
  };

  function localeCopy() {
    var lang = (document.documentElement.lang || '').toLowerCase().split('-')[0];
    if (!lang) {
      var host = window.location.hostname.toLowerCase();
      lang = /(^|\.)fachmeister\.eu$/.test(host) ? 'de' :
        /(^|\.)dobrymistrz\.pl$/.test(host) ? 'pl' :
        /(^|\.)masterbun\.ro$/.test(host) ? 'ro' :
        /(^|\.)mastrolavoro\.it$/.test(host) ? 'it' :
        /(^|\.)werkbijons\.eu$/.test(host) ? 'nl' :
        /(^|\.)mojmajstor\.eu$/.test(host) ? 'sr' :
        /(^|\.)beraber\.eu$/.test(host) ? 'tr' :
        /(^|\.)manitaspro\.eu$/.test(host) ? 'es' : 'hu';
    }
    return languages[lang] || languages.hu;
  }

  function addBrandSplit() {
    var candidates = document.querySelectorAll('[data-site-logo], .site-logo, .logo, header a, nav a, [role="banner"] a, [class*="nav-logo"], [class*="nav-brand"]');
    Array.prototype.forEach.call(candidates, function (node) {
      if (node.querySelector('[data-brand-part]')) return;
      var text = (node.textContent || '').replace(/\s+/g, '').trim();
      var match = text.match(/^(Szak)(Mester)(\.hu)?$/i) ||
        text.match(/^(Bera)(Ber)(\.eu)?$/i) ||
        text.match(/^(Manitas)(Pro)(\.eu)?$/i) ||
        text.match(/^(Fach)(Meister)(\.eu)?$/i) ||
        text.match(/^(Master)(Bun)(\.ro)?$/i) ||
        text.match(/^(Dobry)(Mistrz)(\.pl)?$/i) ||
        text.match(/^(Moj)(Majstor)(\.eu)?$/i) ||
        text.match(/^(Werk)(BijOns)(\.eu)?$/i) ||
        text.match(/^(Mastro)(Lavoro)(\.it)?$/i);
      if (!match) return;
      node.replaceChildren();
      var first = document.createElement('span');
      first.className = 'font-black text-white';
      first.setAttribute('data-brand-part', 'first');
      first.textContent = match[1];
      var second = document.createElement('span');
      second.className = 'font-bold text-orange-500';
      second.setAttribute('data-brand-part', 'second');
      second.textContent = match[2];
      node.appendChild(first);
      node.appendChild(second);
      if (match[3]) {
        var domain = document.createElement('span');
        domain.setAttribute('data-brand-domain', '');
        domain.textContent = match[3];
        node.appendChild(domain);
      }
    });
  }

  function makeShowcase() {
    var copy = localeCopy();
    var section = document.createElement('section');
    section.className = 'jst-demo-showcase';
    section.setAttribute('aria-label', copy.kicker);
    var intro = document.createElement('div');
    intro.className = 'jst-demo-showcase-copy';
    var kicker = document.createElement('p');
    kicker.className = 'jst-demo-label';
    kicker.textContent = copy.kicker;
    var title = document.createElement('h3');
    title.textContent = copy.title;
    var description = document.createElement('p');
    description.textContent = copy.intro;
    intro.append(kicker, title, description);
    var grid = document.createElement('div');
    grid.className = 'jst-demo-grid';
    grid.setAttribute('aria-label', copy.kicker);
    [1, 2, 3, 4, 5].forEach(function (number, index) {
      var card = document.createElement('article');
      card.className = 'jst-demo-person';
      var image = document.createElement('img');
      image.src = new URL('oneletrajz-' + String(number).padStart(2, '0') + '.jpg', assetRoot).href;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.setAttribute('aria-hidden', 'true');
      var body = document.createElement('div');
      body.className = 'jst-demo-person-copy';
      var badge = document.createElement('span');
      badge.className = 'jst-demo-badge';
      badge.textContent = copy.badges[index];
      var caption = document.createElement('span');
      caption.textContent = copy.captions[index];
      body.append(badge, caption);
      card.append(image, body);
      grid.appendChild(card);
    });
    var note = document.createElement('p');
    note.className = 'jst-demo-note';
    note.textContent = copy.note;
    section.append(intro, grid, note);
    section.setAttribute('data-brand-demo-showcase', 'true');
    return section;
  }

  function addShowcases() {
    var toolkit = document.getElementById('jst-job-seeker-toolkit-v1');
    if (toolkit && !toolkit.querySelector('[data-brand-demo-showcase]')) {
      var hero = toolkit.querySelector('.jst-hero');
      if (hero && hero.parentNode) hero.parentNode.insertBefore(makeShowcase(), hero.nextSibling);
    }
    var quiz = document.getElementById('jst-quiz-v1');
    if (quiz && !quiz.querySelector('[data-brand-demo-showcase]')) {
      var head = quiz.querySelector('.jst-quiz-head');
      if (head && head.parentNode) head.parentNode.insertBefore(makeShowcase(), head.nextSibling);
    }
  }

  function enhance() {
    addBrandSplit();
    addShowcases();
    addLogicShortcuts();
    openRequestedLogic();
  }
  function openRequestedLogic() {
    if (new URLSearchParams(window.location.search).get('teszt') !== 'logic') {
      logicLinkHandled = false;
      return;
    }
    if (logicLinkHandled) return;
    var card = document.getElementById('jst-quiz-topic-logic');
    var grid = card && card.closest('.jst-quiz-categories');
    var choice = card && card.querySelector('.jst-quiz-category');
    if (!grid || !choice) return;
    logicLinkHandled = true;
    // Open the real common selector, not a separate test or an automatically started attempt.
    choice.click();
    grid.scrollIntoView({ block: 'start' });
    choice.focus({ preventScroll: true });
  }
  function addLogicShortcuts() {
    var card = document.getElementById('jst-quiz-topic-logic');
    if (!card) return;
    var title = card.querySelector('strong');
    var launch = card.querySelector('.jst-quiz-card-launch');
    if (!title || !launch) return;
    var hosts = document.querySelectorAll('.jst-career-hub:not(.jst-career-slider), #jst-quiz-v1 .jst-quiz-hero-copy');
    Array.prototype.forEach.call(hosts, function (host) {
      if (host.querySelector('[data-logic-shortcut]')) return;
      var wrap = document.createElement('div');
      wrap.className = 'jst-logic-shortcut';
      wrap.setAttribute('data-logic-shortcut', '');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'jst-hub-cta';
      button.textContent = title.textContent;
      button.addEventListener('click', function () {
        // Use the existing choice/rules flow; never bypass acknowledgement or start the timer early.
        var current = document.querySelector('#jst-quiz-topic-logic .jst-quiz-card-launch');
        if (current) current.click();
      });
      wrap.appendChild(button);
      host.appendChild(wrap);
    });
  }
  enhance();
  var observer = new MutationObserver(function () { enhance(); });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
