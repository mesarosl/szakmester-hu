// Read-only verification plus normal owner login; no settings or data mutation.
const fs=require('node:fs/promises');
async function main(){
 const url='https://www.szakmester.hu/admin/adriagroup-nexus.php';let cookie='';
 async function api(method='GET',payload=null,csrf=''){
  const r=await fetch(url+(method==='POST'?'?action=login':''),{method,headers:{Accept:'application/json',...(cookie?{Cookie:cookie}:{}),...(method==='POST'?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{})},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(25000)});
  for(const h of r.headers.getSetCookie())if(h.startsWith('adr_nexus_owner='))cookie=h.split(';')[0];
  return {status:r.status,data:await r.json()};
 }
 const anon=await api();if(anon.status!==200||anon.data.authenticated!==false||!anon.data.csrf)throw Error();
 const logged=await api('POST',{password:process.env.ADRIAGROUP_OWNER_PASSWORD},anon.data.csrf);
 if(logged.status!==200)throw Error();
 const state=await api();if(state.data.authenticated!==true)throw Error();
 const page=await fetch(url+'?view=friends',{headers:{Cookie:cookie},signal:AbortSignal.timeout(25000)});
 const html=await page.text();if(page.status!==200||!html.includes('friend-preview')||!html.includes('data-view="friends"'))throw Error();
 await fs.writeFile('/tmp/adr-friend-owner-state.json',JSON.stringify({cookies:[{name:'adr_nexus_owner',value:cookie.slice('adr_nexus_owner='.length),domain:'www.szakmester.hu',path:'/admin/',httpOnly:true,secure:true,sameSite:'Strict',expires:-1}],origins:[]}),{mode:0o600});
 for(const file of ['friend-panel.php','adriagroupfriend.php']){
  const r=await fetch('https://www.szakmester.hu/services/adriagroup/module/'+file,{signal:AbortSignal.timeout(25000)});
  if(r.status!==403)throw Error();
 }
 console.log('Owner login, live embedded composer, and direct PHP 403 guards verified. Browser state prepared privately; no settings changed.');
}
main().catch(()=>{console.error('Owner invitation verification unavailable; private details withheld.');process.exitCode=1;});
