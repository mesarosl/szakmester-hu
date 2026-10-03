import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderNetworkInfo } from '../../../scripts/src/prelaunch-network-info.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const networkCopy = JSON.parse(await readFile(resolve(root, 'src/data/network-copy.json'), 'utf8'));
const copyPath = resolve(root, 'src/data/coming-soon-copy.json');
const stylesheetPath = resolve(root, 'src/index.css');
const outputPaths = [
  resolve(root, 'public/index.html'),
  resolve(root, 'public/prelaunch-check.html'),
];
const [copy, stylesheet] = await Promise.all([
  readFile(copyPath, 'utf8').then(JSON.parse),
  readFile(stylesheetPath, 'utf8'),
]);

if (!Array.isArray(copy.purposes) || copy.purposes.length !== 5) {
  throw new Error('The prelaunch page must describe exactly five services.');
}
function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
const brandMark = `<span class="brand-mark" aria-hidden="true"><span class="wordmark-first">MASTRO</span><span class="wordmark-second">LAVORO</span><span class="wordmark-domain">.IT</span></span>`;
const purposes = copy.purposes.map((purpose) => `<article class="purpose-row">
  <span class="purpose-number">${escapeHtml(purpose.number)}</span>
  <h3>${escapeHtml(purpose.title)}</h3>
  <p>${escapeHtml(purpose.description)}</p>
</article>`).join('\n');
const inlineStyles = stylesheet
  .replace(/^@import[^;]+;\s*/gm, '')
  .replace(/@theme inline\s*\{[^}]*\}/s, '');
const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='9' fill='%230f1f4a'/%3E%3Ctext x='24' y='32' text-anchor='middle' font-family='system-ui,sans-serif' font-size='18' font-weight='900' fill='%23f97316'%3EML%3C/text%3E%3C/svg%3E`;

const html = `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(copy.description)}">
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="mastrolavoro.it">
  <meta property="og:title" content="${escapeHtml(copy.title)}">
  <meta property="og:description" content="${escapeHtml(copy.description)}">
  <meta property="og:url" content="https://mastrolavoro.it/">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(copy.title)}">
  <meta name="twitter:description" content="${escapeHtml(copy.description)}">
  <link rel="icon" type="image/svg+xml" href="${favicon}">
  <title>${escapeHtml(copy.title)}</title>
  <style>
${inlineStyles}
  </style>
</head>
<body>
  <main class="site-shell">
    <header class="topbar">
      <a class="brand" href="#top" aria-label="mastrolavoro.it, inizio pagina">${brandMark}</a>
      <div class="top-note"><span class="status-dot" aria-hidden="true"></span>Prossimamente</div>
    </header>
    <section class="hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(copy.eyebrow)}</p>
        <h1>${escapeHtml(copy.headlineStart)}<br><em>${escapeHtml(copy.headlineEnd)}</em></h1>
        <p class="hero-lead">${escapeHtml(copy.intro)}</p>
      </div>
      <div class="hero-stamp" aria-label="mastrolavoro.it, prossimamente">
        <div class="stamp-inner">
          ${brandMark.replace('class="brand-mark"', 'class="brand-mark stamp-mark"')}
          <span class="stamp-small">Italia · Europa</span>
          <span class="stamp-bottom">${escapeHtml(copy.heroStampLine)}</span>
        </div>
      </div>
    </section>
    <div class="ticker" aria-label="Professionisti, lavori, opportunità, annunci e prodotti">
      <div class="ticker-track">${['Professionisti', 'Lavori', 'Opportunità', 'Annunci', 'Prodotti'].map((item) => `<span class="ticker-item">${item}</span>`).join('')}</div>
    </div>
    <section class="promise" id="progetto">
      <div class="promise-head">
        <div><p class="section-kicker">${escapeHtml(copy.purposeEyebrow)}</p><h2>${escapeHtml(copy.purposeHeading)}</h2></div>
        <p class="promise-intro">${escapeHtml(copy.purposeIntro)}</p>
      </div>
      <div class="purpose-list">${purposes}</div>
    </section>
    ${renderNetworkInfo(networkCopy)}
    <section class="closing">
      <div><h2>${escapeHtml(copy.closingHeading)}</h2><p class="closing-note">${escapeHtml(copy.closingNote)}</p></div>
      <div class="closing-wordmark">${brandMark}</div>
    </section>
    <footer class="footer"><span><strong>mastrolavoro.it</strong> · ${escapeHtml(copy.footerNote)}</span><span>${escapeHtml(copy.footerPromise)}</span></footer>
  </main>
</body>
</html>
`;

for (const outputPath of outputPaths) {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, 'utf8');
}
console.log(`Standalone prelaunch HTML written to ${outputPaths.join(' and ')}`);