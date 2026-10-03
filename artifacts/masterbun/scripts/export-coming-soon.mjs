import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCategoryNames } from '../../../scripts/src/prelaunch-category-names.mjs';
import { renderNetworkInfo } from '../../../scripts/src/prelaunch-network-info.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const networkCopy = JSON.parse(await readFile(resolve(projectRoot, 'src/data/network-copy.json'), 'utf8'));
const cataloguePath = resolve(projectRoot, 'src/data/category-catalog.ro.json');
const copyPath = resolve(projectRoot, 'src/data/coming-soon-copy.json');
const stylesheetPath = resolve(projectRoot, 'src/index.css');
const outputPath = resolve(projectRoot, 'public/index.html');

const [catalogue, copy, rawStylesheet] = await Promise.all([
  readFile(cataloguePath, 'utf8').then(JSON.parse),
  readFile(copyPath, 'utf8').then(JSON.parse),
  readFile(stylesheetPath, 'utf8'),
]);

if (
  !catalogue ||
  !Array.isArray(catalogue.groups) ||
  !Array.isArray(catalogue.parents) ||
  !Array.isArray(catalogue.children) ||
  !catalogue.meta ||
  typeof catalogue.meta.sourceUrl !== 'string' ||
  typeof catalogue.meta.capturedAt !== 'string'
) {
  throw new Error('The Romanian catalogue does not match the expected schema.');
}

function requireText(record, field, label, { allowEmpty = false } = {}) {
  if (
    typeof record[field] !== 'string' ||
    (!allowEmpty && !record[field].trim())
  ) {
    throw new Error(`Missing ${field} for ${label}; refusing an incomplete export.`);
  }
}

for (const group of catalogue.groups) {
  requireText(group, 'id', 'catalogue group');
  requireText(group, 'name', `group ${group.id}`);
}
for (const parent of catalogue.parents) {
  requireText(parent, 'id', 'catalogue category');
  requireText(parent, 'groupId', `category ${parent.id}`);
  requireText(parent, 'name', `category ${parent.id}`);
  requireText(parent, 'shortDescription', `category ${parent.id}`, { allowEmpty: true });
  requireText(parent, 'description', `category ${parent.id}`);
  if (!catalogue.groups.some((group) => group.id === parent.groupId)) {
    throw new Error(`Category ${parent.id} refers to missing group ${parent.groupId}.`);
  }
}
for (const child of catalogue.children) {
  requireText(child, 'id', 'catalogue subcategory');
  requireText(child, 'parentId', `subcategory ${child.id}`);
  requireText(child, 'name', `subcategory ${child.id}`);
  requireText(child, 'shortDescription', `subcategory ${child.id}`, { allowEmpty: true });
  requireText(child, 'description', `subcategory ${child.id}`);
  if (!catalogue.parents.some((parent) => parent.id === child.parentId)) {
    throw new Error(`Subcategory ${child.id} refers to missing category ${child.parentId}.`);
  }
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function inlineStyles(source) {
  return source
    .replace(/^@import[^;]+;\s*/gm, '')
    .replace(/@theme inline\s*\{[^}]*\}/s, '');
}

const brandMark = `<span class="brand-mark" aria-hidden="true"><span class="wordmark-first">MASTER</span><span class="wordmark-second">BUN</span><span class="wordmark-domain">.RO</span></span>`;
const groupTotals = new Map();
for (const parent of catalogue.parents) {
  groupTotals.set(parent.groupId, (groupTotals.get(parent.groupId) || 0) + 1);
}

const purposesHtml = copy.purposes
  .map(
    (purpose) => `<article class="purpose-row">
      <span class="purpose-number">${escapeHtml(purpose.number)}</span>
      <h3>${escapeHtml(purpose.title)}</h3>
      <p>${escapeHtml(purpose.description)}</p>
    </article>`,
  )
  .join('\n');

