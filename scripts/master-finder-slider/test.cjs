'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'master-finder-slider.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, 'master-finder-slider.css'), 'utf8');
const moduleShim = { exports: {} };
vm.runInNewContext(source, { module: moduleShim }, { filename: 'master-finder-slider.js' });
const { routeIsFinder, findFinderHero, normalizeArt, languageKey, regionKey, categoryUrl } = moduleShim.exports;

assert.equal(routeIsFinder('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', ''), true);
assert.equal(routeIsFinder('/meister', ''), true);
assert.equal(routeIsFinder('/de/meister', ''), true, 'German region prefix retains the finder route');
assert.equal(routeIsFinder('/bosna/majstori', ''), true, 'Bosnian region prefix retains the finder route');
assert.equal(routeIsFinder('/szakmester/meister', ''), true, 'artifact preview prefix is resolved');
assert.equal(routeIsFinder('/sr/majstori', ''), true, 'native country prefix is resolved');
assert.equal(routeIsFinder('/mojmajstor/hr/majstori/person', ''), false);
assert.equal(routeIsFinder('/meister/profile/123', ''), false);
assert.equal(routeIsFinder('/mesterségek', ''), false);
assert.equal(routeIsFinder('/', '#/masters-search?city=Budapest'), true);

const parent = { parentElement: null, children: [] };
const input = { tagName: 'INPUT' };
const hero = { isConnected: true, textContent: 'Find a local professional', parentElement: parent,
  contains: node => node === heading || node === input, querySelector: selector => selector.includes('input') ? input : null };
const heading = { isConnected: true, textContent: 'Find a local professional', parentElement: hero };
const preservedReactNode = { id: 'preserved-react-node' };
parent.children.push(preservedReactNode, hero);
parent.insertBefore = function (node, before) { this.children.splice(this.children.indexOf(before), 0, node); node.parentElement = this; };
const finder = findFinderHero({ querySelectorAll: () => [heading] });
assert.equal(finder.hero, hero);
assert.equal(finder.before, hero);
assert.deepEqual(parent.children, [preservedReactNode, hero], 'scope discovery does not move or hide React nodes');
const pausedMain = { parentElement: parent, querySelector: selector => selector === 'h1' ? heading : null };
assert.equal(findFinderHero({ querySelector: selector => selector === 'main' ? pausedMain : null }).before, pausedMain, 'paused standalone country finder needs no fake search input');

const makeGroup = prefix => Array.from({ length: 8 }, (_, i) => ({
  key: `${prefix}-${i + 1}`, label: `${prefix} trade ${i + 1}`,
  image: `${prefix}-${i + 1}.webp`, small: `${prefix}-${i + 1}-small.webp`,
  href: `/native-category-base/${prefix}-${i + 1}`,
}));
const montage = {
  home: { image: 'site-home.webp', small: 'site-home-small.webp' },
  auto: { image: 'site-auto.webp', small: 'site-auto-small.webp' },
  services: { image: 'site-services.webp', small: 'site-services-small.webp' },
};
const catalog = { trades: { home: makeGroup('home'), auto: makeGroup('auto'), services: makeGroup('services') }, ...montage };
const normalized = normalizeArt(catalog, 'hu');
assert.equal(normalized.home.length, 8);
assert.equal(normalized.home[0].image, 'home-1.webp');
assert.equal(normalized.auto[7].href, '/native-category-base/auto-8');
assert.equal(normalized.services.scene.image, montage.services.image, 'existing group montages remain available for selector cards');
assert.equal(normalizeArt({ ...catalog, trades: { ...catalog.trades, auto: makeGroup('auto').slice(0, 7) } }, 'hu'), null, 'incomplete rotations never render');
assert.equal(normalizeArt({ ...catalog, trades: { ...catalog.trades, home: makeGroup('home').map((item, i) => i ? item : { ...item, image: '../outside.webp' }) } }, 'hu'), null, 'asset paths cannot escape the images directory');
assert.equal(normalizeArt({ home: montage.home, auto: montage.auto, services: montage.services }, 'hu'), null, 'legacy bootstrap art cannot substitute for full trade data');
const localized = { ...montage, tradesByLanguage: { srLatn: { home: makeGroup('latn'), auto: makeGroup('latn-auto'), services: makeGroup('latn-services') } }, trades: catalog.trades };
assert.equal(normalizeArt(localized, 'srLatn').home[0].key, 'latn-1', 'language-specific photos are preferred');
assert.equal(categoryUrl('/native-category-base/work', '/szakmester'), '/szakmester/native-category-base/work', 'preview links retain artifact base');
assert.equal(categoryUrl('/native-category-base/work', ''), '/native-category-base/work', 'production links remain site-relative');

