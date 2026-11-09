"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),crypto=require("node:crypto");
const base="http://127.0.0.1:8766",fixture="generated-artifacts/common-basic-qa";
function client(role){
 let cookie="",csrf="";
 return async(action,data)=>{
  const r=await fetch(`${base}/php/email-registration-api.php?role=${role}&action=${action}`,{
   method:data===undefined?"GET":"POST",
   headers:{Cookie:cookie,...(data===undefined?{}:{"Content-Type":"application/json",Origin:base,"X-CSRF-Token":csrf})},
   ...(data===undefined?{}:{body:JSON.stringify(data)})});
  const set=r.headers.get("set-cookie");if(set)cookie=set.split(";")[0];
  const body=(r.headers.get("content-type")||"").includes("json")?await r.json():await r.arrayBuffer();
  if(body.csrfToken)csrf=body.csrfToken;
  return {status:r.status,body};
 };
}
async function mailToken(recipient,key){
 const mail=await(await fetch(base+"/qa-mail")).json();
 const row=mail.filter(m=>m.recipient===recipient&&m.body.includes(key+"=")).at(-1);
 assert(row,"Missing synthetic "+key+" mail");
 return new URL(row.body.match(/https:\/\/[^\s]+/)[0]).searchParams.get(key);
}
(async()=>{
 const suffix=crypto.randomBytes(5).toString("hex");
 for(const role of ["master","worker","megrendelo"]){
  const request=client(role),email=`basic-${role}-${suffix}@example.invalid`,password="Synthetic-Only-2026";
  assert.equal((await request("status")).status,200);
  assert.equal((await request("start",{email,consent:true})).status,200);
  const token=await mailToken(email,"email_start");
  const profile={firstName:"Minta",lastName:"Teszt",birthDate:"1990-05-12",residenceCountry:"HU",county:"Pest",city:"Érd",street:"Minta utca",houseNumber:"12/A",phone:"+36301234567",avatarId:"face-20"};
  assert.equal((await request("complete",{token,password,...profile,houseNumber:""})).status,422);
  assert.equal((await request("complete",{token,password,...profile,avatarId:"face-21"})).status,422);
  const completed=await request("complete",{token,password,...profile});
  assert.equal(completed.status,200,JSON.stringify(completed.body));
  const state=(await request("status")).body;
  for(const [key,value] of Object.entries(profile))assert.equal(state.profile[key],value);
  assert.equal(state.account.email,email);
  assert.equal((await request("complete",{token,password,...profile})).status,422,"Token replay");
  assert.equal((await request("profile",{phone:"+36701234567"})).status,200);
  assert.equal((await request("status")).body.profile.phone,"+36701234567");
  assert.equal((await request("results")).status,200);
  // Seed a completed private result only into this synthetic ID's own store.
  const id=state.account.id,resultId=crypto.randomBytes(16).toString("hex");
  const result={id:resultId,status:"finished",answered:35,correct:30,category:"logika",title:"Logikai gyakorlóteszt",completedAt:new Date().toISOString(),visible:false};
  await fs.writeFile(`${fixture}/accounts/quiz-${crypto.createHash("sha256").update(id).digest("hex")}.json`,JSON.stringify({version:1,attempts:{[resultId]:result},starts:[]}));
  assert.equal((await request("results")).body.results[0].score,30);
  const other=client(role);await other("status");
  assert.equal((await other("results")).status,401,"Anonymous result leakage");
  assert.equal((await request("logout",{})).status,200);
  await request("status");
  assert.equal((await request("login",{email,password})).status,200);
  assert.equal((await request("status")).body.profile.street,profile.street);
  assert.equal((await request("reset-request",{email})).status,200);
  let reset;
  if(role==="master"){
   const confirm=await mailToken(email,"password_confirm");
   assert.equal((await request("reset-confirm",{token:confirm})).status,200);
   reset=await mailToken(email,"password_reset");
   assert.equal((await request("reset",{token:reset,password:"Updated-Synthetic-2026"})).body.code,"TOO_EARLY");
  }else{
   reset=await mailToken(email,"password_reset");
   assert.equal((await request("reset",{token:reset,password:"Updated-Synthetic-2026"})).status,200);
   await request("status");
   assert.equal((await request("reset",{token:reset,password:"Updated-Synthetic-2026"})).status,422);
  }
  const currentPassword=role==="master"?password:"Updated-Synthetic-2026",nextEmail=`changed-${role}-${suffix}@example.invalid`;
  assert.equal((await request("email-change",{email:nextEmail,password:"wrong"})).status,422);
  assert.equal((await request("email-change",{email:nextEmail,password:currentPassword})).status,200);
  assert.equal((await request("status")).body.account.email,email,"Email must wait for confirmation");
  const emailConfirm=await mailToken(nextEmail,"email_change");
  assert.equal((await request("email-confirm",{token:emailConfirm})).status,200);
  assert.equal((await request("status")).body.account.id,id,"Email change must retain identity/results");
  assert.equal((await request("status")).body.account.email,nextEmail);
  assert.equal((await request("results")).body.results[0].attemptId,resultId);
  assert.equal((await request("reset",{token:reset,password:"Never-Allowed-2026"})).status,422,"Old-mail reset invalidated");
  console.log("PASS "+role+": required data, avatar limits, private reload, phone, reset, email verification, stable ID and private results");
 }
 console.log("All HTTP regression checks passed on disposable accounts only.");
})().catch(e=>{console.error(e);process.exitCode=1});
