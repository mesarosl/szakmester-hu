(() => {
  'use strict';
  const root = document.getElementById('owner-overview');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';

  const $ = (selector, scope = root) => scope.querySelector(selector);
  const $$ = (selector, scope = root) => [...scope.querySelectorAll(selector)];
  const state = {
    country: '', days: '30', registrations: [], data: null, busy: false, actionBusy: false,
    request: 0, countryResults: new Map(), controllers: []
  };
  const endpoint = root.dataset.endpoint || window.location.pathname + window.location.search;
  const csrf = root.dataset.csrf || '';
  let countries = [];
  try {
    const parsed = JSON.parse(root.dataset.countries || '[]');
    countries = Array.isArray(parsed) ? parsed : [];
  } catch (_) { countries = []; }

  const string = value => value == null ? '' : String(value);
  const label = value => string(value).trim() || 'Ismeretlen';
  const el = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = string(content);
    return node;
  };
  const isKnown = value => value !== undefined && value !== null && value !== '';
  const countryLabel = code => countries.find(item => string(item.code).toLowerCase() === string(code).toLowerCase())?.label || code || '—';
  function makeUrl(action, country, days) {
    const url = new URL(endpoint, window.location.href);
    url.searchParams.set('action', action);
    if (country) url.searchParams.set('country', country);
    if (days) url.searchParams.set('days', days);
    return url;
  }
  async function requestOverview(country, days, signal) {
    const response = await fetch(makeUrl('owner-overview', country, days), {
      method: 'GET', credentials: 'same-origin', headers: { Accept: 'application/json' }, signal
    });
    let result;
    try { result = await response.json(); } catch (_) { throw new Error(`A szerver nem JSON-választ adott (${response.status}).`); }
    if (!response.ok || result?.ok !== true) throw new Error(result?.error || `Az áttekintés nem tölthető be (${response.status}).`);
    return result;
  }
  function notice(message, isError = false) {
    const node = $('.oo-message');
    node.textContent = message;
    node.classList.toggle('is-error', isError);
    node.hidden = !message;
  }
  function setLoading(loading) {
    $('.oo-loading').hidden = !loading;
    $('.oo-content').hidden = loading;
  }
  function loadingView(error = '') {
    const loader = $('.oo-loading');
    loader.classList.toggle('oo-loading-error', Boolean(error));
    loader.replaceChildren();
    if (error) {
      loader.append(el('strong', '', 'Az adatok nem érhetők el.'), el('span', '', error));
      const retry = el('button', 'oo-button oo-button-dark', 'Újrapróbálás');
      retry.type = 'button';
      retry.addEventListener('click', () => load(state.country));
      loader.append(retry);
      return;
    }
    for (let index = 0; index < 4; index++) loader.append(el('span'));
    loader.append(el('span', 'oo-sr', 'Áttekintés betöltése'));
  }
  function metric(value) {
    if (!isKnown(value) || !Number.isFinite(Number(value))) return 'Nincs adat';
    return new Intl.NumberFormat('hu-HU').format(Number(value));
  }
  function safeLink(value) {
    if (!value) return null;
    try {
      const url = new URL(value, window.location.href);
      if (!['https:', 'http:'].includes(url.protocol)) return null;
      return url.href;
    } catch (_) { return null; }
  }
  function populateCountries() {
    const select = $('#oo-country');
    select.replaceChildren();
    countries.forEach(country => {
      const code = string(country.code);
      if (!code) return;
      const option = el('option', '', `${country.label || code} · ${code}${country.live === false || country.live === 0 ? ' · nem éles' : ''}`);
      option.value = code;
      select.append(option);
    });
    const initial = root.dataset.initialCountry;
    state.country = countries.some(item => string(item.code).toLowerCase() === initial.toLowerCase())
      ? countries.find(item => string(item.code).toLowerCase() === initial.toLowerCase()).code
      : string(countries[0]?.code || '');
    if (state.country) select.value = state.country;
    select.disabled = countries.length < 2;
    if (!countries.length) notice('Ehhez a felülethez nem érkezett elérhető országlista.', true);
  }
  function isPrelaunch(country) {
    return country?.live === false || country?.live === 0 || country?.live === '0' || country?.live === 'false';
  }
  function renderCountryRows() {
    const tbody = $('[data-country-results]');
    tbody.replaceChildren();
    countries.forEach(country => {
      const code = string(country.code);
      const row = el('tr');
      const chooseCell = el('td');
      const choose = el('button', 'oo-country-choice', `${country.label || code} · ${code}`);
      choose.type = 'button';
      choose.dataset.countrySelect = code;
      choose.setAttribute('aria-current', code === state.country ? 'true' : 'false');
      choose.disabled = state.actionBusy;
      chooseCell.append(choose);
      row.append(chooseCell);
      const result = state.countryResults.get(code.toLowerCase());
      if (isPrelaunch(country)) {
        ['master', 'worker', 'customer', 'unverified', 'pending', 'pageViews', 'sessions'].forEach(() => row.append(el('td', 'oo-prelaunch-value', '—')));
        row.append(el('td', 'oo-prelaunch-status', 'Előkészítés · még nem éles'));
      } else if (result?.error) {
        ['master', 'worker', 'customer', 'unverified', 'pending', 'pageViews', 'sessions'].forEach(() => row.append(el('td', 'oo-country-error', 'Nem érhető el')));
        row.append(el('td', 'oo-country-error', 'Forráshiba'));
      } else if (result?.data) {
        const overview = result.data;
        ['master', 'worker', 'customer', 'unverified', 'pending'].forEach(key => row.append(el('td', '', metric(overview.totals?.[key]))));
        row.append(el('td', '', metric(overview.analytics?.pageViews)));
        row.append(el('td', '', metric(overview.analytics?.sessions)));
        row.append(el('td', 'oo-country-status', analyticsStatusLabel(overview.analytics?.status)));
      } else {
        ['master', 'worker', 'customer', 'unverified', 'pending', 'pageViews', 'sessions'].forEach(() => row.append(el('td', '', 'Betöltés…')));
        row.append(el('td', '', 'Lekérés folyamatban'));
      }
      if (code.toLowerCase() === state.country.toLowerCase()) row.classList.add('is-current');
      tbody.append(row);
    });
  }
  async function load(country = state.country, days = $('#oo-days').value || state.days) {
    if (!country) return false;
    if (state.actionBusy) {
      $('#oo-country').value = state.country;
      $('#oo-days').value = state.days;
      return false;
    }
    const dialog = $('[data-dialog]');
    if (dialog.open) {
      const fields = $('[data-action-form]');
      if (!window.confirm(fields.dataset.dirty === 'true'
        ? 'A műveleti űrlap kitöltött mezőit elveted az áttekintés frissítése előtt?'
        : 'A megnyitott műveleti űrlap bezárul az áttekintés frissítése előtt. Folytatod?')) {
        $('#oo-country').value = state.country;
        $('#oo-days').value = state.days;
        return false;
      }
      dialog.close();
    }
    state.controllers.forEach(controller => controller.abort());
    state.controllers = [];
    const seq = ++state.request;
    const capturedCountry = string(country);
    const capturedDays = string(days);
    state.busy = true;
    state.country = capturedCountry;
    state.days = capturedDays;
    $('#oo-country').value = capturedCountry;
    $('#oo-days').value = capturedDays;
    state.data = null;
    state.registrations = [];
    state.countryResults = new Map();
    renderDetails(null);
    renderCountryRows();
    notice('');
    loadingView();
    setLoading(true);
    const liveCountries = countries.filter(item => !isPrelaunch(item) && string(item.code));
    const prioritized = [
      ...liveCountries.filter(item => string(item.code).toLowerCase() === capturedCountry.toLowerCase()),
      ...liveCountries.filter(item => string(item.code).toLowerCase() !== capturedCountry.toLowerCase())
    ];
    const queue = [...prioritized];
    renderCountryRows();
    const worker = async () => {
      while (queue.length && seq === state.request && capturedDays === state.days) {
        const market = queue.shift();
        const code = string(market.code);
        const controller = new AbortController();
        state.controllers.push(controller);
        try {
          const data = await requestOverview(code, capturedDays, controller.signal);
          if (seq !== state.request || capturedDays !== state.days) return;
          state.countryResults.set(code.toLowerCase(), { data });
          if (code.toLowerCase() === capturedCountry.toLowerCase()) {
            state.data = data;
            state.registrations = Array.isArray(data.registrations) ? data.registrations : [];
            render(data);
          }
        } catch (error) {
          if (seq !== state.request || error.name === 'AbortError') return;
          state.countryResults.set(code.toLowerCase(), { error: error.message });
          if (code.toLowerCase() === capturedCountry.toLowerCase()) {
            state.data = null;
            renderDetails(null);
            notice(`A kiválasztott ország adatai nem érhetők el: ${error.message}`, true);
          }
        }
        renderCountryRows();
      }
    };
    if (!liveCountries.length) {
      renderDetails(null);
      renderCountryRows();
      state.busy = false;
      setLoading(false);
      notice('Nincs aktív, élő ország az összesítéshez.');
      return true;
    }
    await Promise.all([worker(), worker()]);
    if (seq !== state.request || capturedDays !== state.days) return false;
    state.busy = false;
    renderCountryRows();
    setLoading(false);
    if (!state.data && !isPrelaunch(countries.find(item => string(item.code).toLowerCase() === capturedCountry.toLowerCase()))) {
      const failure = state.countryResults.get(capturedCountry.toLowerCase())?.error || 'Nincs válasz';
      notice(`A kiválasztott ország áttekintése nem tölthető be: ${failure}`, true);
      loadingView(failure);
      $('.oo-loading').hidden = false;
      $('.oo-content').hidden = false;
    }
    return true;
  }
  function setMetric(name, value) {
    const target = $(`[data-metric="${name}"]`);
    target.textContent = metric(value);
    target.classList.toggle('oo-unknown', !isKnown(value));
  }
  function renderTotals(totals = {}) {
    ['master', 'worker', 'customer', 'unverified', 'pending'].forEach(key => {
      const value = totals[key];
      $(`[data-total="${key}"]`).textContent = metric(value);
    });
  }
  function analyticsStatusLabel(status) {
    if (status === 'measured') return 'Mért adatok';
    if (status === 'missing') return 'Nem elérhető';
    return `Ismeretlen (${label(status)})`;
  }
  function renderCoverage(analytics = {}, coverage = {}) {
    const status = $('[data-analytics-status]');
    status.textContent = `Állapot: ${analyticsStatusLabel(analytics.status)}`;
    status.classList.toggle('oo-status-error', analytics.status === 'missing');
    setMetric('pageViews', analytics.pageViews);
    setMetric('sessions', analytics.sessions);
    const summary = coverage.summary || {};
    [['today', 'today', 'today'], ['7d', 'last7d', 'last7d'], ['30d', 'last30d', 'last30d']].forEach(([period, bucket, summaryKey]) => {
      const source = analytics[bucket] || summary[summaryKey] || {};
      const views = source.pageViews;
      const sessions = source.sessions;
      const detail = `Oldalmegtekintés: ${isKnown(views) ? metric(views) : 'ismeretlen'} · munkamenet: ${isKnown(sessions) ? metric(sessions) : 'ismeretlen'}`;
      $(`[data-period="${period}"]`).textContent = `${period === 'today' ? 'Ma' : period === '7d' ? '7 nap' : '30 nap'} · ${detail}`;
    });
    const dl = $('[data-coverage]');
    dl.replaceChildren();
    const entries = Object.entries(coverage || {});
    if (!entries.length) entries.push(['coverage', 'Nincs lefedettségi adat']);
    entries.forEach(([key, value]) => {
      const row = el('div');
      row.append(el('dt', '', humanKey(key)), el('dd', '', coverageValue(value)));
      dl.append(row);
    });
    if (analytics.errors !== undefined || coverage.errors !== undefined) {
      const errors = analytics.errors ?? coverage.errors;
      const row = el('div', 'oo-error-line');
      row.append(el('dt', '', 'Forráshibák'), el('dd', '', coverageValue(errors)));
      dl.append(row);
    } else {
      const row = el('div');
      row.append(el('dt', '', 'Forráshibák'), el('dd', '', 'Ismeretlen'));
      dl.append(row);
    }
  }
  function humanKey(key) {
    const names = {
      source: 'Adatforrás', status: 'Állapot', available: 'Elérhetőség', tracked: 'Mért oldalak',
      pages: 'Oldalak lefedettsége', visitors: 'Látogatók', pageViews: 'Oldalmegtekintések',
      sessions: 'Munkamenetek', errors: 'Hibák', lastUpdated: 'Utoljára frissítve',
      emailAccounts: 'E-mail-fiókok forrása', masterApplications: 'Mesterjelentkezések forrása',
      legacy: 'Legacy források', trafficScope: 'Forgalmi lefedettség', summary: 'Időszakos összesítés',
      master: 'Mesterek', worker: 'Munkavállalók', customer: 'Ügyfelek',
      today: 'Ma', last7d: 'Utolsó 7 nap', last30d: 'Utolsó 30 nap'
    };
    return names[key] || key.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ');
  }
  function coverageValue(value) {
    if (value === null || value === undefined || value === '') return 'Ismeretlen';
    if (typeof value === 'boolean') return value ? 'Igen' : 'Nem';
    if (typeof value === 'object') {
      if (Array.isArray(value)) return value.length ? `${value.length} tétel` : 'Nincs adat';
      return Object.entries(value).map(([key, item]) => `${humanKey(key)}: ${coverageValue(item)}`).join(' · ') || 'Nincs adat';
    }
    return String(value);
  }
  const breakdowns = [
    ['countries', 'Látogatók országai'], ['pages', 'Megtekintett oldalak'],
    ['devices', 'Eszközök'], ['browsers', 'Böngészők'], ['referrers', 'Hivatkozó oldalak']
  ];
  function normalizeRows(value) {
    if (!Array.isArray(value)) return [];
    return value.map(item => typeof item === 'object' && item !== null ? item : { value: item });
  }
  function renderBreakdowns(analytics) {
    const target = $('[data-breakdowns]');
    target.replaceChildren();
    breakdowns.forEach(([key, title]) => {
      const section = el('section', 'oo-breakdown');
      section.append(el('h3', '', title));
      const items = normalizeRows(analytics[key]);
      if (!items.length) {
        section.append(el('p', 'oo-no-data', 'Ehhez a bontáshoz nincs adat.'));
      } else {
        const table = el('table');
        const rows = el('tbody');
        items.slice(0, 12).forEach(item => {
          const tr = el('tr');
          const name = item.label ?? item.name ?? item.country ?? item.path ?? item.device ?? item.browser ?? item.referrer ?? item.value;
          const count = item.count ?? item.total ?? item.pageViews ?? item.sessions;
          tr.append(el('th', '', label(name)), el('td', '', isKnown(count) ? metric(count) : 'Ismeretlen'));
          rows.append(tr);
        });
        table.append(rows);
        section.append(table);
      }
      target.append(section);
    });
  }
  function renderDaily(analytics) {
    const tbody = $('[data-daily]');
    tbody.replaceChildren();
    const daily = normalizeRows(analytics.daily);
    if (!daily.length) {
      const tr = el('tr');
      tr.append(el('td', 'oo-no-data', 'Napi bontás nem érhető el.'));
      tr.lastChild.colSpan = 3;
      tbody.append(tr);
      return;
    }
    daily.forEach(item => {
      const tr = el('tr');
      tr.append(el('th', '', item.date || item.day || 'Ismeretlen'));
      tr.append(el('td', '', metric(item.pageViews)));
      tr.append(el('td', '', metric(item.sessions)));
      tbody.append(tr);
    });
  }
  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? string(value) : new Intl.DateTimeFormat('hu-HU', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }
  function addCell(row, value) { row.append(el('td', '', isKnown(value) ? value : '—')); }
  function renderRegistrationRows() {
    const tbody = $('[data-registrations]');
    tbody.replaceChildren();
    const query = $('#oo-search').value.trim().toLocaleLowerCase('hu');
    const visible = state.registrations.filter(item => {
      const haystack = [item.country, item.role, item.name, item.email, item.emailVerified, item.createdAt,
        item.status, item.applicationId, item.accountId, item.origin].map(string).join(' ').toLocaleLowerCase('hu');
      return haystack.includes(query);
    });
    visible.forEach(item => {
      const row = el('tr');
      addCell(row, countryLabel(item.country || state.country));
      addCell(row, roleLabel(item.role));
      addCell(row, item.name);
      const emailCell = el('td');
      emailCell.textContent = item.email || '—';
      emailCell.className = 'oo-email';
      row.append(emailCell);
      addCell(row, verifiedLabel(item.emailVerified));
      addCell(row, formatDate(item.createdAt));
      const status = el('td');
      status.append(el('span', 'oo-state', label(item.status)));
      row.append(status);
      addCell(row, item.applicationId);
      addCell(row, item.accountId);
      addCell(row, originLabel(item.origin));
      const actions = el('td', 'oo-actions');
      const verify = el('button', 'oo-link-button', 'E-mail igazolása');
      verify.type = 'button';
      verify.disabled = !item.accountId || item.emailVerified === true || item.emailVerified === 1 ||
        item.emailVerified === '1' || item.emailVerified === 'true';
      verify.addEventListener('click', () => openEmailVerification(item));
      actions.append(verify);
      const rowRole = string(item.role).toLowerCase();
      const legacyMaster = rowRole === 'master' && string(item.origin).toLowerCase() === 'legacy';
      if (item.applicationId && !legacyMaster && item.status === 'pending') {
        const review = el('button', 'oo-link-button', 'Profil / jelentkezés');
        review.type = 'button';
        review.disabled = state.actionBusy;
        review.addEventListener('click', () => openReview(item));
        actions.append(review);
      } else if (['master', 'worker'].includes(rowRole)) {
        const href = safeLink(item.detailUrl);
        if (href) {
          const link = el('a', 'oo-link-button', 'Meglévő profil szerkesztése');
          link.href = href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          actions.append(link);
        } else {
          actions.append(el('span', 'oo-no-action', 'Nincs biztonságos szerkesztőhivatkozás'));
        }
      } else actions.append(el('span', 'oo-no-action', 'Nincs elérhető művelet'));
      row.append(actions);
      tbody.append(row);
    });
    $('[data-result-count]').textContent = `${visible.length} / ${state.registrations.length} regisztráció`;
    $('[data-empty]').hidden = visible.length > 0;
  }
  function roleLabel(value) {
    return ({ master: 'Mester', worker: 'Munkavállaló', customer: 'Ügyfél' })[string(value).toLowerCase()] || label(value);
  }
  function verifiedLabel(value) {
    if (value === true || value === 1 || value === '1' || value === 'true') return 'Igazolt';
    if (value === false || value === 0 || value === '0' || value === 'false') return 'Nem igazolt';
    return 'Ismeretlen';
  }
  function originLabel(value) {
    if (value === 'legacy') return 'Legacy';
    if (value === 'email') return 'E-mail';
    return label(value);
  }
  function renderDetails(result) {
    const data = result || {};
    renderTotals(data.totals || {});
    const analytics = data.analytics || {};
    renderCoverage(analytics, data.coverage || {});
    renderBreakdowns(analytics);
    renderDaily(analytics);
    state.registrations = Array.isArray(data.registrations) ? data.registrations : [];
    renderRegistrationRows();
  }
  function render(result) {
    renderDetails(result);
  }
  const input = (name, caption, options = {}) => {
    const wrap = el('label', 'oo-field');
    wrap.append(el('span', '', caption));
    let control;
    if (options.select) {
      control = el('select');
      control.name = name;
      options.select.forEach(([value, text]) => {
        const option = el('option', '', text);
        option.value = value;
        control.append(option);
      });
    } else if (options.textarea) {
      control = el('textarea');
      control.name = name;
      control.rows = options.rows || 3;
    } else {
      control = el('input');
      control.name = name;
      control.type = options.type || 'text';
    }
    control.required = options.required !== false;
    if (options.required === false) control.required = false;
    if (options.minLength) control.minLength = options.minLength;
    if (options.maxLength) control.maxLength = options.maxLength;
    if (options.placeholder) control.placeholder = options.placeholder;
    wrap.append(control);
    return wrap;
  };
  function showDialog(item, title) {
    const dialog = $('[data-dialog]');
    $('[data-dialog-person]').textContent = `${roleLabel(item.role)} · ${item.name || 'Név nem érhető el'} · ${item.email || 'E-mail nem érhető el'} · ${item.applicationId ? `Jelentkezés ${item.applicationId}` : `Fiók ${item.accountId || '—'}`}`;
    $('#oo-dialog-title').textContent = title;
    $('[data-form-error]').hidden = true;
    dialog.showModal();
  }
  function openEmailVerification(item) {
    if (!item.accountId) return;
    const form = $('[data-action-form]');
    form.reset();
    $('[data-form-fields]').replaceChildren(
      input('note', 'Bizonyíték / ellenőrzési megjegyzés', {
        textarea: true, minLength: 10, maxLength: 1500,
        placeholder: 'Írd le, milyen bizonyíték alapján ellenőrizted az e-mail-tulajdonost.'
      }),
      el('p', 'oo-form-help', 'Ez az igazolás nem teszi közzé a profilt. Ha a fiók jelszava hiányzik, a tulajdonosnak továbbra is e-mailes jelszó-helyreállítás szükséges.')
    );
    form.dataset.action = 'owner-verify-email';
    form.dataset.row = JSON.stringify(item);
    form.dataset.dirty = 'false';
    showDialog(item, 'E-mail igazolás');
  }
  function openReview(item) {
    if (!item.applicationId) return;
    if (item.status !== 'pending') {
      notice('Ez a jelentkezés már feldolgozásra került. Újabb jóváhagyás nem indítható.', true);
      return;
    }
    const role = string(item.role).toLowerCase();
    if (role !== 'master' && role !== 'worker') return;
    const form = $('[data-action-form]');
    form.reset();
    const fields = $('[data-form-fields]');
    fields.replaceChildren(input('decision', 'Döntés', { select: role === 'master'
      ? [['approve-gift', 'Jóváhagyás — ajándék'], ['grant', 'Jóváhagyás — hozzáférés megadása'], ['reject', 'Elutasítás']]
      : [['approve', 'Jóváhagyás'], ['reject', 'Elutasítás']] }));
    fields.append(input('note', 'Megjegyzés / indoklás', { textarea: true }));
    if (role === 'master') {
      fields.append(input('tier', 'Csomagszint', { required: false, select: [
        ['', 'Válassz csomagszintet'], ['minimalista', 'Minimalista'], ['profi', 'Profi'], ['maximalista', 'Maximalista']
      ] }));
      fields.append(input('endsAt', 'Lejárat dátuma', { type: 'date', required: false }));
      fields.append(input('reason', 'Elutasítás oka', { required: false, select: [
        ['', 'Válassz indokkódot'], ['missing', 'Hiányzó kötelező adatok'],
        ['format', 'Helytelen kitöltés'], ['mismatch', 'Nem egyező vállalkozási adatok'],
        ['foreign', 'Hiányos külföldi vállalkozási adatok'], ['unverifiable', 'Nem ellenőrizhető vállalkozási adatok']
      ] }));
      fields.append(input('fields', 'Érintett mezők', { textarea: true, required: false, maxLength: 1000 }));
    }
    form.dataset.action = 'owner-review';
    form.dataset.row = JSON.stringify(item);
    form.dataset.dirty = 'false';
    showDialog(item, 'Jelentkezés felülvizsgálata');
    const decision = form.elements.namedItem('decision');
    decision.addEventListener('change', () => updateReviewRequirements(form, role), { once: false });
    updateReviewRequirements(form, role);
  }
  function updateReviewRequirements(form, role) {
    const decision = form.elements.namedItem('decision')?.value;
    const note = form.elements.namedItem('note');
    if (note) note.required = decision === 'reject';
    const isGrant = decision === 'grant';
    ['tier', 'endsAt'].forEach(name => {
      const field = form.elements.namedItem(name);
      if (field) field.required = isGrant;
    });
    ['reason', 'fields'].forEach(name => {
      const field = form.elements.namedItem(name);
      if (field) field.required = decision === 'reject';
    });
    const fieldVisibility = {
      tier: decision === 'grant', endsAt: decision === 'grant',
      reason: decision === 'reject', fields: decision === 'reject'
    };
    Object.entries(fieldVisibility).forEach(([name, visible]) => {
      const field = form.elements.namedItem(name);
      if (field) {
        field.closest('.oo-field').hidden = !visible;
        if (!visible) field.value = '';
      }
    });
    const noteField = note?.closest('.oo-field');
    if (noteField) {
      noteField.hidden = role === 'master' && decision === 'approve-gift';
      if (noteField.hidden) note.value = '';
    }
  }
  async function submitAction(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (state.actionBusy || !form.reportValidity()) return;
    const item = JSON.parse(form.dataset.row || '{}');
    const action = form.dataset.action;
    const values = Object.fromEntries(new FormData(form).entries());
    delete values.confirm;
    if (action === 'owner-verify-email' && !string(values.note).trim()) {
      $('[data-form-error]').textContent = 'Az igazolás előtt kötelező bizonyítékot vagy ellenőrzési megjegyzést rögzíteni.';
      $('[data-form-error]').hidden = false;
      return;
    }
    if (action === 'owner-review') {
      if (!item.applicationId) return;
    }
    const payload = {
      country: state.country, accountId: item.accountId, applicationId: item.applicationId || '',
      role: item.role, origin: item.origin, ...values
    };
    if (action === 'owner-verify-email') payload.decision = 'verify';
    const button = form.querySelector('button[type="submit"]');
    const original = button.textContent;
    state.actionBusy = true;
    button.disabled = true;
    button.textContent = 'Rögzítés…';
    $('#oo-country').disabled = true;
    $('#oo-days').disabled = true;
    $('[data-refresh]').disabled = true;
    renderCountryRows();
    $$('.oo-link-button', root).forEach(control => { if (control.tagName === 'BUTTON') control.disabled = true; });
    try {
      const fresh = await requestOverview(state.country, state.days);
      const freshRow = (Array.isArray(fresh.registrations) ? fresh.registrations : []).find(row =>
        string(row.country).toLowerCase() === state.country.toLowerCase() &&
        string(row.role).toLowerCase() === string(item.role).toLowerCase() &&
        (action === 'owner-verify-email'
          ? string(row.accountId) === string(item.accountId)
          : string(row.applicationId) === string(item.applicationId)) &&
        (!item.origin || string(row.origin).toLowerCase() === string(item.origin).toLowerCase()));
      if (!freshRow) throw new Error('A regisztráció időközben megváltozott. Frissítsd a panelt, és ellenőrizd újra a sort.');
      if (action === 'owner-verify-email' && (freshRow.emailVerified === true || freshRow.emailVerified === 1 || freshRow.emailVerified === '1' || freshRow.emailVerified === 'true')) {
        throw new Error('Az e-mail-cím időközben már igazolva lett. Frissítsd a panelt.');
      }
      if (action === 'owner-review' && string(freshRow.status).toLowerCase() !== 'pending') {
        throw new Error('A jelentkezés már nem függő állapotú. Frissítsd a panelt.');
      }
      const response = await fetch(makeUrl(action), {
        method: 'POST', credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(payload)
      });
      let result;
      try { result = await response.json(); } catch (_) { throw new Error(`A szerver nem JSON-választ adott (${response.status}).`); }
      if (!response.ok || result?.ok !== true) throw new Error(result?.error || `A művelet nem menthető (${response.status}).`);
      $('[data-dialog]').close();
      const backendNotice = string(result.notice || (result.alreadyVerified ? 'Az e-mail-cím korábban már igazolva volt.' : 'A műveletet a szerver elfogadta.'));
      state.actionBusy = false;
      await load(state.country);
      notice(state.data ? backendNotice : `${backendNotice} A frissített áttekintés most nem érhető el.`, !state.data);
    } catch (error) {
      $('[data-form-error]').textContent = `A művelet nem történt meg: ${error.message}`;
      $('[data-form-error]').hidden = false;
    } finally {
      state.actionBusy = false;
      button.textContent = original;
      button.disabled = false;
      $('#oo-country').disabled = countries.length < 2;
      $('#oo-days').disabled = false;
      $('[data-refresh]').disabled = false;
      renderCountryRows();
      renderRegistrationRows();
    }
  }
  function csvCell(value) {
    let text = string(value);
    if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  }
  function exportCsv() {
    const query = $('#oo-search').value.trim().toLocaleLowerCase('hu');
    const rows = state.registrations.filter(item => [item.country, item.role, item.name, item.email, item.emailVerified,
      item.createdAt, item.status, item.applicationId, item.accountId, item.origin].map(string).join(' ').toLocaleLowerCase('hu').includes(query));
    const headers = ['Ország', 'Szerepkör', 'Név', 'E-mail', 'E-mail igazolva', 'Létrehozva', 'Állapot', 'Alkalmazás ID', 'Fiók ID', 'Eredet'];
    const csv = [headers, ...rows.map(item => [
      countryLabel(item.country || state.country), roleLabel(item.role), item.name, item.email, verifiedLabel(item.emailVerified),
      item.createdAt, item.status, item.applicationId, item.accountId, originLabel(item.origin)
    ])].map(row => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `regisztraciok-${state.country || 'orszag'}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    notice(`${rows.length} látható sor CSV-fájlba exportálva. Az export e-mail-címeket tartalmaz.`);
  }
  $('#oo-country').addEventListener('change', event => {
    if (state.actionBusy) { event.currentTarget.value = state.country; return; }
    load(event.currentTarget.value, state.days);
  });
  $('#oo-days').addEventListener('change', event => load(state.country, event.currentTarget.value));
  $('[data-refresh]').addEventListener('click', () => load());
  $('[data-country-results]').addEventListener('click', event => {
    const button = event.target.closest('[data-country-select]');
    if (button && root.contains(button) && !state.actionBusy) load(button.dataset.countrySelect, state.days);
  });
  $('#oo-search').addEventListener('input', renderRegistrationRows);
  $('[data-export]').addEventListener('click', exportCsv);
  $('[data-action-form]').addEventListener('submit', submitAction);
  $('[data-action-form]').addEventListener('input', event => {
    if (event.target.name !== 'confirm') event.currentTarget.dataset.dirty = 'true';
  });
  $('[data-action-form]').addEventListener('change', event => {
    if (event.target.name !== 'confirm') event.currentTarget.dataset.dirty = 'true';
  });
  $('[data-dialog-cancel]').addEventListener('click', () => $('[data-dialog]').close());

  populateCountries();
  if (state.country) load();
  else {
    renderDetails(null);
    renderCountryRows();
    setLoading(false);
  }
})();
