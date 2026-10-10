'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, 'master-finder-slider.js'), 'utf8');
const styles = fs.readFileSync(require('node:path').join(__dirname, 'master-finder-slider.css'), 'utf8');
const publisher = fs.readFileSync(require('node:path').join(__dirname, 'publish.cjs'), 'utf8');
const moduleShim = { exports: {} };
vm.runInNewContext(source, { module: moduleShim }, { filename: 'master-finder-slider.js' });
const { routeIsFinder, findFinderHero, normalizeArt, languageKey } = moduleShim.exports;

assert.equal(routeIsFinder('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', ''), true);
assert.equal(routeIsFinder('/meister', ''), true);
assert.equal(routeIsFinder('/szakmester/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', ''), true, 'artifact preview prefix is resolved');
assert.equal(routeIsFinder('/fachmeister/meister', ''), true);
assert.equal(routeIsFinder('/sr/majstori', ''), true, 'native country prefix is resolved');
assert.equal(routeIsFinder('/mojmajstor/hr/majstori/person', ''), false, 'prefixed detail path stays excluded');
assert.equal(routeIsFinder('/majstori', ''), true);
assert.equal(routeIsFinder('/szakmesterek', ''), false, 'short legacy redirect path is not treated as an independent finder mount');
assert.equal(routeIsFinder('/professionisti', ''), true);
assert.equal(routeIsFinder('/specjalisci', ''), true);
assert.equal(routeIsFinder('/meseriasi', ''), true);
assert.equal(routeIsFinder('/meister/profile/john', ''), false, 'detail paths must not mount the slider');
assert.equal(routeIsFinder('/majstori/ivan', ''), false, 'profile paths must not mount the slider');
assert.equal(routeIsFinder('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/123', ''), false, 'finder profile routes remain excluded');
assert.equal(routeIsFinder('/', ''), false);
assert.equal(routeIsFinder('/mesterségek', ''), false);
assert.equal(routeIsFinder('/auth/login', ''), false);
assert.equal(routeIsFinder('/', '#/masters-search?city=Budapest'), true);

const parent = { parentElement: null, children: [] };
const input = { tagName: 'INPUT' };
const hero = {
  isConnected: true,
  textContent: 'Find a local professional',
  parentElement: parent,
  contains: (node) => node === heading || node === input,
  querySelector: (selector) => selector.includes('input') ? input : null
};
const heading = { isConnected: true, textContent: 'Find a local professional', parentElement: hero };
const priorChild = { id: 'preserved-react-node' };
parent.children.push(priorChild, hero);
parent.insertBefore = function (node, before) {
  this.children.splice(this.children.indexOf(before), 0, node);
  node.parentElement = this;
};
const finder = findFinderHero({ querySelectorAll: () => [heading] });
assert.equal(finder.hero, hero, 'mount scope is the existing hero, not a nested search field');
assert.equal(finder.before, hero, 'new slider can be inserted immediately before the hero');
assert.deepEqual(parent.children, [priorChild, hero], 'scope discovery never moves or hides existing React nodes');

const categoryHeading = { isConnected: true, textContent: 'Trade categories', parentElement: null };
assert.equal(findFinderHero({ querySelectorAll: () => [categoryHeading] }), null, 'a category page without the finder search input is ignored');

