(() => {
  'use strict';
  const app = document.getElementById('adriagroup-app');
  if (!app) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const state = {
    authenticated: false, configured: null, csrf: '', countries: [], country: '',
    admins: [], moderators: [], settings: {}, mail: null, campaigns: [],
    storage: 'files', sourceError: '', pendingDelete: null, campaignPreview: null,
    directPreview: null, mailTimer: null, settingsRevision: null, countryLoading: false
  };
  const panels = ['management', 'mail', 'campaigns'];
  const loading = $('#loading-state');
  const loginPanel = $('#login-panel');
  const workspace = $('#workspace');
  const globalMessage = $('#global-message');
  const toastRegion = $('#toast-region');
  let initialSequence = 0;
  let countrySequence = 0;
  let previewSequence = 0;
  const text = value => value == null ? '' : String(value);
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
      if (!button.dataset.originalLabel) button.dataset.originalLabel = button.textContent;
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
    const country = options.country === undefined ? state.country : options.country;
    const headers = { Accept: 'application/json' };
    const init = { method, headers, credentials: 'same-origin' };
    if (method !== 'GET') {
      headers['Content-Type'] = 'application/json';
      if (state.csrf) headers['X-CSRF-Token'] = state.csrf;
      init.body = JSON.stringify(data || {});
    }
    const response = await fetch(controllerURL(action, country), init);
    let result;
    try { result = await response.json(); }
    catch (_) { throw new Error(`A szerver nem JSON-választ adott (${response.status}).`); }
    if (!response.ok || result?.ok === false) throw new Error(result?.error || `A kérés sikertelen (${response.status}).`);
    return result;
  }
  const formObject = form => Object.fromEntries(new FormData(form).entries());
  const countryInfo = () => state.countries.find(item => item.code === state.country) || null;
  const isLive = value => value === true || value === 1 || value === '1' || value === 'true';

  function showSourceError(error) {
    state.sourceError = text(error);
    const notice = $('#source-warning');
    notice.classList.toggle('is-hidden', !state.sourceError);
    $('#source-error-text').textContent = `${state.sourceError} A hiba a fiókforrást érinti; beállítások és levelezés ettől függetlenül használható.`;
  }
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
    $('#country-live-status').textContent = selected ? (isLive(selected.live) ? 'ÉLES PIAC' : 'NEM ÉLES') : '';
    $('#storage-mode').textContent = state.storage === 'files' ? 'Védett fájltárolás · aktív' : `Védett tárolás · ${state.storage}`;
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
      const identity = element('div', 'person-identity');
      identity.append(element('div', 'person-email', person.email || person.login_name || 'E-mail-cím nincs megadva'));
      if (person.name) identity.append(element('div', 'person-meta', person.name));
      const meta = [person.country_code, person.active === false ? 'INAKTÍV' : 'AKTÍV'].filter(Boolean).join(' · ');
      identity.append(element('div', 'person-meta', meta || (kind === 'admin' ? 'ADMINISZTRÁTOR' : 'MODERÁTOR')));
      if (kind === 'moderator') {
        const permissions = Array.isArray(person.permissions) ? person.permissions.join(', ') : person.permissions;
        if (permissions) identity.append(element('div', 'person-permissions', `Jogosultságok: ${permissions}`));
      }

      const emailForm = element('form', 'person-identity-form');
      emailForm.dataset.emailRole = kind;
      emailForm.dataset.emailId = text(person.id);
      const label = element('label', '', 'KAPCSOLATI E-MAIL');
      const emailInput = element('input');
      emailInput.type = 'email';
      emailInput.name = 'email';
      emailInput.autocomplete = 'email';
      emailInput.value = text(person.email);
      emailInput.maxLength = 254;
      emailInput.setAttribute('aria-label', `${person.name || person.login_name || kind} kapcsolati e-mail-címe`);
      const save = element('button', 'button button-subtle', 'E-mail mentése');
      save.type = 'submit';
      save.disabled = state.configured !== true || Boolean(state.sourceError) || state.countryLoading;
      const status = element('span', 'email-save-status');
      status.setAttribute('aria-live', 'polite');
      emailForm.append(label, emailInput, save, status);
      identity.append(emailForm);

      const remove = element('button', 'text-action', 'Törlés');
      remove.type = 'button';
      remove.dataset.deleteRole = kind;
      remove.dataset.deleteId = text(person.id);
      remove.dataset.deleteConfirmation = text(person.confirmation || person.email || person.login_name);
      remove.dataset.deleteName = text(person.name || person.login_name || person.email || 'Fiók');
      remove.disabled = state.configured !== true || Boolean(state.sourceError) || state.countryLoading;
      remove.setAttribute('aria-label', `${person.name || person.email || person.login_name || 'Fiók'} törlése`);
      row.append(identity, remove);
      root.append(row);
    }
  }
  const settingKeys = ['imap_host', 'imap_port', 'imap_user', 'smtp_host', 'smtp_port', 'smtp_user', 'from_email', 'phone', 'messenger_url', 'tiktok_url', 'legal_disclaimer'];
  function renderSettings() {
    const form = $('#settings-form');
    const settings = state.settings || {};
    for (const key of settingKeys) {
      const input = form.elements.namedItem(key);
      if (input) input.value = text(settings[key]);
    }
    $('#imap_password').value = '';
    $('#smtp_password').value = '';
    $('#imap_password').placeholder = settings.has_imap_password ? 'Mentett jelszó · üresen hagyva változatlan' : 'Nincs mentett jelszó';
    $('#smtp_password').placeholder = settings.has_smtp_password ? 'Mentett jelszó · üresen hagyva változatlan' : 'Nincs mentett jelszó';
  }
  function renderMail(mail = state.mail) {
    if (!mail || mail.count == null) {
      $('#mail-count').textContent = '—';
      $('#mail-status').textContent = mail?.status ? text(mail.status) : 'A számláló adatai nem érhetők el.';
      $('#mail-checked').textContent = mail?.checked_at ? text(mail.checked_at) : 'Nincs adat';
      return;
    }
    $('#mail-count').textContent = text(mail.count);
    $('#mail-status').textContent = mail.status ? text(mail.status) : 'Állapot nem érhető el';
    $('#mail-checked').textContent = mail.checked_at ? text(mail.checked_at) : 'Még nem ellenőrizve';
  }
  function renderCampaigns() {
    const root = $('#campaign-records');
    root.replaceChildren();
    if (!state.campaigns.length) {
      root.append(element('p', 'empty-note', 'Ehhez az országhoz még nincs rögzített kampány.'));
      return;
    }
    state.campaigns.forEach(campaign => {
      const row = element('article', 'campaign-record-row');
      const details = element('div', 'campaign-record-details');
      details.append(element('div', 'campaign-record-title', campaign.subject || `Kampány ${campaign.id}`));
      details.append(element('div', 'campaign-record-meta', `Azonosító: ${text(campaign.id)} · Ország: ${text(campaign.country || state.country)}`));
      details.append(element('div', 'campaign-record-meta', `Kézbesítve: ${text(campaign.sent ?? 0)} · Sikertelen: ${text(campaign.failed ?? 0)} · Összesen: ${text(campaign.total ?? 0)}`));
      details.append(element('span', 'campaign-record-status', `Állapot: ${text(campaign.status || 'ismeretlen')}`));
      row.append(details);
      const status = text(campaign.status).toLowerCase();
      const progressed = Number(campaign.sent || 0) + Number(campaign.failed || 0);
      const total = Number(campaign.total);
      const unfinished = Number.isFinite(total) && total > progressed;
      const continues = unfinished || ['queued', 'pending', 'processing', 'running', 'partial', 'folyamatban', 'sorban'].includes(status);
      if (continues) {
        const button = element('button', 'button button-subtle', 'Következő csomag folytatása');
        button.type = 'button';
        button.dataset.processCampaign = text(campaign.id);
        button.disabled = state.configured !== true || state.countryLoading;
        row.append(button);
      }
      root.append(row);
    });
  }
  function renderAll() {
    if (!state.authenticated) return;
    renderCountries();
    renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
    renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
    renderSettings();
    renderMail();
    renderCampaigns();
    for (const control of document.querySelectorAll('#settings-form input,#settings-form textarea,#settings-form select,#settings-form button,#direct-form input,#direct-form textarea,#direct-form select,#direct-form button,#refresh-mail')) {
      control.disabled = state.configured !== true || state.countryLoading;
    }
    for (const control of document.querySelectorAll('#campaign-form input,#campaign-form textarea,#campaign-form select,#campaign-form button')) {
      control.disabled = state.configured !== true || state.countryLoading;
    }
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
    if (state.authenticated && state.configured === true && state.country && !state.countryLoading && !document.hidden) {
      state.mailTimer = window.setInterval(() => fetchCounter(false), 30000);
    }
  }
  async function fetchCounter(showFeedback) {
    if (!state.authenticated || state.configured !== true || !state.country || state.countryLoading || document.hidden) return;
    const country = state.country;
    try {
      const result = await call('mail-counter', null, { method: 'GET', country });
      if (country !== state.country) return;
      state.mail = { count: result.count ?? null, status: result.status, checked_at: result.checked_at };
      renderMail();
      if (showFeedback) showToast('A postafiók állapota frissült.');
    } catch (error) {
      if (country !== state.country) return;
      $('#mail-status').textContent = `Nem sikerült frissíteni: ${error.message}`;
      if (showFeedback) showToast(error.message, true);
    }
  }
  function clearPreviews() {
    previewSequence += 1;
    state.campaignPreview = null;
    state.directPreview = null;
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
    const target = event.target;
    if (target.closest('#campaign-form') || target.closest('#direct-form')) clearPreviews();
  }
  async function fetchCampaignRecords(country) {
    if (!state.authenticated || state.countryLoading) return;
    try {
      const result = await call('campaigns', null, { method: 'GET', country });
      if (country !== state.country) return;
      state.campaigns = Array.isArray(result.campaigns) ? result.campaigns : (Array.isArray(result) ? result : []);
      renderCampaigns();
    } catch (error) {
      if (country !== state.country) return;
      state.campaigns = [];
      renderCampaigns();
      const root = $('#campaign-records');
      root.prepend(element('p', 'form-message is-error', `A kampánynapló nem tölthető be: ${error.message}`));
    }
  }
  async function loadInitial() {
    const sequence = ++initialSequence;
    try {
      const response = await fetch(controllerURL('', ''), { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
      const data = await response.json();
      if (!response.ok || data?.ok === false) throw new Error(data?.error || `A betöltés sikertelen (${response.status}).`);
      if (sequence !== initialSequence) return;
      state.authenticated = data.authenticated === true;
      state.configured = data.configured === true;
      state.csrf = text(data.csrf);
      state.countries = Array.isArray(data.countries) ? data.countries : [];
      state.country = text(data.country || state.countries[0]?.code);
      state.storage = text(data.storage || 'files');
      showSourceError(data.source_error || '');
      state.admins = state.sourceError ? [] : (Array.isArray(data.admins) ? data.admins : []);
      state.moderators = state.sourceError ? [] : (Array.isArray(data.moderators) ? data.moderators : []);
      state.settings = data.settings || {};
      state.mail = data.mail || null;
      state.campaigns = Array.isArray(data.campaigns) ? data.campaigns : [];
      state.settingsRevision = data.settings_revision ?? null;
      loading.classList.add('is-hidden');
      $('#migration-notice').classList.toggle('is-hidden', state.configured);
      showAuthenticated();
      if (state.authenticated && state.country) fetchCampaignRecords(state.country);
    } catch (error) {
      loading.replaceChildren(element('span', '', `A vezérlőpult nem tölthető be: ${error.message}`));
      const retry = element('button', 'button button-outline', 'Újrapróbálás');
      retry.type = 'button';
      retry.addEventListener('click', loadInitial);
      loading.append(retry);
      loading.classList.remove('is-hidden');
    }
  }
  function showAuthenticated() {
    loginPanel.classList.toggle('is-hidden', state.authenticated);
    workspace.classList.toggle('is-hidden', !state.authenticated);
    $('#logout-button').classList.toggle('is-hidden', !state.authenticated);
    if (!state.authenticated) {
      stopMailPoll();
      return;
    }
    renderAll();
    syncPolling();
  }
  async function submitLogin(event) {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    setBusy(button, true, 'Belépés…');
    $('#login-message').classList.add('is-hidden');
    try {
      const result = await call('login', formObject(event.currentTarget), { country: '' });
      state.csrf = text(result.csrf || state.csrf);
      await loadInitial();
      if (!state.authenticated) throw new Error('A bejelentkezés nem igazolható. Ellenőrizd a jelszót.');
      event.currentTarget.reset();
      showToast('Sikeres belépés.');
    } catch (error) {
      $('#login-message').textContent = error.message;
      $('#login-message').classList.remove('is-hidden');
      $('#login-message').classList.add('is-error');
    } finally { setBusy(button, false); }
  }
  async function logout() {
    const button = $('#logout-button');
    countrySequence += 1;
    state.countryLoading = false;
    stopMailPoll();
    clearPreviews();
    setBusy(button, true, 'Kilépés…');
    try {
      await call('logout', {});
      state.authenticated = false;
      state.csrf = '';
      state.country = '';
      state.campaignPreview = null;
      state.directPreview = null;
      clearPreviews();
      showAuthenticated();
      setMessage('');
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy(button, false);
      if (state.authenticated) syncPolling();
    }
  }
  function hasUnsavedSettings() {
    const form = $('#settings-form');
    if (!form) return false;
    const entries = new FormData(form);
    return settingKeys.some(key => text(entries.get(key)) !== text(state.settings?.[key])) ||
      Boolean(entries.get('imap_password')) || Boolean(entries.get('smtp_password'));
  }
  function hasUnsavedWork() {
    const campaign = formObject($('#campaign-form'));
    const direct = formObject($('#direct-form'));
    return hasUnsavedSettings() || Boolean(campaign.subject || campaign.body || direct.to || direct.subject || direct.body);
  }
  async function selectCountry(code) {
    if (!state.authenticated || !code || code === state.country) return;
    if (hasUnsavedWork() && !window.confirm('Nem mentett beállítás vagy levélszöveg van a képernyőn. Országváltáskor ez a munka elveszhet. Folytatod?')) return;
    const sequence = ++countrySequence;
    state.countryLoading = true;
    stopMailPoll();
    clearPreviews();
    setMessage('');
    renderAll();
    try {
      const result = await call('', null, { method: 'GET', country: code });
      if (sequence !== countrySequence) return;
      state.country = text(result.country || code);
      state.countryLoading = false;
      state.configured = result.configured === true;
      showSourceError(result.source_error || '');
      state.admins = state.sourceError ? [] : (Array.isArray(result.admins) ? result.admins : []);
      state.moderators = state.sourceError ? [] : (Array.isArray(result.moderators) ? result.moderators : []);
      state.settings = result.settings || {};
      state.mail = result.mail || null;
      state.campaigns = Array.isArray(result.campaigns) ? result.campaigns : [];
      state.settingsRevision = result.settings_revision ?? null;
      $('#migration-notice').classList.toggle('is-hidden', state.configured);
      renderAll();
      syncPolling();
      fetchCampaignRecords(code);
    } catch (error) {
      if (sequence !== countrySequence) return;
      state.countryLoading = false;
      renderAll();
      syncPolling();
      showToast(`Az ország adatai nem tölthetők be: ${error.message}`, true);
    }
  }
  async function saveSettings(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    if (!state.authenticated || state.configured !== true || state.countryLoading || button.disabled) return;
    const country = state.country;
    const values = formObject(form);
    const payload = {
      country,
      settings: Object.fromEntries(settingKeys.map(key => [key, values[key] || ''])),
      imap_password: values.imap_password || '',
      smtp_password: values.smtp_password || ''
    };
    if (state.settingsRevision !== null && state.settingsRevision !== undefined) {
      payload.settings_revision = state.settingsRevision;
    }
    setBusy(button, true, 'Mentés…');
    try {
      const result = await call('save-settings', payload, { country });
      if (country !== state.country) return;
      state.settings = result.settings || {
        ...state.settings, ...payload.settings,
        has_imap_password: Boolean(values.imap_password) || state.settings.has_imap_password,
        has_smtp_password: Boolean(values.smtp_password) || state.settings.has_smtp_password
      };
      state.settingsRevision = result.settings_revision ?? state.settingsRevision;
      clearPreviews();
      $('#imap_password').value = '';
      $('#smtp_password').value = '';
      renderSettings();
      setMessage(result.message || 'A beállítások mentése sikerült.', false);
    } catch (error) {
      if (country === state.country) setMessage(`Mentési hiba: ${error.message} A beírt értékek megmaradtak.`, true);
    } finally { setBusy(button, false); }
  }
  function openDelete(role, id, confirmation, name) {
    state.pendingDelete = { role, id, confirmation };
    $('#delete-title').textContent = `Fiók törlése · ${name}`;
    $('#delete-email').textContent = confirmation;
    $('#delete-confirmation').value = '';
    $('#confirm-delete').disabled = !confirmation;
    $('#delete-dialog').showModal();
  }
  async function confirmDelete() {
    const item = state.pendingDelete;
    if (!state.authenticated || state.configured !== true || !item || state.countryLoading || state.sourceError || !item.confirmation || $('#delete-confirmation').value !== item.confirmation) return;
    const button = $('#confirm-delete');
    const country = state.country;
    setBusy(button, true, 'Törlés…');
    try {
      const result = await call('delete-account', { country, role: item.role, id: item.id, confirmation: item.confirmation }, { country });
      if (country !== state.country) return;
      $('#delete-dialog').close();
      state.pendingDelete = null;
      if (Array.isArray(result.admins) && Array.isArray(result.moderators)) {
        state.admins = result.admins;
        state.moderators = result.moderators;
      } else {
        const refreshed = await call('', null, { method: 'GET', country });
        if (country !== state.country) return;
        showSourceError(refreshed.source_error || '');
        state.admins = state.sourceError ? [] : (Array.isArray(refreshed.admins) ? refreshed.admins : []);
        state.moderators = state.sourceError ? [] : (Array.isArray(refreshed.moderators) ? refreshed.moderators : []);
      }
      renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
      renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
      showToast('A kiválasztott országos fiók törölve. A tartalom és a postafiók nem változott.');
    } catch (error) { showToast(`A törlés nem sikerült: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  async function saveAccountEmail(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const status = $('.email-save-status', form);
    if (!state.authenticated || state.configured !== true || !form.reportValidity() || button.disabled || state.countryLoading || state.sourceError) return;
    const country = state.country;
    const role = form.dataset.emailRole;
    const id = form.dataset.emailId;
    const email = form.elements.namedItem('email').value.trim();
    setBusy(button, true, 'Mentés…');
    status.textContent = '';
    try {
      const result = await call('save-account-email', { country, role, id, email }, { country });
      if (country !== state.country) return;
      state.admins = Array.isArray(result.admins) ? result.admins : state.admins;
      state.moderators = Array.isArray(result.moderators) ? result.moderators : state.moderators;
      renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
      renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
      showToast('A fiók kapcsolati e-mail-címe mentve.');
    } catch (error) {
      if (country === state.country) status.textContent = `Mentési hiba: ${error.message}`;
    } finally { setBusy(button, false); }
  }
  async function previewEmail(country, subject, body, to) {
    const result = await call('preview-email', { country, subject, body, to: to || '' }, { country });
    if (typeof result.html !== 'string' || !result.preview_token) throw new Error('A szerver nem adott érvényes HTML-előnézetet és előnézeti tokent.');
    return { html: result.html, previewToken: result.preview_token };
  }
  async function previewCampaign() {
    const form = $('#campaign-form');
    if (!state.authenticated || state.configured !== true || state.countryLoading || !form.reportValidity()) return;
    const button = $('#preview-campaign');
    const values = formObject(form);
    const country = state.country;
    const sequence = ++previewSequence;
    setBusy(button, true, 'Címzettek ellenőrzése…');
    $('#recipient-message').textContent = 'A szerver ellenőrzi a beleegyezéssel rendelkező címzetteket…';
    $('#campaign-preview-wrap').classList.add('is-hidden');
    $('#campaign-confirm-wrap').classList.add('is-hidden');
    $('#send-campaign').disabled = true;
    try {
      const [audience, previewToken] = await Promise.all([
        call('preview-campaign', { country, purpose: values.purpose, subject: values.subject, body: values.body }, { country }),
        previewEmail(country, values.subject, values.body, '')
      ]);
      if (sequence !== previewSequence || country !== state.country) return;
      $('#campaign-preview-frame').srcdoc = previewToken.html;
      $('#campaign-preview-wrap').classList.remove('is-hidden');
      const liveMarket = isLive(countryInfo()?.live);
      const audienceReady = audience.ready === true && !audience.error &&
        audience.count != null && Number.isFinite(Number(audience.count)) &&
        Number(audience.count) >= 0 && Boolean(audience.audience_token) && liveMarket;
      state.campaignPreview = {
        purpose: values.purpose, subject: values.subject, body: values.body,
        count: audience.count, ready: audienceReady,
        audienceToken: audience.audience_token, previewToken: previewToken.previewToken,
        liveMarket
      };
      if (!state.campaignPreview.ready) {
        $('#recipient-count').textContent = '—';
        $('#recipient-message').textContent = text(audience.error || (!state.campaignPreview.liveMarket ? 'A kiválasztott piac nem éles; kampányküldés nem engedélyezett.' : 'A valós, hozzájáruláson alapuló címzettlista nem áll készen. Küldés nem engedélyezett.'));
        return;
      }
      $('#recipient-count').textContent = text(audience.count);
      $('#recipient-message').textContent = `${text(audience.count)} címzett · valós közönség ellenőrizve`;
      $('#campaign-confirm-wrap').classList.remove('is-hidden');
      if (Number(audience.count) === 0) $('#recipient-message').textContent = 'A jóváhagyott címzettlista jelenleg üres. Küldés nem indítható.';
      showToast('A címzett- és levél-előnézet elkészült.');
    } catch (error) {
      if (sequence !== previewSequence || country !== state.country) return;
      state.campaignPreview = null;
      $('#recipient-count').textContent = '—';
      $('#recipient-message').textContent = `Az előnézet nem érhető el: ${error.message}`;
      $('#campaign-preview-wrap').classList.add('is-hidden');
      showToast(error.message, true);
    } finally { setBusy(button, false); }
  }
  function canSendCampaign() {
    return Boolean(state.authenticated && !state.countryLoading && state.configured === true && state.campaignPreview?.ready &&
      state.campaignPreview.audienceToken && state.campaignPreview.previewToken &&
      state.campaignPreview.liveMarket &&
      Number(state.campaignPreview.count) > 0 && $('#campaign-confirm').checked);
  }
  async function sendCampaign() {
    if (!canSendCampaign()) return;
    const button = $('#send-campaign');
    const country = state.country;
    const preview = state.campaignPreview;
    setBusy(button, true, 'Kampány létrehozása…');
    try {
      const result = await call('create-campaign', {
        country, purpose: preview.purpose, subject: preview.subject, body: preview.body,
        confirmed: true, audience_token: preview.audienceToken, preview_token: preview.previewToken
      }, { country });
      if (country !== state.country) return;
      showToast(result.message || `A kampány rögzítve (${text(result.id)}).`);
      clearPreviews();
      $('#campaign-form').reset();
      await fetchCampaignRecords(country);
    } catch (error) {
      if (country === state.country) showToast(`A kampány nem küldhető el: ${error.message}`, true);
    } finally { setBusy(button, false); button.disabled = !canSendCampaign(); }
  }
  async function previewDirect() {
    const form = $('#direct-form');
    if (!state.authenticated || state.configured !== true || state.countryLoading || !form.reportValidity()) return;
    const values = formObject(form);
    const button = $('#preview-direct');
    const country = state.country;
    const sequence = ++previewSequence;
    setBusy(button, true, 'Előnézet…');
    try {
      const previewToken = await previewEmail(country, values.subject, values.body, values.to);
      if (sequence !== previewSequence || country !== state.country) return;
      $('#direct-preview-frame').srcdoc = previewToken.html;
      $('#direct-preview-wrap').classList.remove('is-hidden');
      state.directPreview = { country, to: values.to, subject: values.subject, body: values.body, previewToken: previewToken.previewToken };
      $('#send-direct').disabled = false;
      showToast('A címzettnek szánt levél előnézete elkészült.');
    } catch (error) {
      if (country === state.country) showToast(`Az előnézet nem érhető el: ${error.message}`, true);
    } finally { setBusy(button, false); }
  }
  async function sendDirect(event) {
    event.preventDefault();
    const values = formObject(event.currentTarget);
    const preview = state.directPreview;
    if (!state.authenticated || state.configured !== true || state.countryLoading || !preview || preview.country !== state.country || preview.to !== values.to || preview.subject !== values.subject || preview.body !== values.body) return;
    const button = $('#send-direct');
    const country = state.country;
    setBusy(button, true, 'Küldés…');
    try {
      const result = await call('send-direct', {
        country, to: values.to, subject: values.subject, body: values.body, preview_token: preview.previewToken
      }, { country });
      if (country !== state.country) return;
      showToast(result.message || 'Az egyedi levél elküldve.');
      event.currentTarget.reset();
      state.directPreview = null;
      $('#direct-preview-wrap').classList.add('is-hidden');
    } catch (error) {
      if (country === state.country) showToast(`A levél küldése sikertelen: ${error.message}`, true);
    } finally { setBusy(button, false); button.disabled = !state.directPreview; }
  }
  async function processCampaign(id, button) {
    if (!state.authenticated || state.configured !== true || state.countryLoading) return;
    const country = state.country;
    setBusy(button, true, 'Csomag küldése…');
    try {
      const result = await call('process-campaign', { country, id }, { country });
      if (country !== state.country) return;
      if (Array.isArray(result.campaigns)) state.campaigns = result.campaigns;
      else await fetchCampaignRecords(country);
      renderCampaigns();
      showToast(result.message || 'A következő korlátozott küldési csomag feldolgozva.');
    } catch (error) {
      if (country === state.country) showToast(`A kampány folytatása sikertelen: ${error.message}`, true);
    } finally { setBusy(button, false); }
  }

  $('#login-form').addEventListener('submit', submitLogin);
  $('#logout-button').addEventListener('click', logout);
  $('#settings-form').addEventListener('submit', saveSettings);
  $('#settings-form').addEventListener('input', clearPreviews);
  $('#country-strip').addEventListener('click', event => {
    const button = event.target.closest('[data-country]');
    if (button) selectCountry(button.dataset.country);
  });
  $('.section-nav').addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (button) updateView(button.dataset.view);
  });
  app.addEventListener('submit', event => {
    const emailForm = event.target.closest('.person-identity-form');
    if (emailForm) saveAccountEmail(event);
  });
  app.addEventListener('input', event => {
    if (event.target.closest('.person-identity-form')) clearPreviews();
  });
  app.addEventListener('click', event => {
    const remove = event.target.closest('[data-delete-role]');
    if (remove && state.configured === true) openDelete(remove.dataset.deleteRole, remove.dataset.deleteId, remove.dataset.deleteConfirmation, remove.dataset.deleteName);
    const continueButton = event.target.closest('[data-process-campaign]');
    if (continueButton && state.configured === true) processCampaign(continueButton.dataset.processCampaign, continueButton);
  });
  $('#delete-confirmation').addEventListener('input', event => {
    $('#confirm-delete').disabled = !state.pendingDelete || event.target.value !== state.pendingDelete.confirmation;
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
    else { syncPolling(); if (state.authenticated && state.configured === true) fetchCounter(false); }
  });
  loadInitial();
})();
