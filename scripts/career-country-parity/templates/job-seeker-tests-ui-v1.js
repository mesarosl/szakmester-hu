(function () {
  'use strict';

  if (window.SzakmesterJobSeekerTestsUI) return;

  var script = document.currentScript;
  var parity = window.CareerCountryParity;
  var config = parity && parity.config || window.__careerCountryParity || {};
  var baseUrl = parity ? parity.assetBase(script, '../') : new URL('../', script && script.src ? script.src : window.location.href);
  if (!baseUrl.pathname.endsWith('/')) baseUrl.pathname += '/';
  var SECTION_ID = 'jst-quiz-v1';
  var STORAGE_KEY = 'jst_quiz_session_active_v1_' + String(config.country || 'hu').replace(/[^a-z0-9_-]/gi, '');
  var EXPECTED_CATEGORIES = [
    'arithmetic', 'math', 'percent', 'physics', 'chemistry', 'practice', 'behavior',
    'music', 'science', 'logic', 'mixed', 'english', 'german', 'italian', 'romanian',
    'hungarian', 'dutch', 'french', 'spanish', 'portuguese'
  ];
  var mounted = false;
  var observerTimer = 0;
  var observer = null;
  var section = null;
  var dialog = null;
  var previousFocus = null;
  var previousOverflow = '';
  var manifest = null;
  var selectedCategory = '';
  var bankLoading = false;
  var activeSession = null;
  var interruptedOnMount = false;
  var tickTimer = 0;
  var flashTimer = 0;
  var routeWatchTimer = 0;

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

  function routeStillMounted() {
    return routeIsActive() && document.getElementById(SECTION_ID) === section;
  }

  function setSessionFlag(active) {
    try {
      if (active) window.sessionStorage.setItem(STORAGE_KEY, 'active');
      else window.sessionStorage.removeItem(STORAGE_KEY);
    } catch (error) { /* Storage may be unavailable; no answers are ever stored. */ }
  }

  function wasInterrupted() {
    try {
      var interrupted = window.sessionStorage.getItem(STORAGE_KEY) === 'active';
      if (interrupted) window.sessionStorage.removeItem(STORAGE_KEY);
      return interrupted;
    } catch (error) {
      return false;
    }
  }

  function getEngine() {
    return window.SzakmesterQuizEngine &&
      typeof window.SzakmesterQuizEngine.createSession === 'function'
      ? window.SzakmesterQuizEngine : null;
  }

  function safeAsset(relativePath) {
    try {
      relativePath = config.imageMap && config.imageMap[relativePath] || relativePath;
      var url = new URL(String(relativePath || '').replace(/^\/+/, ''), baseUrl);
      if (url.origin !== baseUrl.origin || !url.pathname.startsWith(baseUrl.pathname)) return null;
      return url.href;
    } catch (error) {
      return null;
    }
  }

  function fetchManifest(force) {
    // The selector must reflect the current registry, never a cached older topic list.
    var url = new URL(config.testsManifest || 'job-seeker-tests/manifest.json?v=logic-list-20261008', baseUrl).href;
    return fetch(url, { credentials: 'same-origin', cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('A tesztkategóriák most nem érhetők el. Ellenőrizd a kapcsolatot, majd próbáld újra.');
        return response.json();
      })
      .then(function (data) {
        if (!data || data.version !== 2 || data.questionCount !== 35 || data.secondsPerQuestion !== 18 ||
            !Array.isArray(data.categories) || data.categories.length !== EXPECTED_CATEGORIES.length) {
          throw new Error('A tesztkategóriák listája hiányos vagy nem megfelelő formátumú.');
        }
        var ids = data.categories.map(function (item) { return item && item.id; });
        var complete = EXPECTED_CATEGORIES.every(function (id) { return ids.indexOf(id) !== -1; });
        var valid = data.categories.every(function (item) {
          return item && typeof item.id === 'string' && typeof item.title === 'string' &&
            typeof item.description === 'string' && item.count === 999 && typeof item.file === 'string' &&
            safeAsset(item.file);
        });
        if (!complete || !valid) throw new Error('A tesztkategóriák adatai hiányosak vagy nem megfelelőek.');
        manifest = data;
        return data;
      });
  }

  function makeSection() {
    var root = el('section', 'jst-quiz');
    root.id = SECTION_ID;
    root.setAttribute('aria-labelledby', 'jst-quiz-heading');
    var head = el('header', 'jst-quiz-head');
    var copy = el('div', 'jst-quiz-hero-copy');
    copy.appendChild(el('p', 'jst-quiz-eyebrow', 'SZAKMESTER.HU  /  GYAKORLÓ TESZTEK'));
    var heading = el('h2', 'jst-quiz-hero-title', 'Gyakorló tesztek');
    heading.id = 'jst-quiz-heading';
    copy.appendChild(heading);
    copy.appendChild(el('p', 'jst-quiz-intro', 'Mutasd meg, miben vagy erős.'));
    copy.appendChild(el('p', 'jst-quiz-intro', '20 témakör, alap-, haladó és nehéz kérdésekkel. Körönként 35 kérdés, kérdésenként 18 másodperc. Gyakorolj önállóan — ez nem minősített vizsga.'));
    var metrics = el('div', 'jst-quiz-hero-metrics');
    [['20', 'témakör'], ['35', 'kérdés / kör'], ['18 mp', 'kérdésenként']].forEach(function (item) {
      var metric = el('div', 'jst-quiz-hero-metric');
      metric.appendChild(el('strong', '', item[0]));
      metric.appendChild(el('span', '', item[1]));
      metrics.appendChild(metric);
    });
    copy.appendChild(metrics);
    head.appendChild(copy);
    var portraits = el('div', 'jst-quiz-hero-portraits');
    portraits.setAttribute('aria-label', 'Fiktív illusztrációk');
    ['oneletrajz-01.jpg', 'oneletrajz-03.jpg', 'oneletrajz-07.jpg', 'oneletrajz-08.jpg'].forEach(function (file, index) {
      var frame = el('div', 'jst-quiz-portrait jst-quiz-portrait-' + (index + 1));
      var image = document.createElement('img');
      image.src = safeAsset('job-seeker-resources/portraits/' + file) || '';
      image.alt = '';
      image.loading = index === 0 ? 'eager' : 'lazy';
      frame.appendChild(image);
      portraits.appendChild(frame);
    });
    var portraitCaption = el('p', 'jst-quiz-portrait-caption', 'Fiktív illusztrációk — nem regisztrált munkakeresői profilok.');
    portraits.appendChild(portraitCaption);
    head.appendChild(portraits);
    root.appendChild(head);

    var body = el('div', 'jst-quiz-content');
    body.setAttribute('data-jst-quiz-content', '');
    var motivation = el('div', 'jst-quiz-journey');
    motivation.setAttribute('aria-label', 'A gyakorlás lépései');
    [
      ['01', 'Válassz témát', 'Nézd át a 20 elérhető területet.'],
      ['02', 'Olvasd el a szabályokat', 'A teszt csak a visszajelzésed után indul.'],
      ['03', 'Gyakorolj időre', 'A teljes kör végén privát eredményt kapsz.']
    ].forEach(function (step) {
      var item = el('div', 'jst-quiz-journey-step');
      item.appendChild(el('span', '', step[0]));
      var text = el('div', '');
      text.appendChild(el('strong', '', step[1]));
      text.appendChild(el('span', '', step[2]));
      item.appendChild(text);
      motivation.appendChild(item);
    });
    body.appendChild(motivation);
    body.appendChild(loadingCategories());
    root.appendChild(body);
    return root;
  }

  function loadingCategories() {
    var wrap = document.createElement('div');
    wrap.setAttribute('role', 'status');
    wrap.setAttribute('aria-live', 'polite');
    wrap.appendChild(el('p', 'jst-quiz-category-label', 'A 20 témakör betöltése…'));
    var skeletons = el('div', 'jst-quiz-loading');
    skeletons.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 6; i += 1) skeletons.appendChild(el('div', 'jst-quiz-skeleton'));
    wrap.appendChild(skeletons);
    return wrap;
  }

  function renderError(error) {
    if (!section || !document.contains(section)) return;
    var target = section.querySelector('[data-jst-quiz-content]');
    if (!target) return;
    target.replaceChildren();
    var state = el('div', 'jst-quiz-state jst-quiz-state-error');
    state.setAttribute('role', 'alert');
    state.appendChild(el('strong', '', 'A gyakorlóteszt nem tölthető be'));
    state.appendChild(el('span', '', error && error.message ? error.message : 'Ellenőrizd a kapcsolatot, majd próbáld újra.'));
    var retry = el('button', '', 'Újrapróbálás');
    retry.type = 'button';
    retry.addEventListener('click', function () {
      state.replaceChildren(el('strong', '', 'Újrapróbálás folyamatban'), el('span', '', 'Betöltjük a témaköröket…'));
      fetchManifest(true).then(renderCategories).catch(renderError);
    });
    state.appendChild(retry);
    target.appendChild(state);
    if (interruptedOnMount) {
      showPersistedFailure(target);
      interruptedOnMount = false;
    }
  }

  function renderCategories() {
    if (!section || !document.contains(section)) return;
    var content = section.querySelector('[data-jst-quiz-content]');
    if (!content) return;
    content.replaceChildren();
    var label = el('p', 'jst-quiz-category-label', 'Válassz egy témakört');
    label.id = 'jst-quiz-category-label';
    content.appendChild(label);
    var grid = el('div', 'jst-quiz-categories');
    grid.setAttribute('aria-labelledby', 'jst-quiz-category-label');
    var categoryButtons = [];
    var preparationHeading;
    var ack;
    var startButton;
    function selectCategory(category, shouldGuide) {
      if (bankLoading) return;
      selectedCategory = category.id;
      categoryButtons.forEach(function (item) {
        item.button.setAttribute('aria-pressed', item.category.id === category.id ? 'true' : 'false');
        item.article.classList.toggle('jst-quiz-category-selected', item.category.id === category.id);
      });
      preparationHeading.textContent = 'Következő lépés: ' + category.title;
      startButton.disabled = !ack.checked;
      startButton.setAttribute('aria-disabled', ack.checked ? 'false' : 'true');
      if (shouldGuide) {
        window.setTimeout(function () {
          var target = ack.checked ? startButton : ack;
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.focus({ preventScroll: true });
        }, 40);
      }
    }
    // Keep every topic; make the requested logic test discoverable without scrolling through nine cards.
    var orderedCategories = manifest.categories.filter(function (category) { return category.id === 'logic'; })
      .concat(manifest.categories.filter(function (category) { return category.id !== 'logic'; }));
    orderedCategories.forEach(function (category) {
      var article = el('article', 'jst-quiz-category-card');
      article.id = 'jst-quiz-topic-' + category.id;
      article.setAttribute('data-quiz-category', category.id);
      var top = el('div', 'jst-quiz-card-topline');
      top.appendChild(el('span', 'jst-quiz-card-index', String(categoryButtons.length + 1).padStart(2, '0')));
      top.appendChild(el('span', 'jst-quiz-card-tag', category.id === 'english' || category.id === 'german' ||
        category.id === 'italian' || category.id === 'romanian' || category.id === 'hungarian' ||
        category.id === 'dutch' || category.id === 'french' || category.id === 'spanish' ||
        category.id === 'portuguese' ? 'NYELVEK' :
        category.id === 'practice' || category.id === 'behavior' ? 'MUNKAKÖR' :
        category.id === 'music' || category.id === 'science' ? 'ISMERETEK' : 'KÉSZSÉGEK'));
      article.appendChild(top);
      var button = el('button', 'jst-quiz-category');
      button.type = 'button';
      button.setAttribute('aria-pressed', selectedCategory === category.id ? 'true' : 'false');
      button.setAttribute('aria-label', category.title + '. ' + category.description);
      button.appendChild(el('strong', '', category.title));
      button.appendChild(el('span', '', category.description));
      button.addEventListener('click', function () {
        selectCategory(category, false);
      });
      article.appendChild(button);
      var meta = el('div', 'jst-quiz-card-meta');
      meta.appendChild(el('span', '', '35 kérdés'));
      meta.appendChild(el('span', '', '18 mp / kérdés'));
      meta.appendChild(el('span', '', 'Alap · Haladó · Nehéz'));
      article.appendChild(meta);
      var launch = el('button', 'jst-quiz-card-launch', 'Ezt a tesztet választom');
      launch.type = 'button';
      launch.setAttribute('aria-label', 'Ezt a tesztet választom: ' + category.title);
      launch.addEventListener('click', function () { selectCategory(category, true); });
      article.appendChild(launch);
      grid.appendChild(article);
      categoryButtons.push({ button: button, article: article, category: category });
    });
    content.appendChild(grid);
    if (manifest.contentNote) content.appendChild(el('p', 'jst-quiz-dialog-disclaimer', manifest.contentNote));

    var preparation = el('section', 'jst-quiz-preparation');
    preparation.setAttribute('aria-labelledby', 'jst-quiz-preparation-heading');
    preparationHeading = el('h4', 'jst-quiz-preparation-heading', selectedCategory
      ? 'Következő lépés: ' + (manifest.categories.find(function (item) { return item.id === selectedCategory; }) || {}).title
      : 'Mielőtt elkezded');
    preparationHeading.id = 'jst-quiz-preparation-heading';
    preparationHeading.setAttribute('aria-live', 'polite');
    preparation.appendChild(preparationHeading);
    var rules = el('div', 'jst-quiz-rules');
    [
      ['18 mp / kérdés', 'Az idő a kérdés és a visszajelzés olvasását is tartalmazza.'],
      ['Váltás = megszakítás', 'A lapváltás, frissítés, háttérbe kerülés vagy rendszerablak megszakíthatja a kört.'],
      ['Csak gyakorlás', 'Nincs tanúsítvány vagy munkáltatói eredmény. AI és külső segítség nem használható.']
    ].forEach(function (rule) {
      var item = el('div', 'jst-quiz-rule');
      item.appendChild(el('strong', '', rule[0]));
      item.appendChild(el('span', '', rule[1]));
      rules.appendChild(item);
    });
    preparation.appendChild(rules);
    var controls = el('div', 'jst-quiz-controls');
    var consentTable = el('table', 'jst-quiz-consent-table');
    consentTable.setAttribute('role', 'presentation');
    var consentBody = el('tbody');
    consentTable.appendChild(consentBody);
    controls.appendChild(consentTable);
    function addConsentRow(input, copy) {
      var row = el('tr');
      var checkCell = el('td', 'jst-quiz-consent-check');
      var copyCell = el('td', 'jst-quiz-consent-text');
      checkCell.appendChild(input);
      copyCell.appendChild(copy);
      row.appendChild(checkCell);
      row.appendChild(copyCell);
      consentBody.appendChild(row);
    }
    var ackLabel = el('label', 'jst-quiz-consent-copy');
    ackLabel.htmlFor = 'jst-quiz-acknowledgement';
    ack = document.createElement('input');
    ack.id = 'jst-quiz-acknowledgement';
    ack.type = 'checkbox';
    ack.checked = false;
    var ackCopy = el('span', '', 'Elolvastam: 35 véletlenszerű kérdésre válaszolok, kérdésenként 18 másodperc alatt. Tudomásul veszem a megszakítási szabályt és azt, hogy ez nem minősített vizsga vagy alkalmassági felmérés.');
    ackLabel.appendChild(ackCopy);
    addConsentRow(ack, ackLabel);
    if (window.SzakmesterQuizAccount) {
      var account = window.SzakmesterQuizAccount.accountBox();
      var accountInput = account.querySelector('input[type="checkbox"]');
      var accountLabel = account.querySelector('label');
      if (accountInput && accountLabel) {
        accountInput.id = 'jst-quiz-save-to-account';
        accountLabel.htmlFor = accountInput.id;
        addConsentRow(accountInput, account);
      } else controls.appendChild(account);
    }
    startButton = el('button', 'jst-quiz-button');
    startButton.type = 'button';
    startButton.disabled = true;
    startButton.setAttribute('aria-disabled', 'true');
    startButton.appendChild(el('span', '', 'Elkezdem a tesztet'));
    startButton.appendChild(el('span', 'jst-quiz-button-arrow', '→'));
    ack.addEventListener('change', function () {
      startButton.disabled = bankLoading || !ack.checked || !selectedCategory;
      startButton.setAttribute('aria-disabled', startButton.disabled ? 'true' : 'false');
    });
    startButton.addEventListener('click', function () {
      if (!ack.checked || !selectedCategory) return;
      setSessionFlag(false);
      loadBankAndStart(selectedCategory, startButton);
    });
    controls.appendChild(startButton);
    preparation.appendChild(controls);
    content.appendChild(preparation);
    content.appendChild(el('p', 'jst-quiz-dialog-disclaimer', 'Névtelen gyakorláskor a válaszok nem kerülnek feltöltésre. Fiókhoz mentett tesztnél a szerver ellenőrzi a válaszokat, és a végeredmény privátan megmarad. Közzététel csak külön kérésre történik. Nincs kamera, mikrofon vagy felvétel. Másik eszköz vagy AI használatát nem tudjuk kizárni; ez nem hitelesített alkalmassági vizsgálat.'));
    if (selectedCategory) {
      var selected = manifest.categories.find(function (item) { return item.id === selectedCategory; });
      if (selected) selectCategory(selected, false);
    }
    if (interruptedOnMount) {
      showPersistedFailure(content);
      interruptedOnMount = false;
    }
  }

  function showPersistedFailure(content) {
    var notice = el('div', 'jst-quiz-state jst-quiz-state-error');
    notice.setAttribute('role', 'alert');
    notice.appendChild(el('strong', '', 'Az előző kör megszakadt'));
    notice.appendChild(el('span', '', 'Az oldal újratöltődött futó teszt közben. Az előző kör eredményét nem mentettük el; új tesztet indíthatsz.'));
    content.insertBefore(notice, content.firstChild);
  }

  function fetchBank(categoryId) {
    var category = manifest.categories.find(function (item) { return item.id === categoryId; });
    if (!category) return Promise.reject(new Error('A kiválasztott témakör nem található.'));
    var url = safeAsset(category.file);
    if (!url) return Promise.reject(new Error('A kiválasztott témakör fájlja nem biztonságos hivatkozás.'));
    return fetch(url, { credentials: 'same-origin' }).then(function (response) {
      if (!response.ok) throw new Error('A kérdések most nem érhetők el. Próbáld újra.');
      return response.json();
    }).then(function (bank) {
      if (!bank || bank.id !== categoryId || !Array.isArray(bank.questions) || bank.questions.length !== 999 ||
          typeof bank.title !== 'string' || !bank.questions.every(function (question) {
            return question && typeof question.id === 'string' && typeof question.prompt === 'string' &&
              Array.isArray(question.options) && question.options.length === 4 &&
              question.options.every(function (option) { return typeof option === 'string'; }) &&
              typeof question.answer === 'string' && question.options.indexOf(question.answer) !== -1 &&
              typeof question.explanation === 'string';
          })) {
        throw new Error('A kérdéssor hiányos vagy nem megfelelő formátumú.');
      }
      return bank;
    });
  }

  function loadBankAndStart(categoryId, button) {
    if (bankLoading || dialog) return;
    bankLoading = true;
    var oldLabel = button.textContent;
    button.disabled = true;
    button.replaceChildren(el('span', '', 'Kérdések betöltése…'));
    var linked = window.SzakmesterQuizAccount && window.SzakmesterQuizAccount.selected();
    var bankRequest = linked
      ? Promise.resolve({ id:categoryId, title:manifest.categories.find(function(c){return c.id===categoryId;}).title, questions:[] })
      : fetchBank(categoryId);
    bankRequest.then(function (bank) {
      if (!routeStillMounted()) return;
      var engine = getEngine();
      if (!engine) throw new Error('A gyakorlóteszt motorja még nem érhető el. Próbáld újra néhány pillanat múlva.');
      button.disabled = false;
      button.setAttribute('aria-disabled', 'false');
      button.replaceChildren(el('span', '', oldLabel), el('span', 'jst-quiz-button-arrow', '→'));
      beginSession(bank, linked);
    }).catch(function (error) {
      if (!routeStillMounted()) return;
      button.disabled = false;
      button.replaceChildren(el('span', '', oldLabel), el('span', 'jst-quiz-button-arrow', '→'));
      var notice = errorNotice(error);
      var retry = el('button', '', 'Kérdések újrapróbálása');
      retry.type = 'button';
      retry.addEventListener('click', function () {
        notice.remove();
        loadBankAndStart(categoryId, button);
      });
      notice.appendChild(retry);
      button.parentNode.insertBefore(notice, button);
    }).finally(function () { bankLoading = false; });
  }

  function errorNotice(error) {
    var notice = el('div', 'jst-quiz-state jst-quiz-state-error');
    notice.setAttribute('role', 'alert');
    notice.appendChild(el('strong', '', 'A kérdések nem tölthetők be'));
    notice.appendChild(el('span', '', error && error.message ? error.message : 'Próbáld újra.'));
    return notice;
  }

  function beginSession(bank, linked) {
    var engine = getEngine();
    if (!engine) return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    document.body.classList.add('jst-quiz-locked');
    document.body.style.overflow = 'hidden';
    dialog = buildDialog(bank.title || 'Gyakorlóteszt');
    document.body.appendChild(dialog.backdrop);
    activeSession = {
      engine: (linked ? window.SzakmesterQuizAccount : engine).createSession({
        bank: bank.questions,
        category: bank.id,
        onChange: function () { renderSnapshot(); }
      }),
      linked: !!linked,
      bank: bank,
      lastRenderedIndex: -1,
      terminal: false,
      onVisibility: onVisibilityChange,
      onBlur: onWindowBlur,
      onPageHide: onPageHide,
      onRoute: onRouteChange
    };
    setSessionFlag(true);
    bindSessionInterruptions();
    activeSession.engine.start();
    if (document.hidden || !document.hasFocus()) {
      invalidateSession('left');
      return;
    }
    startTicker();
    dialog.closeButton.focus();
    renderSnapshot();
  }

  function buildDialog(title) {
    var backdrop = el('div', 'jst-quiz-dialog-backdrop');
    var panel = el('section', 'jst-quiz-dialog');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'jst-quiz-dialog-title');
    panel.setAttribute('tabindex', '-1');
    var header = el('header', 'jst-quiz-dialog-head');
    var brand = el('div', 'jst-quiz-dialog-brand');
    var wordmark = el('span', 'jst-quiz-brand-word');
    wordmark.appendChild(el('span', 'jst-quiz-brand-first', 'SZAK'));
    wordmark.appendChild(el('span', 'jst-quiz-brand-second', 'MESTER'));
    brand.appendChild(wordmark);
    brand.appendChild(el('span', 'jst-quiz-brand-caption', 'Online gyakorlóteszt'));
    brand.appendChild(el('span', 'jst-quiz-brand-host', window.location.hostname));
    header.appendChild(brand);
    var titleWrap = document.createElement('div');
    titleWrap.appendChild(el('p', 'jst-quiz-dialog-kicker', 'Szakmester.hu · gyakorlókör'));
    var heading = el('h2', '', title);
    heading.id = 'jst-quiz-dialog-title';
    titleWrap.appendChild(heading);
    header.appendChild(titleWrap);
    var close = el('button', 'jst-quiz-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Teszt bezárása és megszakítása');
    close.addEventListener('click', function () { invalidateSession('closed'); });
    header.appendChild(close);
    panel.appendChild(header);
    var body = el('div', 'jst-quiz-dialog-body');
    body.setAttribute('data-quiz-dialog-body', '');
    panel.appendChild(body);
    backdrop.appendChild(panel);
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) invalidateSession('closed');
    });
    return { backdrop: backdrop, panel: panel, body: body, closeButton: close };
  }

  function bindSessionInterruptions() {
    document.addEventListener('visibilitychange', activeSession.onVisibility);
    window.addEventListener('blur', activeSession.onBlur);
    window.addEventListener('pagehide', activeSession.onPageHide);
    window.addEventListener('beforeunload', activeSession.onPageHide);
    window.addEventListener('hashchange', activeSession.onRoute);
    window.addEventListener('popstate', activeSession.onRoute);
    document.addEventListener('keydown', onDialogKeydown, true);
  }

  function unbindSessionInterruptions() {
    if (!activeSession) return;
    document.removeEventListener('visibilitychange', activeSession.onVisibility);
    window.removeEventListener('blur', activeSession.onBlur);
    window.removeEventListener('pagehide', activeSession.onPageHide);
    window.removeEventListener('beforeunload', activeSession.onPageHide);
    window.removeEventListener('hashchange', activeSession.onRoute);
    window.removeEventListener('popstate', activeSession.onRoute);
  }

  function onVisibilityChange() {
    if (document.hidden) invalidateSession('left');
  }
  function onWindowBlur() { invalidateSession('left'); }
  function onPageHide() { invalidateSession('reload'); }
  function onRouteChange() {
    window.clearTimeout(routeWatchTimer);
    routeWatchTimer = window.setTimeout(function () {
      if (!routeIsActive()) invalidateSession('left');
    }, 80);
  }

  function onDialogKeydown(event) {
    if (!dialog) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      invalidateSession('closed');
      return;
    }
    if (event.key !== 'Tab') return;
    var focusables = dialog.panel.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var available = Array.prototype.filter.call(focusables, function (node) {
      return !node.hidden && node.offsetParent !== null;
    });
    if (!available.length) {
      event.preventDefault();
      dialog.panel.focus();
      return;
    }
    var first = available[0];
    var last = available[available.length - 1];
    if (!dialog.panel.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.panel)) {
      event.preventDefault();
      first.focus();
    }
  }

  function startTicker() {
    window.clearInterval(tickTimer);
    tickTimer = window.setInterval(function () {
      if (!activeSession || activeSession.terminal) return;
      activeSession.engine.tick();
      renderSnapshot();
    }, 1000);
  }

  function renderTimer(snapshot) {
    if (!dialog || !snapshot) return;
    var timer = dialog.body.querySelector('[data-quiz-timer]');
    var warning = dialog.body.querySelector('[data-quiz-time-warning]');
    var progress = dialog.body.querySelector('[data-quiz-progress]');
    var bar = dialog.body.querySelector('[data-quiz-progress-bar]');
    if (timer) {
      var remaining = Math.max(0, Number(snapshot.remainingMs) || 0);
      timer.textContent = Math.ceil(remaining / 1000) + ' mp';
      timer.setAttribute('data-urgent', remaining <= 5000 ? 'true' : 'false');
      timer.setAttribute('aria-label', 'Hátralévő idő: ' + Math.ceil(remaining / 1000) + ' másodperc');
      var gauge = dialog.body.querySelector('[data-quiz-time-gauge]');
      if (gauge && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gauge.style.transition = 'none';
        gauge.style.transform = 'scaleX(' + Math.min(1, remaining / 18000) + ')';
      } else if (gauge && gauge.getAttribute('data-started') !== 'true') {
        gauge.setAttribute('data-started', 'true');
        gauge.style.transform = 'scaleX(' + Math.min(1, remaining / 18000) + ')';
        // One layout read per question, never inside the one-second ticker.
        void gauge.offsetWidth;
        gauge.style.transition = 'transform ' + remaining + 'ms linear';
        gauge.style.transform = 'scaleX(0)';
      }
      if (warning) {
        var announced = remaining <= 5000 ? '5' : remaining <= 10000 ? '10' : '';
        if (announced && warning.getAttribute('data-announced') !== announced) {
          warning.setAttribute('data-announced', announced);
          warning.textContent = announced === '5' ? 'Öt másodperc maradt a kérdésre.' : 'Tíz másodperc maradt a kérdésre.';
        } else if (!announced) {
          warning.removeAttribute('data-announced');
          warning.textContent = '';
        }
      }
    }
    if (progress && bar && snapshot.count) {
      var pct = Math.max(0, Math.min(100, (snapshot.index / snapshot.count) * 100));
      bar.style.width = pct + '%';
      progress.setAttribute('aria-valuenow', String(snapshot.index));
    }
  }

  function renderSnapshot() {
    if (!activeSession || !dialog) return;
    var snapshot = activeSession.engine.snapshot();
    if (!snapshot) return;
    if (snapshot.status === 'finished') {
      showFinished(snapshot);
      return;
    }
    if (snapshot.status === 'invalid') {
      showInvalid(snapshot);
      return;
    }
    if (snapshot.status === 'ready') {
      if (!dialog.body.querySelector('[data-quiz-loading]')) {
        var loading = el('p', '', 'A szerver összeállítja a saját kérdéssorodat…');
        loading.setAttribute('data-quiz-loading', '');
        dialog.body.appendChild(loading);
      }
      return;
    }
    if (snapshot.status !== 'active' && snapshot.status !== 'feedback') return;

    var body = dialog.body;
    var questionChanged = activeSession.lastRenderedIndex !== snapshot.index ||
      !body.querySelector('.jst-quiz-question-pane');
    if (questionChanged) {
      activeSession.lastRenderedIndex = snapshot.index;
      body.replaceChildren();
      body.appendChild(makeQuestionView(snapshot));
    } else {
      syncQuestionFeedback(body, snapshot);
    }
    renderTimer(snapshot);
  }

  function makeQuestionView(snapshot) {
    var pane = el('div', 'jst-quiz-question-pane');
    var row = el('div', 'jst-quiz-progress-row');
    row.appendChild(el('span', 'jst-quiz-progress-label', 'Kérdés ' + (snapshot.index + 1) + ' / ' + snapshot.count));
    var timer = el('span', 'jst-quiz-timer');
    timer.setAttribute('data-quiz-timer', '');
    timer.setAttribute('aria-live', 'off');
    timer.appendChild(el('span', 'jst-quiz-timer-mark'));
    timer.appendChild(el('span', '', '18 mp'));
    row.appendChild(timer);
    var announce = el('span', '');
    announce.setAttribute('data-quiz-time-warning', '');
    announce.setAttribute('aria-live', 'polite');
    announce.setAttribute('aria-atomic', 'true');
    announce.style.position = 'absolute';
    announce.style.width = '1px';
    announce.style.height = '1px';
    announce.style.padding = '0';
    announce.style.margin = '-1px';
    announce.style.overflow = 'hidden';
    announce.style.clip = 'rect(0, 0, 0, 0)';
    announce.style.whiteSpace = 'nowrap';
    pane.appendChild(announce);
    pane.appendChild(row);
    var timeGauge = el('div', 'jst-quiz-time-gauge');
    timeGauge.setAttribute('aria-hidden', 'true');
    var timeFill = el('span', '');
    timeFill.setAttribute('data-quiz-time-gauge', '');
    timeGauge.appendChild(timeFill);
    pane.appendChild(timeGauge);

    var card = el('section', 'jst-quiz-question-card');
    card.setAttribute('aria-labelledby', 'jst-quiz-question-prompt');
    var visual = createQuestionVisual(snapshot.question || {}, activeSession.bank);
    card.appendChild(visual);
    var question = snapshot.question || {};
    var meta = el('div', 'jst-quiz-question-meta');
    meta.appendChild(el('span', '', 'Gondold végig, aztán válassz'));
    meta.appendChild(el('span', '', 'Gyakorlófeladat'));
    card.appendChild(meta);
    var prompt = el('h3', 'jst-quiz-question', question.prompt || '');
    prompt.id = 'jst-quiz-question-prompt';
    card.appendChild(prompt);
    var options = el('div', 'jst-quiz-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-labelledby', prompt.id);
    (Array.isArray(question.options) ? question.options : []).forEach(function (option, index) {
      var button = el('button', 'jst-quiz-option');
      button.type = 'button';
      button.appendChild(el('span', 'jst-quiz-option-letter', String.fromCharCode(65 + index)));
      button.appendChild(el('span', '', option));
      button.appendChild(el('span', 'jst-quiz-option-indicator'));
      button.addEventListener('click', function () {
        if (!activeSession || activeSession.terminal) return;
        activeSession.engine.answer(option);
      });
      options.appendChild(button);
    });
    card.appendChild(options);
    var feedback = el('div', 'jst-quiz-feedback');
    feedback.hidden = true;
    feedback.setAttribute('data-quiz-feedback', '');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-live', 'polite');
    card.appendChild(feedback);
    var actions = el('div', 'jst-quiz-dialog-actions');
    actions.appendChild(el('p', 'jst-quiz-dialog-note', 'A válasz és a magyarázat csak a választásod után jelenik meg.'));
    var next = el('button', 'jst-quiz-button jst-quiz-button-secondary', 'Következő kérdés');
    next.type = 'button';
    next.disabled = true;
    next.setAttribute('data-quiz-next', '');
    next.addEventListener('click', function () {
      if (!activeSession || activeSession.terminal) return;
      activeSession.engine.next();
    });
    actions.appendChild(next);
    card.appendChild(actions);
    var safety = el('div', 'jst-quiz-safety-footer');
    safety.appendChild(el('span', '', 'Online gyakorlóteszt'));
    safety.appendChild(el('span', '', 'Az oldal elhagyása megszakítja a tesztet.'));
    card.appendChild(safety);
    pane.appendChild(card);

    var progress = el('div', 'jst-quiz-progress');
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', 'A teszt előrehaladása');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', String(snapshot.count));
    progress.setAttribute('data-quiz-progress', '');
    var bar = el('span', '');
    bar.setAttribute('data-quiz-progress-bar', '');
    progress.appendChild(bar);
    pane.appendChild(progress);
    syncQuestionFeedback(pane, snapshot);
    return pane;
  }

  function createQuestionVisual(question, bank) {
    var frame = el('figure', 'jst-quiz-visual-frame');
    var title = String((bank && bank.title) || 'Gyakorlófeladat');
    var prompt = String((question && question.prompt) || '').toLocaleLowerCase('hu-HU');
    var kind = /háromszög|átfogó|befogó|derékszög/.test(prompt) ? 'triangle' :
      /téglalap|négyzet.*(?:oldal|terület|kerület)/.test(prompt) ? 'rectangle' :
      /kör(?!nyezet|ül)|sugár|átmérő/.test(prompt) ? 'circle' :
      /koordináta|függvény|grafikon|tengely|egyenlet/.test(prompt) ? 'graph' :
      /áram|feszültség|ellenállás|kapcsolás/.test(prompt) ? 'circuit' :
      /molekula|atom|kémiai|vegyület/.test(prompt) ? 'molecule' : 'context';
    var caption = kind === 'triangle' ? 'Szemléltető geometriai ábra' :
      kind === 'rectangle' ? 'Sematikus téglalapábra' :
      kind === 'circle' ? 'Sematikus körábra' :
      kind === 'graph' ? 'Sematikus koordináta-ábra' :
      kind === 'circuit' ? 'Sematikus műszaki ábra' :
      kind === 'molecule' ? 'Sematikus kémiai ábra' : title + ' · témaköri illusztráció';
    frame.appendChild(el('span', 'jst-quiz-visual-label', caption));
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 640 210');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', caption + '. Nem méretarányos, nem tartalmazza a megoldást.');
    svg.setAttribute('focusable', 'false');
    function shape(name, attrs) {
      var node = document.createElementNS('http://www.w3.org/2000/svg', name);
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, String(attrs[key])); });
      svg.appendChild(node);
      return node;
    }
    var gridPath = '';
    for (var x = 24; x < 640; x += 32) gridPath += 'M' + x + ' 0V210 ';
    for (var y = 18; y < 210; y += 32) gridPath += 'M0 ' + y + 'H640 ';
    shape('path', { d:gridPath, class:'jst-visual-grid' });
    if (kind === 'triangle') {
      var rightTriangle = /átfogó|befogó|derékszög/.test(prompt);
      shape('path', { d:rightTriangle ? 'M240 42V166H429Z' : 'M211 166L322 42L429 166Z', class:'jst-visual-line' });
      if (rightTriangle) shape('path', { d:'M240 150h16v16', class:'jst-visual-accent' });
      shape('circle', { cx:rightTriangle ? 240 : 322, cy:42, r:4, class:'jst-visual-point' });
    } else if (kind === 'rectangle') {
      shape('rect', { x:210, y:55, width:220, height:110, class:'jst-visual-line' });
      shape('path', { d:'M210 149h16v16', class:'jst-visual-accent' });
    } else if (kind === 'circle') {
      shape('circle', { cx:320, cy:105, r:68, class:'jst-visual-line' });
      shape('path', { d:'M252 105H388M320 105L368 57', class:'jst-visual-accent' });
      shape('circle', { cx:320, cy:105, r:4, class:'jst-visual-point' });
    } else if (kind === 'graph') {
      shape('path', { d:'M126 166H523M320 26V184', class:'jst-visual-axis' });
      shape('path', { d:'M184 158L449 52', class:'jst-visual-line' });
      shape('circle', { cx:320, cy:104, r:5, class:'jst-visual-point' });
    } else if (kind === 'circuit') {
      shape('path', { d:'M187 105H253M387 105H453M187 105V56H453V105M187 105V154H453V105', class:'jst-visual-line' });
      shape('path', { d:'M253 105h20m10-18v36m12-36v36m12-18h80', class:'jst-visual-accent' });
    } else if (kind === 'molecule') {
      [[242,105],[320,59],[398,105],[320,151],[281,128],[359,82]].forEach(function (point) {
        shape('circle', { cx:point[0], cy:point[1], r:point[0] === 320 && (point[1] === 59 || point[1] === 151) ? 12 : 16, class:'jst-visual-point' });
      });
      shape('path', { d:'M242 105L320 59L398 105L320 151Z M281 128L359 82', class:'jst-visual-line' });
    } else {
      shape('path', { d:'M176 149H464M208 149V92H265V149M286 149V61H343V149M364 149V108H421V149', class:'jst-visual-line' });
      shape('path', { d:'M176 75H464', class:'jst-visual-accent' });
      shape('circle', { cx:464, cy:75, r:5, class:'jst-visual-point' });
      var contextText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      contextText.setAttribute('x', '320');
      contextText.setAttribute('y', '42');
      contextText.setAttribute('text-anchor', 'middle');
      contextText.setAttribute('class', 'jst-visual-context');
      contextText.textContent = title;
      svg.appendChild(contextText);
    }
    frame.appendChild(svg);
    frame.appendChild(el('figcaption', 'jst-quiz-visual-caption', 'Szemléltető grafika — nem méretarányos, nem árulja el a választ.'));
    return frame;
  }

  function syncQuestionFeedback(container, snapshot) {
    var feedbackNode = container.querySelector('[data-quiz-feedback]');
    var next = container.querySelector('[data-quiz-next]');
    var buttons = container.querySelectorAll('.jst-quiz-option');
    if (!feedbackNode || !next) return;
    var feedback = snapshot.feedback;
    if (feedback) {
      var feedbackKey = String(snapshot.index) + '|' + String(feedback.correct) + '|' + String(feedback.answer);
      if (container.getAttribute('data-feedback-key') === feedbackKey) {
        next.disabled = !snapshot.canNext;
        return;
      }
      container.setAttribute('data-feedback-key', feedbackKey);
      feedbackNode.hidden = false;
      feedbackNode.setAttribute('data-correct', feedback.correct ? 'true' : 'false');
      feedbackNode.replaceChildren();
      feedbackNode.appendChild(el('strong', '', feedback.correct ? 'Helyes válasz' : 'Most nem ez volt a jó válasz'));
      if (!feedback.correct && typeof feedback.answer === 'string') {
        feedbackNode.appendChild(el('span', '', 'Helyes válasz: ' + feedback.answer + (feedback.explanation ? ' — ' + feedback.explanation : '')));
      } else if (feedback.explanation) {
        feedbackNode.appendChild(el('span', '', feedback.explanation));
      }
      Array.prototype.forEach.call(buttons, function (button, index) {
        var optionText = button.children[1] ? button.children[1].textContent : '';
        button.disabled = true;
        button.classList.toggle('jst-quiz-option-correct', optionText === feedback.answer);
        button.classList.toggle('jst-quiz-option-wrong', !feedback.correct && optionText !== feedback.answer &&
          button === document.activeElement);
      });
      if (!feedback.correct) {
        var pane = container.closest('.jst-quiz-question-pane');
        if (pane) {
          pane.classList.remove('jst-quiz-wrong-flash');
          void pane.offsetWidth;
          pane.classList.add('jst-quiz-wrong-flash');
          window.clearTimeout(flashTimer);
          flashTimer = window.setTimeout(function () {
            if (pane.isConnected) pane.classList.remove('jst-quiz-wrong-flash');
          }, 1000);
        }
      }
    } else {
      feedbackNode.hidden = true;
      Array.prototype.forEach.call(buttons, function (button) {
        button.disabled = !!snapshot.busy;
        button.classList.remove('jst-quiz-option-correct', 'jst-quiz-option-wrong');
      });
    }
    next.disabled = !snapshot.canNext;
  }

  function showFinished(snapshot) {
    if (!activeSession || activeSession.terminal) return;
    activeSession.terminal = true;
    stopRunningSession();
    setSessionFlag(false);
    dialog.body.replaceChildren();
    var card = el('section', 'jst-quiz-complete');
    card.appendChild(el('h3', 'jst-quiz-complete-label', 'A felmérés befejeződött!'));
    card.appendChild(el('p', 'jst-quiz-score', String(snapshot.correct || 0) + ' / ' + String(snapshot.count || 35)));
    card.appendChild(el('p', 'jst-quiz-score-percent', Number(snapshot.percent).toLocaleString('hu-HU', { maximumFractionDigits: 2 }) + '%'));
    card.appendChild(el('p', 'jst-quiz-complete-copy', 'Ez egy befejezett gyakorlókör eredménye. Nem tanúsítvány, nem munkáltatói visszajelzés és nem pszichológiai alkalmassági mérés.'));
    var actions = el('div', 'jst-quiz-dialog-actions');
    var close = el('button', 'jst-quiz-button', 'Bezárás');
    close.type = 'button';
    close.addEventListener('click', closeDialog);
    actions.appendChild(close);
    if (snapshot.serverSaved && snapshot.result) {
      close.textContent = 'Mentett eredmény bezárása';
      var isPublic = snapshot.result.visible === true || snapshot.result.isPublic === true ||
        snapshot.result.visibility === 'public';
      var publicationLabel = el('label', 'jst-quiz-publication-control');
      var publish = document.createElement('input');
      publish.type = 'checkbox';
      publish.checked = isPublic;
      publish.setAttribute('aria-describedby', 'jst-quiz-publication-status');
      publicationLabel.appendChild(publish);
      var publicationCopy = el('span', '', 'Eredmény megjelenítése a profilomon');
      publicationLabel.appendChild(publicationCopy);
      var publication = el('p', 'jst-quiz-complete-copy jst-quiz-publication-status',
        isPublic
          ? 'Ez az eredmény a szerver szerint nyilvános. A jelölés kikapcsolásával kérheted az elrejtését.'
          : 'Az eredmény a fiókodban privát. Csak külön választásra jelenik meg a munkakeresői profilodon.');
      publication.id = 'jst-quiz-publication-status';
      publication.setAttribute('role', 'status');
      publish.addEventListener('change', function () {
        var desiredVisibility = publish.checked;
        publish.disabled = true;
        publication.textContent = desiredVisibility
          ? 'A profil-megjelenítés mentése folyamatban…'
          : 'Az elrejtési kérés mentése folyamatban…';
        window.SzakmesterQuizAccount.publish(snapshot.result.id, desiredVisibility).then(function () {
          publication.textContent = desiredVisibility
            ? 'A közzétételi beállítás mentve. Az eredmény a jóváhagyott, nyilvános profilodon jelenhet meg; később a saját eredményeidnél elrejtheted.'
            : 'A szerver megerősítette az elrejtést. Az eredmény privát marad a fiókodban.';
        }).catch(function (error) {
          publish.checked = !desiredVisibility;
          publication.textContent = (error && error.message ? error.message : 'A láthatósági beállítást nem sikerült menteni.') +
            ' A módosítás nem lépett életbe; próbáld újra.';
        }).finally(function () { publish.disabled = false; });
      });
      card.appendChild(publicationLabel);
      card.appendChild(publication);
      var resultsLink = el('a', 'jst-quiz-complete-copy', 'Saját eredmények kezelése és elrejtése');
      resultsLink.href = window.SzakmesterQuizAccount.resultsUrl;
      resultsLink.target = '_blank';
      resultsLink.rel = 'noopener';
      card.appendChild(resultsLink);
    } else {
      card.appendChild(el('p', 'jst-quiz-complete-copy', 'Ez a névtelen gyakorlókör nincs a fiókodhoz mentve, és nem tehető közzé. Profilon megjelenő eredményhez belépés után, a „Fiókhoz mentett tesztet kérek” választással indíts új kört.'));
    }
    card.appendChild(actions);
    dialog.body.appendChild(card);
    dialog.closeButton.setAttribute('aria-label', 'Eredményablak bezárása');
    dialog.closeButton.disabled = false;
  }

  function showInvalid(snapshot) {
    if (!activeSession || activeSession.terminal) return;
    activeSession.terminal = true;
    stopRunningSession();
    dialog.body.replaceChildren();
    var card = el('section', 'jst-quiz-failure');
    card.setAttribute('role', 'alert');
    var reason = snapshot.reason;
    var title = reason === 'timeout' ? 'Lejárt az idő' : reason === 'reload' ? 'A kör megszakadt' : 'A gyakorlókör megszakadt';
    var copy = reason === 'timeout'
      ? 'A kérdés ideje lejárt, ezért ez a kör nem értékelhető kész tesztként. Az előző kérdésekből sem mutatunk részpontszámot.'
      : reason === 'reload'
        ? 'Az oldal futó teszt közben újratöltődött. A korábbi válaszokat nem mentettük el.'
        : 'A lap elhagyása vagy bezárása megszakította a kört. Nem mentettünk pontszámot vagy válaszokat.';
    card.appendChild(el('h3', '', title));
    card.appendChild(el('p', '', 'Ez most nem sikerült nagyon jól, de próbálkozzon újra!'));
    if (reason === 'network') card.appendChild(el('p', '', 'A fiókhoz mentett teszt szerverkapcsolata megszakadt. Befejezett eredményt nem mutatunk; ellenőrizd a kapcsolatot.'));
    card.appendChild(el('p', '', copy));
    card.appendChild(el('p', '', activeSession.linked
      ? 'Ez a fiókhoz kötött kör nem értékelhető. Nem kerülhet ki eredményként a profilodra. Hang-, kép- vagy videófelvétel nem készült.'
      : 'A névtelen teszt nem küld válaszokat, és nem rögzít hangot, képet vagy videót.'));
    var actions = el('div', 'jst-quiz-dialog-actions');
    var retry = el('button', 'jst-quiz-button', 'Újrapróbálás új kérdéssorral');
    retry.type = 'button';
    retry.addEventListener('click', function () {
      var categoryId = activeSession && activeSession.bank.id;
      closeDialog();
      var startButton = section && section.querySelector('.jst-quiz-controls .jst-quiz-button');
      if (categoryId && startButton) loadBankAndStart(categoryId, startButton);
    });
    actions.appendChild(retry);
    var close = el('button', 'jst-quiz-button jst-quiz-button-secondary', 'Bezárás');
    close.type = 'button';
    close.addEventListener('click', closeDialog);
    actions.appendChild(close);
    card.appendChild(actions);
    dialog.body.appendChild(card);
    dialog.closeButton.setAttribute('aria-label', 'Megszakítási üzenet bezárása');
    dialog.closeButton.disabled = false;
  }

  function stopRunningSession() {
    window.clearInterval(tickTimer);
    tickTimer = 0;
    window.clearTimeout(flashTimer);
    flashTimer = 0;
    unbindSessionInterruptions();
  }

  function invalidateSession(reason) {
    if (!activeSession || activeSession.terminal) {
      if (dialog && dialog.backdrop && reason === 'closed') closeDialog();
      return;
    }
    try { activeSession.engine.invalidate(reason); }
    catch (error) { showInvalid({ reason: reason }); }
    if (activeSession && !activeSession.terminal) showInvalid({ reason: reason });
  }

  function closeDialog(preserveInterruption) {
    if (!dialog) return;
    if (activeSession && !activeSession.terminal) {
      invalidateSession('closed');
      return;
    }
    if (!preserveInterruption) setSessionFlag(false);
    var backdrop = dialog.backdrop;
    document.removeEventListener('keydown', onDialogKeydown, true);
    dialog = null;
    if (backdrop.parentNode) backdrop.remove();
    document.body.classList.remove('jst-quiz-locked');
    document.body.style.overflow = previousOverflow;
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    previousFocus = null;
    activeSession = null;
  }

  function mount() {
    if (!routeIsActive()) {
      unmount();
      return;
    }
    if (document.getElementById(SECTION_ID)) {
      section = document.getElementById(SECTION_ID);
      mounted = true;
      return;
    }
    var root = document.getElementById('jst-job-seeker-toolkit-v1');
    var body = root && root.querySelector('.jst-body');
    var privacy = body && body.querySelector('.jst-privacy');
    if (!body || !privacy) return;
    section = makeSection();
    body.insertBefore(section, privacy);
    mounted = true;
    interruptedOnMount = wasInterrupted();
    fetchManifest(false).then(renderCategories).catch(renderError);
  }

  function unmount() {
    if (activeSession && !activeSession.terminal) invalidateSession('left');
    if (dialog) closeDialog(true);
    var root = document.getElementById(SECTION_ID);
    if (root) root.remove();
    section = null;
    mounted = false;
  }

  function scheduleMount() {
    if (observerTimer) window.clearTimeout(observerTimer);
    observerTimer = window.setTimeout(function () {
      observerTimer = 0;
      if (routeIsActive()) mount();
      else if (mounted || section || document.getElementById(SECTION_ID)) unmount();
    }, 90);
  }

  function routeLeavePoll() {
    window.clearTimeout(routeWatchTimer);
    routeWatchTimer = window.setTimeout(function () {
      if (activeSession && !activeSession.terminal && !routeIsActive()) invalidateSession('left');
    }, 100);
  }

  if (parity) parity.onRoute(scheduleMount);
  else {
    window.addEventListener('hashchange', scheduleMount);
    window.addEventListener('popstate', scheduleMount);
  }
  window.addEventListener('hashchange', routeLeavePoll);
  window.addEventListener('popstate', routeLeavePoll);
  if (parity) parity.onRoute(routeLeavePoll);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleMount, { once: true });
  else scheduleMount();
  if (window.MutationObserver && document.documentElement) {
    observer = new MutationObserver(function () {
      if (observerTimer) return;
      scheduleMount();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  window.SzakmesterJobSeekerTestsUI = Object.freeze({ mount: mount });
}());