const catalog = {
  home: { image: 'fachmeister-home-1536.webp', small: 'fachmeister-home-640.webp' },
  auto: { image: 'fachmeister-auto-1536.webp', small: 'fachmeister-auto-640.webp' },
  services: { image: 'fachmeister-services-1536.webp', small: 'fachmeister-services-640.webp' }
};
const normalizedCatalog = normalizeArt(catalog, 'de');
assert.equal(normalizedCatalog[0].image, catalog.home.image, 'country-specific large filenames are used directly');
assert.equal(normalizedCatalog[0].small, catalog.home.small, 'country-specific thumbnail filenames are used directly');
assert.equal(normalizedCatalog[2].image, catalog.services.image, 'all manifest groups are preserved');
assert.equal(normalizeArt({}, 'hu').length, 0, 'a missing manifest does not invent generic artwork URLs');
assert.equal(languageKey({ documentElement: { lang: 'de' }, body: { textContent: '' } }, 'fachmeister.eu', '/meister'), 'de');
assert.equal(languageKey({ documentElement: { lang: 'hr' }, body: { textContent: '' } }, 'mojmajstor.eu', '/sr/majstori'), 'srLatn');
assert.equal(languageKey({ documentElement: { lang: 'hr' }, body: { textContent: '' } }, 'mojmajstor.eu', '/majstori'), 'srLatn');
assert.equal(languageKey({ documentElement: { lang: 'hr' }, body: { textContent: '' } }, 'mojmajstor.eu', '/hr/majstori'), 'hr');
assert.match(source, /data-master-finder-prev/, 'previous control is rendered');
assert.match(source, /data-master-finder-next/, 'next control is rendered');
assert.match(source, /master-finder-slider__pause/, 'pause and resume control is rendered');
assert.match(source, /event\.key === 'ArrowRight'[\s\S]*event\.key === 'ArrowLeft'/, 'keyboard navigation is wired');
assert.match(source, /visibilitychange/, 'background tabs stop the carousel timer');
assert.match(source, /window\.PlatformSlogan[\s\S]*?live\.brandParts/, 'the native wordmark uses the platform brand identity');
assert.match(styles, /grid-template-rows:\s*minmax\(0,\s*1fr\)/, 'desktop grid has a shrinkable row');
assert.match(styles, /\.master-finder-slider__menu\s*\{[^}]*min-height:\s*0/s, 'the menu can shrink to the fixed scene height');
assert.match(styles, /\.master-finder-slider__feature-image\s*\{[^}]*object-fit:\s*contain/s, 'the complete main montage remains visible');
assert.match(styles, /\.master-finder-slider__tile-image img\s*\{[^}]*max-height:\s*100%/s, 'thumbnail intrinsic dimensions cannot expand their cards');
assert.match(styles, /\.master-finder-slider__tiles\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s, 'the familiar three-image selector row is retained');
assert.match(styles, /--mfs-art-backdrop/, 'wide art fields are filled from the active photo without cropping the montage');
assert.match(publisher, /master-finder-first-paint-5/, 'the targeted publisher sets a fresh script cache key');
assert.doesNotMatch(source, /setTimeout\(update,\s*90\)/, 'the first render is not delayed by a resetting DOM debounce');
assert.match(source, /data-master-finder-art/, 'the existing artwork manifest can be available before React renders');
const earlyFinder = { parentElement: parent, querySelector: selector => selector === 'h1' ? heading : null };
const earlyFound = findFinderHero({ querySelector: () => earlyFinder, querySelectorAll: () => [heading] });
assert.equal(earlyFound.hero, earlyFinder, 'stable finder can mount before asynchronous filters create a search input');
assert.equal(earlyFound.input, null, 'input absence must not delay the first slider frame');
const { patchEntry } = require('./publish.cjs');
const entry = Buffer.from('<html><head><script defer src="/js/master-finder-slider.js?v=old"></script></head><body><main>Keep original search</main></body></html>');
const boot = patchEntry(entry, catalog);
assert.deepEqual(patchEntry(boot, catalog), boot, 'bootstrap is idempotent');
assert.equal((boot.toString().match(/src="[^"]*master-finder-slider\.js/g) || []).length, 1, 'single loader');
assert(boot.toString().indexOf('master-finder-slider-style') < boot.toString().indexOf('<body'), 'CSS is discovered in the head');
assert(boot.toString().includes('<script async '), 'loader starts independently of deferred legacy scripts');
assert(boot.toString().includes('<main>Keep original search</main>'), 'original search content stays untouched');
const gate = Buffer.from("<?php $html = file_get_contents(__DIR__ . '/index.html'); echo '<head>503</head>'; ?>");
assert.deepEqual(patchEntry(gate, catalog), gate, 'PHP HTML-reading gate is not patched at its error-response head');
console.log('Master-finder slider scope, route, and asset-manifest checks passed.');
