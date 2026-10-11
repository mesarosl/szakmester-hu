// Synthetic, disposable mailboxes only. Credentials/tokens stay in /tmp, never logs.
import fs from "node:fs/promises";
import {randomBytes} from "node:crypto";
const saved=process.argv.includes("--reuse-mailtm")?JSON.parse(await fs.readFile("/tmp/email-registration-mailtm-mailboxes.json","utf8")):null;
const suffix=saved?.suffix??randomBytes(8).toString("hex"),password=saved?.password??randomBytes(20).toString("hex")+"Aa!";
const mailApi=process.argv.includes("--mail-gw")?"https://api.mail.gw":"https://api.mail.tm";
const maildrop=process.argv.includes("--maildrop");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const audit=process.argv.includes("--audit")?(await fs.readFile("/tmp/email-registration-audit-token","utf8")).trim():"";
async function mailbox(index){
 if(maildrop)return {address:"szaktest"+suffix+index+"@maildrop.cc",mailbox:"szaktest"+suffix+index};
 const domains=await (await fetch(mailApi+"/domains")).json();
 const address="test"+suffix+index+"@"+domains["hydra:member"].find(row=>row.isActive&&!row.isPrivate).domain;
 const created=await fetch(mailApi+"/accounts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({address,password})});
 if(!created.ok)throw Error("Mailbox creation failed (HTTP "+created.status+")");
 const account=await created.json();await wait(500);
 const auth=await (await fetch(mailApi+"/token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({address,password})})).json();
 if(!auth.token)throw Error("Mailbox authentication failed");
 return {address,id:account.id,auth:auth.token};
}
const mailboxes=saved?[saved.mailboxes[0],saved.mailboxes[0]]:[await mailbox(0)];
if(!saved){await wait(2000);mailboxes.push(await mailbox(1));}
await fs.writeFile("/tmp/email-registration-cleanup.json",JSON.stringify({mailApi,mailboxes,fixtures:[]}),{mode:0o600});
const cases=[
 ...["master","worker","megrendelo","advertiser"].map(role=>({host:"szakmester.hu",country:"hu",role,mailbox:0,browser:true})),
 {host:"masterbun.ro",country:"ro",role:"worker",mailbox:1},
 {host:"dobrymistrz.pl",country:"pl",role:"advertiser",mailbox:0},
 {host:"werkbijons.eu",country:"nl",role:"megrendelo",mailbox:1},
 ...["at","de"].map((country,i)=>({host:"fachmeister.eu",country,role:i?"advertiser":"master",mailbox:i})),
 ...["hr","si","rs","ba","me","mk"].map((country,i)=>({host:"mojmajstor.eu",country,role:["master","worker","megrendelo","advertiser"][i%4],mailbox:i%2})),
];
if(process.argv.includes("--short"))cases.splice(5);
function client(test){
 const origin="https://www."+test.host;
 let cookies=new Map(),csrf="";
 const request=async(action,payload,role=test.role)=>{
  const url=origin+"/php/email-registration-api.php?country="+test.country+"&role="+role+"&action="+action;
  const res=await fetch(url,{method:payload?"POST":"GET",redirect:"manual",headers:{
   Accept:"application/json",Origin:origin,Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),
   ...(audit?{"X-Registration-Audit":audit}:{}),
   ...(payload?{"Content-Type":"application/json","X-CSRF-Token":csrf}:{})
  },...(payload?{body:JSON.stringify(payload)}:{})});
  for(const cookie of res.headers.getSetCookie()){const [name,...value]=cookie.split(";")[0].split("=");cookies.set(name,value.join("="));}
  const json=(res.headers.get("content-type")||"").includes("application/json")?await res.json():{};
  if(json.csrfToken)csrf=json.csrfToken;
  return {status:res.status,json};
 };
 return {request,origin};
}
const fixtures=[];
for(const [index,test] of cases.entries()){
 const c=client(test),box=mailboxes[test.mailbox],fixture={...test,email:box.address,password,username:"EmailTest"+suffix+index,origin:c.origin};
 const status=await c.request("status");
 if(status.status!==200||typeof status.json.csrfToken!=="string")throw Error(test.host+" "+test.country+" status failed");
 const invalid=await c.request("start",{email:"invalid",consent:true});
 if(invalid.status!==422)throw Error("Input validation failed");
 fixtures.push(fixture);await fs.writeFile("/tmp/email-registration-cleanup.json",JSON.stringify({mailApi,mailboxes,fixtures}),{mode:0o600});
 const start=await c.request("start",{email:box.address,consent:true});
 if(start.status!==200)throw Error(test.host+" "+test.country+" start failed: "+start.json.code);
 console.log(test.host+" "+test.country+" "+test.role+": mail submitted");
 await wait(350);
}
const links=new Map(),deadline=Date.now()+(process.argv.includes("--short")?75000:180000);
while(Date.now()<deadline&&links.size<cases.length){
 for(const box of mailboxes){
  if(maildrop){
   let response;
   try{response=await fetch("https://api.maildrop.cc/graphql",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:"query($box:String!){inbox(mailbox:$box){id}}",variables:{box:box.mailbox}}),signal:AbortSignal.timeout(12000)});}catch{continue;}
   if(!response.ok)continue;
   const list=(await response.json()).data?.inbox||[];
   for(const message of list){
    if(links.has(message.id))continue;
    let r;
    try{r=await fetch("https://api.maildrop.cc/graphql",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:"query($box:String!,$id:String!){message(mailbox:$box,id:$id){data}}",variables:{box:box.mailbox,id:message.id}}),signal:AbortSignal.timeout(12000)});}catch{continue;}
    if(!r.ok)continue;
    const text=(await r.json()).data?.message?.data||"";
    const decoded=text.replace(/=\r?\n/g,"").replace(/=([0-9A-F]{2})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
    const match=decoded.match(/https:\/\/www\.[^\s<>]+\/registration\.php\?[^\s<>]+/);
    if(match)links.set(message.id,match[0]);await wait(250);
   }
   continue;
  }
  const res=await fetch(mailApi+"/messages",{headers:{Authorization:"Bearer "+box.auth}});
  if(!res.ok){await wait(1500);continue;}
  const list=await res.json();
  for(const message of list["hydra:member"]||[]){
   if(links.has(message.id))continue;
   const r=await fetch(mailApi+"/messages/"+message.id,{headers:{Authorization:"Bearer "+box.auth}});if(!r.ok)continue;
   const data=await r.json(),match=(data.text||"").match(/https:\/\/www\.[^\s<>]+\/registration\.php\?[^\s<>]+/);
   if(match)links.set(message.id,match[0]);await wait(200);
  }
 }
 await wait(2500);
}
let passed=0;
for(const fixture of fixtures){
 const matches=[...links.values()].filter(link=>{const u=new URL(link);return u.origin===fixture.origin&&u.searchParams.get("country")===fixture.country&&u.searchParams.get("role")===fixture.role;});
 if(matches.length!==1)throw Error(fixture.host+" "+fixture.country+" "+fixture.role+": actual mailbox delivery not confirmed");
 fixture.link=matches[0];
 if(fixture.browser){console.log(fixture.host+" "+fixture.role+": delivered, browser completion pending");continue;}
 const token=new URL(fixture.link).searchParams.get("email_start"),c=client(fixture);
 await c.request("status");
 const wrong=await c.request("complete",{token,username:fixture.username,password},fixture.role==="master"?"advertiser":"master");
 if(wrong.status!==422)throw Error("Cross-role token accepted");
 const complete=await c.request("complete",{token,username:fixture.username,password});
 if(complete.status!==200)throw Error(fixture.host+" "+fixture.country+" completion failed");
 let state=await c.request("status");if(state.json.account?.role!==fixture.role||state.json.account?.verified!==true)throw Error("Authenticated account failed");
 const replay=await c.request("complete",{token,username:fixture.username,password});if(replay.status!==422)throw Error("Used token replay accepted");
 await c.request("logout",{});await c.request("status");
 if((await c.request("login",{email:fixture.email,password})).status!==200)throw Error("Login failed");
 state=await c.request("status");if(!state.json.account)throw Error("Session persistence failed");
 await c.request("logout",{});passed++;
 console.log(fixture.host+" "+fixture.country+": delivered, complete, replay blocked, login/logout passed");
}
await fs.writeFile("/tmp/email-registration-browser-fixtures.json",JSON.stringify(fixtures.filter(f=>f.browser)),{mode:0o600});
await fs.writeFile("/tmp/email-registration-cleanup.json",JSON.stringify({mailApi,mailboxes,fixtures}),{mode:0o600});
console.log("PASS: "+passed+" country flows; four Hungarian role fixtures delivered for browser testing.");
