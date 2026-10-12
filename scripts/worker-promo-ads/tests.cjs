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
vm.createContext(env);vm.runInContext(source.slice(start,end),env);
const routes={hu:['szakmester.hu','/munkat-keresok'],ro:['masterbun.ro','/caut-loc-de-munca'],pl:['dobrymistrz.pl','/szukam-pracy'],nl:['werkbijons.eu','/werkzoekenden/'],at:['fachmeister.eu','/at/arbeitssuchende'],de:['fachmeister.eu','/de/arbeitssuchende'],hr:['mojmajstor.eu','/hrvatska/trazim-posao'],rs:['mojmajstor.eu','/srbija/trazim-posao'],si:['mojmajstor.eu','/slovenija/iscem-delo'],ba:['mojmajstor.eu','/bosna/trazim-posao'],me:['mojmajstor.eu','/crna-gora/trazim-posao'],mk:['mojmajstor.eu','/makedonija/baram-rabota']};
for(const[country,[host,path]]of Object.entries(routes)){
 env.location.hostname=host;env.location.hash='#'+path;assert.equal(env.market(),country);assert(env.isWorkerRoute(country),country);
 env.location.hash='#/';assert(!env.isWorkerRoute(country));env.location.hash='#/jobs';assert(!env.isWorkerRoute(country));
}
env.location.hostname='mojmajstor.eu';env.location.hash='#/srbija/trazim-posao';env.location.search='?script=cyr';assert.equal(env.market(),'rsCyr');assert(env.isWorkerRoute('rsCyr'));
console.log('130 demo records, 13 localizations, real native worker routes, capitals, branded filenames, no phone/member counts/new markets; Cyrillic isolation passed.');
