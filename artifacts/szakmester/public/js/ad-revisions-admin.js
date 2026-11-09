(() => {
  'use strict';
  const panel = document.getElementById('ar-admin-panel');
  if (!panel) return;
  const listHost = document.getElementById('ar-admin-list');
  const count = document.getElementById('ar-admin-count');
  const message = document.getElementById('ar-admin-message');
  const dialog = document.getElementById('ar-review-dialog');
  const compareHost = document.getElementById('ar-comparison');
  const beforeImagesHost = document.getElementById('ar-before-images');
  const imagesHost = document.getElementById('ar-review-images');
  const noteInput = document.getElementById('ar-review-note');
  const imageInput = document.getElementById('ar-admin-image-file');
  const baseUrl = new URL(location.href);
  let csrfToken = '';
  let current = null;
  let dirtyValues = {};
  let requestBusy = false;

  const setNotice = (node, text, kind = 'info') => {
    node.textContent = text;
    node.dataset.kind = kind;
    node.hidden = false;
  };
  const endpointUrl = (api, requestId = null) => {
    const url = new URL(baseUrl.href);
    url.searchParams.set('tab', 'ad-changes');
    url.searchParams.set('ar_api', api);
    if (requestId !== null) url.searchParams.set('request', String(requestId));
    else url.searchParams.delete('request');
    return url;
  };
  const api = async (action, body = null, requestId = null) => {
    const response = await fetch(endpointUrl(action, requestId), {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json', 'Accept': 'application/json' } : { 'Accept': 'application/json' },
      body: body ? JSON.stringify({ ...body, csrfToken }) : undefined
    });
    let payload;
    try { payload = await response.json(); } catch (_) { throw new Error('A szerver válasza nem olvasható.'); }
    if (!response.ok || payload.ok === false) {
      const error = new Error(typeof payload.error === 'string' ? payload.error : typeof payload.message === 'string' ? payload.message : 'A művelet nem sikerült.');
      error.status = response.status;
      throw error;
    }
    if (payload.csrfToken) csrfToken = payload.csrfToken;
    return payload;
  };
  const kindName = kind => ({ master: 'Szakember', job: 'Munka', worker: 'Munkakereső' }[kind] || kind || 'Hirdetés');
  const statusName = value => ({ pending: 'Ellenőrzésre vár', approved: 'Jóváhagyva', rejected: 'Elutasítva', conflict: 'Ütközés' }[value] || value || 'Ismeretlen állapot');
  const renderList = rows => {
    listHost.replaceChildren();
    count.textContent = `${rows.length} kérelem`;
    if (!rows.length) {
      const empty = document.createElement('div');
      empty.className = 'ar-empty';
      empty.textContent = 'Nincs megjeleníthető hirdetésjavítási kérelem.';
      listHost.append(empty);
      return;
    }
    rows.forEach(row => {
      const article = document.createElement('article');
      article.className = 'ar-request-row';
      const detail = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = row.title || 'Cím nélküli hirdetés';
      const meta = document.createElement('div');
      meta.className = 'ar-meta';
      [kindName(row.kind), `#${row.id}`, row.createdAt || ''].filter(Boolean).forEach(text => {
        const span = document.createElement('span'); span.textContent = text; meta.append(span);
      });
      const badge = document.createElement('span');
      badge.className = 'ar-status'; badge.dataset.status = row.status || '';
      badge.textContent = statusName(row.status);
      meta.append(badge);
      const changed = document.createElement('div');
      changed.className = 'ar-changes';
      changed.textContent = Array.isArray(row.changedFields) ? `Érintett mezők: ${row.changedFields.map(item => typeof item === 'string' ? item : item.label || '').filter(Boolean).join(' · ') || 'nincs mezőlista'}` : '';
      detail.append(title, meta, changed);
      const open = document.createElement('button');
      open.type = 'button'; open.className = 'ar-button ar-button--secondary'; open.textContent = 'Összehasonlítás';
      open.addEventListener('click', () => openRequest(row.id));
      article.append(detail, open);
      listHost.append(article);
    });
  };
  const loadList = async () => {
    listHost.replaceChildren();
    const loading = document.createElement('div'); loading.className = 'ar-empty'; loading.textContent = 'A javítási kérelmek betöltése…'; listHost.append(loading);
    try {
      const payload = await api('list');
      renderList(Array.isArray(payload.requests) ? payload.requests : []);
    } catch (error) {
      listHost.replaceChildren();
      const failed = document.createElement('div'); failed.className = 'ar-empty'; failed.textContent = error.message;
      const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'ar-button ar-button--secondary'; retry.textContent = 'Újrapróbálás'; retry.addEventListener('click', loadList);
      failed.append(document.createElement('br'), retry); listHost.append(failed);
    }
  };
  const makeImageCard = (image, index, removable, removed = false) => {
    const card = document.createElement('article'); card.className = `ar-image-card${removed ? ' is-removed' : ''}`;
    const img = document.createElement('img'); img.src = image.url; img.alt = `Hirdetés képe ${index + 1}`;
    card.append(img);
    if (removable) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'ar-image-remove';
      button.textContent = removed ? 'Visszaállítás' : 'Kép eltávolítása';
      button.addEventListener('click', () => {
        const match = current.images.find(item => item.url === image.url);
        if (!match) return;
        match._removed = !match._removed;
        renderImages();
      });
      card.append(button);
    }
    return card;
  };
  const renderImages = () => {
    beforeImagesHost.replaceChildren(); imagesHost.replaceChildren();
    (current.beforeImages || []).forEach((image, i) => {
      const stillPresent = current.images.some(candidate => candidate.url === image.url && !candidate._removed);
      beforeImagesHost.append(makeImageCard(image, i, false, !stillPresent));
    });
    if (!(current.beforeImages || []).length) beforeImagesHost.textContent = 'Nincs korábbi kép.';
    current.images.forEach((image, i) => imagesHost.append(makeImageCard(image, i, true, Boolean(image._removed))));
    if (!current.images.length) imagesHost.textContent = 'Nincs javasolt kép.';
    document.getElementById('ar-admin-image-limit').textContent = `Legfeljebb ${current.imageLimit} kép · JPG, PNG vagy WebP · legfeljebb 2 MB képenként.`;
    imageInput.disabled = current.images.filter(image => !image._removed).length >= current.imageLimit || requestBusy;
  };
  const renderComparison = () => {
    compareHost.replaceChildren();
    const fields = Array.isArray(current.fields) ? current.fields : [];
    fields.forEach((field, index) => {
      const key = String(field.key);
      const old = typeof current.before?.[key] === 'string' ? current.before[key] : '';
      const proposed = typeof dirtyValues[key] === 'string' ? dirtyValues[key] : (typeof current.values?.[key] === 'string' ? current.values[key] : '');
      const changed = old !== proposed || (current.diff || []).some(item => item.key === key && item.removed);
      const box = document.createElement('article'); box.className = `ar-value${changed ? ' ar-value--changed' : ''}`;
      const label = document.createElement('h3'); label.textContent = String(field.label || key);
      const beforeLabel = document.createElement('p'); beforeLabel.className = 'ar-helper'; beforeLabel.textContent = 'Jelenlegi, közzétett érték';
      const before = document.createElement('div'); before.className = 'ar-before'; before.textContent = old || 'Nincs megadva';
      const inputLabel = document.createElement('label'); inputLabel.className = 'ar-field'; inputLabel.textContent = 'Javasolt érték';
      let input;
      if (field.type === 'textarea') input = document.createElement('textarea');
      else { input = document.createElement('input'); input.type = field.type === 'date' ? 'date' : 'text'; }
      input.value = proposed;
      input.maxLength = Number(field.maxLength) > 0 ? Number(field.maxLength) : 2000;
      input.required = Boolean(field.required);
      input.dataset.key = key;
      input.id = `ar-edit-${index}`;
      input.addEventListener('input', () => { dirtyValues[key] = input.value; box.classList.toggle('ar-value--changed', old !== input.value); });
      inputLabel.htmlFor = input.id; inputLabel.append(input);
      box.append(label, beforeLabel, before, inputLabel);
      compareHost.append(box);
    });
    if (!fields.length) {
      const empty = document.createElement('p'); empty.textContent = 'Ehhez a kérelemhez nem érkezett mezőlista.'; compareHost.append(empty);
    }
  };
  const openRequest = async id => {
    current = null; dirtyValues = {};
    compareHost.textContent = 'A részletek betöltése…';
    dialog.showModal();
    try {
      const payload = await api('detail', null, id);
      current = payload.request || {};
      current.fields = payload.fields || [];
      current.before = payload.before || {};
      current.values = payload.values || {};
      current.beforeImages = payload.beforeImages || [];
      current.images = (payload.images || []).map(image => ({ ...image }));
      current.diff = payload.diff || [];
      current.imageLimit = Number(payload.imageLimit) || 0;
      document.getElementById('ar-dialog-title').textContent = current.title || 'Hirdetésjavítás';
      const meta = document.getElementById('ar-dialog-meta');
      meta.textContent = `${kindName(current.kind)} · #${current.id} · ${statusName(current.status)} · ${current.createdAt || ''}`;
      noteInput.value = current.note || '';
      renderComparison(); renderImages();
      setNotice(document.getElementById('ar-dialog-status'), 'A javasolt mezők javíthatók. A régi hirdetés a jóváhagyásig változatlanul látható.', 'info');
      const allowed = current.status === 'pending' || current.status === 'conflict';
      dialog.querySelectorAll('[data-ar-action]').forEach(button => { button.disabled = !allowed; });
    } catch (error) {
      setNotice(document.getElementById('ar-dialog-status'), error.message, 'error');
    }
  };
  const readDataURL = file => new Promise((resolve, reject) => {
    const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('A kép nem olvasható.')); reader.readAsDataURL(file);
  });
  imageInput.addEventListener('change', async () => {
    const file = imageInput.files && imageInput.files[0]; imageInput.value = '';
    if (!file || !current) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setNotice(document.getElementById('ar-dialog-status'), 'Csak JPG, PNG vagy WebP kép tölthető fel, legfeljebb 2 MB méretben.', 'error'); return;
    }
    requestBusy = true; renderImages();
    try {
      const payload = await api('upload', { requestId: current.id, version: current.version, image: await readDataURL(file) });
      current.images.push(payload.image); renderImages();
      setNotice(document.getElementById('ar-dialog-status'), 'A kép hozzáadva a javaslathoz. Mentse a kérelmet a változtatás megőrzéséhez.', 'info');
    } catch (error) { setNotice(document.getElementById('ar-dialog-status'), error.message, 'error'); }
    finally { requestBusy = false; renderImages(); }
  });
  const valuesForSubmit = () => {
    const values = { ...(current.values || {}), ...dirtyValues };
    compareHost.querySelectorAll('[data-key]').forEach(input => { values[input.dataset.key] = input.value; });
    return values;
  };
  const submitAction = async action => {
    if (!current || requestBusy) return;
    const values = valuesForSubmit();
    if (action !== 'reject') {
      const missing = (current.fields || []).find(field => field.required && !(values[field.key] || '').trim());
      if (missing) {
        setNotice(document.getElementById('ar-dialog-status'), `Kötelező mező: ${missing.label || missing.key}.`, 'error');
        compareHost.querySelector(`[data-key="${CSS.escape(String(missing.key))}"]`)?.focus();
        return;
      }
    }
    const buttons = [...dialog.querySelectorAll('[data-ar-action]')];
    requestBusy = true; buttons.forEach(button => { button.disabled = true; });
    try {
      const payload = await api(action, {
        requestId: current.id,
        version: current.version,
        values,
        images: current.images.filter(image => !image._removed).map(image => image.url),
        note: noteInput.value
      });
      setNotice(document.getElementById('ar-dialog-status'), payload.message || 'A művelet sikeresen befejeződött.', 'success');
      if (payload.request) {
        Object.assign(current, payload.request);
        document.getElementById('ar-dialog-title').textContent = current.title || 'Hirdetésjavítás';
        document.getElementById('ar-dialog-meta').textContent = `${kindName(current.kind)} · #${current.id} · ${statusName(current.status)} · ${current.createdAt || ''}`;
      }
      await loadList();
      if (current.status === 'approved' || current.status === 'rejected') buttons.forEach(button => { button.disabled = true; });
    } catch (error) {
      const prefix = error.status === 409 ? 'A kérelem közben módosult. Az űrlapban megadott értékek megmaradtak. ' : '';
      setNotice(document.getElementById('ar-dialog-status'), `${prefix}${error.message}`, 'error');
    } finally {
      requestBusy = false;
      if (current && current.status !== 'approved' && current.status !== 'rejected') buttons.forEach(button => { button.disabled = false; });
    }
  };
  dialog.querySelector('[data-ar-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.querySelectorAll('[data-ar-action]').forEach(button => button.addEventListener('click', () => submitAction(button.dataset.arAction)));
  loadList().then(() => {
    const requested = new URLSearchParams(location.search).get('request');
    if (requested) openRequest(requested);
  });
})();
