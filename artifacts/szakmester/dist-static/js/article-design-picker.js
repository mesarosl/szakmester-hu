(function () {
  'use strict';

  const form = document.querySelector('form#article-editor');
  if (!form || form.dataset.designPickerReady === 'true') return;
  form.dataset.designPickerReady = 'true';

  const contentStage = form.querySelector('[data-article-stage="content"]');
  const designStage = form.querySelector('[data-article-stage="design"]');
  const next = form.querySelector('[data-article-next]');
  const back = form.querySelector('[data-article-back]');
  const save = form.querySelector('[data-article-save]');
  const options = form.querySelector('[data-article-options]');
  const preview = form.querySelector('[data-article-preview]');
  const designInput = form.querySelector('input[type="hidden"][name="design"]');
  if (!contentStage || !designStage || !next || !back || !save || !options || !preview || !designInput) return;

  const designs = [
    { id: 'editorial', label: 'Szerkesztőségi', description: 'Nagybetűs felütés, magazinos történetvezetés.' },
    { id: 'guide', label: 'Lépésről lépésre', description: 'Számozott teendők, könnyen követhető folyamat.' },
    { id: 'visual', label: 'Képközpontú', description: 'Erős nyitókép és aszimmetrikus képritmus.' },
    { id: 'workshop', label: 'Műhelynapló', description: 'Sötét, műszaki hangulatú gyakorlati kézikönyv.' },
    { id: 'minimal', label: 'Letisztult', description: 'Csendes, zavartalan olvasási élmény.' }
  ];
  const ids = new Set(designs.map(item => item.id));
  if (!ids.has(designInput.value)) designInput.value = 'editorial';
  let stage = 'content';
  let objectUrls = [];
  let refreshTimer = null;
  let previewData = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }
  function field(name) {
    return form.elements.namedItem(name);
  }
  function value(name) {
    const input = field(name);
    return input && typeof input.value === 'string' ? input.value.trim() : '';
  }
  function safeUrl(raw) {
    const text = String(raw).trim();
    if (!text || /[\x00-\x20\x7f]/.test(text)) return '';
    if (text.startsWith('/') && (text.startsWith('//') || text.includes('..'))) return '';
    if (!text.startsWith('/') && !text.startsWith('https://')) return '';
    try {
      const url = new URL(text, document.baseURI);
      return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.href : '';
    } catch (_) { return ''; }
  }
  function safeImageUrl(raw) {
    if (!String(raw).trim().startsWith('https://')) return '';
    const url = safeUrl(raw);
    if (!url) return '';
    return url;
  }
  function uploadedUrl(file) {
    if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type)) return '';
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    return url;
  }
  function getImage() {
    const upload = field('articleImage');
    if (upload && upload.files && upload.files[0]) return uploadedUrl(upload.files[0]);
    return safeImageUrl(value('image'));
  }
  function getGallery() {
    const urls = value('galleryUrls').split(/\r?\n/).map(s => safeImageUrl(s)).filter(Boolean);
    const fileInputs = Array.from(form.querySelectorAll('input[type="file"]')).filter(input =>
      input.name !== 'articleImage' && (/gallery/i.test(input.name) || input.closest('[data-article-gallery]'))
    );
    fileInputs.forEach(input => Array.from(input.files || []).forEach(file => {
      const url = uploadedUrl(file);
      if (url) urls.push(url);
    }));
    return urls.slice(0, 6);
  }
  function youtubeId(raw) {
    if (!raw) return '';
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:') return '';
      const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
      let id = '';
      if (host === 'youtu.be') id = url.pathname.split('/')[1] || '';
      if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        id = url.pathname === '/watch' ? (url.searchParams.get('v') || '') : (url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/) || [])[1] || '';
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    } catch (_) { return ''; }
  }
  function sanitizeRichText(raw, limit) {
    const container = document.createDocumentFragment();
    if (!raw) return container;
    const excerpt = limit ? raw.slice(0, limit) : raw;
    const source = new DOMParser().parseFromString('<div>' + excerpt + '</div>', 'text/html').body.firstElementChild;
    const allowed = new Set(['P', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'B', 'I', 'BLOCKQUOTE', 'BR', 'FIGURE', 'FIGCAPTION', 'A']);
    const blocked = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON', 'TEMPLATE', 'META', 'LINK', 'BASE', 'VIDEO', 'AUDIO']);
    function copy(node, parent) {
      if (node.nodeType === Node.TEXT_NODE) { parent.appendChild(document.createTextNode(node.textContent || '')); return; }
      if (node.nodeType !== Node.ELEMENT_NODE || blocked.has(node.tagName)) return;
      if (node.tagName === 'IMG') {
        const src = safeImageUrl(node.getAttribute('src') || '');
        if (src) { const img = el('img'); img.src = src; img.alt = node.getAttribute('alt') || ''; img.loading = 'lazy'; parent.appendChild(img); }
        return;
      }
      let destination = parent;
      if (allowed.has(node.tagName)) {
        const tag = node.tagName.toLowerCase();
        if (tag === 'a') {
          const href = safeUrl(node.getAttribute('href') || '');
          destination = href ? el('a') : el('span');
          if (href) { destination.href = href; destination.target = '_blank'; destination.rel = 'noopener noreferrer'; }
        } else destination = el(tag);
        parent.appendChild(destination);
      }
      Array.from(node.childNodes).forEach(child => copy(child, destination));
    }
    const hasElements = Array.from(source.childNodes).some(node => node.nodeType === Node.ELEMENT_NODE);
    if (!hasElements) {
      excerpt.split(/\n\s*\n/).forEach(paragraph => {
        if (!paragraph.trim()) return;
        const p = el('p');
        paragraph.split('\n').forEach((line, i) => {
          if (i) p.appendChild(el('br'));
          p.appendChild(document.createTextNode(line));
        });
        container.appendChild(p);
      });
    } else Array.from(source.childNodes).forEach(node => copy(node, container));
    return container;
  }
  function sections() {
    return Array.from(form.querySelectorAll('[data-article-sections] .article-section')).slice(0, 6).map((section, index) => {
      const read = name => {
        const input = section.querySelector('[name$="[' + name + ']"]');
        return input ? input.value.trim() : '';
      };
      return { heading: read('heading'), body: read('body'), linkLabel: read('linkLabel'), linkUrl: read('linkUrl'), index };
    }).filter(section => section.heading || section.body || section.linkLabel);
  }
  function renderDesign(id, compact, image, gallery, sectionData, videoId) {
    const root = el('div', 'article-design article-design--' + id);
    const hero = el('header', 'article-design__hero');
    if (image) {
      const img = el('img', 'article-design__hero-image');
      img.src = image; img.alt = ''; hero.appendChild(img);
    }
    const heroCopy = el('div', 'article-design__hero-copy');
    heroCopy.appendChild(el('span', 'article-design__category', [value('kind') || 'Tipp', value('category') || 'Szakmai tudástár'].join(' · ')));
    heroCopy.appendChild(el('h2', 'article-design__title', value('title') || 'A cikk címe itt jelenik meg'));
    if (value('subtitle')) heroCopy.appendChild(el('p', 'article-design__subtitle', value('subtitle')));
    if (!compact) {
      const published = field('published');
      heroCopy.appendChild(el('p', 'article-design__meta',
        (value('readMins') || '3') + ' perc olvasás · ' + (published && published.checked ? 'Publikált cikk' : 'Vázlat')));
    }
    hero.appendChild(heroCopy);
    root.appendChild(hero);
    if (value('excerpt')) root.appendChild(el('p', 'article-design__lead', compact ? value('excerpt').slice(0, 160) : value('excerpt')));
    const body = el('div', 'article-design__body');
    body.appendChild(sanitizeRichText(value('content') || 'Itt jelenik meg a cikk tartalma. Válasszon elrendezést a fenti lehetőségek közül.', compact ? 210 : 0));
    root.appendChild(body);
    if (sectionData.length) {
      const wrap = el('div', 'article-design__sections');
      sectionData.slice(0, compact ? 2 : 6).forEach(section => {
        const item = el('section', 'article-design__section');
        if (section.heading) item.appendChild(el('h3', 'article-design__section-title', section.heading));
        if (section.body) {
          const text = el('div', 'article-design__section-text');
          (compact ? section.body.slice(0, 120) : section.body).split(/\r?\n/).forEach((line, lineIndex) => {
            if (lineIndex) text.appendChild(el('br'));
            text.appendChild(document.createTextNode(line));
          });
          item.appendChild(text);
        }
        const href = safeUrl(section.linkUrl);
        if (href && section.linkLabel) {
          const link = el('a', 'article-design__section-link', section.linkLabel);
          link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer'; item.appendChild(link);
        }
        wrap.appendChild(item);
      });
      root.appendChild(wrap);
    }
    if (!compact && gallery.length) {
      const galleryElement = el('div', 'article-design__gallery');
      gallery.forEach((src, index) => {
        const img = el('img');
        img.src = src; img.alt = 'Galériakép ' + (index + 1); img.loading = 'lazy';
        galleryElement.appendChild(img);
      });
      root.appendChild(galleryElement);
    }
    if (!compact && videoId) {
      const video = el('div', 'article-design__video');
      const iframe = el('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + videoId;
      iframe.title = 'YouTube-videó: ' + (value('title') || 'Cikk videója');
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      video.appendChild(iframe); root.appendChild(video);
    }
    return root;
  }
  function render() {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
    objectUrls = [];
    const image = getImage();
    const gallery = getGallery();
    const data = sections();
    const video = youtubeId(value('youtube'));
    previewData = { image, gallery, data, video };
    options.replaceChildren();
    designs.forEach((design, index) => {
      const label = el('label', 'article-design-choice');
      const input = el('input');
      input.type = 'radio'; input.name = 'article-design-choice'; input.value = design.id;
      input.checked = designInput.value === design.id;
      input.setAttribute('aria-label', design.label);
      input.dataset.testid = 'radio-design-' + design.id;
      input.addEventListener('change', () => {
        if (!input.checked) return;
        designInput.value = design.id;
        renderSelected();
      });
      label.appendChild(input);
      const sample = el('div', 'article-design-choice__sample');
      sample.appendChild(renderDesign(design.id, true, image, gallery, data, video));
      label.appendChild(sample);
      const caption = el('span', 'article-design-choice__caption');
      caption.appendChild(el('strong', '', String(index + 1).padStart(2, '0') + ' / ' + design.label));
      caption.appendChild(el('small', '', design.description));
      label.appendChild(caption);
      options.appendChild(label);
    });
    renderSelected(image, gallery, data, video);
  }
  function renderSelected(image, gallery, data, video) {
    if (image === undefined) {
      if (!previewData) { render(); return; }
      ({ image, gallery, data, video } = previewData);
    }
    const heading = el('div', 'article-design-picker__preview-label');
    heading.appendChild(el('span', '', 'Teljes cikkelőnézet · ' + designs.find(item => item.id === designInput.value).label));
    heading.appendChild(el('span', '', 'Csak előnézet, még nincs mentve'));
    preview.replaceChildren(heading, renderDesign(designInput.value, false, image, gallery, data, video));
  }
  function setStage(target) {
    stage = target;
    contentStage.hidden = target !== 'content';
    designStage.hidden = target !== 'design';
    if (target === 'design') {
      save.textContent = field('published')?.checked ? '💾 Mentés és közzététel' : '💾 Vázlat mentése';
      render();
      (designStage.querySelector('h2, h3, [data-article-options]') || options).setAttribute('tabindex', '-1');
      (designStage.querySelector('h2, h3, [data-article-options]') || options).focus({ preventScroll: true });
      designStage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      next.focus({ preventScroll: true });
      contentStage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function validateContent() {
    const invalid = Array.from(contentStage.querySelectorAll('input, select, textarea')).find(input =>
      !input.disabled && !input.checkValidity()
    );
    if (invalid) { invalid.reportValidity(); invalid.focus(); return false; }
    const galleryInput = field('galleryUrls');
    const galleryLines = value('galleryUrls').split(/\r?\n/).map(text => text.trim()).filter(Boolean);
    const galleryUpload = field('galleryImages[]');
    const galleryCount = galleryUpload?.files?.length || 0;
    if (galleryCount > 3 || galleryLines.length + galleryCount > 6 || galleryLines.some(line => !safeImageUrl(line))) {
      galleryInput.setCustomValidity('Legfeljebb hat érvényes HTTPS-kép adható meg, ebből egyszerre legfeljebb három feltöltve.');
      galleryInput.reportValidity(); galleryInput.focus(); return false;
    }
    galleryInput.setCustomValidity('');
    for (const section of Array.from(form.querySelectorAll('[data-article-sections] .article-section'))) {
      const label = section.querySelector('[name$="[linkLabel]"]');
      const url = section.querySelector('[name$="[linkUrl]"]');
      if ((label.value.trim() === '') !== (url.value.trim() === '') || (url.value.trim() && !safeUrl(url.value))) {
        url.setCustomValidity('A linkhez címke és érvényes HTTPS- vagy belső URL szükséges.');
        url.reportValidity(); url.focus(); return false;
      }
      url.setCustomValidity('');
    }
    return true;
  }
  next.addEventListener('click', event => {
    event.preventDefault();
    if (validateContent()) setStage('design');
  });
  back.addEventListener('click', event => { event.preventDefault(); setStage('content'); });
  form.addEventListener('submit', event => {
    if (stage !== 'design') {
      event.preventDefault();
      if (validateContent()) setStage('design');
      return;
    }
    if (!validateContent() || !ids.has(designInput.value)) {
      event.preventDefault();
      setStage('content');
    }
  });
  form.addEventListener('keydown', event => {
    if (stage !== 'content' || event.key !== 'Enter' || event.target.matches('textarea')) return;
    if (event.target.matches('input:not([type="file"]):not([type="checkbox"]):not([type="radio"])')) {
      event.preventDefault();
      if (validateContent()) setStage('design');
    }
  });
  form.addEventListener('input', () => {
    field('galleryUrls')?.setCustomValidity('');
    form.querySelectorAll('[name$="[linkUrl]"]').forEach(input => input.setCustomValidity(''));
    if (stage !== 'design') return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(render, 150);
  });
  form.addEventListener('change', event => {
    if (stage === 'design' && event.target.name !== 'article-design-choice') render();
  });

  const sectionContainer = form.querySelector('[data-article-sections]');
  const addSection = form.querySelector('[data-add-section]');
  function renumberSections() {
    if (!sectionContainer) return;
    Array.from(sectionContainer.querySelectorAll('.article-section')).forEach((section, index) => {
      section.querySelectorAll('[name]').forEach(input => {
        input.name = input.name.replace(/sections\[\d+\]/, 'sections[' + index + ']');
      });
      section.querySelectorAll('[data-section-number]').forEach(node => { node.textContent = String(index + 1).padStart(2, '0'); });
    });
    if (addSection) addSection.disabled = sectionContainer.querySelectorAll('.article-section').length >= 6;
  }
  if (sectionContainer) {
    sectionContainer.addEventListener('click', event => {
      const remove = event.target.closest('[data-remove-section]');
      if (!remove || !sectionContainer.contains(remove)) return;
      event.preventDefault();
      remove.closest('.article-section')?.remove();
      renumberSections();
      if (stage === 'design') render();
    });
  }
  if (sectionContainer && addSection) {
    addSection.addEventListener('click', event => {
      event.preventDefault();
      const index = sectionContainer.querySelectorAll('.article-section').length;
      if (index >= 6) return;
      const section = el('div', 'article-section');
      section.style.cssText = 'border:1px solid #d7dfe1;border-radius:12px;padding:20px;margin:12px 0;background:#fffdfa';
      const row = el('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px';
      const number = el('strong', '', 'Szakasz ' + String(index + 1).padStart(2, '0'));
      const remove = el('button', '', 'Szakasz eltávolítása');
      remove.type = 'button'; remove.dataset.removeSection = '';
      remove.className = 'btn btn-outline-secondary btn-sm';
      row.append(number, remove); section.appendChild(row);
      [
        ['heading', 'Szakasz címe', 'input'],
        ['body', 'Szakasz szövege', 'textarea'],
        ['linkLabel', 'Hivatkozás felirata', 'input'],
        ['linkUrl', 'Hivatkozás URL-je', 'input']
      ].forEach(([key, labelText, tag]) => {
        const label = el('label', 'form-label fw-bold', labelText);
        label.style.cssText = 'display:block;margin-top:10px';
        const input = el(tag, 'form-control');
        input.name = 'sections[' + index + '][' + key + ']';
        if (key === 'linkUrl') input.type = 'text';
        input.maxLength = ({ heading: 140, body: 3000, linkLabel: 100, linkUrl: 500 })[key];
        if (key === 'body') input.rows = 4;
        label.appendChild(input); section.appendChild(label);
      });
      sectionContainer.appendChild(section);
      renumberSections();
      section.querySelector('input')?.focus();
      if (stage === 'design') render();
    });
    renumberSections();
  }
  contentStage.hidden = false;
  designStage.hidden = true;
  save.type = 'submit';
  window.addEventListener('pagehide', () => objectUrls.forEach(url => URL.revokeObjectURL(url)), { once: true });
})();