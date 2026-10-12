// Resolve own-ad labels from already-approved live category feeds, never write categories.
const fs=require('node:fs/promises'),{Readable}=require('node:stream'),{connect,download}=require('../src/official-country-mirror.cjs');
const sites={'masterbun.ro':['ro'],'dobrymistrz.pl':['pl'],'fachmeister.eu':['at','de'],'mojmajstor.eu':['hr','rs','si','ba','me','mk'],'werkbijons.eu':['nl']};
(async()=>{
 const client=await connect();try{
 for(const[host,countries]of Object.entries(sites)){
  const remote='/'+host+'/public_html/admin-data/platform-category-ads.json',before=await download(client,remote),store=JSON.parse(before);let changed=0;
  for(const country of countries)for(const locale of country==='rs'?['rs-lat','rs-cyr']:[country]){
   let nodes=[];try{const r=await fetch('https://www.'+host+'/php/category-manager-public.php?feed=1&country='+country+'&locale='+locale,{signal:AbortSignal.timeout(20000)});const j=await r.json();if(r.ok&&j.ok&&Array.isArray(j.nodes))nodes=j.nodes;}catch{}
   let resolved=0;
   for(const row of store.records.filter(r=>r.country===country&&(country!=='rs'||r.script===(locale==='rs-cyr'?'cyr':'lat')))){
    const step=row.steps.find(s=>s.step==='category-label');if(step?.status!=='needs_review')continue;
    const match=nodes.find(n=>n.key===row.categoryKey&&n.id===row.categoryId&&n.slug===row.categorySlug&&n.isActive===true);
    const name=match?.name;if(typeof name!=='string'||!name.trim())continue;
    row.categoryName=name.trim();row.aliases=[...new Set([...row.aliases,name.trim(),match.localizedSlug].filter(Boolean))];
    step.status='ready';step.at=new Date().toISOString();step.detail='Existing active live country category feed, matching canonical key, ID and slug; category data unchanged.';
    resolved++;changed++;
   }
   const pending=store.records.filter(r=>r.country===country&&(country!=='rs'||r.script===(locale==='rs-cyr'?'cyr':'lat'))&&r.steps.some(s=>s.step==='category-label'&&s.status==='needs_review')).length;
   store.audit.push({country,step:'live-category-label-reconciliation',status:pending?'needs_review':'ready',at:new Date().toISOString(),detail:resolved+' own-ad labels resolved from existing '+locale+' category feed; '+pending+' remain warnings. No new categories or translations created.'});
  }
  if(changed||store.audit.length){if(!(await download(client,remote)).equals(before))throw Error('Concurrent own-ad edit; reconciliation stopped');const bytes=Buffer.from(JSON.stringify(store));await client.uploadFrom(Readable.from(bytes),remote+'.label-stage');await client.rename(remote+'.label-stage',remote);if(!(await download(client,remote)).equals(bytes))throw Error('Own-ad reconciliation upload mismatch');await fs.writeFile('generated-artifacts/platform-category-ads/'+host+'/manifest.json',JSON.stringify(store,null,2));}
  console.log(host+': '+changed+' existing native labels resolved; no category data changed.');
 }
 }finally{client.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
