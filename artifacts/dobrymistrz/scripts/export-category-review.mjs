import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = new URL('../', import.meta.url);
const [source, catalog] = await Promise.all([
  readFile(new URL('review/source.hu.json', base), 'utf8').then(JSON.parse),
  readFile(new URL('src/data/category-catalog.pl.json', base), 'utf8').then(JSON.parse),
]);

if (!Array.isArray(catalog.groups) || !Array.isArray(catalog.parents) || !Array.isArray(catalog.children)) {
  throw new Error('Polski katalog ma nieprawidłowy format.');
}

const escape = (value = '') =>
  String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);

const sourceRecords = Array.isArray(source)
  ? source
  : source.records;
if (!Array.isArray(sourceRecords) || !sourceRecords.length) {
  throw new Error('Brak pełnego zbioru źródłowych kategorii i podkategorii.');
}
const sourceByKey = new Map(
  sourceRecords.map((record) => [`${record.kind}:${record.id}`, record]),
);

function sourceRecord(record, kind) {
  const original = sourceByKey.get(`${kind}:${record.id}`);
  if (!original) throw new Error(`Brak węgierskiego źródła dla ${kind}:${record.id}`);
  return original;
}

function entry(record, kind) {
  const original = sourceRecord(record, kind);
  const heading = kind === 'parent' ? 'h3' : 'h4';
  const sourceName = original.sourceName || original.name;
  return `<article class="entry">
    <${heading}>${escape(sourceName)} <span aria-hidden="true">→</span> ${escape(record.name)}</${heading}>
    <div class="columns">
      <div lang="hu"><strong>Węgierski oryginał</strong><p>${escape(original.shortDescription)}</p><p>${escape(original.description)}</p></div>
      <div lang="pl"><strong>Polskie tłumaczenie</strong><p>${escape(record.shortDescription)}</p><p>${escape(record.description)}</p></div>
    </div>
  </article>`;
}

const sections = catalog.groups
  .map((group) => {
    const parents = catalog.parents.filter((parent) => parent.groupId === group.id);
    return `<section class="group"><h2>${escape(group.name)}</h2>${parents
      .map((parent) => `<div class="category">${entry(parent, 'parent')}${catalog.children
        .filter((child) => child.parentId === parent.id)
        .map((child) => entry(child, 'child'))
        .join('')}</div>`)
      .join('')}</section>`;
  })
  .join('');

const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>dobrymistrz.pl — porównanie kategorii: węgierski i polski</title><style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1400px;padding:32px;font:16px/1.6 system-ui,sans-serif;color:#203630;background:#f1eee5}h1{font:500 38px/1.12 Georgia,serif;letter-spacing:-.04em}h2{margin-top:48px;border-bottom:1px solid #203630;padding-bottom:10px;font:500 30px Georgia,serif}h3{font:500 22px Georgia,serif}h4{font:500 18px Georgia,serif}.category{border-bottom:1px solid #c9c3b7;padding:20px 0}.entry{margin-bottom:28px}.entry h3,.entry h4{margin-bottom:12px}.columns{display:grid;grid-template-columns:1fr 1fr;gap:18px}.columns>div{background:#e8e4d9;border:1px solid #c9c3b7;padding:18px}p{white-space:pre-line;color:#53625a}.search{position:sticky;top:0;background:#f1eee5;padding:12px 0;border-bottom:1px solid #c9c3b7}.search input{font:inherit;width:min(100%,620px);padding:12px;border:1px solid #aaa395;background:#f8f5ed;color:#203630}[hidden]{display:none!important}@media(max-width:700px){body{padding:18px}.columns{grid-template-columns:1fr;gap:10px}h1{font-size:31px}}
</style></head><body><h1>Dobrymistrz.pl — porównanie kategorii: wersja węgierska i polska</h1><p>${catalog.parents.length} kategorii i ${catalog.children.length} podkategorii, z zachowaniem identyfikatorów, grup oraz relacji między kategoriami i podkategoriami. Zestawienie ułatwia weryfikację polskich tłumaczeń w porównaniu z oryginalnym tekstem węgierskim. To wyłącznie materiały do zapowiedzi przed uruchomieniem — bez rejestracji, publikowania ogłoszeń, pośrednictwa pracy ani zakupów.</p><label class="search">Szukaj w języku węgierskim lub polskim<br><input type="search" aria-label="Szukaj kategorii po węgiersku lub polsku"></label>${sections}<script>const fold=s=>s.toLocaleLowerCase('pl-PL').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');document.querySelector('input').addEventListener('input',event=>{const query=fold(event.target.value.trim());document.querySelectorAll('.category').forEach(section=>section.hidden=!fold(section.textContent).includes(query))});</script></body></html>`;

const output = new URL('review/dobrymistrz-kategoria-ellenorzes.html', base);
await writeFile(output, html, 'utf8');
console.log(`Magyar–lengyel kategória-ellenőrzés elkészült: ${fileURLToPath(output)}`);