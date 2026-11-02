import fs from "node:fs/promises";
import {randomBytes} from "node:crypto";
const out="generated-artifacts/hu-live-launch",api="https://api.mail.tm",origin="https://www.szakmester.hu";
const json=async(url,body,token)=>{const r=await fetch(url,{headers:{...(body?{"Content-Type":"application/json"}:{}),...(token?{Authorization:"Bearer "+token}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error("Mailbox HTTP "+r.status);return r.json();};
const suffix=randomBytes(8).toString("hex"),password=randomBytes(20).toString("hex")+"Aa!";
const domain=(await json(api+"/domains"))["hydra:member"].find(x=>x.isActive&&!x.isPrivate).domain;
const email="livecheck"+suffix+"@"+domain,username="LiveCheck"+suffix;
const box=await json(api+"/accounts",{address:email,password}),auth=await json(api+"/token",{address:email,password});
const fixture={email,password,username,mailboxId:box.id,mailToken:auth.token,mailApi:api,country:"hu",role:"master",createdAt:new Date().toISOString()};
await fs.writeFile(out+"/registration-fixture.json",JSON.stringify(fixture),{mode:0o600});
let cookies=new Map(),csrf;
async function request(action,payload){
 const r=await fetch(origin+"/php/email-registration-api.php?country=hu&role=master&action="+action,{method:payload?"POST":"GET",headers:{Origin:origin,Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),...(payload?{"Content-Type":"application/json","X-CSRF-Token":csrf}:{})},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(35000)});
 for(const row of r.headers.getSetCookie()){const[k,...v]=row.split(";")[0].split("=");cookies.set(k,v.join("="));}
 const d=await r.json();if(d.csrfToken)csrf=d.csrfToken;return{status:r.status,body:d};
}
const status=await request("status");
if(status.status!==200||status.body.registrationEnabled!==true)throw Error("Registration not open");
const invalid=await request("start",{email:"invalid",consent:true});if(invalid.status!==422)throw Error("Invalid email not rejected");
const start=await request("start",{email,consent:true});
await fs.writeFile(out+"/registration-api-evidence.json",JSON.stringify({status:status.status,enabled:status.body.registrationEnabled,invalidEmailStatus:invalid.status,startStatus:start.status,startCode:start.body.code||null}),{mode:0o600});
if(start.status!==200)throw Error("Registration start HTTP "+start.status+" "+(start.body.code||""));
console.log("Live registration accepted; waiting for actual verification email. No public listing created.");
const until=Date.now()+100000;let url;
while(Date.now()<until&&!url){
 const messages=(await json(api+"/messages",null,auth.token))["hydra:member"]||[];
 for(const m of messages){const content=await json(api+"/messages/"+m.id,null,auth.token),body=content.text||content.html?.join(" ")||"";url=body.match(/https:\/\/www\.szakmester\.hu\/registration\.php\?[^\s<"]+/)?.[0];if(url)break;}
 if(!url)await new Promise(r=>setTimeout(r,3500));
}
if(!url)throw Error("Verification email not received within 100 seconds");
fixture.verificationUrl=url.replaceAll("&amp;","&");
await fs.writeFile(out+"/registration-fixture.json",JSON.stringify(fixture),{mode:0o600});
console.log("Verification email delivered to controlled disposable mailbox; private verification link saved.");
