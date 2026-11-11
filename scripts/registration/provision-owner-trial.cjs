"use strict";
// Creates only operator-authorized base accounts. No ad, package or personal-account edits.
const fs=require("node:fs/promises"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const arg=name=>process.argv.find(s=>s.startsWith("--"+name+"="))?.slice(name.length+3);
const owner=arg("owner"),email=owner?.replace("@","+regisztracioteszt@");
const base="https://www.szakmester.hu",publicRoot="/szakmester.hu/public_html/";
const store="/szakmester.hu/private-data/worker-account-data/worker-accounts.json";
const output="generated-artifacts/owner-trial";
(async()=>{
 assert(owner&&/^[^@\s]+@gmail\.com$/.test(owner),"Explicit owner Gmail address required");
 assert(process.env.SZAKMESTER_PROBAFIOK_JELSZO,"Secure trial password is missing");
 const hash=execFileSync("php",["-r",`$p=getenv('SZAKMESTER_PROBAFIOK_JELSZO');if(!is_string($p)||strlen($p)<12||strlen($p)>1024)exit(2);echo password_hash($p,PASSWORD_BCRYPT);`],{encoding:"utf8"});
 const clock=await fetch(base+"/registration.php?role=master&mode=login",{method:"HEAD",signal:AbortSignal.timeout(30000)});
 const remoteNow=Date.parse(clock.headers.get("date"));assert(Number.isFinite(remoteNow),"Live server clock unavailable");
 const cap=crypto.randomBytes(32).toString("hex"),expires=String(Math.floor(remoteNow/1000)+900);
 const name="php/owner-trial-"+crypto.randomBytes(16).toString("hex")+".php",remote=publicRoot+name;
 const source=(await fs.readFile("scripts/registration/owner-trial-provision.php","utf8"))
  .replaceAll("__CAP_HASH__",sha(Buffer.from(cap))).replaceAll("__CAP_EXPIRY__",expires);
 await fs.mkdir(output,{recursive:true});
 const lint=output+"/maintenance.php";await fs.writeFile(lint,source,{mode:0o600});
 execFileSync("php",["-l",lint],{stdio:"ignore"});
 const c=await connect();let uploaded=false;
 const receipt={created:false,roles:[],checks:[],temporaryEndpointRemoved:false,personalAccountUnchanged:false};
 try{
  const original=JSON.parse(await read(c,store));
  assert(!Object.values(original.accounts).some(a=>a.email===email),"Trial account already exists; will not overwrite");
  const owners=Object.values(original.accounts).filter(a=>a.email===owner&&a.role==="master"&&a.verified===true);
  assert.equal(owners.length,1,"Exactly one verified owner account is required");
  const ownerBefore=sha(Buffer.from(JSON.stringify(owners[0])));
  assert.equal(await read(c,remote),null,"Temporary path collision");
  uploaded=true;await c.uploadFrom(Readable.from(Buffer.from(source)),remote);
  assert.equal(sha(await read(c,remote)),sha(Buffer.from(source)),"Maintenance byte verification failed");
  const denied=await fetch(base+"/"+name,{signal:AbortSignal.timeout(30000)});assert.equal(denied.status,404);
  const r=await fetch(base+"/"+name,{method:"POST",headers:{"Content-Type":"application/json","X-Owner-Provision":cap},
   body:JSON.stringify({ownerEmail:owner,testEmail:email,passwordHash:hash}),signal:AbortSignal.timeout(45000)});
  const body=await r.json();assert.equal(r.status,201,"Provision failed: "+(body.code||r.status));
  assert.deepEqual(body.createdRoles,["master","megrendelo","worker"]);
  receipt.created=true;receipt.roles=body.createdRoles;
  await fs.writeFile(output+"/receipt.json",JSON.stringify(receipt,null,2));
  const after=JSON.parse(await read(c,store)),rows=Object.values(after.accounts);
  assert.equal(rows.filter(a=>a.email===email).length,3);
  assert.equal(sha(Buffer.from(JSON.stringify(rows.find(a=>a.id===owners[0].id)))),ownerBefore);
  receipt.personalAccountUnchanged=true;
  console.log("Created three isolated owner-trial identities; existing personal account unchanged.");
 }finally{
  if(uploaded){await c.remove(remote);assert.equal(await read(c,remote),null);receipt.temporaryEndpointRemoved=true;}
  c.close();await fs.rm(lint,{force:true});
  await fs.writeFile(output+"/receipt.json",JSON.stringify(receipt,null,2));
 }
 // Verification creates no advertisements and logs out only these newly opened sessions.
 for(const role of receipt.roles){
  let cookie="",csrf="";
  async function api(action,payload){
   const r=await fetch(base+"/php/email-registration-api.php?role="+role+"&action="+action,{
    method:payload?"POST":"GET",headers:{Cookie:cookie,...(payload?{Origin:base,"Sec-Fetch-Site":"same-origin",
     "Content-Type":"application/json","X-CSRF-Token":csrf}:{})},
    ...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(30000)});
   for(const v of r.headers.getSetCookie())if(v.startsWith("szakmester_worker_session="))cookie=v.split(";")[0];
   const b=await r.json();if(typeof b.csrfToken==="string")csrf=b.csrfToken;
   assert.equal(r.status,200,"Trial "+role+" "+action+" failed: "+(b.code||r.status));return b;
  }
  try{
   await api("status");await api("login",{identifier:email,password:process.env.SZAKMESTER_PROBAFIOK_JELSZO});
   const status=await api("status");assert.equal(status.account?.email,email);assert.equal(status.account.role,role);
   assert.equal(status.profile.birthDate,"");assert.equal(status.profile.phone,"");
   const page=await fetch(base+"/registration.php?role="+role+"&mode=login",{headers:{Cookie:cookie},signal:AbortSignal.timeout(30000)});
   assert.equal(page.status,200);const html=await page.text();assert(html.includes("common-registration-hu.js")||html.includes("employer-account-hu.js"));
   if(role==="megrendelo"){
    assert.equal((html.match(/role="tab"/g)||[]).length,2);
    for(const endpoint of ["employer-jobs.php","hu-employment-offers.php"]){
     const r=await fetch(base+"/php/"+endpoint,{headers:{Cookie:cookie},signal:AbortSignal.timeout(30000)});
     assert.equal(r.status,200);const b=await r.json();
     assert.equal(endpoint==="employer-jobs.php"?b.jobs.count:b.offers.length,0);
    }
   }
   receipt.checks.push({role,login:true,privateProfileEmpty:true,page:true});
   console.log("PASS live "+role+" login, empty private details and account page.");
  }finally{await api("logout",{});}
  await fs.writeFile(output+"/receipt.json",JSON.stringify(receipt,null,2));
 }
 console.log("PASS three live role logins. No package grants, public profiles or ads were created.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
