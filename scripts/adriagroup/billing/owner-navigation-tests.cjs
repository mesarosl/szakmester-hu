const assert = require('node:assert/strict');
const fs = require('node:fs');
const {patchOwnerUI, patchOwnerJS} = require('./publish.cjs');
const source = fs.readFileSync('scripts/adriagroup/module/ui.php', 'utf8');
const section = source.match(/  <section class="view-panel is-hidden" id="view-billing"[\s\S]*?(?=  <section class="loading-state")/)[0];
const original = source.replace(section, '').replace(/.*data-view="billing".*\n/, '') +
  '<section id="adr-invoice-panel" data-mode="nexus" hidden><h2>Old panel</h2></section>';
const result = patchOwnerUI(original, source);
assert.equal((result.match(/id="adr-invoice-panel"/g) || []).length, 1);
assert.equal((result.match(/data-view="billing"/g) || []).length, 1);
assert(result.includes('data-panel="billing"'));
assert(result.indexOf('id="view-billing"') < result.indexOf('id="loading-state"'));
assert.equal(patchOwnerUI(result, source), result);
assert(result.includes('id="view-management"') && result.includes('id="view-campaigns"'));
assert.equal(patchOwnerJS("const panels = ['management', 'mail', 'campaigns'];"), "const panels = ['management', 'mail', 'campaigns', 'billing'];");
assert.equal(patchOwnerJS(patchOwnerJS("const panels = ['management', 'mail', 'campaigns'];")), patchOwnerJS("const panels = ['management', 'mail', 'campaigns'];"));
assert.throws(() => patchOwnerUI(original.replace('id="adr-invoice-panel"', 'id="missing"'), source));
assert.throws(() => patchOwnerJS('unrecognized live UI'));
console.log('Owner billing tab: preservation, fail-closed anchors and idempotency passed.');
