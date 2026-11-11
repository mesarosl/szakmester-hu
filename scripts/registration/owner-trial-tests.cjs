"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {spawn,execFileSync}=require("node:child_process");
const root="generated-artifacts/employer-account/qa",email="master-qa+regisztracioteszt@example.invalid";
const path=root+"/public/php/owner-trial-provision.php",store=root+"/accounts/worker-accounts.json";
(async()=>{
 const before=JSON.parse(await fs.readFile(store)),cap=crypto.randomBytes(32).toString("hex");
 const source=(await fs.readFile("scripts/registration/owner-trial-provision.php","utf8"))
  .replaceAll("__CAP_HASH__",crypto.createHash("sha256").update(cap).digest("hex"))
  .replaceAll("__CAP_EXPIRY__",String(Math.floor(Date.now()/1000)+120));
 assert(!Object.values(before.accounts).some(a=>a.email===email));
 await fs.writeFile(path,source);
 const child=spawn(process.execPath,[root+"/server.cjs"],{stdio:"ignore"});
 const base="http://127.0.0.1:8766";
 const password="Synthetic-Owner-Trial-2026";
 try{
  for(let i=0;i<30;i++){
   try{await fetch(base+"/php/owner-trial-provision.php");break;}catch(e){
    if(i===29)throw e;await new Promise(r=>setTimeout(r,100));
   }
  }
  const hash=execFileSync("php",["-r","echo password_hash($argv[1],PASSWORD_BCRYPT);",password],{encoding:"utf8"});
  const input={ownerEmail:"master-qa@example.invalid",testEmail:email,passwordHash:hash};
  async function provision(body,key=cap,expected=201){
   const r=await fetch(base+"/php/owner-trial-provision.php",{method:"POST",
    headers:{"Content-Type":"application/json","X-Owner-Provision":key},body:JSON.stringify(body)});
   assert.equal(r.status,expected);return r.json();
  }
  assert.equal((await fetch(base+"/php/owner-trial-provision.php")).status,404);
  await provision(input,"0".repeat(64),404);
  await provision({...input,testEmail:"someone-else@example.invalid"},cap,422);
  await provision({...input,ownerEmail:"stranger-qa@example.invalid",
   testEmail:"stranger-qa+regisztracioteszt@example.invalid"},cap,409);
  assert.deepEqual(JSON.parse(await fs.readFile(store)),before);
  assert.deepEqual((await provision(input)).createdRoles,["master","megrendelo","worker"]);
  const after=JSON.parse(await fs.readFile(store));
  for(const [id,row] of Object.entries(before.accounts))assert.deepEqual(after.accounts[id],row);
  assert.equal(Object.keys(after.accounts).length,Object.keys(before.accounts).length+3);
  await provision(input,cap,409);
  for(const role of ["master","megrendelo","worker"]){
   let cookie="",csrf="";
   async function api(action,body){
    const r=await fetch(base+"/php/email-registration-api.php?role="+role+"&action="+action,{
     method:body?"POST":"GET",headers:{Cookie:cookie,...(body?{Origin:base,
      "Content-Type":"application/json","X-CSRF-Token":csrf}:{})},...(body?{body:JSON.stringify(body)}:{})});
    for(const h of r.headers.getSetCookie())if(h.startsWith("szakmester_worker_session="))cookie=h.split(";")[0];
    const b=await r.json();if(b.csrfToken)csrf=b.csrfToken;
    assert.equal(r.status,200,role+" "+action+" "+(b.code||r.status));return b;
   }
   await api("status");await api("login",{identifier:email,password});
   const state=await api("status");assert.equal(state.account.role,role);
   assert.equal(state.profile.birthDate,"");assert.equal(state.profile.phone,"");
   await api("logout",{});
  }
  console.log("PASS capability/GET denial, exact owner and alias checks, non-master rejection, replay/overwrite protection, unchanged existing accounts and all three role logins with empty private details.");
 }finally{
  child.kill("SIGTERM");await new Promise(resolve=>child.once("exit",resolve));
  const current=JSON.parse(await fs.readFile(store));
  for(const [id,row] of Object.entries(current.accounts))if(row.email===email)delete current.accounts[id];
  await fs.writeFile(store,JSON.stringify(current));await fs.rm(path,{force:true});
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
