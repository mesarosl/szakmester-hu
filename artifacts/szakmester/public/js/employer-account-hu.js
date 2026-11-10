(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const tabs = Array.from(document.querySelectorAll('#employer-tabs [role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const jobStatus = $('#employer-jobs-status');
  const jobsList = $('#employer-jobs-list');
  const jobsCount = $('#employer-job-count');
  const offersStatus = $('#employer-offers-status');
  const offersList = $('#employer-offers-list');
  const offerForm = $('#employer-offer-form');
  const offerSubmit = $('#employer-offer-submit');
  const offerMessage = $('#employer-offer-message');
  const catalogNote = $('#employer-catalog-note');
  const accountMessage = $('#employer-account-message');
  const offersRefresh = $('#employer-refresh-offers');
  let jobsCsrfToken = '';
  let offersCsrfToken = '';
  let catalogReady = false;
  let categoryItems = [];
  let subcategoryItems = [];
  let counties = [];

  const setMessage = (node, text, kind = '') => {
    node.textContent = text;
    if (kind) node.dataset.kind = kind;
    else delete node.dataset.kind;
  };

  const parseResponse = async (response) => {
    let body;
    try {
      body = await response.json();
    } catch {
      throw new Error('A szerver válasza nem olvasható. Próbálja újra.');
    }
    if (!response.ok || !body || body.ok !== true) {
      throw new Error(typeof body?.error === 'string' ? body.error : 'A kérés nem sikerült. Próbálja újra.');
    }
    return body;
  };

  const api = async (url, options = {}) => {
    const response = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
    return parseResponse(response);
  };

  const internalHref = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, window.location.origin);
      return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : '';
    } catch {
      return '';
    }
  };

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };

  const statusLabel = (status) => {
    const labels = {
      active: 'Aktív',
      published: 'Közzétéve',
      pending: 'Ellenőrzés alatt',
      review: 'Ellenőrzés alatt',
      draft: 'Piszkozat',
      closed: 'Lezárva',
      completed: 'Befejezett',
      expired: 'Lejárt',
      withdrawn: 'Visszavont',
      rejected: 'Elutasítva',
    };
    return labels[String(status || '').toLowerCase()] || (status ? String(status) : 'Állapot nem elérhető');
  };

  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  };

  const extensionEnd = (seconds) => {
    if (!Number.isFinite(seconds)) return 'nincs megadva';
    return new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(seconds * 1000));
  };

  const renderJobs = (jobs) => {
    jobsList.replaceChildren();
    const items = Array.isArray(jobs?.items) ? jobs.items : [];
    jobsCount.textContent = `${Number.isFinite(jobs?.count) ? jobs.count : items.length} munka`;
    if (!items.length) {
      const empty = element('div', 'employer-empty');
      empty.append(element('strong', '', 'Még nincs feladott munkája.'));
      empty.append(document.createTextNode('Kezdje az első munkája feladásával. A hirdetés a lezárásig aktív marad.'));
      jobsList.append(empty);
      return;
    }
    items.forEach((job) => {
      const card = element('article', 'employer-job-card');
      const copy = element('div', 'employer-card-copy');
      copy.append(element('h4', 'employer-card-heading', job.title || 'Cím nélküli munka'));
      const metadata = element('div', 'employer-card-meta');
      const state = element('span', 'employer-status', statusLabel(job.completed ? 'completed' : job.status));
      state.dataset.status = String(job.status || '').toLowerCase();
      metadata.append(state);
      if (job.published) metadata.append(element('span', '', 'Nyilvános hirdetés'));
      if (Number.isFinite(job.priorityEndsAt)) metadata.append(element('span', '', `Szakembereknek eddig: ${extensionEnd(job.priorityEndsAt)}`));
      copy.append(metadata);

      const actions = element('div', 'employer-card-actions');
      const editHref = internalHref(job.editUrl);
      if (editHref) {
        const edit = element('a', 'employer-action-link', 'Megnyitás / szerkesztés');
        edit.href = editHref;
        actions.append(edit);
      }
      const publicHref = internalHref(job.url);
      if (publicHref) {
        const view = element('a', 'employer-action-link', 'Nyilvános megtekintés');
        view.href = publicHref;
        view.target = '_blank';
        view.rel = 'noopener noreferrer';
        actions.append(view);
      }
      card.append(copy, actions);

      if (job.canExtend === true) {
        const extension = element('div', 'employer-extension');
        const label = element('label', '', 'Csak szakembereknek látható időszak hosszabbítása');
        const select = document.createElement('select');
        select.setAttribute('aria-label', `Hosszabbítás időtartama: ${job.title || 'munka'}`);
        [24, 48, 72].forEach((hours) => {
          const option = document.createElement('option');
          option.value = String(hours);
          option.textContent = `${hours} óra`;
          select.append(option);
        });
        label.append(select);
        const extendButton = element('button', 'employer-action-button', 'Időszak hosszabbítása');
        extendButton.type = 'button';
        extendButton.addEventListener('click', async () => {
          const hours = Number(select.value);
          extendButton.disabled = true;
          extendButton.textContent = 'Feldolgozás…';
          try {
            const keyBytes = new Uint8Array(16);
            window.crypto.getRandomValues(keyBytes);
            const requestKey = Array.from(keyBytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
            const currentEnd = Number.isInteger(job.priorityEndsAt) ? job.priorityEndsAt : Math.floor(Date.now() / 1000);
            await api('./php/employer-jobs.php', {
              method: 'POST',
              headers: { 'X-CSRF-Token': jobsCsrfToken },
              body: JSON.stringify({ action: 'extend', jobId: String(job.id), hours, expectedEndAt: currentEnd, requestKey }),
            });
            await loadJobs();
            setMessage(accountMessage, 'A szakembereknek látható időszak meghosszabbítva.', 'success');
          } catch (error) {
            setMessage(jobStatus, error.message || 'A hosszabbítás nem sikerült.', 'error');
          } finally {
            extendButton.disabled = false;
            extendButton.textContent = 'Időszak hosszabbítása';
          }
        });
        extension.append(label, extendButton);
        extension.append(element('p', 'employer-extension-note', 'A hosszabbítás csak a szakembereknek látható időszakra vonatkozik, a munka hirdetési idejét nem módosítja.'));
        card.append(extension);
      }
      jobsList.append(card);
    });
  };

  const loadJobs = async () => {
    setMessage(jobStatus, 'Munkái betöltése…');
    try {
      const result = await api('./php/employer-jobs.php', { cache: 'no-store' });
      jobsCsrfToken = typeof result.csrfToken === 'string' ? result.csrfToken : jobsCsrfToken;
      renderJobs(result.jobs || {});
      setMessage(jobStatus, '');
    } catch (error) {
      jobsList.replaceChildren();
      jobsCount.textContent = '';
      setMessage(jobStatus, error.message || 'A munkák nem tölthetők be.', 'error');
      const retry = element('button', 'employer-action-button', 'Újrapróbálás');
      retry.type = 'button';
      retry.addEventListener('click', loadJobs);
      jobsList.append(retry);
    }
  };

  const renderOffers = (offers) => {
    offersList.replaceChildren();
    if (!offers.length) {
      const empty = element('div', 'employer-empty');
      empty.append(element('strong', '', 'Még nincs saját álláshirdetése.'));
      empty.append(document.createTextNode('Az űrlap kitöltésével új munkavállalói álláshirdetést küldhet ellenőrzésre.'));
      offersList.append(empty);
      return;
    }
    offers.forEach((offer) => {
      const card = element('article', 'employer-offer-card');
      const top = element('div', 'employer-offer-top');
      top.append(element('h4', 'employer-card-heading', offer.title || 'Cím nélküli álláshirdetés'));
      const badge = element('span', 'employer-status', statusLabel(offer.status));
      badge.dataset.status = String(offer.status || '').toLowerCase();
      top.append(badge);
      card.append(top);
      if (offer.company) card.append(element('p', 'employer-card-meta', offer.company));
      if (offer.description) card.append(element('p', 'employer-offer-description', offer.description));
      const details = element('p', 'employer-offer-details');
      [offer.city, offer.county, offer.expiresAt ? `Lejárat: ${formatDate(offer.expiresAt)}` : ''].filter(Boolean).forEach((text) => details.append(element('span', '', text)));
      if (details.childNodes.length) card.append(details);
      if (!['withdrawn', 'rejected', 'expired', 'closed'].includes(String(offer.status || '').toLowerCase())) {
        const actionWrap = element('div', 'employer-offer-actions');
        const withdraw = element('button', 'employer-action-button', 'Hirdetés visszavonása');
        withdraw.type = 'button';
        withdraw.addEventListener('click', async () => {
          if (!window.confirm('Biztosan visszavonja ezt az álláshirdetést?')) return;
          withdraw.disabled = true;
          try {
            await api('./php/hu-employment-offers.php', {
              method: 'POST',
              headers: { 'X-CSRF-Token': offersCsrfToken },
              body: JSON.stringify({ action: 'withdraw', id: String(offer.id) }),
            });
            await loadOffers();
            setMessage(offerMessage, 'Az álláshirdetést visszavontuk.', 'success');
          } catch (error) {
            setMessage(offerMessage, error.message || 'A visszavonás nem sikerült.', 'error');
            withdraw.disabled = false;
          }
        });
        actionWrap.append(withdraw);
        card.append(actionWrap);
      }
      offersList.append(card);
    });
  };

  const loadOffers = async () => {
    setMessage(offersStatus, 'Álláshirdetései betöltése…');
    try {
      const result = await api('./php/hu-employment-offers.php', { cache: 'no-store' });
      if (typeof result.csrf === 'string') offersCsrfToken = result.csrf;
      renderOffers(Array.isArray(result.offers) ? result.offers : []);
      setMessage(offersStatus, '');
    } catch (error) {
      offersList.replaceChildren();
      setMessage(offersStatus, error.message || 'Az álláshirdetések nem tölthetők be.', 'error');
      const retry = element('button', 'employer-action-button', 'Újrapróbálás');
      retry.type = 'button';
      retry.addEventListener('click', loadOffers);
      offersList.append(retry);
    }
  };

  const setSelectOptions = (select, options, emptyText, getValue, getLabel) => {
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = emptyText;
    select.append(placeholder);
    options.forEach((item) => {
      const option = document.createElement('option');
      option.value = getValue(item);
      option.textContent = getLabel(item);
      select.append(option);
    });
    select.disabled = false;
  };

  const loadCatalog = async () => {
    const countySelect = offerForm.elements.county;
    const categorySelect = offerForm.elements.category;
    const subcategorySelect = offerForm.elements.subcategory;
    try {
      const result = await api('./php/employer-jobs.php?catalog=1', { cache: 'no-store' });
      const catalog = result.catalog || {};
      if (!Array.isArray(catalog.categories) || !Array.isArray(catalog.subcategories) || !Array.isArray(result.counties)) {
        throw new Error('A kategória- és megyeadatok nem érhetők el.');
      }
      categoryItems = catalog.categories;
      subcategoryItems = catalog.subcategories;
      counties = result.counties;
      if (!categoryItems.length || !counties.length) throw new Error('A kategória- és megyeadatok jelenleg nem érhetők el.');
      setSelectOptions(countySelect, counties, 'Válasszon megyét', (county) => county, (county) => county);
      setSelectOptions(categorySelect, categoryItems, 'Válasszon kategóriát', (item) => item.slug, (item) => item.name);
      setSelectOptions(subcategorySelect, [], 'Nincs megadva', () => '', () => '');
      subcategorySelect.disabled = false;
      catalogReady = true;
      catalogNote.hidden = true;
      offerSubmit.disabled = false;
    } catch (error) {
      catalogReady = false;
      offerSubmit.disabled = true;
      countySelect.disabled = true;
      categorySelect.disabled = true;
      subcategorySelect.disabled = true;
      catalogNote.textContent = `${error.message || 'A kategória- és megyeadatok nem tölthetők be.'} Az álláshirdetés beküldése addig nem lehetséges.`;
      catalogNote.hidden = false;
      const retry = element('button', 'employer-action-button', 'Katalógus újrapróbálása');
      retry.type = 'button';
      retry.addEventListener('click', loadCatalog);
      catalogNote.append(document.createTextNode(' '), retry);
    }
  };

  const setActiveTab = (index, updateHash = true, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (updateHash) history.replaceState(null, '', index === 0 ? '#work' : '#offers');
    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => setActiveTab(index));
    tab.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      setActiveTab(next, true, true);
    });
  });

  const restoreTab = () => setActiveTab(window.location.hash === '#offers' ? 1 : 0, false);
  window.addEventListener('hashchange', restoreTab);
  restoreTab();

  offerForm.elements.category.addEventListener('change', (event) => {
    const parent = event.currentTarget.value;
    const children = subcategoryItems.filter((item) => item.parentSlug === parent);
    setSelectOptions(offerForm.elements.subcategory, children, 'Nincs megadva', (item) => `${item.parentSlug}/${item.slug}`, (item) => item.name);
  });

  const today = new Date();
  const dateOnly = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const maxExpiry = new Date(today);
  maxExpiry.setDate(maxExpiry.getDate() + 90);
  offerForm.elements.expiresAt.min = dateOnly(today);
  offerForm.elements.expiresAt.max = dateOnly(maxExpiry);
  offerForm.elements.email.value = document.body.dataset.employerEmail || '';

  offerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!catalogReady || !offerForm.reportValidity()) return;
    if (!offerForm.elements.phone.value.trim() && !offerForm.elements.email.value.trim()) {
      setMessage(offersStatus, 'Legalább egy nyilvános elérhetőséget adjon meg: telefon vagy e-mail.', 'error');
      return;
    }
    const form = new FormData(offerForm);
    const payload = {
      action: 'submit',
      title: String(form.get('title') || '').trim(),
      company: String(form.get('company') || '').trim(),
      description: String(form.get('description') || '').trim(),
      county: String(form.get('county') || ''),
      city: String(form.get('city') || '').trim(),
      category: String(form.get('category') || ''),
      subcategory: String(form.get('subcategory') || ''),
      workType: String(form.get('workType') || ''),
      positions: Number(form.get('positions')),
      phone: String(form.get('phone') || '').trim(),
      email: String(form.get('email') || '').trim(),
      expiresAt: String(form.get('expiresAt') || ''),
      consent: form.get('consent') === 'on',
    };
    offerSubmit.disabled = true;
    offerSubmit.textContent = 'Beküldés…';
    setMessage(offerMessage, 'Álláshirdetés beküldése…');
    try {
      const result = await api('./php/hu-employment-offers.php', {
        method: 'POST',
        headers: { 'X-CSRF-Token': offersCsrfToken },
        body: JSON.stringify(payload),
      });
      offerForm.reset();
      offerForm.elements.email.value = document.body.dataset.employerEmail || '';
      offerForm.elements.expiresAt.min = dateOnly(new Date());
      offerForm.elements.expiresAt.max = dateOnly(maxExpiry);
      setMessage(offerMessage, result.status === 'pending' ? 'Az álláshirdetést beküldtük, ellenőrzésre vár.' : 'Az álláshirdetést beküldtük.', 'success');
      await loadOffers();
    } catch (error) {
      setMessage(offerMessage, error.message || 'A beküldés nem sikerült. Az űrlap adatai megmaradtak.', 'error');
    } finally {
      offerSubmit.disabled = !catalogReady;
      offerSubmit.textContent = 'Küldés ellenőrzésre';
    }
  });

  offersRefresh.addEventListener('click', loadOffers);
  $('#employer-logout').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    setMessage(accountMessage, 'Kilépés folyamatban…');
    try {
      const status = await api('./php/email-registration-api.php?role=megrendelo&action=status', { cache: 'no-store' });
      const token = typeof status.csrfToken === 'string' ? status.csrfToken : '';
      if (!token) throw new Error('A biztonságos kilépéshez szükséges token nem érhető el. Próbálja újra.');
      await api('./php/email-registration-api.php?role=megrendelo&action=logout', {
        method: 'POST',
        headers: { 'X-CSRF-Token': token },
        body: JSON.stringify({}),
      });
      window.location.assign('/registration.php?role=megrendelo&mode=login');
    } catch (error) {
      setMessage(accountMessage, error.message || 'A kilépés nem sikerült.', 'error');
      button.disabled = false;
    }
  });

  window.addEventListener('pageshow', () => {
    loadJobs();
    loadOffers();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      loadJobs();
      loadOffers();
    }
  });
  loadCatalog();
})();
