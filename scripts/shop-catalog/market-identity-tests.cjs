const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const {patchAdmin,patchHtml}=require('./publish-market-identity.cjs');
const catalog=JSON.parse(fs.readFileSync('scripts/shop-catalog/approved-reference.json','utf8'));
assert.equal(catalog.groups.reduce((n,g)=>n+g.categories.length,0),635);
assert.equal(catalog.groups.length,59);
for(const[site,language]of [['szakmester','hu'],['masterbun','ro'],['fachmeister','de'],['mojmajstor','sr']]){
 const original=fs.readFileSync(`artifacts/${site}/public/admin/index.php`,'utf8');
 const next=patchAdmin(original,language);
 assert.equal(patchAdmin(next,language),next);
 assert.equal((next.match(/ONLINE_MARKET_REFERENCE_V1/g)||[]).length,1);
 assert(next.includes("'online-market' => 'admin_only'"));
 assert(next.includes('if (isAdmin())'));
 assert(next.includes('tab=masters') && next.includes('tab=workers'));
 const path=`/tmp/market-admin-${site}.php`;fs.writeFileSync(path,next);cp.execFileSync('php',['-l',path],{stdio:'ignore'});
}
assert.equal(patchAdmin('<html>Unknown shell</html>','pl'),null);
const html=patchHtml('<head></head>','hu');
assert.equal(patchHtml(html,'hu'),html);
assert.throws(()=>patchHtml('<head></head><head></head>','hu'));
console.log('635 reference entries; four native guarded patches, PHP lint, preservation and idempotency passed.');
