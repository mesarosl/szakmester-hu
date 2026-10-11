const {patchAdmin}=require('./publish.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const[site,country]of [['szakmester','hu'],['masterbun','ro'],['fachmeister','de'],['mojmajstor','rs']]){
 const input=fs.readFileSync('generated-artifacts/invoice-release/'+site+'/admin/index.php.next','utf8');
 const next=patchAdmin(input,country);
 assert.equal(patchAdmin(next,country),next,'Repeat patch stays identical');
 const at=next.indexOf("require dirname(__DIR__) . '/services/adriagroup/billing/panel.php'");
 const masters=next.search(/elseif\s*\(\$tab\s*===\s*'masters'\)/);
 const following=next.slice(masters+1).search(/elseif\s*\(\$tab\s*===\s*'workers'\)/)+masters+1;
 assert(at>masters&&at<following,'Panel sits inside the actual master UI, not the login branch');
 assert.equal((next.match(/billing\/panel\.php/g)||[]).length,1,'Exactly one panel');
 assert.equal((next.match(/ADR_INVOICE_SQL_V1/g)||[]).length,1,'Exactly one API hook');
}
console.log('Native panel placement and idempotency passed on the four actual live admin templates.');
