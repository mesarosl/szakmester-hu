const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{dataset}=require('./locales.cjs');
const data=dataset();
assert.equal(data.records.length,130);
assert.equal(new Set(data.records.map(r=>r.imageFile)).size,130);
assert(!data.records.some(r=>r.phone||r.domain==='mastrolavoro.it'||r.status!=='demo'||!r.isFictional));
for(const[locale,ui] of Object.entries(data.locales)){
 const country=locale==='rsCyr'?'rs':locale,rows=data.records.filter(r=>r.country===country&&(country!=='rs'||r.script===(locale==='rsCyr'?'cyr':'lat')));
 assert.equal(rows.length,10,locale);assert(ui.demoLabel&&ui.note&&ui.title&&ui.summary);
 for(const r of rows){assert(r.city&&r.countryName&&r.imageAlt&&r.imageFile.endsWith('.webp'));assert.equal(r.email,'info@'+r.domain);assert.equal(new URL(r.registrationUrl).searchParams.get('role'),'worker');assert(!r.imageFile.includes('undefined'));}
}
const source=fs.readFileSync('artifacts/szakmester/public/js/worker-promo-ads-v1.js','utf8');
const start=source.indexOf('  const routeAliases'),end=source.indexOf('  function urlFor');
assert(start>=0&&end>start);
const env={URL,script:{src:'https://www.szakmester.hu/js/worker-promo-ads-v1.js'},location:{hostname:'www.szakmester.hu',pathname:'/',hash:'#/munkat-keresok',search:''},document:{documentElement:{lang:'hu'}}};
env.URL=URL;env.window={};
env.safeHref=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}};
vm.createContext(env);vm.runInContext(source.slice(start,end),env);
vm.runInContext(source.slice(source.indexOf('  function internationalRows'),source.indexOf('  function makeCard')),env);
for(const locale of Object.keys(data.locales)){
 const displayed=env.internationalRows(data,locale);
 assert.equal(displayed.length,121);assert.equal(displayed[0].age,38);assert(displayed[0].isAnonymousDemo);
 assert.equal(new URL(displayed[0].registrationUrl).searchParams.get('country'),locale==='rsCyr'?'rs':locale);
 assert.equal(displayed[0].imageUrl,'');
 const rows=displayed.slice(1);
 assert.equal(rows.length,120);assert.equal(new Set(rows.map(r=>r.id)).size,120);
 assert.equal(new Set(rows.slice(0,12).map(r=>r.country)).size,12);
 for(const country of new Set(rows.map(r=>r.country)))assert.equal(rows.filter(r=>r.country===country).length,10);
 for(const row of rows){
  const ui=data.locales[locale];
  assert.equal(row.profession,data.professions[locale][data.roles.indexOf(row.roleKey)]);
  assert.equal(row.countryName,ui.countryNames[row.country]);assert.equal(row.city,ui.cityNames[row.country]);
  assert.equal(row.body,ui.body);assert.equal(row.headline,ui.headline);
  assert.equal(new URL(row.imageUrl).hostname,'www.'+row.domain);
 }
 assert.equal(rows.find(r=>r.country==='rs').script,locale==='rsCyr'?'cyr':'lat');
}
assert.equal(data.locales.de.countryNames.hu,'Ungarn');
assert.equal(data.locales.de.countryNames.tr,'Türkei');
assert.equal(env.internationalRows(data,'de').find(r=>r.country==='hu').city,'Budapest');
const routes={hu:['szakmester.hu','/munkat-keresok'],ro:['masterbun.ro','/caut-loc-de-munca'],pl:['dobrymistrz.pl','/szukam-pracy'],nl:['werkbijons.eu','/werkzoekenden/'],at:['fachmeister.eu','/at/arbeitssuchende'],de:['fachmeister.eu','/de/arbeitssuchende'],hr:['mojmajstor.eu','/hrvatska/trazim-posao'],rs:['mojmajstor.eu','/srbija/trazim-posao'],si:['mojmajstor.eu','/slovenija/iscem-delo'],ba:['mojmajstor.eu','/bosna/trazim-posao'],me:['mojmajstor.eu','/crna-gora/trazim-posao'],mk:['mojmajstor.eu','/makedonija/baram-rabota']};
for(const[country,[host,path]]of Object.entries(routes)){
 env.location.hostname=host;env.location.hash='#'+path;assert.equal(env.market(),country);assert(env.isWorkerRoute(country),country);
 env.location.hash='#/';assert(!env.isWorkerRoute(country));env.location.hash='#/jobs';assert(!env.isWorkerRoute(country));
}
env.location.hostname='mojmajstor.eu';env.location.hash='#/srbija/trazim-posao';env.location.search='?script=cyr';assert.equal(env.market(),'rsCyr');assert(env.isWorkerRoute('rsCyr'));
for(const locale of Object.keys(data.locales))for(const category of data.categories)assert(category.names[env.categoryLocale(locale)],locale+':'+category.id);
assert.equal(data.categories.length,require('../../artifacts/szakmester/public/data/worker-professions.json').filter(row=>row.isActive!==false).length);
assert(!JSON.stringify(data).includes('birthDate'));
assert.deepEqual(data.anonymousExample.desiredCategoryIds,[1120,1118]);
assert(data.records.every(r=>r.experienceCategoryIds.length&&r.desiredCategoryIds.length&&r.age&&r.availability.length));
console.log(`All 13 views: Anonym38 first + original120 demos; ${data.categories.length} categories localized, experience/next-profession fields, local CTA and no public DOB.`);
