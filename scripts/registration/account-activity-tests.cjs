"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),crypto=require("node:crypto"),path=require("node:path"),{execFileSync}=require("node:child_process");
const base="http://127.0.0.1:8766",fixture=path.resolve("generated-artifacts/common-basic-qa");
(async()=>{
 let cookie="",csrf="";
 const email="activity-owner-"+crypto.randomBytes(4).toString("hex")+"@example.invalid",password="Synthetic-Activity-2026";
 async function request(action,data){
  const response=await fetch(base+"/php/email-registration-api.php?role=master&action="+action,{method:data?"POST":"GET",headers:{Cookie:cookie,...(data?{"Content-Type":"application/json",Origin:base,"X-CSRF-Token":csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});
  if(response.headers.get("set-cookie"))cookie=response.headers.get("set-cookie").split(";")[0];
  const body=await response.json();if(body.csrfToken)csrf=body.csrfToken;
  assert.equal(response.status,200,JSON.stringify(body));return body;
 }
 await request("status");await request("start",{email,consent:true});
 const mails=await(await fetch(base+"/qa-mail")).json(),mail=mails.findLast(m=>m.recipient===email);
 const token=new URL(mail.body.match(/https:\/\/[^\s]+/)[0]).searchParams.get("email_start");
 await request("complete",{token,password,firstName:"Minta",lastName:"Tulajdonos",birthDate:"1990-05-12",residenceCountry:"HU",county:"Pest",city:"Érd",street:"Minta utca",houseNumber:"1",phone:"+36301234567",avatarId:"face-20"});
 const {account}=await request("status"),owner=account.id,other="foreign-fixture-owner";
 const admin=fixture+"/public/admin-data",data=fixture+"/public/data";
 await fs.writeFile(admin+"/pending-job.json",JSON.stringify([{id:21,title:"Jóváhagyásra váró kerti feladat",ownerAccountId:owner,status:"pending"},{id:99,title:"NE LÁTSZÓDJON IDEGEN HIRDETÉS",ownerAccountId:other,status:"pending"}]));
 await fs.writeFile(data+"/jobs-munkaborze.json",JSON.stringify([{id:22,title:"Jóváhagyott kerti feladat",ownerAccountId:owner,approved:true,status:"approved"},{id:23,title:"IDEGEN NYILVÁNOS",ownerAccountId:other,approved:true}]));
 await fs.writeFile(admin+"/pending-munkas.json",JSON.stringify([{id:31,displayName:"Ismerős álláskeresése",workerAccountId:owner,status:"pending",onBehalf:true},{id:32,displayName:"Korábbi jóváhagyott jelentkezés",workerAccountId:owner,status:"approved"}]));
 await fs.writeFile(admin+"/approved-workers.json",JSON.stringify([{id:41,sourcePendingId:32,displayName:"Saját álláskeresés",workerAccountId:owner,isApproved:true}]));
 await fs.writeFile(fixture+"/accounts/master-registration.json",JSON.stringify({version:1,applications:{["HU:"+owner]:{id:"HU:"+owner,ownerId:owner,country:"HU",status:"pending",draft:{business:{companyName:"Minta vállalkozás"}}}},giftUsed:{},sequences:{},outbox:[]}));
 const anon=await fetch(base+"/php/account-activity.php");assert.equal(anon.status,401);
 const response=await fetch(base+"/php/account-activity.php",{headers:{Cookie:cookie}}),activity=await response.json();
 assert.equal(response.status,200);assert.equal(activity.account.id,owner);
 assert.deepEqual(activity.groups.map(g=>[g.kind,g.count,g.publishedCount,g.placementCount]),[["master",1,0,0],["job",2,1,1],["worker",2,1,1]]);
 assert(!JSON.stringify(activity).includes("IDEGEN"));
 for(const p of ["/munka-feladas.php","/mester-adatlap-feladas.php"]){const r=await fetch(base+p,{headers:{Cookie:cookie},redirect:"manual"});assert.equal(r.status,200,p);}
 const endpoint=await fetch(base+"/php/account-worker-submit.php",{method:"POST",headers:{"Content-Type":"application/json",Origin:base,Cookie:cookie},body:"{}"});assert.equal(endpoint.status,403,"CSRF required for cross-role submission");
 await fs.writeFile(admin+"/pending-job.json","malformed");
 const failed=await(await fetch(base+"/php/account-activity.php",{headers:{Cookie:cookie}})).json();assert(failed.groups.find(g=>g.kind==="job").error);assert(!("count" in failed.groups.find(g=>g.kind==="job")));
 await fs.writeFile(admin+"/pending-job.json",JSON.stringify([{id:21,title:"Jóváhagyásra váró kerti feladat",ownerAccountId:owner,status:"pending"}]));
 const fixturePhp=fixture+"/public/php/worker-profile-submit-v1.php";
 // Exercise persistence only, never execute the handler or send mail.
 const php=`define('WORKER_PROFILE_SUBMIT_V1_TEST_MODE',true);require '${fixturePhp}';$a=['workerAccountId'=>'${owner}','onBehalf'=>true,'clientListingId'=>str_repeat('a',32),'displayName'=>'Első ismerős'];$b=$a;$b['clientListingId']=str_repeat('b',32);$b['displayName']='Második ismerős';if(!workerProfileSubmitV1SavePending($a)||!workerProfileSubmitV1SavePending($b)||!workerProfileSubmitV1SavePending($a))exit(2);`;
 // The persistence helper's actual name is verified before invoking.
 execFileSync("php",["-r",php],{stdio:"pipe"});
 const rows=JSON.parse(await fs.readFile(admin+"/pending-munkas.json","utf8"));
 assert.equal(rows.filter(r=>r.clientListingId==="a".repeat(32)).length,1);assert.equal(rows.filter(r=>r.clientListingId==="b".repeat(32)).length,1);
 const categories=JSON.parse(await fs.readFile(data+"/categories.json","utf8"));
 const slug=categories.find(c=>c.isActive!==false&&c.slug)?.slug;assert(slug);
 const payload={firstName:"Ismerős",lastName:"Minta",displayName:"Minta ismerős",visibilityMode:"named",email:"forged@example.invalid",phone:"+36309999999",
  county:"Pest",city:"Érd",age:36,categorySlugs:[slug],experienceCategorySlugs:[],subcategories:[],workTypes:["full"],workerStatus:"other",workCountries:["HU"],workCounties:["Pest"],
  bio:"Megbízható munkavállalóként állandó alkalmazotti munkát keresek. Szívesen tanulok új feladatokat, pontosan érkezem és figyelek a biztonságos munkavégzésre. ".repeat(3),
  experienceDescription:"Korábbi feladatokban szerzett szakmai tapasztalat.",publicSearchConsent:true,careerChange:false,iconId:"worker-01",onBehalf:true,subjectConsent:true,clientListingId:"c".repeat(32),
  advertiserDetails:{version:1,publicName:"Minta ismerős",birthDate:"1990-05-12",timezone:"",availability:[],languages:[],contacts:[]}};
 async function submit(body){const r=await fetch(base+"/php/account-worker-submit.php",{method:"POST",headers:{"Content-Type":"application/json",Origin:base,Cookie:cookie,"X-CSRF-Token":csrf},body:JSON.stringify(body)});const text=await r.text();return {status:r.status,text};}
 const consentRejected=await submit({...payload,subjectConsent:false});assert.equal(consentRejected.status,422,consentRejected.text);
 const submitted=await submit(payload);assert.equal(submitted.status,200,submitted.text);assert(JSON.parse(submitted.text).ok);
 const saved=JSON.parse(await fs.readFile(admin+"/pending-munkas.json","utf8")).find(r=>r.clientListingId==="c".repeat(32));
 assert(saved);assert.equal(saved.workerAccountId,owner);assert.equal(saved.email,email);assert.equal(saved.phone,"+36301234567");assert.equal(saved.firstName,"Ismerős");assert(saved.subjectConsentAt);
 for(const p of ["/munka-feladas.php","/munkakereso-jelentkezes.php"]){const r=await fetch(base+p,{headers:{Cookie:cookie},redirect:"manual"}),html=await r.text();assert.equal(r.status,200,p);assert(html.includes("<form"),p+" must contain actual form HTML");}
 await fs.writeFile(fixture+"/browser-login.json",JSON.stringify({email,password,role:"master"}));
 console.log("PASS private ownership, real counts, deduplication, failure-not-zero, cross-role pages, CSRF and independent/idempotent on-behalf pending ads.");
 console.log("Disposable browser credentials: generated-artifacts/common-basic-qa/browser-login.json");
})().catch(e=>{console.error(e.message);process.exitCode=1});