assert.equal(languageKey({ documentElement: { lang: '' }, body: { textContent: '' } }, 'fachmeister.eu', '/meister'), 'de');
assert.equal(languageKey({ documentElement: { lang: '' }, body: { textContent: '' } }, 'preview.replit.dev', '/meister'), 'hu', 'preview host is not guessed to be German');
assert.equal(languageKey({ documentElement: { lang: 'hr' }, body: { textContent: '' } }, 'mojmajstor.eu', '/majstori'), 'srLatn', 'Serbian platform host outranks generic Croatian document lang');
assert.equal(languageKey({ documentElement: { lang: '' }, body: { textContent: '' } }, 'mojmajstor.eu', '/hr/majstori'), 'hr');
assert.equal(languageKey({ documentElement: { lang: '' } }, 'mojmajstor.eu', '/hrvatska/majstori'), 'hr');
assert.equal(languageKey({ documentElement: { lang: '' } }, 'mojmajstor.eu', '/rs-cyr/мајстори'), 'srCyrl');
assert.equal(languageKey({ documentElement: { lang: 'sr-Cyrl' }, body: { textContent: '' } }, 'preview.replit.dev', '/majstori'), 'srCyrl');
assert.equal(regionKey('/fachmeister/de/meister', '', 'de'), 'de');
assert.equal(regionKey('/at/meister', '', 'de'), 'at');
assert.equal(regionKey('/srbija/majstori', '', 'srLatn'), 'rs-lat');
assert.equal(regionKey('/srbija/мајстори', '', 'srCyrl'), 'rs-cyr');
assert.equal(regionKey('/rs-cyr/мајстори', '', 'srCyrl'), 'rs-cyr');
assert.equal(regionKey('/sr/majstori', '', 'srCyrl'), 'rs-cyr');
assert.equal(regionKey('/rs/majstori', '', 'srLatn'), 'rs-lat');
assert.equal(regionKey('/hrvatska/majstori', '', 'hr'), 'hr');
assert.equal(regionKey('/bosna/majstori', '', 'srLatn'), 'ba');
assert.equal(regionKey('/', '#/slovenija/majstori', 'srLatn'), 'si', 'hash route provides region selection');
assert.equal(regionKey('/crna-gora/majstori', '', 'srLatn'), 'me');
assert.equal(regionKey('/makedonija/majstori', '', 'srLatn'), 'mk');
const regionManifest = { ...catalog, tradesByLanguage: { de: { home: makeGroup('language-home'), auto: makeGroup('language-auto'), services: makeGroup('language-services') } },
  tradesByRegion: { de: { home: makeGroup('regional-home'), auto: makeGroup('regional-auto'), services: makeGroup('regional-services') } } };
assert.equal(normalizeArt(regionManifest, 'de', regionKey('/de/meister', '', 'de')).home[0].key, 'regional-home-1', 'regional photos override language photos for the observed country route');
assert.equal(normalizeArt(regionManifest, 'de').home[0].key, 'language-home-1', 'language photo data remains the nonregional fallback');
assert.equal(normalizeArt({ ...regionManifest, tradesByRegion: { de: { home: [], auto: [], services: [] } } }, 'de', 'de').home[0].key, 'language-home-1', 'incomplete regional data falls back to language rotations');

assert.match(source, /data-trade-index/, 'each trade photo is an accessible selector');
assert.match(source, /items\.map[\s\S]*'<a href="' \+ esc\(categoryUrl\(trade\.href\)\)/, 'every small trade picture directly links to its category');
assert.match(source, /data-group-index/, 'persistent category controls are rendered');
assert.match(source, /remaining:\s*5000[\s\S]*setTimeout\(function \(\)[\s\S]*\}, delay\)/, 'single five-second clock advances each photo');
assert.match(source, /state\.active === 8[\s\S]*state\.group = \(state\.group \+ 1\) % 3/, 'group advances after eight photo steps');
assert.match(source, /fetch\(new URL\('assets\.json', assetRoot\)/, 'full rotations manifest is always fetched after possible stale inline art');
assert.match(source, /visibilitychange/, 'background tabs stop the carousel timer');
assert.match(source, /pagehide[\s\S]*stopMount/, 'route/page teardown disposes the carousel');
assert.match(source, /prefers-reduced-motion:\s*reduce/, 'reduced motion is respected');
assert.doesNotMatch(source, /\\.innerHTML\s*=\s*['"][^'"]*<main/i, 'finder/search DOM is never reconstructed');
assert.match(styles, /grid-template-columns:\s*minmax\(0,\s*49%\)\s+minmax\(0,\s*51%\)/, 'established split JobBoard hero proportions are retained');
assert.match(styles, /\.master-finder-slider__groups\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s, 'three persistent group selectors follow the slider');
assert.match(styles, /Barlow Condensed/, 'visual typography matches the established JobBoard slider');
assert.match(styles, /object-fit:\s*cover/, 'trade photographs are presented as photography');
assert.match(styles, /@media \(max-width:\s*767px\)/, 'mobile layout is provided');
console.log('Master-finder 8-photo rotations, category selectors, language and compatibility checks passed.');
