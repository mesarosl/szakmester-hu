"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto"),{execFileSync}=require("node:child_process");
const base="http://127.0.0.1:8766",fixture=path.resolve("generated-artifacts/common-basic-qa");
(async()=>{
 const creds=JSON.parse(await fs.readFile(fixture+"/browser-login.json","utf8"));let cookie="",csrf="";
 async function auth(action,data){
  const r=await fetch(base+"/php/email-registration-api.php?role=master&action="+action,{method:data?"POST":"GET",headers:{Cookie:cookie,...(data?{"Content-Type":"application/json",Origin:base,"X-CSRF-Token":csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});
  if(r.headers.get("set-cookie"))cookie=r.headers.get("set-cookie").split(";")[0];
  const body=await r.json();if(body.csrfToken)csrf=body.csrfToken;assert.equal(r.status,200,JSON.stringify(body));return body;
 }
 await auth("status");await auth("login",{email:creds.email,password:creds.password});
 const status=await auth("status"),owner=status.account.id;
 const adminCookie="sz_adm4="+crypto.createHmac("sha256","f".repeat(64)).update("szakmester:admin:v2").digest("hex");
 const adminCsrf=crypto.createHmac("sha256",adminCookie.split("=")[1]).update("hu-ad-revisions-v1").digest("hex");
 async function api(ref,body=null,extra={}){
  const url=base+"/php/ad-revisions.php?"+new URLSearchParams({action:"load",...ref});
  const r=await fetch(url,{method:body?"POST":"GET",headers:{Cookie:cookie,...(body?{"Content-Type":"application/json",Origin:base,"X-CSRF-Token":csrf}:{}),...extra},...(body?{body:JSON.stringify({...ref,...body})}:{})});
  return {status:r.status,body:await r.json()};
 }
 async function review(action,body=null){
  const r=await fetch(base+"/admin/?tab=ad-changes&ar_api="+action,{method:body?"POST":"GET",headers:{Cookie:adminCookie,...(body?{"Content-Type":"application/json",Origin:base}:{})},...(body?{body:JSON.stringify({csrfToken:adminCsrf,...body})}:{})});
  const raw=await r.text();let out;try{out=JSON.parse(raw);}catch{throw Error("Admin shell failed "+r.status+": "+raw.slice(-700));}
  return {status:r.status,body:out};
 }
 const ref={kind:"job",id:"22",bucket:"approved"};
 const jobs=fixture+"/public/data/jobs-munkaborze.json",mirror=fixture+"/public/admin-data/approved-jobs.json";
 const rows=JSON.parse(await fs.readFile(jobs,"utf8"));const job=rows.find(r=>r.id===22);
 Object.assign(job,{description:"Régi, jóváhagyott leírás",city:"Érd",county:"Pest",images:[],approvedAt:new Date(Date.now()-72*3600000).toISOString(),nationalVisibility:true});
 await fs.writeFile(jobs,JSON.stringify(rows));await fs.writeFile(mirror,JSON.stringify([job]));
 const original=await fs.readFile(jobs,"utf8"),originalMirror=await fs.readFile(mirror,"utf8");
 const anon=await fetch(base+"/php/ad-revisions.php?"+new URLSearchParams({action:"load",...ref}));assert.equal(anon.status,401);
 assert.equal((await api({...ref,id:"23"})).status,404,"Other owner cannot be edited");
 let model=(await api(ref)).body;assert(model.ok);
 assert.equal((await api(ref,{action:"submit",baseVersion:model.baseVersion,values:model.values,images:[]},{"X-CSRF-Token":""})).status,403);
 assert.equal((await api(ref,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,ownerAccountId:"forged"},images:[]})).status,422);
 let result=await api(ref,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,title:"Javított kerti feladat"},images:[]});
 assert.equal(result.status,200,JSON.stringify(result.body));let revision=result.body.request;
 assert.equal(result.body.noticeState,"smtp_accepted");
 assert.equal(await fs.readFile(jobs,"utf8"),original,"Submit cannot publish");
 assert.equal(await fs.readFile(mirror,"utf8"),originalMirror);
 assert.equal((await api(ref,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,title:"Elavult javítás"},images:[]})).status,409);
 const detail=await review("detail&request="+revision.id);assert.equal(detail.status,200);assert(detail.body.diff.some(d=>d.key==="title"));
 const saved=await review("save",{requestId:revision.id,version:revision.version,values:{...detail.body.values,title:"Admin által is javított feladat"},images:[],note:"Ellenőriztem"});
 assert.equal(saved.status,200,JSON.stringify(saved.body));revision=saved.body.request;
 assert.equal(await fs.readFile(jobs,"utf8"),original,"Admin save remains private");
 const rejected=await review("reject",{requestId:revision.id,version:revision.version,note:"Még nem engedélyezett"});
 assert.equal(rejected.status,200,JSON.stringify(rejected.body));assert.equal(await fs.readFile(jobs,"utf8"),original);
 assert.equal((await review("approve",{requestId:revision.id,version:revision.version})).status,409);
 model=(await api(ref)).body;
 // Real WebP conversion + owner/admin-only preview before publication.
 const png=execFileSync("php",["-r","$i=imagecreatetruecolor(12,12);ob_start();imagepng($i);echo base64_encode(ob_get_clean());"]).toString();
 const uploaded=await api(ref,{action:"upload",image:"data:image/png;base64,"+png});
 assert.equal(uploaded.status,200,JSON.stringify(uploaded.body));const image=uploaded.body.image;
 assert.equal((await fetch(base+image.url)).status,404,"Unapproved image cannot be public");
 assert.equal((await fetch(base+image.url,{headers:{Cookie:cookie}})).status,200);
 result=await api(ref,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,title:"Végleges, új kertészeti feladat"},images:[image.url]});
 assert.equal(result.status,200,JSON.stringify(result.body));revision=result.body.request;
 let approved=await review("approve",{requestId:revision.id,version:revision.version,values:{...model.values,title:"Főadmin által jóváhagyott feladat"},images:[image.url]});
 assert.equal(approved.status,200,JSON.stringify(approved.body));
 const updated=JSON.parse(await fs.readFile(jobs,"utf8")).find(r=>r.id===22);
 assert.equal(updated.title,"Főadmin által jóváhagyott feladat");assert.equal(updated.ownerAccountId,owner);
 assert.equal(JSON.parse(await fs.readFile(mirror,"utf8"))[0].title,updated.title);
 assert.equal((await fetch(base+image.url)).status,200,"Approved active image is public");
 // Conflict guard: a concurrent native edit must never be overwritten.
 model=(await api(ref)).body;
 result=await api(ref,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,title:"Közben megváltozó feladat"},images:model.images.map(i=>i.url)});
 const changed=JSON.parse(await fs.readFile(jobs,"utf8"));changed.find(r=>r.id===22).description="Másik admin friss javítása";await fs.writeFile(jobs,JSON.stringify(changed));
 assert.equal((await review("approve",{requestId:result.body.request.id,version:result.body.request.version})).status,409);
 assert.equal(JSON.parse(await fs.readFile(jobs,"utf8")).find(r=>r.id===22).description,"Másik admin friss javítása");
 // Worker edits update only this on-behalf listing, never the sibling/owner contacts.
 const pending=fixture+"/public/admin-data/pending-munkas.json",workers=JSON.parse(await fs.readFile(pending,"utf8"));
 const worker=workers.find(r=>r.clientListingId==="c".repeat(32));assert(worker);
 const workerRef={kind:"worker",id:String(worker.id),bucket:"pending"},beforeEmail=worker.email;
 model=(await api(workerRef)).body;assert(model.ok,JSON.stringify(model));
 result=await api(workerRef,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,experienceDescription:"Kiegészített valódi tapasztalat"},images:[]});
 approved=await review("approve",{requestId:result.body.request.id,version:result.body.request.version});
 assert.equal(approved.status,200,JSON.stringify(approved.body));
 const workerAfter=JSON.parse(await fs.readFile(pending,"utf8")).find(r=>r.id===worker.id);
 assert.equal(workerAfter.email,beforeEmail);assert.equal(workerAfter.workerAccountId,owner);
 assert.equal(workerAfter.experienceDescription,"Kiegészített valódi tapasztalat");
 assert.equal(workerAfter.isApproved??false,false,"Editing a pending ad cannot grant initial approval");
 // Native master store preserves private business and package state.
 const masterFile=fixture+"/accounts/master-registration.json",state=JSON.parse(await fs.readFile(masterFile,"utf8"));
 const master=state.applications["HU:"+owner];master.draft.listings=[{country:"HU",displayName:"Régi műhely",shortBio:"Korábbi bemutatkozás",city:"Érd",mediaIds:[]}];
 master.package={tier:"basic",active:false};await fs.writeFile(masterFile,JSON.stringify(state));
 const masterRef={kind:"master",id:master.id,bucket:"pending"};
 model=(await api(masterRef)).body;
 result=await api(masterRef,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,shortBio:"Javított bemutatkozás"},images:[]});
 approved=await review("approve",{requestId:result.body.request.id,version:result.body.request.version});
 assert.equal(approved.status,200,JSON.stringify(approved.body));
 const masterAfter=JSON.parse(await fs.readFile(masterFile,"utf8")).applications[master.id];
 assert.deepEqual(masterAfter.package,master.package);assert.deepEqual(masterAfter.draft.business,master.draft.business);
 assert.equal(masterAfter.draft.listings[0].shortBio,"Javított bemutatkozás");assert.equal(masterAfter.status,"pending");
 // Seed an actionable request for the single browser journey.
 model=(await api(ref)).body;
 result=await api(ref,{action:"submit",baseVersion:model.baseVersion,values:{...model.values,title:"Böngészőben ellenőrzendő javítás"},images:model.images.map(i=>i.url)});
 await fs.writeFile(fixture+"/review-browser.json",JSON.stringify({...creds,adminPassword:"Synthetic-Review-2026",requestId:result.body.request.id,jobId:"22",cookie,adminCookie}));
 const messages=(await(await fetch(base+"/qa-mail")).json()).filter(m=>m.subject.includes("Hirdetésjavítás"));
 assert(messages.length>=4);assert(messages.at(-1).body.includes("/admin/?tab=ad-changes&request="));
 const page=await fetch(base+"/admin/?tab=ad-changes&request="+result.body.request.id,{headers:{Cookie:adminCookie}});
 assert.equal(page.status,200);assert((await page.text()).includes("data-ad-revisions-admin"));
 console.log("PASS ownership, CSRF, immutable public baseline, admin draft/rejection/approval, mirrored jobs, image privacy, stale conflicts, separate worker records, master private/package invariants, real full admin shell and captured notification links.");
})().catch(e=>{console.error(e.stack);process.exitCode=1});
