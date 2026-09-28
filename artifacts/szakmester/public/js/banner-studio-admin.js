(function () {
  'use strict';
  const form = document.getElementById('bannerStudioForm');
  if (!form) return;

  const options = form.querySelector('[data-studio-options]');
  const preview = form.querySelector('[data-studio-preview]');
  const slotSelect = form.elements.namedItem('slot');
  const placement = form.elements.namedItem('placement');
  const width = form.elements.namedItem('studioWidth');
  const height = form.elements.namedItem('studioHeight');
  const dimensions = {
    leaderboard: [970, 90], billboard: [970, 250], sidebar: [300, 250],
    mobile: [320, 100], interstitial: [468, 60]
  };
  let objectUrl = '';
  let timer;

  const read = name => {
    const item = form.elements.namedItem(name);
    return item && typeof item.value === 'string' ? item.value.trim() : '';
  };
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  function safeImage(value) {
    if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return value;
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch (_) { return ''; }
  }
  function youtubeId(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
      const host = url.hostname.toLowerCase();
      let id = '';
      if (host === 'youtu.be') id = url.pathname.match(/^\/([a-zA-Z0-9_-]{11})\/?$/)?.[1] || '';
      if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(host)) {
        id = url.pathname === '/watch' ? url.searchParams.get('v') || '' :
          url.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})\/?$/)?.[1] || '';
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    } catch (_) { return ''; }
  }
  function destination() {
    const mode = read('linkMode');
    const input = read('linkInput');
    if (mode === 'profile') {
      return read('advertiserId')
        ? '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/' + encodeURIComponent(read('advertiserId')) : '';
    }
    if (mode === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) ? 'mailto:' + input : '';
    if (mode === 'internal') return input.startsWith('/') && !input.startsWith('//') && !input.includes('\\') ? input : '';
    if (mode !== 'external') return '';
    try {
      const url = new URL(input);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch (_) { return ''; }
  }
  function renderBanner(design, compact, image) {
    const slot = element('aside', 'managed-banner-slot');
    slot.dataset.slotNumber = read('studioPosition') || '1';
    const format = dimensions[read('placement')] ? read('placement') : 'leaderboard';
    const banner = element('div', 'managed-banner managed-banner--' + design + ' managed-banner--' + format);
    banner.dataset.align = read('studioAlign') || 'left';
    banner.dataset.extraAlign = read('studioExtraAlign') || 'left';
    banner.style.setProperty('--sb-width', (Number(read('studioWidth')) || dimensions[format][0]) + 'px');
    banner.style.setProperty('--sb-height', (Number(read('studioHeight')) || dimensions[format][1]) + 'px');
    const id = youtubeId(read('studioYoutube'));
    if (id || image) {
      const media = element('div', 'managed-banner__media');
      if (id && !compact) {
        const iframe = element('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + id;
        iframe.title = 'YouTube-videó: ' + (read('title') || 'Banner');
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allow = 'encrypted-media; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        media.appendChild(iframe);
      } else if (image) {
        const img = element('img');
        img.src = image; img.alt = read('altText') || read('title') || 'Bannerkép';
        media.appendChild(img);
      } else media.appendChild(element('span', '', 'YouTube-videó'));
      banner.appendChild(media);
    }
    const copy = element('div', 'managed-banner__copy');
    copy.appendChild(element('span', 'managed-banner__eyebrow', read('name') || 'Banner'));
    copy.appendChild(element('h2', 'managed-banner__title', read('title') || 'A banner címe'));
    if (read('body')) {
      const body = element('div', 'managed-banner__body');
      const text = compact ? read('body').slice(0, 100) : read('body');
      if (window.SzakmesterBannerText) window.SzakmesterBannerText.render(body, text);
      else body.textContent = text;
      copy.appendChild(body);
    }
    if (read('studioExtra')) copy.appendChild(element('p', 'managed-banner__extra', compact ? read('studioExtra').slice(0, 80) : read('studioExtra')));
    if (destination()) {
      const link = element('a', 'managed-banner__cta', read('studioCta') || 'Részletek');
      link.href = destination(); link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.addEventListener('click', event => event.preventDefault());
      copy.appendChild(link);
    }
    banner.appendChild(copy);
    slot.appendChild(banner);
    return slot;
  }
  function render() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = '';
    const upload = form.elements.namedItem('bannerImage');
    if (upload?.files?.[0] && /^image\/(jpeg|png|gif|webp)$/i.test(upload.files[0].type)) {
      objectUrl = URL.createObjectURL(upload.files[0]);
    }
    const image = objectUrl || safeImage(read('imageUrl'));
    options.querySelectorAll('[data-studio-sample]').forEach(sample => {
      sample.replaceChildren(renderBanner(sample.dataset.studioSample, true, image));
    });
    const selected = form.querySelector('[name="studioDesign"]:checked')?.value || 'editorial';
    preview.replaceChildren(renderBanner(selected, false, image));
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  }
  form.addEventListener('input', schedule);
  form.addEventListener('change', render);
  placement.addEventListener('change', () => {
    if (slotSelect.value !== 'studio') return;
    const [suggestedWidth, suggestedHeight] = dimensions[placement.value] || dimensions.leaderboard;
    width.value = suggestedWidth;
    height.value = suggestedHeight;
    render();
  });
  window.addEventListener('pagehide', () => { if (objectUrl) URL.revokeObjectURL(objectUrl); }, { once: true });
  render();
})();