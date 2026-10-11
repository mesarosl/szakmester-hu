(() => {
  'use strict';
  const app = document.getElementById('adriagroup-app');
  if (!app) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const state = {
    authenticated: false, configured: null, csrf: '', countries: [], country: '',
    admins: [], moderators: [], settings: {}, mail: null, campaigns: [], websites: [],
    permissionCatalog: [], messages: [], staffLimits: { admin: 5, moderator: 15 },
    storage: 'files', sourceError: '', pendingDelete: null, campaignPreview: null,
    directPreview: null, mailTimer: null, staffTimer: null, settingsRevision: null, countryLoading: false
  };
  const panels = ['management', 'mail', 'campaigns', 'billing', 'friends'];
  const loading = $('#loading-state');
  const loginPanel = $('#login-panel');
  const workspace = $('#workspace');
  const globalMessage = $('#global-message');
  const toastRegion = $('#toast-region');
  let initialSequence = 0;
  let countrySequence = 0;
  let staffSequence = 0;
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
  const hasStaffConnection = () => state.authenticated && state.configured === true &&
    !state.sourceError && isLive(countryInfo()?.live);

  function showSourceError(error) {
    state.sourceError = text(error);
    const notice = $('#source-warning');
    notice.classList.toggle('is-hidden', !state.sourceError);
    $('#source-error-text').textContent = `${state.sourceError} A hiba a fiókforrást érinti; beállítások és levelezés ettől függetlenül használható.`;
  }
  function renderBrandRail() {
    const rail = $('.brand-rail');
    if (!rail) return;
    const brands = new Map();
    for (const label of state.countries.length ? [] : ['SZAKMESTER', 'BERABER', 'MASTERBUN', 'MANITASPRO', 'MOJMAJSTOR']) {
      brands.set(label.toLocaleLowerCase(), { label, codes: [] });
    }
    for (const country of state.countries) {
      const brand = text(country.brand || country.code).trim();
      if (!brand) continue;
      const key = brand.toLocaleLowerCase();
      if (!brands.has(key)) brands.set(key, { label: brand, codes: [] });
      brands.get(key).codes.push(text(country.code));
    }
    rail.replaceChildren();
    for (const { label, codes } of brands.values()) {
      const item = element('span', codes.includes(state.country) ? 'is-selected-brand' : '', label);
      if (codes.length) item.dataset.countryCodes = codes.join(' ');
      rail.append(item);
    }
  }
  function renderCountries() {
    renderBrandRail();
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
    const select = $('#country-select');
    select.replaceChildren();
    for (const country of state.countries) {
      const option = element('option', '', `${country.label || country.code} · ${country.code}${isLive(country.live) ? '' : ' · nem éles'}`);
      option.value = text(country.code);
      option.selected = country.code === state.country;
      select.append(option);
    }
    const selected = countryInfo();
    $('#selected-country-label').textContent = selected ? `${selected.label || selected.brand} · ${selected.code}` : 'Nincs kiválasztott ország';
    $('#country-live-status').textContent = selected ? (isLive(selected.live) ? 'ÉLES PIAC' : 'NEM ÉLES') : '';
    $('#storage-mode').textContent = state.storage === 'files' ? 'Védett fájltárolás · aktív' : `Védett tárolás · ${state.storage}`;
    const countryForm = $('#country-form');
    if (selected && countryForm && !(countryForm.dataset.creating === selected.code)) {
      countryForm.elements.namedItem('country').value = selected.code;
      countryForm.elements.namedItem('code').value = selected.code;
      countryForm.elements.namedItem('code').readOnly = true;
      countryForm.elements.namedItem('label').value = text(selected.label || '');
      countryForm.elements.namedItem('brand').value = text(selected.brand || '');
    }
    renderMarketConnection();
  }
  function renderMarketConnection() {
    const selected = countryInfo();
    const connection = $('#market-connection');
    const nativeReady = hasStaffConnection();
    connection.classList.toggle('is-hidden', !selected || Boolean(nativeReady));
    connection.textContent = selected ? (isLive(selected.live)
      ? 'A piac éles, de a natív staff-kapcsolat vagy fiókforrás jelenleg nem érhető el. A fiókok itt nem kezelhetők; a meglévő postafiók- és kampánybeállítások megmaradnak.'
      : 'Ez az ország csak privát márkaregisterben szerepel. Natív staff-kapcsolat és élő piac még nincs; itt nem hozhatók létre operatív fiókok.') : '';
  }
  function renderPeople(list, kind, containerId, countId) {
    const root = document.getElementById(containerId);
    root.replaceChildren();
    const people = Array.isArray(list) ? list : [];
    document.getElementById(countId).textContent = String(people.length);
    const limit = state.staffLimits[kind] || (kind === 'admin' ? 5 : 15);
    const add = document.querySelector(`[data-new-role="${kind}"]`);
    if (add) {
      add.disabled = !hasStaffConnection() || state.countryLoading || people.length >= limit;
      add.title = people.length >= limit ? `Elérted a ${limit} fős keretet.` : '';
    }
    if (!people.length) {
      root.append(element('p', 'empty-note', kind === 'admin' ? 'Ehhez az országhoz nincs adminisztrátor megadva.' : 'Ehhez az országhoz nincs moderátor megadva.'));
      return;
    }
    for (const person of people) {
      const row = element('div', 'person-row');
      const identity = element('div', 'person-identity');
      identity.append(element('div', 'person-email', person.name || person.login_name || 'Névtelen fiók'));
      identity.append(element('div', 'person-meta', [person.login_name, person.email, isLive(person.active) ? 'AKTÍV' : 'INAKTÍV'].filter(Boolean).join(' · ')));
      const details = [person.nickname, person.phone, person.private_email].filter(Boolean).join(' · ');
      if (details) identity.append(element('div', 'person-meta', details));
      const permissions = Array.isArray(person.permissions) ? person.permissions : [];
      if (permissions.length) identity.append(element('div', 'person-permissions', `Jogosultságok: ${permissions.map(id => state.permissionCatalog.find(item => item.id === id)?.label || id).join(', ')}`));
      const social = element('div', 'person-social');
      for (const [key, label] of [['whatsapp','WhatsApp'],['viber','Viber'],['messenger_url','Messenger'],['facebook_url','Facebook'],['instagram_url','Instagram'],['tiktok_url','TikTok'],['linkedin_url','LinkedIn'],['social_url','Közösségi profil']]) {
        const raw = text(person[key]).trim();
        if (!raw) continue;
        try {
          const url = new URL(raw);
          if (url.protocol !== 'https:') continue;
          const link = element('a', '', label);
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          social.append(link);
        } catch (_) {}
      }
      if (social.childNodes.length) identity.append(social);
      const actions = element('div', 'person-actions');
      const edit = element('button', 'button button-subtle', 'Szerkesztés');
      edit.type = 'button'; edit.dataset.editAccount = text(person.id); edit.dataset.editRole = kind;
      const active = element('button', 'button button-subtle', isLive(person.active) ? 'Letiltás' : 'Újraengedélyezés');
      active.type = 'button'; active.dataset.toggleAccount = text(person.id); active.dataset.toggleRole = kind;
      active.dataset.active = isLive(person.active) ? 'true' : 'false';
      const remove = element('button', 'text-action', 'Törlés');
      remove.type = 'button'; remove.dataset.deleteRole = kind; remove.dataset.deleteId = text(person.id);
      remove.dataset.deleteConfirmation = text(person.confirmation || person.email || person.login_name);
      remove.dataset.deleteName = text(person.name || person.login_name || person.email || 'Fiók');
      for (const button of [edit, active, remove]) button.disabled = !hasStaffConnection() || state.countryLoading;
      actions.append(edit, active, remove);
      row.append(identity, actions);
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
  function renderPermissionOptions(selected = []) {
    const root = $('#permission-options');
    root.replaceChildren();
    const all = element('label', 'permission-option permission-all');
    const allInput = element('input');
    allInput.type = 'checkbox'; allInput.name = 'permissions'; allInput.value = 'all'; allInput.checked = selected.includes('all');
    all.append(allInput, element('span', '', 'Minden képesség'));
    root.append(all);
    const catalog = [...state.permissionCatalog];
    const known = new Set(catalog.map(item => text(item.id)));
    for (const id of selected) {
      if (id !== 'all' && !known.has(text(id))) catalog.push({ id, label: id });
    }
    for (const permission of catalog) {
      const label = element('label', 'permission-option');
      const input = element('input');
      input.type = 'checkbox'; input.name = 'permissions'; input.value = text(permission.id);
      input.checked = selected.includes(text(permission.id)) || allInput.checked;
      label.append(input, element('span', '', permission.label || permission.id));
      root.append(label);
    }
    for (const input of root.querySelectorAll('input[name="permissions"]:not([value="all"])')) {
      input.addEventListener('change', () => {
        const individual = [...root.querySelectorAll('input[name="permissions"]:not([value="all"])')];
        allInput.checked = individual.length > 0 && individual.every(item => item.checked);
      });
    }
    allInput.addEventListener('change', () => {
      for (const input of root.querySelectorAll('input[name="permissions"]:not([value="all"])')) input.checked = allInput.checked;
    });
  }
  function renderBossMessages() {
    const recipient = $('#message-recipient');
    const previous = recipient.value;
    recipient.replaceChildren();
    const staff = [
      ...state.admins.filter(person => isLive(person.active)).map(person => ({ ...person, roleLabel: 'Admin' })),
      ...state.moderators.filter(person => isLive(person.active)).map(person => ({ ...person, roleLabel: 'Moderátor' }))
    ];
    if (!staff.length) {
      const option = element('option', '', 'Nincs aktív fiók');
      option.value = ''; recipient.append(option);
    }
    staff.forEach(person => {
      const option = element('option', '', `${person.roleLabel} · ${person.name || person.login_name || 'Fiók'} · ${person.email || person.login_name || person.id}`);
      option.value = text(person.id);
      recipient.append(option);
    });
    if (previous && !staff.some(person => text(person.id) === previous)) {
      const preserved = element('option', '', `${previous} · korábban kiválasztott címzett`);
      preserved.value = previous;
      recipient.append(preserved);
    }
    if (previous) recipient.value = previous;
    const root = $('#boss-message-list');
    root.replaceChildren();
    if (!state.messages.length) {
      root.append(element('p', 'empty-note', 'Még nincs belső üzenet ebben az országban.'));
      return;
    }
    [...state.messages].reverse().forEach(message => {
      const row = element('article', 'boss-message-row');
      const recipientName = state.admins.find(person => text(person.id) === text(message.recipient_id));
      row.append(element('strong', '', message.subject || 'Üzenet tárgy nélkül'));
      row.append(element('p', '', message.body || ''));
      row.append(element('small', '', `${recipientName?.name || recipientName?.login_name || `Fiók ${message.recipient_id}`} · ${message.sent_at || 'Küldve'} · ${message.read_at ? `Olvasva: ${message.read_at}` : 'Még nem olvasta'}`));
      root.append(row);
    });
  }
  function applyTeamResponse(result) {
    if (Array.isArray(result.admins)) state.admins = result.admins;
    if (Array.isArray(result.moderators)) state.moderators = result.moderators;
    if (Array.isArray(result.permission_catalog)) state.permissionCatalog = result.permission_catalog;
    if (Array.isArray(result.messages)) state.messages = result.messages;
    renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
    renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
    renderBossMessages();
    $('#boss-message-form').querySelector('button[type="submit"]').disabled = !hasStaffConnection() || state.countryLoading || ![...state.admins, ...state.moderators].some(person => isLive(person.active));
  }
  function openAccount(role, person = null) {
    if (!hasStaffConnection() || state.countryLoading) return;
    const form = $('#account-form');
    form.reset();
    $('#account-message').classList.add('is-hidden');
    $('#account-title').textContent = person ? 'Fiók szerkesztése' : role === 'admin' ? 'Főadmin létrehozása' : 'Moderátor létrehozása';
    $('#account-country-caption').textContent = `${countryInfo()?.label || state.country} · ${state.country}`;
    if (person) {
      for (const key of ['id','revision','role','login_name','name','email','private_email','private_name','nickname','birthday','phone','phone_secondary','whatsapp','viber','messenger_url','facebook_url','instagram_url','tiktok_url','linkedin_url','social_url']) {
        const field = form.elements.namedItem(key);
        if (field) field.value = text(person[key]);
      }
      form.elements.namedItem('active').checked = isLive(person.active);
    } else {
      form.elements.namedItem('role').value = role;
      form.elements.namedItem('id').value = '';
      form.elements.namedItem('revision').value = '';
      form.elements.namedItem('active').checked = true;
    }
    const password = $('#account-password');
    password.value = '';
    password.required = !person;
    password.placeholder = person ? 'Üresen hagyva változatlan' : 'Legalább 12 karakter';
    $('#password-note').textContent = person ? 'Jelszócsere opcionális · üresen hagyva változatlan' : 'Létrehozáskor kötelező · legalább 12 karakter';
    renderPermissionOptions(Array.isArray(person?.permissions) ? person.permissions : []);
    $('#account-dialog').showModal();
  }
  async function saveAccount(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || !hasStaffConnection() || state.countryLoading) return;
    const values = formObject(form);
    const account = {};
    for (const key of ['role','login_name','name','email','private_email','private_name','nickname','birthday','phone','phone_secondary','whatsapp','viber','messenger_url','facebook_url','instagram_url','tiktok_url','linkedin_url','social_url']) {
      account[key] = text(values[key]).trim();
    }
    account.active = form.elements.namedItem('active').checked;
    const selectedPermissions = [...form.querySelectorAll('input[name="permissions"]:checked')].map(input => input.value);
    account.permissions = selectedPermissions.includes('all') ? ['all'] : selectedPermissions;
    for (const key of ['whatsapp','viber','messenger_url','facebook_url','instagram_url','tiktok_url','linkedin_url','social_url']) {
      const value = account[key];
      if (!value) continue;
      try { if (new URL(value).protocol !== 'https:') throw new Error(); }
      catch (_) {
        $('#account-message').textContent = 'A közösségi hivatkozások kizárólag érvényes HTTPS-címek lehetnek.';
        $('#account-message').classList.remove('is-hidden');
        return;
      }
    }
    const payload = { country: state.country, id: values.id || null, revision: values.revision || null, account };
    if (values.password) payload.password = values.password;
    const button = form.querySelector('button[type="submit"]');
    const country = state.country;
    setBusy(button, true, 'Mentés…');
    try {
      const result = await call('save-account', payload, { country });
      if (country !== state.country) return;
      applyTeamResponse(result);
      $('#account-dialog').close();
      showToast('A fiókprofil és a jogosultságok mentése sikerült.');
    } catch (error) {
      $('#account-message').textContent = `Mentési hiba: ${error.message}`;
      $('#account-message').classList.remove('is-hidden');
    } finally { setBusy(button, false); }
  }
  async function toggleAccount(button) {
    if (!hasStaffConnection() || state.countryLoading) return;
    const active = button.dataset.active === 'true';
    const name = button.closest('.person-row')?.querySelector('.person-email')?.textContent || 'a fiók';
    if (!window.confirm(`${active ? 'Letiltod' : 'Újraengedélyezed'} ${name} hozzáférését?`)) return;
    const country = state.country;
    const list = button.dataset.toggleRole === 'admin' ? state.admins : state.moderators;
    const person = list.find(item => text(item.id) === button.dataset.toggleAccount);
    if (!person) return;
    setBusy(button, true, active ? 'Letiltás…' : 'Engedélyezés…');
    try {
      const result = await call('set-account-active', {
        country, role: button.dataset.toggleRole, id: button.dataset.toggleAccount,
        active: !active, revision: person.revision
      }, { country });
      if (country !== state.country) return;
      applyTeamResponse(result);
      showToast(active ? 'A fiók letiltva.' : 'A fiók újra engedélyezve.');
    } catch (error) { if (country === state.country) showToast(`A fiók állapota nem módosult: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  async function saveCountry(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || state.countryLoading || !state.authenticated) return;
    const values = formObject(form);
    const code = values.code.trim().toLowerCase();
    const selectedBefore = state.country;
    const country = selectedBefore;
    const button = form.querySelector('button[type="submit"]');
    setBusy(button, true, 'Mentés…');
    try {
      const result = await call('save-country', {
        country, code, label: values.label.trim(), brand: values.brand.trim()
      }, { country: selectedBefore });
      if (selectedBefore !== state.country || !state.authenticated) return;
      if (Array.isArray(result.countries)) state.countries = result.countries;
      delete form.dataset.creating;
      const targetCountry = result.country ? text(typeof result.country === 'object' ? result.country.code : result.country) : code;
      renderCountries();
      $('#country-form').closest('details').open = false;
      showToast('Az ország mentve. Már választható; a Weboldal hozzáadása gombbal további oldalakat rendelhetsz hozzá.');
      if (targetCountry !== selectedBefore) await selectCountry(targetCountry);
    } catch (error) { showToast(`Az országbeállítás nem menthető: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  function resetSiteForm() {
    const form = $('#site-form');
    if (!form) return;
    form.reset();
    form.dataset.country = state.country;
    $('#site-notice').textContent = `${countryInfo()?.label || state.country}: új weboldal menthető.`;
  }
  function renderWebsites() {
    const root = $('#sites-list');
    if (!root) return;
    root.replaceChildren();
    if (!state.authenticated) return;
    if ($('#site-form').dataset.country !== state.country) resetSiteForm();
    const websites = state.websites.filter(site => site.country === state.country);
    if (!websites.length) root.append(element('p', 'field-note', 'Ebben az országban még nincs külön felvett weboldal. A meglévő országos admin és moderátorai ettől változatlanul működnek.'));
    for (const site of websites) {
      const card = element('article', 'data-panel');
      card.style.overflowWrap = 'anywhere';
      card.append(element('strong', '', site.name), element('p', '', site.url));
      card.append(element('p', 'field-note', 'Mentett weboldal · a külön admin-/moderátorkapcsolat még nincs aktiválva.'));
      for (const [url, label] of [[site.url, 'Weboldal megnyitása'], [site.admin_url, 'Adminfelület megnyitása']]) {
        if (!url) continue;
        try {
          if (new URL(url).protocol !== 'https:') continue;
          const link = element('a', 'button button-outline', label);
          link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
          card.append(link);
        } catch (_) { /* Invalid persisted links are never made clickable. */ }
      }
      const edit = element('button', 'button button-outline', 'Weboldal szerkesztése');
      edit.type = 'button';
      edit.disabled = state.countryLoading;
      edit.addEventListener('click', () => {
        if (state.countryLoading || !state.authenticated || site.country !== state.country) return;
        const form = $('#site-form');
        for (const key of ['id', 'revision', 'name', 'url', 'admin_url']) form.elements.namedItem(key).value = text(site[key]);
        form.dataset.country = state.country;
        $('#site-notice').textContent = `Szerkesztés: ${site.name}`;
        form.elements.namedItem('name').focus();
      });
      card.append(edit); root.append(card);
    }
  }
  async function refreshWebsites() {
    const country = state.country, csrf = state.csrf;
    if (!state.authenticated || state.countryLoading) return;
    const button = $('#refresh-sites'); setBusy(button, true);
    try {
      const result = await call('list-sites', null, { method: 'GET', country });
      if (country !== state.country || csrf !== state.csrf || !state.authenticated) return;
      state.websites = Array.isArray(result.websites) ? result.websites : [];
      renderWebsites();
      showToast('A weboldallista frissült. A kitöltött űrlapot megőriztük.');
    } catch (error) { if (country === state.country) showToast(error.message, true); }
    finally { setBusy(button, false); }
  }
  async function saveWebsite(event) {
    event.preventDefault();
    const form = event.currentTarget, country = state.country, csrf = state.csrf;
    if (!state.authenticated || state.countryLoading || form.dataset.country !== country || !form.reportValidity()) return;
    const button = form.querySelector('button[type="submit"]'); setBusy(button, true, 'Mentés…');
    try {
      const result = await call('save-site', { country, ...formObject(form) }, { country });
      if (country !== state.country || csrf !== state.csrf || !state.authenticated) return;
      state.websites = Array.isArray(result.websites) ? result.websites : [];
      resetSiteForm(); renderWebsites();
      showToast('A weboldal mentve, az ország listájában megjelent. A meglévő moderátorjogok nem változtak.');
    } catch (error) { if (country === state.country) showToast(`A weboldal nem menthető: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  async function sendBossMessage(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || !hasStaffConnection() || state.countryLoading) return;
    const country = state.country;
    const button = form.querySelector('button[type="submit"]');
    const values = formObject(form);
    setBusy(button, true, 'Küldés…');
    try {
      const result = await call('boss-message', {
        country, recipient_id: values.recipient_id, subject: values.subject.trim(), body: values.body.trim()
      }, { country });
      if (country !== state.country) return;
      applyTeamResponse(result);
      form.reset();
      showToast('A belső Boss-üzenet elküldve.');
    } catch (error) { if (country === state.country) showToast(`Az üzenet nem küldhető el: ${error.message}`, true); }
    finally { setBusy(button, false); }
  }
  function renderAll() {
    if (!state.authenticated) return;
    renderCountries();
    renderWebsites();
    renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
    renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
    renderSettings();
    renderMail();
    renderCampaigns();
    renderBossMessages();
    $('#boss-message-form').querySelector('button[type="submit"]').disabled = !hasStaffConnection() || state.countryLoading || ![...state.admins, ...state.moderators].some(person => isLive(person.active));
    $('#country-select').disabled = state.countryLoading;
    for (const control of $('#country-form').elements) control.disabled = state.countryLoading;
    $('#new-country').disabled = state.countryLoading;
    if ($('#new-site')) $('#new-site').disabled = state.countryLoading;
    for (const control of $('#site-form')?.elements || []) control.disabled = state.countryLoading;
    for (const control of document.querySelectorAll('#settings-form input,#settings-form textarea,#settings-form select,#settings-form button,#direct-form input,#direct-form textarea,#direct-form select,#direct-form button,#refresh-mail')) {
      control.disabled = state.configured !== true || state.countryLoading;
    }
    for (const control of document.querySelectorAll('#campaign-form input,#campaign-form textarea,#campaign-form select,#campaign-form button')) {
      control.disabled = state.configured !== true || state.countryLoading;
    }
    for (const add of document.querySelectorAll('[data-new-role]')) {
      const list = add.dataset.newRole === 'admin' ? state.admins : state.moderators;
      const limit = state.staffLimits[add.dataset.newRole] || (add.dataset.newRole === 'admin' ? 5 : 15);
      add.disabled = !hasStaffConnection() || state.countryLoading || list.length >= limit;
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
  function stopStaffPoll() {
    if (state.staffTimer) window.clearInterval(state.staffTimer);
    state.staffTimer = null;
    staffSequence += 1;
  }
  function syncPolling() {
    stopMailPoll();
    stopStaffPoll();
    if (!state.authenticated || state.configured !== true || !state.country || state.countryLoading || document.hidden) return;
    state.mailTimer = window.setInterval(() => fetchCounter(false), 30000);
    if (hasStaffConnection()) state.staffTimer = window.setInterval(fetchStaffState, 30000);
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
  async function fetchStaffState() {
    if (!hasStaffConnection() || !state.country || state.countryLoading || document.hidden) return;
    const country = state.country;
    const csrf = state.csrf;
    const sequence = ++staffSequence;
    try {
      const result = await call('staff-state', null, { method: 'GET', country });
      if (sequence !== staffSequence || country !== state.country || csrf !== state.csrf ||
          !state.authenticated || state.countryLoading) return;
      if (Object.prototype.hasOwnProperty.call(result, 'source_error')) showSourceError(result.source_error || '');
      if (state.sourceError) {
        state.admins = [];
        state.moderators = [];
      } else {
        if (Array.isArray(result.admins)) state.admins = result.admins;
        if (Array.isArray(result.moderators)) state.moderators = result.moderators;
      }
      if (Array.isArray(result.permission_catalog)) state.permissionCatalog = result.permission_catalog;
      if (result.staff_limits) state.staffLimits = result.staff_limits;
      if (Array.isArray(result.messages)) state.messages = result.messages;
      renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
      renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
      renderBossMessages();
      $('#boss-message-form').querySelector('button[type="submit"]').disabled =
        !hasStaffConnection() || state.countryLoading ||
        ![...state.admins, ...state.moderators].some(person => isLive(person.active));
      renderMarketConnection();
    } catch (_) {
      // Periodic status refresh is intentionally quiet; the last good roster remains visible.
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
      state.websites = Array.isArray(data.websites) ? data.websites : [];
      renderBrandRail();
      state.country = text(data.country || state.countries[0]?.code);
      state.storage = text(data.storage || 'files');
      showSourceError(data.source_error || '');
      state.admins = state.sourceError ? [] : (Array.isArray(data.admins) ? data.admins : []);
      state.moderators = state.sourceError ? [] : (Array.isArray(data.moderators) ? data.moderators : []);
      state.permissionCatalog = Array.isArray(data.permission_catalog) ? data.permission_catalog : [];
      state.messages = Array.isArray(data.messages) ? data.messages : [];
      state.staffLimits = data.staff_limits || { admin: 5, moderator: 15 };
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
    const invoicePanel = document.getElementById('adr-invoice-panel');
    if (invoicePanel) invoicePanel.hidden = !state.authenticated;
    $('#logout-button').classList.toggle('is-hidden', !state.authenticated);
    if (!state.authenticated) {
      state.websites = [];
      $('#sites-list')?.replaceChildren();
      resetSiteForm();
      stopMailPoll();
      stopStaffPoll();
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
    stopStaffPoll();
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
    const countryForm = formObject($('#country-form'));
    const country = countryInfo();
    const countryDirty = countryForm.code !== (country?.code || '') || countryForm.label !== (country?.label || '') ||
      countryForm.brand !== (country?.brand || '') || (!countryForm.country && Boolean(countryForm.code || countryForm.label || countryForm.brand));
    const website = $('#site-form') ? formObject($('#site-form')) : {};
    const savedSite = state.websites.find(site => site.id === website.id);
    const siteDirty = ['name', 'url', 'admin_url'].some(key => text(website[key]) !== text(savedSite?.[key]));
    return hasUnsavedSettings() || countryDirty || siteDirty || Boolean(campaign.subject || campaign.body || direct.to || direct.subject || direct.body);
  }
  async function selectCountry(code) {
    if (!state.authenticated || !code || code === state.country) return;
    if (hasUnsavedWork() && !window.confirm('Nem mentett ország-/weboldaladat, beállítás vagy levélszöveg van a képernyőn. Országváltáskor ez a munka elveszhet. Folytatod?')) { $('#country-select').value = state.country; return; }
    const sequence = ++countrySequence;
    state.countryLoading = true;
    stopMailPoll();
    stopStaffPoll();
    clearPreviews();
    setMessage('');
    renderAll();
    try {
      const result = await call('', null, { method: 'GET', country: code });
      if (sequence !== countrySequence) return;
      state.country = text(result.country || code);
      state.websites = Array.isArray(result.websites) ? result.websites : [];
      state.countryLoading = false;
      state.configured = result.configured === true;
      showSourceError(result.source_error || '');
      state.admins = state.sourceError ? [] : (Array.isArray(result.admins) ? result.admins : []);
      state.moderators = state.sourceError ? [] : (Array.isArray(result.moderators) ? result.moderators : []);
      state.permissionCatalog = Array.isArray(result.permission_catalog) ? result.permission_catalog : state.permissionCatalog;
      state.messages = Array.isArray(result.messages) ? result.messages : [];
      state.staffLimits = result.staff_limits || state.staffLimits;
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
    if (!hasStaffConnection() || !item || state.countryLoading || !item.confirmation || $('#delete-confirmation').value !== item.confirmation) return;
    const button = $('#confirm-delete');
    const country = state.country;
    setBusy(button, true, 'Törlés…');
    try {
      const result = await call('delete-account', { country, role: item.role, id: item.id, confirmation: item.confirmation }, { country });
      if (country !== state.country) return;
      $('#delete-dialog').close();
      state.pendingDelete = null;
      if (Array.isArray(result.admins) && Array.isArray(result.moderators)) {
        applyTeamResponse(result);
      } else {
        const refreshed = await call('', null, { method: 'GET', country });
        if (country !== state.country) return;
        showSourceError(refreshed.source_error || '');
        if (state.sourceError) {
          state.admins = [];
          state.moderators = [];
          renderPeople(state.admins, 'admin', 'admins-list', 'admin-count');
          renderPeople(state.moderators, 'moderator', 'moderators-list', 'moderator-count');
          renderBossMessages();
        } else applyTeamResponse(refreshed);
      }
      showToast('A kiválasztott országos fiók törölve. A tartalom és a postafiók nem változott.');
    } catch (error) { showToast(`A törlés nem sikerült: ${error.message}`, true); }
    finally { setBusy(button, false); }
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
  $('#country-select').addEventListener('change', event => selectCountry(event.target.value));
  $('#country-form').addEventListener('submit', saveCountry);
  $('#new-country').addEventListener('click', () => {
    const form = $('#country-form');
    $('#country-form').closest('details').open = true;
    form.reset();
    form.dataset.creating = state.country;
    form.elements.namedItem('country').value = '';
    form.elements.namedItem('code').readOnly = false;
    form.elements.namedItem('code').focus();
  });
  $('#new-site')?.addEventListener('click', () => {
    $('#site-registry').open = true;
    resetSiteForm();
    $('#site-name').focus();
  });
  $('#site-form')?.addEventListener('submit', saveWebsite);
  $('#cancel-site')?.addEventListener('click', resetSiteForm);
  $('#refresh-sites')?.addEventListener('click', refreshWebsites);
  $('#account-form').addEventListener('submit', saveAccount);
  $('#cancel-account').addEventListener('click', () => $('#account-dialog').close());
  $('#boss-message-form').addEventListener('submit', sendBossMessage);
  $('.section-nav').addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (button) updateView(button.dataset.view);
  });
  app.addEventListener('click', event => {
    const edit = event.target.closest('[data-edit-account]');
    if (edit) {
      const role = edit.dataset.editRole;
      const person = (role === 'admin' ? state.admins : state.moderators).find(item => text(item.id) === edit.dataset.editAccount);
      if (person) openAccount(role, person);
    }
    const toggle = event.target.closest('[data-toggle-account]');
    if (toggle) toggleAccount(toggle);
    const addAccount = event.target.closest('[data-new-role]');
    if (addAccount) openAccount(addAccount.dataset.newRole);
    const remove = event.target.closest('[data-delete-role]');
    if (remove && hasStaffConnection()) openDelete(remove.dataset.deleteRole, remove.dataset.deleteId, remove.dataset.deleteConfirmation, remove.dataset.deleteName);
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
    if (document.hidden) {
      stopMailPoll();
      stopStaffPoll();
    }
    else {
      syncPolling();
      if (state.authenticated && state.configured === true) {
        fetchCounter(false);
        fetchStaffState();
      }
    }
  });
  if (new URLSearchParams(location.search).get('view') === 'friends') updateView('friends');
  loadInitial();
})();
