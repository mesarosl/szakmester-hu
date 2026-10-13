(function () {
  'use strict';

  var script = document.currentScript;
  var apiBase = new URL('../', script.src);
  var accountUrl = new URL('php/worker-account.php', apiBase).href;
  var quizUrl = new URL('php/worker-quiz.php', apiBase).href;
  // The reviewed Loopia build uses hash routes; the workspace preview uses history routes.
  var countryCode = new URLSearchParams(window.location.search).get("country") === "AT" ? "at" : "de";
  var workerUrl = new URL(countryCode + "/arbeitssuchende", apiBase).href;
  document.querySelectorAll('a[href="./#/munkat-keresok"]').forEach(function (link) { link.href = workerUrl; });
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
      throw new Error('Der Dienst ist derzeit nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.');
    }
    var payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error('Der Dienst hat eine ungültige Antwort zurückgegeben. Versuche es später erneut.');
    }
    if (!response.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'Die Anfrage ist fehlgeschlagen. Versuche es erneut.');
    return payload;
  }

  function setAlert(element, message, kind) {
    element.textContent = message || '';
    element.dataset.kind = kind || 'success';
    element.hidden = !message;
  }

  function showResultsLoading() {
    resultsRegion.setAttribute('aria-busy', 'true');
    resultsRegion.innerHTML = '<div class="wr-skeleton-list" aria-label="Ergebnisse werden geladen"><div class="wr-skeleton"></div><div class="wr-skeleton"></div></div>';
  }

  function showResultsError(message) {
    resultsRegion.setAttribute('aria-busy', 'false');
    resultsRegion.innerHTML = '<div class="wr-error-state"><h3>Die Ergebnisse konnten nicht geladen werden.</h3><p></p><button class="wr-retry" type="button" data-retry-results>Erneut versuchen</button></div>';
    resultsRegion.querySelector('.wr-error-state p').textContent = message;
  }

  function showSignInResults() {
    resultsRegion.setAttribute('aria-busy', 'false');
    resultsRegion.innerHTML = '<div class="wr-signin-state"><span class="wr-empty-mark" aria-hidden="true"></span><h3>Ergebnisse sind nur in deinem Konto sichtbar.</h3><p>Melde dich an oder erstelle ein Arbeitsuchenden-Konto. Ohne Anmeldung rufen wir keine persönlichen Ergebnisse ab.</p></div>';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function formatDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Datum nicht verfügbar';
    return new Intl.DateTimeFormat(countryCode === 'at' ? 'de-AT' : 'de-DE', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  }

  function formatPercent(value) {
    var number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat(countryCode === 'at' ? 'de-AT' : 'de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(number) + '%';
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
    var title = escapeHtml(result.title || 'Übungstest');
    var category = escapeHtml(result.category || 'Übungstest');
    var id = escapeHtml(result.id);
    var percent = formatPercent(result.percent);
    var correct = Number(result.correct);
    var count = Number(result.count);
    var correctText = Number.isFinite(correct) && Number.isFinite(count) ? correct + ' / ' + count + ' richtige Antworten' : 'Übungsergebnis';
    var label = escapeHtml(result.label || 'Ergebnis des Online-Übungstests');
    return '<article class="wr-result">' +
      '<div class="wr-result-main"><p class="wr-result-category">' + category + '</p><h3>' + title + '</h3><div class="wr-result-meta"><span>' + escapeHtml(correctText) + '</span><span>' + escapeHtml(formatDate(result.completedAt)) + '</span></div><div class="wr-result-meta"><span>' + label + '</span></div></div>' +
      '<div class="wr-score"><strong>' + escapeHtml(percent) + '</strong><span>Ergebnis</span></div>' +
      '<div class="wr-result-actions"><span class="wr-visibility" data-visible="' + String(visible) + '">' + (visible ? 'Veröffentlicht' : 'Privat') + '</span><button class="wr-button wr-result-toggle" type="button" data-attempt-id="' + id + '" data-next-visible="' + String(!visible) + '" aria-label="' + (visible ? 'Ergebnis verbergen' : 'Ergebnis veröffentlichen') + '">' + (visible ? 'Verbergen' : 'Veröffentlichen') + '</button></div>' +
      '</article>';
  }

  function renderResults(results) {
    resultsRegion.setAttribute('aria-busy', 'false');
    if (!Array.isArray(results)) {
      showResultsError('Die Antwort des Dienstes ist ungültig. Versuche es erneut.');
      return;
    }
    if (!results.length) {
      resultsRegion.innerHTML = '<div class="wr-empty"><span class="wr-empty-mark" aria-hidden="true"></span><h3>Még nincs elmentett Ergebnised.</h3><p>Ha később gyakorlótesztet töltesz ki, az Ergebnis itt jelenik meg. Addig semmilyen hátrány nem ér, és nem jelenik meg negatív jelzés a profilodon.</p></div>';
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
    if (!state.csrf) throw new Error('Die sichere Sitzung ist abgelaufen. Lade die Seite neu.');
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
      submit.textContent = label || 'Wird verarbeitet …';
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
      setAlert(authAlert, error.message || 'Die Kontoaktion ist fehlgeschlagen. Versuche es erneut.', 'error');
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
    handleForm(event.currentTarget, 'login', { email: values.email, password: values.password }, 'Du bist angemeldet.');
  });
  document.getElementById('register-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    var phone = String(values.phone || '').trim();
    var phoneDigits = phone.replace(/\D/g, '');
    if (!event.currentTarget.reportValidity()) return;
    if (!/^[+0-9(). /-]+$/.test(phone) || phoneDigits.length < 6 || phoneDigits.length > 18) {
      setAlert(authAlert, 'Gib eine gültige Telefonnummer mit 6–18 Ziffern ein. +, Leerzeichen, Klammern, Schrägstrich und Bindestrich sind erlaubt.', 'error');
      document.getElementById('register-phone').focus();
      return;
    }
    if (String(values.password || '').length < 12) {
      setAlert(authAlert, 'Das Passwort muss mindestens 12 Zeichen lang sein.', 'error');
      return;
    }
    handleForm(event.currentTarget, 'register', {
      firstName: values.firstName, lastName: values.lastName, email: values.email,
      phone: phone, county: values.county, city: values.city || '', password: values.password
    }, 'Wir haben Informationen zum Registrierungsstatus und zur E-Mail-Bestätigung gesendet.');
  });
  document.getElementById('forgot-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    handleForm(event.currentTarget, 'reset-request', { email: values.email }, 'Wenn ein Konto zu dieser E-Mail-Adresse gehört, haben wir einen Link zum Zurücksetzen gesendet.');
  });
  document.getElementById('verify-form').addEventListener('submit', function (event) {
    event.preventDefault();
    if (!state.verifyToken) {
      setAlert(authAlert, 'Der Bestätigungslink fehlt oder ist abgelaufen. Öffne den Link aus deiner E-Mail erneut.', 'error');
      return;
    }
    handleForm(event.currentTarget, 'verify', { token: state.verifyToken }, 'Deine E-Mail-Adresse wurde bestätigt.');
  });
  document.getElementById('reset-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var values = formData(event.currentTarget);
    if (!state.resetToken) {
      setAlert(authAlert, 'Der Link zum Zurücksetzen fehlt oder ist abgelaufen. Öffne den Link aus deiner E-Mail erneut.', 'error');
      return;
    }
    if (String(values.newPassword || '').length < 12) {
      setAlert(authAlert, 'Az új jelszó legalább 12 karakter hosszú legyen.', 'error');
      return;
    }
    handleForm(event.currentTarget, 'reset', { token: state.resetToken, newPassword: values.newPassword }, 'Dein Passwort wurde zurückgesetzt. Du kannst dich jetzt mit dem neuen Passwort anmelden.', function () {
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
      setAlert(authAlert, 'Du wurdest abgemeldet.', 'success');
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
      setAlert(resultAlert, visible ? 'Az Ergebnist közzétettük a beállításaid szerint.' : 'Az Ergebnis mostantól privát.', 'success');
      await loadResults();
    } catch (error) {
      setAlert(resultAlert, error.message || 'Die Sichtbarkeit konnte nicht geändert werden.', 'error');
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
      if (state.verifyToken) setAlert(authAlert, 'Klicke auf die Schaltfläche, um deine E-Mail-Adresse zu bestätigen.', 'info');
      if (state.resetToken) setAlert(authAlert, 'Gib ein neues Passwort ein und bestätige die Änderung.', 'info');
    } catch (error) {
      authPanel.hidden = false;
      resultsRegion.setAttribute('aria-busy', 'false');
      resultsRegion.innerHTML = '<div class="wr-error-state"><h3>Der Kontodienst ist nicht erreichbar.</h3><p></p><button class="wr-retry" type="button" data-retry-status>Status erneut prüfen</button></div>';
      resultsRegion.querySelector('.wr-error-state p').textContent = error.message;
      setAlert(authAlert, error.message, 'error');
    }
  }
  resultsRegion.addEventListener('click', function (event) {
    if (event.target.closest('[data-retry-status]')) boot();
  });
  boot();
}());