const groupsHtml = catalogue.groups
  .map((group, groupIndex) => {
    const parents = catalogue.parents.filter(
      (parent) => parent.groupId === group.id,
    );
    const parentHtml = parents
      .map((parent) => {
        const children = catalogue.children.filter(
          (child) => child.parentId === parent.id,
        );
        const parentDetails = parent.description
          ? `<details class="parent-description"><summary>${escapeHtml(copy.catalogDescriptionLabel)}</summary><p>${escapeHtml(parent.description)}</p></details>`
          : '';
        const childrenHtml = children.length
          ? `<ul class="child-list">${children
              .map(
                (child) => `<li class="child-item">
                  <details>
                    <summary><span class="child-name">${escapeHtml(child.name)}</span><span class="child-toggle">${escapeHtml(copy.catalogChildDetails)}</span></summary>
                    ${child.shortDescription ? `<p class="child-description">${escapeHtml(child.shortDescription)}</p>` : ''}
                    ${child.description ? `<p class="child-description">${escapeHtml(child.description)}</p>` : ''}
                  </details>
                </li>`,
              )
              .join('')}</ul>`
          : '';
        return `<article class="parent-item">
          <div class="parent-top"><h4>${escapeHtml(parent.name)}</h4></div>
          ${parent.shortDescription ? `<p class="short-description">${escapeHtml(parent.shortDescription)}</p>` : ''}
          ${parentDetails}
          ${childrenHtml}
        </article>`;
      })
      .join('\n');

    return `<section class="group-section" data-catalog-group="${escapeHtml(group.id)}" id="group-${escapeHtml(group.id)}">
      <div class="group-title"><span class="group-index">${String(groupIndex + 1).padStart(2, '0')}</span><h3>${escapeHtml(group.name)}</h3><span class="group-count">${groupTotals.get(group.id) || 0} specializări</span></div>
      <div class="parent-list">${parentHtml}</div>
    </section>`;
  })
  .join('\n');

const groupButtonsHtml = catalogue.groups
  .map(
    (group) =>
      `<button class="group-chip" type="button" data-group-filter="${escapeHtml(group.id)}" aria-pressed="false">${escapeHtml(group.name)}</button>`,
  )
  .join('\n');

