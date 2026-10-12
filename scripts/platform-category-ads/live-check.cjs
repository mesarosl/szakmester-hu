// Read-only actual Loopia HTTP checks. Never print credentials, cookies or users.
const fs=require('node:fs/promises');
const endpoint='https://www.szakmester.hu/admin/adriagroup-nexus.php',jar=new Map();
async function request(query={},body,csrf){
 const url=new URL(endpoint);for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);
 const r=await fetch(url,{redirect:'manual',headers:{Accept:'application/json',Cookie:[...jar].map(([k,v])=>k+'='+v).join('; '),...(body?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{})},method:body?'POST':'GET',...(body?{body:JSON.stringify(body)}:{})});
 for(const cookie of r.headers.getSetCookie()){const pair=cookie.split(';')[0],i=pair.indexOf('=');jar.set(pair.slice(0,i),pair.slice(i+1));}
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Not JSON: '+r.status);
 const j=await r.json();if(!r.ok||j.ok===false)throw Error(j.error||'HTTP '+r.status);return j;
}
(async()=>{
 const initial=await request();if(!process.env.ADRIAGROUP_OWNER_PASSWORD)throw Error('Existing owner credential unavailable');
 await request({action:'login'},{password:process.env.ADRIAGROUP_OWNER_PASSWORD},initial.csrf);const auth=await request();
 if(!auth.authenticated)throw Error('Owner authentication failed');
 const results=[];
 for(const c of auth.countries.filter(c=>c.live)){
  try{
   const state=await request({action:'platform-state',country:c.code});
   if(!Array.isArray(state.records)||!state.progress||state.records.some(r=>r.country!==c.code||r.source!=='platform'))throw Error('Invalid country-scoped platform state');
   const warnings=state.records.filter(r=>r.steps?.some(s=>s.step==='category-label'&&s.status==='needs_review')).length;
   const sample=state.records[0];
   const url='https://www.'+sample.domain+'/php/platform-category-ads.php?country='+c.code;
   const r=await fetch(url),feed=await r.json();if(!r.ok||!Array.isArray(feed.records)||feed.records.some(r=>r.country!==c.code||r.source!=='platform'||'steps'in r))throw Error('Public feed invalid/private audit exposed');
   results.push({country:c.code,host:sample.domain,...state.progress,publicFeed:feed.records.length,missingNativeLabels:warnings,mailboxDelivery:'unverified',sampleId:sample.id,sampleCategory:sample.categorySlug});
   console.log(c.code+': protected admin and public feed HTTP verified; '+JSON.stringify(results.at(-1)));
  }catch(e){results.push({country:c.code,error:e.message});console.log(c.code+': actual verification failure: '+e.message);process.exitCode=1;}
 }
 const html=await fetch(endpoint+'?view=platform-category-ads',{headers:{Cookie:[...jar].map(([k,v])=>k+'='+v).join('; ')},redirect:'manual'}),text=await html.text();
 if(html.status!==200||!text.includes('paa-'))throw Error('Protected owner ad HTML unavailable');
 console.log('Authenticated Nexus platform-ad HTML verified; no production content edited by this check.');
 await fs.writeFile('generated-artifacts/platform-category-ads/live-results.json',JSON.stringify({at:new Date().toISOString(),countries:results},null,2));
})().catch(e=>{console.error('Read-only verification stopped: '+e.message);process.exitCode=1;});
