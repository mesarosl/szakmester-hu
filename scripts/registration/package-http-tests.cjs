"use strict";
// Only the disposable local fixture. Never contacts production.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const base="http://127.0.0.1:8766",root="generated-artifacts/package-access",pub="generated-artifacts/common-basic-qa/public";
(async()=>{
 let cookie="",csrf="";
 async function request(path,data,expected=200){
  const r=await fetch(base+path,{method:data===undefined?"GET":"POST",
   headers:{Cookie:cookie,...(data===undefined?{}:{Origin:base,"Content-Type":"application/json","X-CSRF-Token":csrf})},
   ...(data===undefined?{}:{body:JSON.stringify(data)})});
  if(r.headers.get("set-cookie"))cookie=r.headers.get("set-cookie").split(";")[0];
  const body=await r.json();if(body.csrfToken)csrf=body.csrfToken;
  assert.equal(r.status,expected,path+" "+JSON.stringify(body));return body;
 }
 const path="/php/email-registration-api.php?role=master&action=";
 const email=`package-${crypto.randomBytes(5).toString("hex")}@example.invalid`;
 await request(path+"status");await request(path+"start",{email,consent:true});
 const mails=await(await fetch(base+"/qa-mail")).json();
 const token=new URL(mails.findLast(m=>m.recipient===email).body.match(/https:\/\/[^\s]+/)[0]).searchParams.get("email_start");
 await request(path+"complete",{firstName:"Minta",lastName:"Csomag",birthDate:"1990-01-01",residenceCountry:"HU",
  county:"Pest",city:"Érd",street:"Minta utca",houseNumber:"1",phone:"+3630"+crypto.randomInt(1000000,9999999),avatarId:"face-1",password:"Synthetic-Packages-2026",token});
 const account=(await request(path+"status")).account;
 const access=async()=>{const r=await request("/php/account-entitlements.php");assert.equal(r.accountId,account.id);return r.access;};
 assert.deepEqual((await access()).services,{b2b:false,shop:false,rental:false});
 const profileFile=pub+"/admin-data/approved-masters.json";
 const profiles=JSON.parse(await fs.readFile(profileFile).catch(()=>Buffer.from("[]")));
 profiles.push({ownerAccountId:account.id,country:"HU",isApproved:true,isActive:true});
 await fs.writeFile(profileFile,JSON.stringify(profiles));
 await fs.mkdir(root+"/master-suite-data",{recursive:true});
 await fs.writeFile(root+"/master-suite-data/suite.json",JSON.stringify({version:1,brigades:[],invitations:[],products:[],
  sellerGrants:{[account.id]:{enabled:true,saleLimit:50,rentalLimit:0}}}));
 for(const tier of ["minimalista","profi","maximalista"]){
  await fs.writeFile(root+"/qa-accounts/master-registration.json",JSON.stringify({version:1,giftUsed:[],sequences:[],outbox:[],
   applications:{["HU:"+account.id]:{ownerId:account.id,email,country:"HU",status:"approved",approvedAt:"2026-01-01",
    package:{tier,startsAt:"2020-01-01",endsAt:"2099-12-31"}}}}));
  const result=await access();assert.equal(result.activePlan,tier);
  assert.deepEqual(result.services,{b2b:tier!=="minimalista",shop:true,rental:false});
 }
 const file=root+"/qa-accounts/master-registration.json",state=JSON.parse(await fs.readFile(file));
 state.applications["HU:"+account.id].package.endsAt="2020-01-02";
 await fs.writeFile(file,JSON.stringify(state));
 assert.deepEqual((await access()).services,{b2b:false,shop:false,rental:false});
 cookie="";await request("/php/account-entitlements.php",undefined,401);
 console.log("PASS real HTTP: private authenticated access, no automatic package grant, all three active plans, independent sale/rental grants, expired package and anonymous denial.");
})().catch(error=>{console.error(error);process.exitCode=1});
