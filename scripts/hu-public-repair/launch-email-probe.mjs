// HU-only real delivery check. Private synthetic fixtures, never public listings.
import fs from "node:fs/promises";
import {randomBytes} from "node:crypto";
const suffix=randomBytes(6).toString("hex"),password=randomBytes(20).toString("hex")+"Aa!";
const deadline=Date.now()+180000,fixtures=[];
const request=async(url,options={})=>fetch(url,{...options,signal:AbortSignal.timeout(18000)});
let api,box,auth;
for(const candidate of ["https://api.mail.tm","https://api.mail.gw"]){
 try {
  const domains=await (await request(candidate+"/domains")).json();
  const domain=domains["hydra:member"].find(r=>r.isActive&&!r.isPrivate)?.domain;
  if(!domain)continue;
  const address="szaklaunch"+suffix+"@"+domain;
  const created=await request(candidate+"/accounts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({address,password})});
  if(!created.ok)continue;
  const token=await (await request(candidate+"/token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({address,password})})).json();
  if(!token.token)continue;
  api=candidate;box=address;auth=token.token;break;
 }catch{}
}
if(!api)throw Error("No private test mailbox available; no production account created.");
await fs.writeFile("/tmp/hu-launch-mailbox.json",JSON.stringify({api,box,auth,password}),{mode:0o600});
for(const role of ["master","worker","megrendelo"]){
 const url="https://www.szakmester.hu/php/email-registration-api.php?country=hu&role="+role;
 const status=await request(url+"&action=status"),state=await status.json();
 const cookie=status.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
 if(!state.registrationEnabled)throw Error(role+": not enabled");
 const r=await request(url+"&action=start",{method:"POST",headers:{Origin:"https://www.szakmester.hu",Cookie:cookie,"Content-Type":"application/json","X-CSRF-Token":state.csrfToken},body:JSON.stringify({email:box,consent:true})});
 const result=await r.json();
 if(!r.ok)throw Error(role+": email start failed "+result.code);
 fixtures.push({role,email:box,password,username:"HUlaunch"+suffix+role,birthDate:"1990-01-01"});
 console.log(role+": registration request accepted; checking real delivery");
}
while(Date.now()<deadline&&fixtures.some(f=>!f.link)){
 try{
  const messages=await (await request(api+"/messages",{headers:{Authorization:"Bearer "+auth}})).json();
  for(const row of messages["hydra:member"]||[]){
   const m=await (await request(api+"/messages/"+row.id,{headers:{Authorization:"Bearer "+auth}})).json();
   const link=(m.text||"").match(/https:\/\/www\.szakmester\.hu\/registration\.php\?[^\s<>]+/)?.[0];
   if(!link)continue;
   const role=new URL(link).searchParams.get("role"),fixture=fixtures.find(f=>f.role===role);
   if(fixture)fixture.link=link;
  }
 }catch{}
 if(fixtures.every(f=>f.link))break;
 await new Promise(r=>setTimeout(r,3500));
}
await fs.writeFile("/tmp/hu-launch-browser-fixtures.json",JSON.stringify(fixtures),{mode:0o600});
const report=fixtures.map(f=>({role:f.role,delivered:!!f.link}));
await fs.mkdir("generated-artifacts/hu-live-launch",{recursive:true});
await fs.writeFile("generated-artifacts/hu-live-launch/email-delivery.json",JSON.stringify({at:new Date().toISOString(),report},null,2));
console.log(JSON.stringify(report));
if(fixtures.some(f=>!f.link))process.exitCode=1;