const html = `<!doctype html>
<html lang="ro">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(copy.description)}">
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ro_RO">
  <meta property="og:site_name" content="masterbun.ro">
  <meta property="og:title" content="${escapeHtml(copy.title)}">
  <meta property="og:description" content="${escapeHtml(copy.description)}">
  <meta property="og:url" content="https://masterbun.ro/">
   <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='9' fill='%230f1f4a'/%3E%3Ctext x='24' y='32' text-anchor='middle' font-family='system-ui,sans-serif' font-size='19' font-weight='900' fill='%23f97316'%3EMB%3C/text%3E%3C/svg%3E">
  <title>${escapeHtml(copy.title)}</title>
  <style>
${inlineStyles(rawStylesheet)}
  </style>
</head>
<body>
  <main class="site-shell">
    <header class="topbar">
      <a class="brand" href="#top" aria-label="masterbun.ro, începutul paginii">${brandMark}</a>
      <div class="top-note"><span class="status-dot" aria-hidden="true"></span>În curând</div>
    </header>
    <section class="hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(copy.eyebrow)}</p>
        <h1>${escapeHtml(copy.headlineStart)}<br><em>${escapeHtml(copy.headlineEnd)}</em></h1>
        <p class="hero-lead">${escapeHtml(copy.intro)}</p>
      </div>
      <div class="hero-stamp" aria-label="Masterbun.ro, în curând">
        <div class="stamp-inner">
          ${brandMark.replace('class="brand-mark"', 'class="brand-mark stamp-mark"')}
          <span class="stamp-small">România · Europa</span>
          <span class="stamp-bottom">${escapeHtml(copy.heroStampLine)}</span>
        </div>
      </div>
    </section>
    <div class="ticker" aria-label="Meșteri, lucrări, produse">
      <div class="ticker-track">${['Meșteri', 'Lucrări', 'Oportunități', 'Anunțuri', 'Produse'].map((item) => `<span class="ticker-item">${item}</span>`).join('')}</div>
    </div>
    <section class="promise" id="despre">
      <div class="promise-head">
        <div><p class="section-kicker">${escapeHtml(copy.purposeEyebrow)}</p><h2>${escapeHtml(copy.purposeHeading)}</h2></div>
        <p class="promise-intro">${escapeHtml(copy.purposeIntro)}</p>
      </div>
      <div class="purpose-list">${purposesHtml}</div>
    </section>
    ${renderNetworkInfo(networkCopy)}
    <section class="catalogue" id="catalog">
      <div class="catalogue-wrap">
        <div class="catalogue-heading">
          <div><p class="section-kicker">${escapeHtml(copy.catalogueEyebrow)}</p><h2>${escapeHtml(copy.catalogueHeading)}</h2><p class="catalogue-subtitle">${escapeHtml(copy.catalogueIntro)}</p></div>
    <div class="catalogue-total" aria-label="Numărul de categorii"><strong>${catalogue.parents.length}</strong>categorii<br>${catalogue.children.length} subcategorii</div>
        </div>
        <div class="catalogue-tools">
          <label class="search-wrap"><span class="sr-only">${escapeHtml(copy.catalogSearchLabel)}</span><svg class="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.6" stroke="currentColor" stroke-width="1.5"/><path d="m13 13 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><input class="catalogue-search" type="search" placeholder="${escapeHtml(copy.catalogSearchPlaceholder)}"></label>
          <nav class="group-nav" aria-label="Navigare pe domenii"><button class="group-chip active" type="button" data-group-filter="all" aria-pressed="true">${escapeHtml(copy.catalogAllGroups)}</button>${groupButtonsHtml}</nav>
        </div>
        <div class="results-line" aria-live="polite"><span class="results-label">${escapeHtml(copy.catalogAllSummary)}</span><strong class="results-count">${catalogue.parents.length} categorii afișate</strong></div>
        <div class="catalogue-empty" hidden role="status"><strong>${escapeHtml(copy.catalogEmptyTitle)}</strong>${escapeHtml(copy.catalogEmptyNote)}</div>
        ${groupsHtml}
      </div>
    </section>
    <section class="closing">
      <div><h2>${escapeHtml(copy.closingHeading)}</h2><p class="closing-note">${escapeHtml(copy.closingNote)}</p></div>
      <div class="closing-wordmark">${brandMark}</div>
    </section>
    ${renderCategoryNames(catalogue, { id: 'categorii-si-subcategorii', title: 'Toate categoriile și subcategoriile' })}
    <footer class="footer"><span><strong>masterbun.ro</strong> · ${escapeHtml(copy.footerNote)}</span><span>${escapeHtml(copy.footerPromise)}</span></footer>
  </main>
  <script>
    (() => {
      const search = document.querySelector('.catalogue-search');
      const sections = [...document.querySelectorAll('.group-section')];
      const chips = [...document.querySelectorAll('[data-group-filter]')];
      const empty = document.querySelector('.catalogue-empty');
      const label = document.querySelector('.results-label');
      const count = document.querySelector('.results-count');
      let activeGroup = 'all';
      const fold = (value) => value.toLocaleLowerCase('ro').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
      function update() {
        const query = fold(search.value.trim());
        let visibleParents = 0;
        for (const section of sections) {
          const groupAllowed = activeGroup === 'all' || section.dataset.catalogGroup === activeGroup;
          let visibleInGroup = 0;
          for (const parent of section.querySelectorAll('.parent-item')) {
            const ownText = [...parent.children].filter(node => !node.classList.contains('child-list')).map(node => node.textContent).join(' ');
            const parentMatches = !query || fold(ownText).includes(query);
            let matchingChildren = 0;
            for (const child of parent.querySelectorAll('.child-item')) {
              const childMatches = !query || fold(child.textContent).includes(query);
              child.hidden = !parentMatches && !childMatches;
              if (childMatches) matchingChildren += 1;
            }
            parent.hidden = !groupAllowed || !(parentMatches || matchingChildren);
            if (!parent.hidden) visibleInGroup += 1;
          }
          section.hidden = !groupAllowed || visibleInGroup === 0;
          visibleParents += visibleInGroup;
        }
        empty.hidden = visibleParents !== 0;
        count.textContent = visibleParents + ' categorii afișate';
        label.textContent = search.value.trim()
          ? 'Rezultate pentru „' + search.value.trim() + '”'
          : (activeGroup === 'all' ? ${JSON.stringify(copy.catalogAllSummary)} : 'Domeniu selectat');
      }
      search.addEventListener('input', update);
      for (const chip of chips) {
        chip.addEventListener('click', () => {
          activeGroup = activeGroup === chip.dataset.groupFilter ? 'all' : chip.dataset.groupFilter;
          for (const button of chips) {
            const selected = button.dataset.groupFilter === activeGroup;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
          }
          update();
        });
      }
      update();
    })();
  </script>
</body>
</html>
`;

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, html, 'utf8');
// Verify the exact standalone payload through Vite without replacing its React entry.
await writeFile(resolve(projectRoot, 'public/prelaunch-check.html'), html, 'utf8');
console.log(`Static prelaunch page exported to ${outputPath}`);