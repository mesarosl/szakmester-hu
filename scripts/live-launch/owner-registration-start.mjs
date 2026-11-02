import fs from "node:fs/promises";
const origin="https://www.szakmester.hu",base="generated-artifacts/hu-owner-audit/private";
await fs.mkdir(base,{recursive:true,mode:0o700});
const existing=JSON.parse(await fs.readFile(base+"/existing-accounts.json"));
const results=[];
for(const role of ["master","megrendelo","worker"]){
 if(existing.some(x=>x.role===role&&x.verified)){results.push({role,status:"existing_verified_untouched"});continue;}
 let cookies=new Map(),csrf;
 async function request(action,body){
  const r=await fetch(origin+"/php/email-registration-api.php?country=hu&role="+role+"&action="+action,{method:body?"POST":"GET",headers:{Origin:origin,Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),...(body?{"Content-Type":"application/json","X-CSRF-Token":csrf}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
  for(const row of r.headers.getSetCookie()){const[k,...v]=row.split(";")[0].split("=");cookies.set(k,v.join("="));}
  const data=await r.json();if(data.csrfToken)csrf=data.csrfToken;return{status:r.status,data};
 }
 const status=await request("status");
 if(status.status!==200||status.data.registrationEnabled!==true)throw Error("Registration unavailable: "+role);
 const invalid=await request("start",{email:"invalid",consent:true});
 if(invalid.status!==422)throw Error("Invalid address not rejected: "+role);
 const noConsent=await request("start",{email:"info@szakmester.hu",consent:false});
 if(noConsent.status!==422)throw Error("Missing consent not rejected: "+role);
 const start=await request("start",{email:"info@szakmester.hu",consent:true});
 results.push({role,invalidEmailRejected:true,missingConsentRejected:true,startStatus:start.status,startCode:start.data.code||null,existingPendingResumed:existing.some(x=>x.role===role&&!x.verified)});
 await fs.writeFile(base+"/session-"+role+".json",JSON.stringify({role,cookies:[...cookies],csrf}),{mode:0o600});
 await fs.writeFile("generated-artifacts/hu-owner-audit/registration-start.json",JSON.stringify({at:new Date().toISOString(),results},null,2),{mode:0o600});
 console.log(JSON.stringify(results.at(-1)));
 if(start.status!==200)throw Error("Registration start failed: "+role+" "+(start.data.code||start.status));
}
