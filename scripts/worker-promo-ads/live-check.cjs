const fs=require('node:fs/promises'),assert=require('node:assert/strict');
const hosts=['szakmester.hu','masterbun.ro','dobrymistrz.pl','werkbijons.eu','fachmeister.eu','mojmajstor.eu'];
(async()=>{
 const report={at:new Date().toISOString(),hosts:[],images:0},cases=[];
 for(const host of hosts){
  const origin='https://www.'+host;
  const response=await fetch(origin+'/data/worker-promo-ads.json',{signal:AbortSignal.timeout(20000)}),data=await response.json();
  assert.equal(response.status,200);assert.equal(data.version,3);
  assert.equal(data.anonymousExample.age,38);assert(data.anonymousExample.isAnonymous38Demo);
  assert.equal(data.categories.length,239);
  for(const locale of Object.keys(data.locales)){
   const language=({at:'de',de:'de',rs:'sr-Latn',rsCyr:'sr-Cyrl',si:'sl',ba:'bs'})[locale]||locale;
   assert(data.locales[locale].details.anonymousBody&&data.locales[locale].details.internationalCta);
   for(const category of data.categories)assert(category.names[language]);
  }
  const expected=130;
  assert.equal(data.records.length,expected);
  assert(data.records.every(r=>r.isFictional===true&&r.source==='platform-marketing'&&r.status==='demo'&&!r.phone&&r.email==='info@'+r.domain));
  assert.equal(new Set(data.records.map(r=>r.country)).size,12);assert.equal(data.locales.de.countryNames.hu,'Ungarn');
  for(const r of data.records)if(r.domain===host)cases.push({host,url:'https://www.'+r.domain+r.imageUrl});
  for(const path of ['/js/worker-promo-ads-v1.js?v=4','/css/worker-promo-ads-v1.css?v=4','/data/advertiser-details-locales.json','/js/bosnia-layout-repair-v1.js?v=4','/css/bosnia-layout-repair-v1.css']){
   const file=await fetch(origin+path,{signal:AbortSignal.timeout(20000)});assert.equal(file.status,200,host+path);const text=await file.text();assert(!/<!doctype html/i.test(text),host+path+' HTML fallback');
  }
  const root=await(await fetch(origin+'/',{signal:AbortSignal.timeout(20000)})).text();assert(root.includes('worker-promo-ads-v1.js'),host+' missing entry module');
  report.hosts.push({host,records:data.records.length,assets:'HTTP verified'});console.log(host+': live localized promo JSON and JS/CSS verified, '+expected+' demo ads.');
 }
 let next=0;await Promise.all(Array.from({length:4},async()=>{while(next<cases.length){const item=cases[next++],response=await fetch(item.url,{signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,item.url);assert(response.headers.get('content-type')?.includes('image/webp'),item.url);const bytes=await response.arrayBuffer();assert(bytes.byteLength>1000&&bytes.byteLength<180000,item.url);report.images++;}}));
 assert.equal(report.images,130);await fs.writeFile('generated-artifacts/worker-promo/live-check.json',JSON.stringify(report,null,2));
 console.log('All 130 live optimized WebP portraits verified. No accounts, registrations or member results altered.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
