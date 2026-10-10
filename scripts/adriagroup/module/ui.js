(() => {
  'use strict';
  const app = document.getElementById('adriagroup-app');
  if (!app) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const state = { authenticated: false, configured: null, csrf: '', countries: [], country: '', admins: [], moderators: [], settings: {}, mail: null, campaigns: [], initialized: false, pendingDelete: null, campaignPreview: null, directPreview: false, mailTimer: null, countryDirty: false };
  const panels = ['management', 'mail', 'campaigns'];
  const loading = $('#loading-state');
  const loginPanel = $('#login-panel');
  const workspace = $('#workspace');
  const globalMessage = $('#global-message');
  const toastRegion = $('#toast-region');
  let requestSequence = 0;
  const text = (value) => value == null ? '' : String(value);
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = text(value);
    return node;
  };
  const showToast = (message, isError = false) => {
    const toast = element('div', `toast${isError ? ' is-error' : ''}`, message);
    toastRegion.append(toast);
    window.setTimeout(() => toast.remove(), 6000);
  };
  const setMessage = (message, error = false) => {
    globalMessage.textContent = message;
    globalMessage.classList.toggle('is-error', error);
    globalMessage.classList.toggle('is-hidden', !message);
  };
  const setBusy = (button, busy, label) => {
    if (!button) return;
    if (busy) {
      button.dataset.originalLabel = button.textContent;
      button.textContent = label || 'Feldolgozás…';
      button.disabled = true;
    } else {
      button.textContent = button.dataset.originalLabel || button.textContent;
      delete button.dataset.originalLabel;
      button.disabled = false;
    }
  };
  const controllerURL = (action, country) => {
    const url = new URL(window.location.pathname, window.location.origin);
    if (action) url.searchParams.set('action', action);
    if (country) url.searchParams.set('country', country);
    return url;
  };
  async function call(action, data, options = {}) {
    const method = options.method || 'POST';
    const url = controllerURL(action, options.country === undefined ? state.country : options.country);
    const headers = { Accept: 'application/json' };
    const init = { method, headers, credentials: 'same-origin' };
    if (method !== 'GET') {
      headers['Content-Type'] = 'application/json';
      if (state.csrf) headers['X-CSRF-Token'] = state.csrf;
      init.body = JSON.stringify(data || {});
    }
    const response = await fetch(url, init);
    let result;
    try { result = await response.json(); } catch (_) { throw new Error(`A szerver nem JSON-választ adott (${response.status}).`); }
    if (!response.ok || result?.ok === false) throw new Error(result?.error || `A kérés sikertelen (${response.status}).`);
    return result;
  }
  const formObject = (form) => Object.fromEntries(new FormData(form).entries());
  const showAuthenticated = () => {
    loading.classList.add('is-hidden');
    loginPanel.classList.toggle('is-hidden', state.authenticated);
    workspace.classList.toggle('is-hidden', !state.authenticated);
    $('#logout-button').classList.toggle('is-hidden', !state.authenticated);
    $('#migration-notice').classList.toggle('is-hidden', state.configured !== false);
    $('#logout-button').disabled = false;
    if (!state.authenticated) stopMailPoll();
    else {
      renderAll();
      syncPolling();
    }
  };
  const countryInfo = () => state.countries.find(item => item.code === state.country) || null;
  function renderCountries() {
    const strip = $('#country-strip');
    strip.replaceChildren();
    for (const country of state.countries) {
      const button = element('button', `country-chip${country.code === state.country ? ' is-selected' : ''}`);
      button.type = 'button';
      button.dataset.country = text(country.code);
      button.setAttribute('aria-pressed', country.code === state.country ? 'true' : 'false');
      button.append(element('strong', '', country.brand || country.code), element('small', '', country.label || country.code));
      strip.append(button);
    }
    const selected = countryInfo();
    $('#selected-country-label').textContent = selected ? `${selected.label || selected.brand} · ${selected.code}` : 'Nincs kiválasztott ország';
    $('#country-live-status').textContent = selected ? (selected.live ? 'ÉLES PIAC' : 'NEM ÉLES') : '';
  }
  function renderPeople(list, kind, containerId, countId) {
    const root = document.getElementById(containerId);
    root.replaceChildren();
    const people = Array.isArray(list) ? list : [];
    document.getElementById(countId).textContent = String(people.length);
    if (!people.length) {
      root.append(element('p', 'empty-note', kind === 'admin' ? 'Ehhez az országhoz nincs adminisztrátor megadva.' : 'Ehhez az országhoz nincs moderátor megadva.'));
      return;
    }
    for (const person of people) {
      const row = element('div', 'person-row');
      const identity = element('div');
      identity.append(element('div', 'person-email', person.email || 'Ismeretlen e-mail'));
      const meta = [person.country_code, person.active === false ? 'INAKTÍV' : null].filter(Boolean).join(' · ');
      identity.append(element('div', 'person-meta', meta || (kind === 'admin' ? 'ADMINISZTRÁTOR' : 'MODERÁTOR')));
      if (kind === 'moderator') {
        const permissions = Array.isArray(person.permissions) ? person.permissions.join(', ') : person.permissions;
        if (permissions) identity.append(element('div', 'person-permissions', `Jogosultságok: ${permissions}`));
        if (person.name) identity.insertBefore(element('div', 'person-meta', person.name), identity.children[1]);
      }
      const remove = element('button', 'text-action', 'Törlés');
      remove.type = 'button';
      remove.dataset.deleteRole = kind;
      remove.dataset.deleteId = text(person.id);
      remove.dataset.deleteEmail = text(person.email);
      remove.disabled = state.configured === false;
      remove.setAttribute('aria-label', `${person.email || 'Fiók'} ${kind === 'admin' ? 'adminisztrátor' : 'moderátor'} fiókjának törlése`);
      row.append(identity, remove);
      root.append(row);
    }
  }
  function renderSettings() {
    const form = $('#settings-form');
    const settings = state.settings || {};
    for (const key of ['imap_host', 'imap_port', 'imap_user', 'smtp_host', 'smtp_port', 'smtp_user', 'from_email', 'phone', 'messenger_url', 'tiktok_url', 'legal_disclaimer']) {
      const input = form.elements.namedItem(key);
      if (input) input.value = text(settings[key]);
    }
    $('#imap_password').value = '';
    $('#smtp_password').value = '';
    $('#imap_password').placeholder = settings.has_imap_password ? 'Mentett jelszó · üresen hagyva változatlan' : 'Nincs mentett jelszó';
    $('#smtp_password').placeholder = settings.has_smtp_password ? 'Mentett jelszó · üresen hagyva változatlan' : 'Nincs mentett jelszó';
  }
  function renderMail(mail = state.mail) {
    const count = $('#mail-count');
    const status = $('#mail-status');
    const checked = $('#mail-checked');
    if (!mail || mail.count == null) {
      count.textContent = '—';
      status.textContent = mail?.status ? text(mail.status) : 'A számláló adatai nem érhetők el.';
      checked.textContent = mail?.checked_at ? text(mail.checked_at) : 'Nincs adat';
      return;
    }
    count.textContent = text(mail.count);
    status.textContent = mail.status ? text(mail.status) : 'Állapot nem érhető el';
    checked.textContent = mail.checked_at ? text(mail.checked_at) : 'Még nem ellenőrizve';
  }
  function renderAll() {
    if (!state.authenticated) return;
    renderCountries();
    renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
    renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
    renderSettings();
    renderMail();
    for (const control of document.querySelectorAll('#settings-form input,#settings-form textarea,#settings-form select,#settings-form button,#campaign-form input,#campaign-form textarea,#campaign-form select,#campaign-form button,#direct-form input,#direct-form textarea,#direct-form button,#refresh-mail')) control.disabled = state.configured === false;
    $('#send-campaign').disabled = true;
    $('#send-direct').disabled = true;
  }
  function updateView(view) {
    for (const panel of panels) {
      $(`#view-${panel}`).classList.toggle('is-hidden', panel !== view);
      const tab = $(`.nav-tab[data-view="${panel}"]`);
      tab.classList.toggle('is-active', panel === view);
      tab.setAttribute('aria-current', panel === view ? 'page' : 'false');
    }
  }
  function stopMailPoll() {
    if (state.mailTimer) window.clearInterval(state.mailTimer);
    state.mailTimer = null;
  }
  function syncPolling() {
    stopMailPoll();
    if (state.authenticated && state.configured && state.country && !document.hidden) {
      state.mailTimer = window.setInterval(() => fetchCounter(false), 30000);
    }
  }
  async function fetchCounter(showFeedback) {
    if (!state.authenticated || !state.configured || !state.country || document.hidden) return;
    try {
      const result = await call('counter', null, { method: 'GET' });
      const mail = result.mail || result;
      state.mail = mail;
      renderMail(mail);
      if (showFeedback) showToast('A postafiók állapota frissült.');
    } catch (error) {
      $('#mail-status').textContent = `Nem sikerült frissíteni: ${error.message}`;
      if (showFeedback) showToast(error.message, true);
    }
  }
  function clearPreviews() {
    state.campaignPreview = null;
    state.directPreview = false;
    $('#campaign-preview-wrap').classList.add('is-hidden');
    $('#campaign-confirm-wrap').classList.add('is-hidden');
    $('#campaign-confirm').checked = false;
    $('#recipient-count').textContent = '—';
    $('#recipient-message').textContent = 'Kérj címzett-előnézetet a valós szám megjelenítéséhez.';
    $('#send-campaign').disabled = true;
    $('#direct-preview-wrap').classList.add('is-hidden');
    $('#send-direct').disabled = true;
  }
  function formChanged(event) {
    if (event.target.closest('#campaign-form')) clearPreviews();
    if (event.target.closest('#direct-form')) {
      state.directPreview = false;
      $('#direct-preview-wrap').classList.add('is-hidden');
      $('#send-direct').disabled = true;
    }
  }
  async function loadInitial() {
    const requestId = ++requestSequence;
    try {
      const response = await fetch(controllerURL('', ''), { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || `A betöltés sikertelen (${response.status}).`);
      if (requestId !== requestSequence) return;
      state.authenticated = data.authenticated === true;
      state.configured = data.configured === false ? false : (data.configured === true ? true : null);
      state.csrf = text(data.csrf);
      state.countries = Array.isArray(data.countries) ? data.countries : [];
      state.country = text(data.country || state.countries[0]?.code);
      state.admins = Array.isArray(data.admins) ? data.admins : [];
      state.moderators = Array.isArray(data.moderators) ? data.moderators : [];
      state.settings = data.settings || {};
      state.mail = data.mail || null;
      state.campaigns = Array.isArray(data.campaigns) ? data.campaigns : [];
      state.initialized = true;
      showAuthenticated();
    } catch (error) {
      loading.replaceChildren(element('span', '', `A vezérlőpult nem tölthető be: ${error.message}`));
      const retry = element('button', 'button button-outline', 'Újrapróbálás');
      retry.type = 'button';
      retry.addEventListener('click', loadInitial);
      loading.append(retry);
    }
  }
  async function submitLogin(event) {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    setBusy(button, true, 'Belépés…');
    try {
      const result = await call('login', formObject(event.currentTarget), { country: '' });
      state.authenticated = true;
      state.csrf = text(result.csrf || state.csrf);
      await loadInitial();
      if (!state.authenticated) throw new Error('A bejelentkezés nem igazolható. Ellenőrizd a jelszót.');
      showToast('Sikeres belépés.');
    } catch (error) {
      $('#login-message').textContent = error.message;
      $('#login-message').classList.remove('is-hidden');
      $('#login-message').classList.add('is-error');
      setBusy(button, false);
    }
  }
  async function logout() {
    const button = $('#logout-button');
    setBusy(button, true, 'Kilépés…');
    try {
      await call('logout', {});
      state.authenticated = false;
      state.csrf = '';
      showAuthenticated();
      setMessage('');
    } catch (error) {
      showToast(error.message, true);
      setBusy(button, false);
    }
  }
  function hasUnsavedSettings() {
    const form = $('#settings-form');
    if (!form) return false;
    const entries = new FormData(form);
    const fields = ['imap_host', 'imap_port', 'imap_user', 'smtp_host', 'smtp_port', 'smtp_user', 'from_email', 'phone', 'messenger_url', 'tiktok_url', 'legal_disclaimer'];
    return fields.some(key => text(entries.get(key)) !== text(state.settings?.[key])) || Boolean(entries.get('imap_password')) || Boolean(entries.get('smtp_password'));
  }
  function hasUnsavedWork() {
    const campaign = formObject($('#campaign-form'));
    const direct = formObject($('#direct-form'));
    return hasUnsavedSettings() || Boolean(campaign.subject || campaign.body || direct.to || direct.subject || direct.body);
  }
  async function selectCountry(code) {
    if (code === state.country) return;
    if (hasUnsavedWork() && !window.confirm('Nem mentett beállítás vagy levélszöveg van a képernyőn. Országváltáskor ez a munka elveszhet. Folytatod?')) return;
    clearPreviews();
    setMessage('');
    try {
      const result = await call('', null, { method: 'GET', country: code });
      Object.assign(state, {
        country: text(result.country || code),
        configured: result.configured === true,
        admins: Array.isArray(result.admins) ? result.admins : [],
        moderators: Array.isArray(result.moderators) ? result.moderators : [],
        settings: result.settings || {},
        mail: result.mail || null,
        campaigns: Array.isArray(result.campaigns) ? result.campaigns : state.campaigns
      });
      $('#migration-notice').classList.toggle('is-hidden', state.configured !== false);
      renderAll();
      syncPolling();
      state.countryDirty = false;
    } catch (error) {
      showToast(`Az ország adatai nem tölthetők be: ${error.message}`, true);
      renderCountries();
      state.countryDirty = true;
    }
  }
  async function saveSettings(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    if (!state.configured || button.disabled) return;
    const values = formObject(form);
    const payload = { country: state.country, settings: Object.fromEntries(['imap_host', 'imap_port', 'imap_user', 'smtp_host', 'smtp_port', 'smtp_user', 'from_email', 'phone', 'messenger_url', 'tiktok_url', 'legal_disclaimer'].map(key => [key, values[key] || ''])), imap_password: values.imap_password || '', smtp_password: values.smtp_password || '' };
    setBusy(button, true, 'Mentés…');
    try {
      const result = await call('save-settings', payload);
      state.settings = result.settings || { ...state.settings, ...payload.settings, has_imap_password: Boolean(values.imap_password) || state.settings.has_imap_password, has_smtp_password: Boolean(values.smtp_password) || state.settings.has_smtp_password };
      $('#imap_password').value = '';
      $('#smtp_password').value = '';
      renderSettings();
      setMessage(result.message || 'A beállítások mentése sikerült.', false);
      state.countryDirty = false;
    } catch (error) {
      setMessage(`Mentési hiba: ${error.message} A beírt értékek megmaradtak.`, true);
    } finally { setBusy(button, false); }
  }
  function openDelete(role, id, email) {
    state.pendingDelete = { role, id, email };
    $('#delete-email').textContent = email;
    $('#delete-confirmation').value = '';
    $('#confirm-delete').disabled = true;
    $('#delete-dialog').showModal();
  }
  async function confirmDelete() {
    const item = state.pendingDelete;
    if (!item || $('#delete-confirmation').value !== item.email) return;
    const button = $('#confirm-delete');
    setBusy(button, true, 'Törlés…');
    try {
      await call('delete-account', { country: state.country, role: item.role, id: item.id, confirmation: item.email });
      $('#delete-dialog').close();
      state.pendingDelete = null;
      const result = await call('', null, { method: 'GET' });
      state.admins = Array.isArray(result.admins) ? result.admins : [];
      state.moderators = Array.isArray(result.moderators) ? result.moderators : [];
      renderAll();
      showToast('A kiválasztott fiók és annak hozzáférése törölve.');
    } catch (error) { showToast(`A törlés nem sikerült: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  async function previewEmail(subject, body, frame, wrapper, action) {
    const result = await call('preview-email', { country: state.country, subject, body });
    if (typeof result.html !== 'string') throw new Error('A szerver nem adott HTML-előnézetet.');
    frame.srcdoc = result.html;
    wrapper.classList.remove('is-hidden');
  }
  async function previewCampaign() {
    const form = $('#campaign-form');
    if (!form.reportValidity()) return;
    const button = $('#preview-campaign');
    setBusy(button, true, 'Címzettek ellenőrzése…');
    $('#recipient-message').textContent = 'A szerver ellenőrzi a címzetteket…';
    $('#campaign-preview-wrap').classList.add('is-hidden');
    $('#campaign-confirm-wrap').classList.add('is-hidden');
    $('#send-campaign').disabled = true;
    try {
      const values = formObject(form);
      const [audience] = await Promise.all([
        call('preview-campaign', { country: state.country, purpose: values.purpose }),
        previewEmail(values.subject, values.body, $('#campaign-preview-frame'), $('#campaign-preview-wrap'), 'campaign')
      ]);
      state.campaignPreview = { purpose: values.purpose, subject: values.subject, body: values.body, count: audience.count, ready: audience.ready === true };
      if (!audience.ready || audience.error || audience.count == null || !Number.isFinite(Number(audience.count)) || Number(audience.count) < 0) {
        $('#recipient-count').textContent = '—';
        $('#recipient-message').textContent = text(audience.error || 'A címzettlista nem áll készen. A küldés nem engedélyezett.');
        return;
      }
      $('#recipient-count').textContent = text(audience.count);
      $('#recipient-message').textContent = `${text(audience.count)} címzett · lista ellenőrizve`;
      $('#campaign-confirm-wrap').classList.remove('is-hidden');
      if (Number(audience.count) === 0) $('#recipient-message').textContent = 'A címzettlista jelenleg 0 címzettet tartalmaz. Küldés nem indítható.';
      showToast('A címzett-előnézet és a biztonságos HTML-előnézet elkészült.');
    } catch (error) {
      $('#recipient-count').textContent = '—';
      $('#recipient-message').textContent = `Az előnézet nem érhető el: ${error.message}`;
      $('#campaign-preview-wrap').classList.add('is-hidden');
      showToast(error.message, true);
    } finally { setBusy(button, false); }
  }
  function canSendCampaign() {
    return Boolean(state.configured && state.campaignPreview?.ready && Number(state.campaignPreview.count) > 0 && $('#campaign-confirm').checked);
  }
  async function sendCampaign() {
    if (!canSendCampaign()) return;
    const button = $('#send-campaign');
    setBusy(button, true, 'Kampány küldése…');
    try {
      const result = await call('create-campaign', { country: state.country, purpose: state.campaignPreview.purpose, subject: state.campaignPreview.subject, body: state.campaignPreview.body, confirmed: true });
      showToast(result.message || 'A kampányküldés elindult.');
      clearPreviews();
      $('#campaign-form').reset();
    } catch (error) { showToast(`A kampány nem küldhető el: ${error.message}`, true); }
    finally { setBusy(button, false); button.disabled = !canSendCampaign(); }
  }
  async function previewDirect() {
    const form = $('#direct-form');
    if (!form.reportValidity()) return;
    const values = formObject(form);
    const button = $('#preview-direct');
    setBusy(button, true, 'Előnézet…');
    try {
      await previewEmail(values.subject, values.body, $('#direct-preview-frame'), $('#direct-preview-wrap'), 'direct');
      state.directPreview = true;
      $('#send-direct').disabled = false;
      showToast('A levél előnézet elkészült.');
    } catch (error) { showToast(`Az előnézet nem érhető el: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  async function sendDirect(event) {
    event.preventDefault();
    if (!state.directPreview) return;
    const button = $('#send-direct');
    const values = formObject(event.currentTarget);
    setBusy(button, true, 'Küldés…');
    try {
      const result = await call('send-direct', { country: state.country, to: values.to, subject: values.subject, body: values.body });
      showToast(result.message || 'Az egyedi levél elküldve.');
      event.currentTarget.reset();
      state.directPreview = false;
      $('#direct-preview-wrap').classList.add('is-hidden');
    } catch (error) { showToast(`A levél küldése sikertelen: ${error.message}`, true); }
    finally { setBusy(button, false); button.disabled = !state.directPreview; }
  }

  $('#login-form').addEventListener('submit', submitLogin);
  $('#logout-button').addEventListener('click', logout);
  $('#settings-form').addEventListener('submit', saveSettings);
  $('#settings-form').addEventListener('input', () => { state.countryDirty = hasUnsavedSettings(); });
  $('#country-strip').addEventListener('click', event => {
    const button = event.target.closest('[data-country]');
    if (button) selectCountry(button.dataset.country);
  });
  $('.section-nav').addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (button) updateView(button.dataset.view);
  });
  app.addEventListener('click', event => {
    const button = event.target.closest('[data-delete-role]');
    if (button && state.configured) openDelete(button.dataset.deleteRole, button.dataset.deleteId, button.dataset.deleteEmail);
  });
  $('#delete-confirmation').addEventListener('input', event => {
    $('#confirm-delete').disabled = !state.pendingDelete || event.target.value !== state.pendingDelete.email;
  });
  $('#confirm-delete').addEventListener('click', confirmDelete);
  $('#cancel-delete').addEventListener('click', () => $('#delete-dialog').close());
  $('#delete-dialog').addEventListener('close', () => { state.pendingDelete = null; });
  $('#refresh-mail').addEventListener('click', () => fetchCounter(true));
  $('#campaign-form').addEventListener('input', formChanged);
  $('#campaign-form').addEventListener('change', formChanged);
  $('#direct-form').addEventListener('input', formChanged);
  $('#direct-form').addEventListener('change', formChanged);
  $('#preview-campaign').addEventListener('click', previewCampaign);
  $('#campaign-confirm').addEventListener('change', () => { $('#send-campaign').disabled = !canSendCampaign(); });
  $('#send-campaign').addEventListener('click', sendCampaign);
  $('#preview-direct').addEventListener('click', previewDirect);
  $('#direct-form').addEventListener('submit', sendDirect);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopMailPoll();
    else { syncPolling(); if (state.authenticated && state.configured) fetchCounter(false); }
  });
  loadInitial();
})();
