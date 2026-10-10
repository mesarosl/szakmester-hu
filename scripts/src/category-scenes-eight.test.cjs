'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { patchEntry } = require('./release-category-scenes.cjs');
const sites = ['szakmester', 'fachmeister', 'mojmajstor', 'masterbun', 'dobrymistrz', 'werkbijons'];
for (const site of sites) {
  const root = `artifacts/${site}/public/images/category-scenes/`;
  const manifest = JSON.parse(fs.readFileSync(root + 'assets.json', 'utf8'));
  for (const [language, market] of Object.entries(manifest)) {
    assert.equal(market.scenes.length, 8, `${site}/${language}: eight scenes`);
    assert.equal(new Set(market.scenes.map(scene => scene.image)).size, 8, 'eight distinct photos, not one montage');
    for (const scene of market.scenes) {
      for (const key of ['image', 'small', 'thumbnail']) {
        assert.match(scene[key], /^[a-z0-9-]+\.webp$/);
        assert(fs.existsSync(root + scene[key]), `${site}: existing ${key}`);
      }
    }
  }
  const input = Buffer.from('<html><head><script defer src="/js/category-scenes-slider.js?v=old"></script></head><body><h1>Keep explanatory text</h1><input value="Keep search"><footer>Keep footer</footer></body></html>');
  const patched = patchEntry(input, manifest);
  assert.deepEqual(patchEntry(patched, manifest), patched, 'idempotent bootstrap');
  const html = patched.toString();
  assert.equal((html.match(/src="[^"]*category-scenes-slider\.js/g) || []).length, 1);
  assert(html.includes('<script async '));
  assert(html.includes('data-category-scenes-art='));
  assert(html.indexOf('category-scenes-slider-style') < html.indexOf('<body'));
  assert(html.includes('<h1>Keep explanatory text</h1><input value="Keep search"><footer>Keep footer</footer>'));
  assert(!html.includes('%BASE_URL%'), 'Vite must not double-prefix public HTML assets');
  const gate = Buffer.from("<?php $html=file_get_contents(__DIR__ . '/index.html'); echo '<head>Unavailable</head>'; ?>");
  assert.deepEqual(patchEntry(gate, manifest), gate, 'PHP HTML-reading gate stays untouched');
}
console.log('PASS: six markets, eight distinct photos, existing assets, early idempotent bootstrap, original content/search/footer and PHP gates preserved.');
