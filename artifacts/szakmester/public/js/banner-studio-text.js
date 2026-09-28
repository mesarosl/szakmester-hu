(function () {
  'use strict';
  const pattern = /(\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|==([^=\n]+)==|_([^_\n]+)_)/g;
  function safeHref(raw) {
    if (!raw || /[\x00-\x20\x7f]/.test(raw) || raw.startsWith('//') || raw.startsWith('/\\')) return '';
    if (raw.startsWith('/')) return window.location.origin + '/#' + raw;
    try {
      const url = new URL(raw);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return '';
      return url.href;
    } catch (_) { return ''; }
  }
  function inline(parent, text) {
    let start = 0;
    for (const match of text.matchAll(pattern)) {
      const index = match.index || 0;
      if (index > start) parent.appendChild(document.createTextNode(text.slice(start, index)));
      if (match[2]) {
        const href = safeHref(match[3]);
        const link = document.createElement(href ? 'a' : 'span');
        link.textContent = match[2];
        if (href) {
          link.href = href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        parent.appendChild(link);
      } else {
        const tag = match[4] ? 'strong' : match[5] ? 'u' : match[6] ? 'mark' : 'em';
        const node = document.createElement(tag);
        node.textContent = match[4] || match[5] || match[6] || match[7];
        parent.appendChild(node);
      }
      start = index + match[0].length;
    }
    if (start < text.length) parent.appendChild(document.createTextNode(text.slice(start)));
  }
  function render(parent, raw) {
    const text = String(raw || '');
    let list = null;
    for (const line of text.split(/\r?\n/)) {
      const bullet = line.match(/^\s*-\s+(.+)$/);
      const numbered = line.match(/^\s*(\d+)\.\s+(.+)$/);
      if (bullet || numbered) {
        const tag = bullet ? 'ul' : 'ol';
        if (!list || list.tagName.toLowerCase() !== tag) {
          list = document.createElement(tag);
          if (numbered) list.start = Number(numbered[1]);
          parent.appendChild(list);
        }
        const item = document.createElement('li');
        inline(item, bullet ? bullet[1] : numbered[2]);
        list.appendChild(item);
        continue;
      }
      list = null;
      if (!line.trim()) continue;
      const heading = line.match(/^\s*##\s+(.+)$/);
      const node = document.createElement(heading ? 'h3' : 'p');
      inline(node, heading ? heading[1] : line);
      parent.appendChild(node);
    }
  }
  window.SzakmesterBannerText = Object.freeze({ render });
})();