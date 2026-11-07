(function () {
  'use strict';

  var script = document.currentScript;
  var apiBase = new URL('../', script.src);
  var accountUrl = new URL('php/worker-account.php', apiBase).href;
  var quizUrl = new URL('php/worker-quiz.php', apiBase).href;
  // The reviewed Loopia build uses hash routes; the workspace preview uses history routes.
  var workerUrl = apiBase.pathname === '/'
    ? new URL('#/allasborze-allashirdetesek-allas-kereses', apiBase).href
    : new URL('allasborze-allashirdetesek-allas-kereses', apiBase).href;
  document.querySelectorAll('a[href="./#/allasborze-allashirdetesek-allas-kereses"]').forEach(function (link) { link.href = workerUrl; });
  var state = { csrf: '', account: null, results: [], verifyToken: '', resetToken: '', busy: false };
  var accountSequence = 0, resultsSequence = 0;
  var resultsRegion = document.getElementById('results-region');
  var authAlert = document.getElementById('auth-alert');
  var resultAlert = document.getElementById('result-alert');
  var authPanel = document.getElementById('auth-panel');
  var accountSummary = document.getElementById('account-summary');
  var tokenParams = new URLSearchParams(window.location.search);
  state.verifyToken = tokenParams.get('worker_verify') || '';
  state.resetToken = tokenParams.get('worker_reset') || '';
  if (state.verifyToken || state.resetToken) {
    window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
  }

  function endpoint(url, action) {
    var target = new URL(url);
    target.searchParams.set('action', action);
    target.searchParams.set('role', 'worker');
    return target.href;
  }

  async function request(url, options) {
    var response;
    try {
      response = await fetch(url, Object.assign({ credentials: 'same-origin', cache: 'no-store' }, options || {}));
    } catch (error) {
      throw new Error('A szolgáltatás most nem érhető el. Ellenőrizd a kapcsolatot, majd próbáld újra.');
    }
    var payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error('A szolgáltatás érvénytelen választ adott. Próbáld újra később.');
    }
    if (!response.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'A kérés nem sikerült. Próbáld újra.');
    return payload;
  }

  function setAlert(element, message, kind) {
    element.textContent = message || '';
    element.dataset.kind = kind || 'success';
    element.hidden = !message;
  }

  function showResultsLoading() {
    resultsRegion.setAttribute('aria-busy', 'true');
    resultsRegion.innerHTML = '<div class="wr-skeleton-list" aria-label="Eredmények betöltése"><div class="wr-skeleton"></div><div class="wr-skeleton"></div></div>';
  }

  function showResultsError(message) {
    resultsRegion.setAttribute('aria-busy', 'false');
    resultsRegion.innerHTML = '<div class="wr-error-state"><h3>Nem sikerült betölteni az eredményeket.</h3><p></p><button class="wr-retry" type="button" data-retry-results>Újrapróbálás</button></div>';
    resultsRegion.querySelector('.wr-error-state p').textContent = message;
  }

  function showSignInResults() {
    resultsRegion.setAttribute('aria-busy', 'false');
    resultsRegion.innerHTML = '<div class="wr-signin-state"><span class="wr-empty-mark" aria-hidden="true"></span><h3>Az eredmények csak a fiókodban láthatók.</h3><p>Lépj be, vagy hozz létre munkakeresői fiókot. Bejelentkezés nélkül személyes eredményt nem kérünk le.</p></div>';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function formatDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Dátum nem elérhető';
    return new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  }

  function formatPercent(value) {
    var number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('hu-HU', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(number) + '%';
  }

  function renderAccount() {
    var account = state.account;
    accountSummary.hidden = !account;
    document.getElementById('auth-switch').hidden = !!account || !!state.verifyToken || !!state.resetToken;
    if (!account) return;
    var fullName = [account.firstName, account.lastName].filter(Boolean).join(' ').trim();
    document.getElementById('account-name').textContent = fullName || account.email || '';
    document.getElementById('account-initials').textContent = [account.firstName, account.lastName].filter(Boolean).map(function (part) { return part.charAt(0); }).join('').slice(0, 2).toLocaleUpperCase('hu-HU');
  }

  function resultCard(result) {
    var visible = result.visible === true;
    var title = escapeHtml(result.title || 'Gyakorlóteszt');
    var category = escapeHtml(result.category || 'Gyakorlóteszt');
    var id = escapeHtml(result.id);
    var percent = formatPercent(result.percent);
    var correct = Number(result.correct);
    var count = Number(result.count);
    var correctText = Number.isFinite(correct) && Number.isFinite(count) ? correct + ' / ' + count + ' helyes válasz' : 'Gyakorlási eredmény';
    var label = escapeHtml(result.label || 'Online gyakorlóteszt eredménye');
    return '<article class="wr-result">' +
      '<div class="wr-result-main"><p class="wr-result-category">' + category + '</p><h3>' + title + '</h3><div class="wr-result-meta"><span>' + escapeHtml(correctText) + '</span><span>' + escapeHtml(formatDate(result.completedAt)) + '</span></div><div class="wr-result-meta"><span>' + label + '</span></div></div>' +
      '<div class="wr-score"><strong>' + escapeHtml(percent) + '</strong><span>eredmény</span></div>' +
      '<div class="wr-result-actions"><span class="wr-visibility" data-visible="' + String(visible) + '">' + (visible ? 'Közzétett' : 'Privát') + '</span><button class="wr-button wr-result-toggle" type="button" data-attempt-id="' + id + '" data-next-visible="' + String(!visible) + '" aria-label="' + (visible ? 'Eredmény elrejtése' : 'Eredmény közzététele') + '">' + (visible ? 'Elrejtés' : 'Közzététel') + '</button></div>' +
      '</article>';
  }

  function renderResults(results) {
    resultsRegion.setAttribute('aria-busy', 'false');
    if (!Array.isArray(results)) {
      showResultsError('A szolgáltatás válasza nem értelmezhető. Próbáld újra.');
      return;
    }
    if (!results.length) {
      resultsRegion.innerHTML = '<div class="wr-empty"><span class="wr-empty-mark" aria-hidden="true"></span><h3>Még nincs elmentett eredményed.</h3><p>Ha később gyakorlótesztet töltesz ki, az eredmény itt jelenik meg. Addig semmilyen hátrány nem ér, és nem jelenik meg negatív jelzés a profilodon.</p></div>';
      return;
    }
    resultsRegion.innerHTML = '<div class="wr-results-list">' + results.map(resultCard).join('') + '</div>';
  }

  async function loadResults() {
    var owner = state.account && state.account.id;
    var sequence = ++resultsSequence;
    showResultsLoading();
    try {
      var payload = await request(endpoint(quizUrl, 'list'), { method: 'GET' });
      if (sequence !== resultsSequence || !state.account || state.account.id !== owner) return;
      if (typeof payload.csrfToken === 'string') state.csrf = payload.csrfToken;
      state.results = payload.results;
      renderResults(payload.results);
    } catch (error) {
      if (sequence !== resultsSequence || !state.account || state.account.id !== owner) return;
      showResultsError(error.message);
      try {
        await refreshAccountStatus();
        if (!state.account) {
          authPanel.hidden = false;
          showSignInResults();
        }
      } catch (statusError) {
        // Keep the original results failure visible; status can be retried separately.
      }
    }
  }

  async function refreshAccountStatus() {
    var sequence = ++accountSequence;
    var payload = await request(endpoint(accountUrl, 'status'), { method: 'GET' });
    if (sequence !== accountSequence) return payload;
    state.csrf = typeof payload.csrfToken === 'string' ? payload.csrfToken : '';
    state.account = payload.authenticated === true && payload.account && typeof payload.account === 'object' ? payload.account : null;
    renderAccount();
    return payload;
  }

  async function freshCsrf() {
    var status = await refreshAccountStatus();
    if (!state.csrf) throw new Error('A biztonsági munkamenet nem érhető el. Frissítsd az oldalt.');
    return status.csrfToken;
  }

  async function accountMutation(action, data) {
    var csrfToken = await freshCsrf();
    var payload = await request(endpoint(accountUrl, action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({}, data, { csrfToken: csrfToken }))
    });
    if (typeof payload.csrfToken === 'string') state.csrf = payload.csrfToken;
    return payload;
  }

  function setAuthView(view) {
    var formIds = ['login', 'register', 'forgot', 'verify', 'reset'];
    formIds.forEach(function (id) {
      var form = document.getElementById(id + '-form');
      form.hidden = id !== view;
    });
    document.querySelectorAll('[data-auth-view]').forEach(function (button) {
      var selected = button.dataset.authView === view;
      if (button.classList.contains('wr-switch-button')) {
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
      }
    });
    setAlert(authAlert, '', 'info');
  }

  function setFormBusy(form, busy, label) {
    var submit = form.querySelector('[type="submit"]');
    if (!submit) return;
    if (busy) {
      submit.dataset.originalText = submit.textContent;
      submit.textContent = label || 'Feldolgozás…';
    } else if (submit.dataset.originalText) {
      submit.textContent = submit.dataset.originalText;
      delete submit.dataset.originalText;
    }
    submit.disabled = busy;
  }

  function formData(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  async function handleForm(form, action, data, successMessage, afterSuccess) {
    if (state.busy) return;
    state.busy = true;
    setFormBusy(form, true);
    setAlert(authAlert, '', 'info');
    try {
      var payload = await accountMutation(action, data);
      if (action === 'login' || action === 'verify') {
        await refreshAccountStatus();
        state.verifyToken = '';
        state.resetToken = '';
        authPanel.hidden = true;
        setAuthView('login');
        await loadResults();
        renderAccount();
      }
      if (action === 'logout') {
        await refreshAccountStatus();
        authPanel.hidden = false;
        document.getElementById('auth-switch').hidden = false;
        setAuthView('login');
        showSignInResults();
      }
      if (action === 'reset') {
        await refreshAccountStatus();
        authPanel.hidden = false;
        accountSummary.hidden = true;
        setAuthView('login');
      }
      setAlert(authAlert, payload.message || successMessage, 'success');
      if (afterSuccess) afterSuccess(payload);
    } catch (error) {
      setAlert(authAlert, error.message || 'A fiókművelet nem sikerült. Próbáld újra.', 'error');
    } finally {
      state.busy = false;
      setFormBusy(form, false);
    }
  }

  document.getElementById('auth-switch').addEventListener('click', function (event) {
    var button = event.target.closest('[data-auth-view]');
    if (button) setAuthView(button.dataset.authView);
  });
  authPanel.addEventListener('click', function (event) {
    var button = event.target.closest('[data-auth-view]');
    if (button && !button.classList.contains('wr-switch-button')) setAuthView(button.dataset.authView);
  });

  document.getElementById('login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    handleForm(event.currentTarget, 'login', { email: values.email, password: values.password }, 'Sikeres belépés.');
  });
  document.getElementById('register-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    var phone = String(values.phone || '').trim();
    var phoneDigits = phone.replace(/\D/g, '');
    if (!event.currentTarget.reportValidity()) return;
    if (!/^[+0-9(). /-]+$/.test(phone) || phoneDigits.length < 6 || phoneDigits.length > 18) {
      setAlert(authAlert, 'Adj meg érvényes telefonszámot: 6–18 számjegyet használj; a +, szóköz, zárójel, perjel és kötőjel megengedett.', 'error');
      document.getElementById('register-phone').focus();
      return;
    }
    if (String(values.password || '').length < 12) {
      setAlert(authAlert, 'A jelszó legalább 12 karakter hosszú legyen.', 'error');
      return;
    }
    handleForm(event.currentTarget, 'register', {
      firstName: values.firstName, lastName: values.lastName, email: values.email,
      phone: phone, county: values.county, city: values.city || '', password: values.password
    }, 'A regisztráció állapotáról és az e-mail-megerősítésről tájékoztatást küldtünk.');
  });
  document.getElementById('forgot-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    handleForm(event.currentTarget, 'reset-request', { email: values.email }, 'Ha az e-mail-címhez fiók tartozik, elküldtük a megújítás módját.');
  });
  document.getElementById('verify-form').addEventListener('submit', function (event) {
    event.preventDefault();
    if (!state.verifyToken) {
      setAlert(authAlert, 'A megerősítő hivatkozás hiányzik vagy már nem érhető el. Nyisd meg az e-mailben kapott hivatkozást újra.', 'error');
      return;
    }
    handleForm(event.currentTarget, 'verify', { token: state.verifyToken }, 'Az e-mail-cím megerősítése sikerült.');
  });
  document.getElementById('reset-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    if (!state.resetToken) {
      setAlert(authAlert, 'A jelszó-megújító hivatkozás hiányzik vagy már nem érhető el. Nyisd meg az e-mailben kapott hivatkozást újra.', 'error');
      return;
    }
    if (String(values.newPassword || '').length < 12) {
      setAlert(authAlert, 'Az új jelszó legalább 12 karakter hosszú legyen.', 'error');
      return;
    }
    handleForm(event.currentTarget, 'reset', { token: state.resetToken, newPassword: values.newPassword }, 'A jelszó megújítása sikerült. Most már beléphetsz az új jelszóval.', function () {
      state.resetToken = '';
      setAuthView('login');
    });
  });
  document.getElementById('logout-button').addEventListener('click', async function () {
    if (state.busy) return;
    state.busy = true;
    setAlert(authAlert, '', 'info');
    try {
      await accountMutation('logout', {});
      await refreshAccountStatus();
      authPanel.hidden = false;
      document.getElementById('auth-switch').hidden = false;
      setAuthView('login');
      showSignInResults();
      setAlert(authAlert, 'Sikeresen kiléptél.', 'success');
    } catch (error) {
      setAlert(authAlert, error.message, 'error');
    } finally {
      state.busy = false;
    }
  });

  resultsRegion.addEventListener('click', async function (event) {
    if (event.target.closest('[data-retry-results]')) {
      await loadResults();
      return;
    }
    var button = event.target.closest('[data-attempt-id]');
    if (!button || button.disabled || state.busy) return;
    state.busy = true;
    button.disabled = true;
    setAlert(resultAlert, '', 'info');
    try {
      var csrfToken = await freshCsrf();
      var attemptId = button.dataset.attemptId;
      var visible = button.dataset.nextVisible === 'true';
      await request(endpoint(quizUrl, 'visibility'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csrfToken: csrfToken, attemptId: attemptId, visible: visible })
      });
      setAlert(resultAlert, visible ? 'Az eredményt közzétettük a beállításaid szerint.' : 'Az eredmény mostantól privát.', 'success');
      await loadResults();
    } catch (error) {
      setAlert(resultAlert, error.message || 'A láthatóságot nem sikerült módosítani.', 'error');
      button.disabled = false;
    } finally {
      state.busy = false;
    }
  });

  async function boot() {
    setAuthView(state.verifyToken ? 'verify' : (state.resetToken ? 'reset' : 'login'));
    try {
      await refreshAccountStatus();
      if (state.account) {
        authPanel.hidden = !(state.verifyToken || state.resetToken);
        document.getElementById('auth-switch').hidden = true;
        accountSummary.hidden = false;
        await loadResults();
      } else {
        authPanel.hidden = false;
        showSignInResults();
      }
      if (state.verifyToken) setAlert(authAlert, 'Kattints a gombra az e-mail-címed megerősítéséhez.', 'info');
      if (state.resetToken) setAlert(authAlert, 'Adj meg új jelszót, majd erősítsd meg a módosítást.', 'info');
    } catch (error) {
      authPanel.hidden = false;
      resultsRegion.setAttribute('aria-busy', 'false');
      resultsRegion.innerHTML = '<div class="wr-error-state"><h3>A fiókszolgáltatás nem érhető el.</h3><p></p><button class="wr-retry" type="button" data-retry-status>Állapot újrapróbálása</button></div>';
      resultsRegion.querySelector('.wr-error-state p').textContent = error.message;
      setAlert(authAlert, error.message, 'error');
    }
  }
  resultsRegion.addEventListener('click', function (event) {
    if (event.target.closest('[data-retry-status]')) boot();
  });
  boot();
}());
