const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('scripts/platform-category-ads/ui/public.js','utf8');
const names=['currentRoute','countryFromLocation','isExcludedRoute','normalize','categoryContext','targetFor'];
const blocks=names.map(name=>{
 const start=source.indexOf('  function '+name+'(');assert(start>=0);
 const rest=source.slice(start),end=rest.indexOf('\n  function ',1);return end<0?rest:rest.slice(0,end);
}).join('\n');
const results={isConnected:true,closest:()=>null},main={querySelector:s=>s==='.flex-1.min-w-0'?results:null,querySelectorAll:s=>s==='.flex-1.min-w-0'?[results]:[]};
const env={URLSearchParams,URL,SCRIPT:{dataset:{country:'hu'}},countryAliases:{srbija:'rs',slovenija:'si',hrvatska:'hr',bosna:'ba','crna-gora':'me',makedonija:'mk'},knownCountries:new Set(['hu','ro','pl','nl','at','de','hr','rs','si','ba','me','mk']),categoryRoots:new Set(['kategoria','category']),blockedPath:/(^|\/)admin(\/|$)/i,
window:{location:{hash:'#/kategoria/autobonto',pathname:'/',search:'',hostname:'127.0.0.1'},getComputedStyle:()=>({color:''})},
document:{querySelector:()=>main,querySelectorAll:s=>s==='h1, h2'?[{isConnected:true,textContent:'Autóbontó'},{isConnected:true,textContent:'0 szakembert találtunk'}]:[]}};
vm.createContext(env);vm.runInContext(blocks,env);
const rows=[{categoryId:116,categoryKey:'category:116',categorySlug:'autobonto',categoryName:'Autóbontó',aliases:['autoverwertung']},
{categoryId:116,categoryKey:'subcategory:116',categorySlug:'qa-child',categoryName:'QA child',parentSlug:'autobonto'}];
assert.equal(env.countryFromLocation(),'hu','Explicit isolated/preview country ignored');
let context=env.categoryContext(rows);assert.equal(context.records.length,1);assert.equal(context.key,'category:116');assert.equal(env.targetFor(context),results,'Promotion targeted search/hero instead of existing results');
env.window.location.hash='#/kategoria/autoverwertung';assert.equal(env.categoryContext(rows).records.length,1,'Native alias not matched');
env.window.location.hash='#/category/autobonto/qa-child';context=env.categoryContext(rows);assert.equal(context.key,'subcategory:116','Child route used parent promotion');
env.window.location.hash='#/';assert.equal(env.categoryContext(rows),null,'Home promotion leaked');
env.window.location.hash='#/category?category=116';assert.equal(env.categoryContext(rows),null,'Ambiguous overlapping category/subcategory ID accepted');
env.window.location.hash='';env.window.location.hostname='www.fachmeister.eu';assert.equal(env.countryFromLocation(),'at');
env.window.location.hostname='www.mojmajstor.eu';assert.equal(env.countryFromLocation(),'hr');
env.window.location.hash='#/srbija';assert.equal(env.countryFromLocation(),'rs');
env.window.location.hash='#/slovenija';assert.equal(env.countryFromLocation(),'si');
env.window.location.hash='';
env.window.location.search='?country=de';assert.equal(env.countryFromLocation(),'de');
env.window.location.hash='#/szakmesterek?category=qa-child';
const nativeButton={textContent:'Native profession label not present in exported dictionary',className:'category-choice',getAttribute:()=>null,__reactFiber$qa:{key:'autobonto'}};
env.document.querySelectorAll=s=>s==='main button, [role=\'main\'] button'?[nativeButton]:[];
env.window.getComputedStyle=()=>({color:'rgb(255, 255, 255)'});
assert.equal(env.categoryContext(rows).key,'category:116','Live native keyed selection did not override stale URL');
console.log('Actual public scope functions passed: explicit QA country, existing results, parent/child separation, native alias, no category-result leakage onto home, ambiguous IDs, AT/HR defaults and regional query.');
