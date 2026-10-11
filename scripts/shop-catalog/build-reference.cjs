const fs = require('node:fs');
const crypto = require('node:crypto');
const original = fs.readFileSync('docs/premium-shop-termekcsoportok-jovahagyasra.md','utf8');
const groups = [];
const mainNames = ['BÚTOROK & ASZTALOSÁRU','SZERSZÁMOK & ESZKÖZÖK','ÁRNYÉKOLÁSTECHNIKA','FLÓRA & KERTÉPÍTÉS','KÉZMŰVES TERMÉKEK'];
let main = '', current = null;
for (const line of original.split('\n')) {
  if (/^## /.test(line) && mainNames.some(name=>line.endsWith(name))) { main = mainNames.find(name=>line.endsWith(name)); current = null; }
  else if (main && /^### /.test(line)) { current = {name:main+' / '+line.slice(4),categories:[]}; groups.push(current); }
  else if (current && /^- /.test(line)) current.categories.push(line.slice(2));
  else if (/^## /.test(line)) { main = ''; current = null; }
}
const rows = groups.reduce((n,g)=>n+g.categories.length,0);
if (rows !== 425 || groups.length !== 49) throw Error(`Reference mismatch: ${rows} / ${groups.length}; refusing output.`);
const added = JSON.parse(fs.readFileSync('scripts/shop-catalog/approved-210.json','utf8'));
for (const block of added.blocks) groups.push({name:block.transaction_type+' / '+block.main_block,categories:block.categories});
if (groups.reduce((n,g)=>n+g.categories.length,0) !== 635) throw Error('Additional pack mismatch');
const value = {reference_only:true,source_sha256:crypto.createHash('sha256').update(original).digest('hex'),groups};
fs.writeFileSync('scripts/shop-catalog/approved-reference.json',JSON.stringify(value,null,2)+'\n');
console.log('Approved reference prepared: 425 existing + 210 additional; no SQL import.');
