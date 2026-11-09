(() => {
  'use strict';
  const form = document.getElementById('ar-owner-form');
  if (!form) return;
  const status = document.getElementById('ar-owner-status');
  const loading = document.getElementById('ar-owner-loading');
  const fieldsHost = document.getElementById('ar-owner-fields');
  const imagesHost = document.getElementById('ar-owner-images');
  const fileInput = document.getElementById('ar-image-file');
  const submitButton = document.getElementById('ar-submit');
  const params = new URLSearchParams(location.search);
  const context = { kind: params.get('kind'), id: params.get('id'), bucket: params.get('bucket') };
  let csrfToken = '';
  let baseVersion = null;
  let fields = [];
  let images = [];
  let imageLimit = 0;
  let busy = false;

  const showMessage = (message, kind = 'info') => {
    status.textContent = message;
    status.dataset.kind = kind;
  };
  const request = async (body = null) => {
    const url = new URL('/php/ad-revisions.php', location.origin);
    url.searchParams.set('action', 'load');
    url.searchParams.set('kind', context.kind || '');
    url.searchParams.set('id', context.id || '');
    url.searchParams.set('bucket', context.bucket || '');
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken } : { 'Accept': 'application/json' },
      body: body ? JSON.stringify({ ...body, kind: context.kind, id: context.id, bucket: context.bucket }) : undefined
    });
    let payload;
    try { payload = await response.json(); } catch (_) { throw new Error('A szerver válasza nem olvasható. Próbálja újra.'); }
    if (!response.ok || payload.ok === false) {
      const error = new Error(typeof payload.error === 'string' ? payload.error : typeof payload.message === 'string' ? payload.message : 'A művelet nem sikerült.');
      error.status = response.status;
      error.payload = payload;
      throw error;
    }
    return payload;
  };
  const fieldId = (key, index) => `ar-field-${index}-${String(key).replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  const renderFields = (data) => {
    fieldsHost.replaceChildren();
    fields.forEach((field, index) => {
      const wrap = document.createElement('label');
      wrap.className = `ar-field${field.type === 'textarea' ? ' ar-field--wide' : ''}`;
      wrap.htmlFor = fieldId(field.key, index);
      wrap.append(document.createTextNode(String(field.label || field.key)));
      const input = field.type === 'textarea' ? document.createElement('textarea') : document.createElement('input');
      input.id = fieldId(field.key, index);
      input.name = String(field.key);
      input.dataset.fieldKey = String(field.key);
      input.value = typeof data[field.key] === 'string' ? data[field.key] : '';
      input.maxLength = Number.isFinite(Number(field.maxLength)) && Number(field.maxLength) > 0 ? Number(field.maxLength) : 2000;
      if (field.type === 'date') input.type = 'date';
      else if (field.type !== 'textarea') input.type = 'text';
      input.required = Boolean(field.required);
      input.setAttribute('aria-required', field.required ? 'true' : 'false');
      wrap.append(input);
      if (field.maxLength) {
        const small = document.createElement('small');
        small.textContent = `Legfeljebb ${field.maxLength} karakter.`;
        wrap.append(small);
      }
      fieldsHost.append(wrap);
    });
  };
  const renderImages = () => {
    imagesHost.replaceChildren();
    if (!images.length) {
      const empty = document.createElement('div');
      empty.className = 'ar-image-empty';
      empty.textContent = 'Nincs kiválasztott kép. A képfeltöltés nem kötelező, ha a hirdetéshez nincs szükség képre.';
      imagesHost.append(empty);
    }
    images.forEach((image, index) => {
      const card = document.createElement('article');
      card.className = 'ar-image-card';
      const img = document.createElement('img');
      img.src = image.url;
      img.alt = `Hirdetés képe ${index + 1}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ar-image-remove';
      remove.textContent = 'Kép eltávolítása';
      remove.setAttribute('aria-label', `Hirdetés képének eltávolítása: ${index + 1}. kép`);
      remove.addEventListener('click', () => { images.splice(index, 1); renderImages(); });
      card.append(img, remove);
      imagesHost.append(card);
    });
    const canAdd = imageLimit > 0 && images.length < imageLimit;
    fileInput.disabled = !canAdd || busy;
    fileInput.closest('.ar-upload').hidden = !canAdd;
    document.getElementById('ar-image-limit-copy').textContent = imageLimit
      ? `Legfeljebb ${imageLimit} kép · JPG, PNG vagy WebP · legfeljebb 2 MB képenként.`
      : 'A hirdetéshez nem tölthető fel további kép.';
  };
  const load = async () => {
    try {
      const payload = await request();
      csrfToken = payload.csrfToken || '';
      baseVersion = payload.baseVersion;
      fields = Array.isArray(payload.fields) ? payload.fields : [];
      images = Array.isArray(payload.images) ? payload.images.filter(item => item && typeof item.url === 'string') : [];
      imageLimit = Number(payload.imageLimit) || 0;
      const listing = payload.listing || {};
      document.getElementById('ar-listing-title').textContent = listing.title || 'Hirdetés adatai';
      document.getElementById('ar-listing-ref').textContent = `${listing.kind || context.kind} · #${listing.id || context.id} · ${listing.bucket === 'approved' ? 'jelenleg nyilvános hirdetés' : 'függő hirdetés'}`;
      renderFields(payload.values || {});
      renderImages();
      loading.hidden = true;
      form.hidden = false;
      if (payload.request && payload.request.status === 'pending') {
        showMessage('Ehhez a hirdetéshez már van ellenőrzésre váró javítási kérelem. A mezők továbbra is szerkeszthetők; új beküldéskor a legfrissebb javítás kerül ellenőrzésre.');
      }
    } catch (error) {
      loading.hidden = true;
      showMessage(error.message || 'A hirdetés adatai nem tölthetők be.', 'error');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'ar-button ar-button--secondary';
      retry.textContent = 'Újrapróbálás';
      retry.addEventListener('click', () => { retry.remove(); loading.hidden = false; load(); });
      status.append(document.createElement('br'), retry);
    }
  };
  const readDataURL = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('A kiválasztott kép nem olvasható.'));
    reader.readAsDataURL(file);
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      showMessage('Csak JPG, PNG vagy WebP kép tölthető fel, legfeljebb 2 MB méretben.', 'error');
      return;
    }
    if (images.length >= imageLimit) return;
    busy = true; renderImages(); showMessage('Kép feltöltése folyamatban…');
    try {
      const image = await readDataURL(file);
      const payload = await request({ action: 'upload', image });
      images.push(payload.image);
      renderImages();
      showMessage('A kép hozzáadva. A módosítás a beküldéssel kerül ellenőrzésre.', 'success');
    } catch (error) { showMessage(error.message, 'error'); }
    finally { busy = false; renderImages(); }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const values = {};
    fieldsHost.querySelectorAll('[data-field-key]').forEach(input => { values[input.dataset.fieldKey] = input.value; });
    for (const field of fields) {
      const input = fieldsHost.querySelector(`[data-field-key="${CSS.escape(String(field.key))}"]`);
      if (field.required && (!input || !input.value.trim())) {
        input?.focus();
        showMessage(`Kötelező mező: ${field.label || field.key}.`, 'error');
        return;
      }
    }
    busy = true;
    submitButton.disabled = true;
    try {
      const payload = await request({ action: 'submit', baseVersion, values, images: images.map(item => item.url) });
      const noticeText = payload.noticeState === 'smtp_accepted'
        ? 'A javítás ellenőrzésre vár; még nem került közzétételre. Az értesítő levelet az SMTP-szerver átvette, ez nem igazolja a kézbesítést.'
        : payload.noticeState === 'retry'
          ? 'A javítás ellenőrzésre vár; még nem került közzétételre. Az értesítés küldése újrapróbálásra vár.'
          : 'A javítás ellenőrzésre vár; még nem került közzétételre. Az értesítésküldés jelenleg nincs beállítva.';
      showMessage(noticeText, 'success');
      submitButton.textContent = 'Beküldve ellenőrzésre';
      submitButton.disabled = true;
    } catch (error) {
      if (error.status === 409) showMessage(`${error.message} Az űrlapban megadott adatok megmaradtak. Frissítse az oldalt a legújabb változat betöltéséhez.`, 'error');
      else if (error.status === 422) showMessage(`${error.message} Ellenőrizze a mezőket; a megadott adatok megmaradtak.`, 'error');
      else showMessage(`${error.message} A megadott adatok megmaradtak.`, 'error');
    } finally { busy = false; submitButton.disabled = false; renderImages(); }
  });
  load();
})();
