// Read-only production verification. Credentials/cookies/records never printed.
const endpoint='https://www.szakmester.hu/admin/adriagroup-nexus.php';
const jar=new Map();
async function request(query={},body,csrf){
 const url=new URL(endpoint);for(const [key,value]of Object.entries(query))url.searchParams.set(key,value);
 const response=await fetch(url,{redirect:'manual',headers:{Accept:'application/json',Cookie:[...jar].map(([k,v])=>k+'='+v).join('; '),...(body?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{})},method:body?'POST':'GET',...(body?{body:JSON.stringify(body)}:{})});
 for(const cookie of response.headers.getSetCookie()){const pair=cookie.split(';')[0],i=pair.indexOf('=');jar.set(pair.slice(0,i),pair.slice(i+1));}
 const type=response.headers.get('content-type')||'';
 if(!type.includes('application/json'))throw Error('JSON endpoint unavailable ('+response.status+').');
 const data=await response.json();if(!response.ok||data.ok===false)throw Error('Owner endpoint rejected ('+response.status+').');
 return data;
}
(async()=>{
 const initial=await request();
 if(!process.env.ADRIAGROUP_OWNER_PASSWORD)throw Error('Existing owner credential unavailable.');
 await request({action:'login'},{password:process.env.ADRIAGROUP_OWNER_PASSWORD},initial.csrf);
 const state=await request();
 if(state.authenticated!==true)throw Error('Owner session not established.');
 for(const c of state.countries.filter(c=>c.live===true)){
  try{
   const data=await request({action:'owner-overview',country:c.code,days:30});
   if(!Array.isArray(data.registrations)||!data.totals||!data.analytics)throw Error('Invalid overview shape.');
   if(data.registrations.some(r=>r.country!==c.code))throw Error('Country separation failed.');
   const raw=JSON.stringify(data);
   if(/"(passwordHash|verificationTokenHash|emailRegistrationTokenHash|password_hash)"\s*:/.test(raw))throw Error('Private fields exposed.');
   console.log(c.code+': authenticated overview OK; '+JSON.stringify(data.totals)+'; traffic '+data.analytics.status+'; coverage '+JSON.stringify({emailAccounts:data.coverage.emailAccounts,masterApplications:data.coverage.masterApplications,legacy:data.coverage.legacy}));
  }catch(e){console.log(c.code+': CHECK FAILED — '+e.message);process.exitCode=1;}
 }
 const html=await fetch(endpoint+'?view=owner-overview',{headers:{Cookie:[...jar].map(([k,v])=>k+'='+v).join('; ')},redirect:'manual'});
 const text=await html.text();if(html.status!==200||!text.includes('id="owner-overview"'))throw Error('Owner HTML unavailable.');
 console.log('Authenticated live owner HTML OK. No registrations, approvals, mail or configuration changed.');
})().catch(e=>{console.error('Read-only live check: '+e.message);process.exitCode=1;});
