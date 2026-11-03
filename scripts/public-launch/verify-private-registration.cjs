"use strict";
// A fresh private identity in the owner's mailbox. No public profile/ad is made.
const fs=require("node:fs/promises"),crypto=require("node:crypto"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const{connect,read}=require("../daily-tips/remote.cjs"),{open}=require("./owner-test-mailbox.cjs");
const file="/szakmester.hu/private-data/worker-account-data/worker-accounts.json";
let recipient=process.env.LOOPIA_SMTP_USER;
const tag="hu-private-"+crypto.randomBytes(8).toString("hex");
const result={scope:"private e-mail registration, actual mail delivery, login and logout",tag,checks:[],cleanup:false};
const jar=new Map();let role,fixtureId,mailbox;
async function request(action,payload){
 const url="https://www.szakmester.hu/php/email-registration-api.php?action="+action+"&country=hu&role="+role;
 const headers={Origin:"https://www.szakmester.hu",Cookie:[...jar].map(([k,v])=>k+"="+v).join(";")};
 if(payload){headers["Content-Type"]="application/json";headers["X-CSRF-Token"]=request.csrf;}
 const r=await fetch(url,{method:payload?"POST":"GET",headers,body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(30000)});
 for(const cookie of r.headers.getSetCookie()){const first=cookie.split(";")[0],i=first.indexOf("=");jar.set(first.slice(0,i),first.slice(i+1));}
 const body=await r.json();if(body.csrfToken)request.csrf=body.csrfToken;
 return{status:r.status,body};
}
(async()=>{
 assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient||""),"Owner mailbox required");
 const c=await connect();c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 try{
  const initial=JSON.parse(await read(c,file)),accounts=Object.values(initial.accounts);
  const aliasReceipt=JSON.parse(await fs.readFile("generated-artifacts/hu-critical-repair/temporary-alias-private.json","utf8"));
  assert(aliasReceipt.created&&!aliasReceipt.deleted&&aliasReceipt.forwardingToOwnerConfirmed,"A provisioned owner-only alias is required");
  assert(/^szaktest[a-f0-9]{16}0$/.test(aliasReceipt.recipient.split("@")[0]));
  assert.equal(aliasReceipt.recipient.split("@")[1],recipient.split("@")[1]);
  recipient=aliasReceipt.recipient;
  role=["master","worker"].find(r=>!accounts.some(x=>x.email?.toLowerCase()===recipient.toLowerCase()&&x.role===r&&(x.country==="hu"||x.originDomain==="szakmester.hu")));
  if(!role){
   // The owner already uses both roles: never alter either real account.
   // A uniquely marked test alias stays strictly within that same owned domain.
   throw Error("PRIVATE_ALIAS_ALREADY_REGISTERED");
  }
  result.recipientKind="provider-confirmed temporary alias forwarding only to the owner's existing mailbox";
  assert(!accounts.some(x=>x.email?.toLowerCase()===recipient.toLowerCase()),"Never reuse an existing account");
  mailbox=await open();
  const context=await request("status");assert.equal(context.status,200);assert.equal(context.body.registrationEnabled,true);
  const missingConsent=await request("start",{email:recipient,consent:false});
  assert.equal(missingConsent.status,422);result.checks.push({name:"E-mail registration requires explicit consent",passed:true});
  const started=await request("start",{email:recipient,consent:true});assert.equal(started.status,200,"Registration start status="+started.status+" code="+String(started.body.code||"none"));assert.equal(started.body.ok,true);
  const state=JSON.parse(await read(c,file)),fixture=Object.values(state.accounts).find(x=>x.email?.toLowerCase()===recipient.toLowerCase()&&x.role===role&&(x.country==="hu"||x.originDomain==="szakmester.hu"));
  assert(fixture&&!fixture.verified);fixtureId=fixture.id;
  result.checks.push({name:"Real unverified private registration persisted",passed:true});
  let token;
  for(let attempt=0;attempt<20&&!token;attempt++){
   const answer=await mailbox.command("UID SEARCH UID "+mailbox.firstUid+":* HEADER TO "+mailbox.quote(recipient)+' TEXT "email_start"');
   const ids=(answer.match(/\* SEARCH([^\r\n]*)/)?.[1]||"").trim().split(/\s+/).map(Number).filter(n=>n>=mailbox.firstUid).slice(-5);
   for(const id of ids){
    const raw=await mailbox.command("UID FETCH "+id+" (BODY.PEEK[])");
    const candidates=[raw,raw.replace(/=\r?\n/g,"").replace(/=([0-9A-F]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)))];
    for(const match of raw.matchAll(/Content-Transfer-Encoding: base64[^\r\n]*\r\n(?:[^\r\n]+\r\n)*\r\n([A-Za-z0-9+/\r\n=]+)/gi))candidates.push(Buffer.from(match[1].replace(/\s/g,""),"base64").toString("utf8"));
    for(const body of candidates)for(const match of body.matchAll(/email_start(?:=|%3D)([a-f0-9]{64})/gi)){
     if(crypto.createHash("sha256").update(match[1]).digest("hex")===fixture.emailRegistrationTokenHash)token=match[1];
    }
   }
   if(!token)await new Promise(resolve=>setTimeout(resolve,4000));
  }
  assert(token,"Matching verification message did not arrive in the owner mailbox");
  result.checks.push({name:"Actual verification link delivered to the owner mailbox and matched the private account hash",passed:true});
  const password="Aa9!"+crypto.randomBytes(18).toString("hex");
  const completed=await request("complete",{token,username:tag,password,birthDate:"1990-01-01"});
  assert.equal(completed.status,200);assert.equal(completed.body.ok,true);
  const signedIn=await request("status");assert(signedIn.body.account);assert.equal(signedIn.body.account.id,fixtureId);
  result.checks.push({name:"Verification completes registration and establishes the correct authenticated session",passed:true});
  const publicFeed=await(await fetch("https://www.szakmester.hu/php/hu-public-masters.php")).text();
  assert(!publicFeed.includes(tag));result.checks.push({name:"Private registration never becomes a public professional advertisement",passed:true});
  assert.equal((await request("logout",{})).status,200);assert.equal((await request("status")).body.account,null);
  result.checks.push({name:"Logout removes authenticated identity",passed:true});
  assert.equal((await request("login",{email:recipient,password:password+"wrong"})).status,422);
  assert.equal((await request("login",{email:recipient,password})).status,200);
  assert.equal((await request("status")).body.account.id,fixtureId);
  result.checks.push({name:"Wrong password rejected; correct password restores the same private account",passed:true});
  await request("logout",{});
 }finally{
  mailbox?.close();
  // Remove only this newly created account, never replace the initial store snapshot.
  const current=await read(c,file);
  if(current){
   const state=JSON.parse(current);
   if(!fixtureId){const row=Object.values(state.accounts).find(x=>x.email?.toLowerCase()===recipient.toLowerCase()&&x.role===role&&!x.verified);fixtureId=row?.id;}
   if(fixtureId){
    const own=Object.values(state.accounts).find(x=>x.id===fixtureId);
    assert(!own||own.email.toLowerCase()===recipient.toLowerCase());
    if(Array.isArray(state.accounts))state.accounts=state.accounts.filter(x=>x.id!==fixtureId);
    else delete state.accounts[fixtureId];
    const updated=Buffer.from(JSON.stringify(state,null,2)+"\n"),stage=file+"."+tag+".stage";
    try{
     await c.uploadFrom(Readable.from(updated),stage);
     assert((await read(c,stage)).equals(updated));
     assert((await read(c,file)).equals(current),"Concurrent account write: automatic cleanup stopped to protect real accounts");
     await c.rename(stage,file);
     assert(!Object.values(JSON.parse(await read(c,file)).accounts).some(x=>x.id===fixtureId));
    }finally{await c.remove(stage).catch(()=>{});}
   }
   result.cleanup=true;
  }
  c.close();
  await fs.writeFile("generated-artifacts/hu-critical-repair/private-registration-test.json",JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
 }
})().catch(error=>{console.error("Private registration test:",error.code||error.message);process.exitCode=1;});
