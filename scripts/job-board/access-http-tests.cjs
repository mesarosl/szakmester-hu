"use strict";
const assert=require("node:assert/strict");
const base="http://127.0.0.1:9690";
async function session(role){
 const r=await fetch(base+"/__qa/session?role="+role),cookies=new Map();
 for(const line of r.headers.getSetCookie()){const pair=line.split(";")[0],i=pair.indexOf("=");cookies.set(pair.slice(0,i),pair.slice(i+1));}
 assert.equal(r.status,200);
 return [...cookies].map(([k,v])=>k+"="+v).join("; ");
}
async function get(id,cookie="",legacy=false){
 const r=await fetch(base+"/php/"+(legacy?"hu-public-jobs.php":"hu-job-board.php")+"?id="+id,{headers:{Cookie:cookie}});
 assert.equal(r.status,200);return r.json();
}
async function blocked(id,cookie,csrf,status){
 const r=await fetch(base+"/php/hu-job-board.php",{method:"POST",headers:{Cookie:cookie,Origin:"http://127.0.0.1:9690","Content-Type":"application/json","X-CSRF-Token":csrf},
 body:JSON.stringify({action:"apply",jobId:id,message:"Fixture-only blocked message, never delivered."})});
 assert.equal(r.status,status,"forbidden message request");await r.json();
}
(async()=>{
 for(const role of ["master","worker"]){
  const cookie=await session(role);
  for(const id of [901,902,903,904,905]){
   const data=await get(id,cookie),j=data.job,master=role==="master",restricted=!master&&[901,903].includes(id);
   assert(data.viewer.authenticated);assert.equal(data.viewer.master,master);
   assert.equal(j.restricted,restricted);assert(j.description);
   if(restricted){
    for(const key of ["contact","phone","email","city","county","images","posterName","ownerAccountId"])assert(!Object.hasOwn(j,key),key+" private");
    assert.equal(j.canApply,false);await blocked(id,cookie,data.csrf,403);
   }else{
    assert.deepEqual(Object.keys(j.contact),["phone"]);assert.equal(j.email,"");
    assert.equal(j.canApply,id!==905);
    if(id===905)await blocked(id,cookie,data.csrf,403);
   }
  }
 }
 for(const id of [901,903]){
  const data=await get(id);assert(!data.viewer.authenticated);assert(data.job.restricted);assert(!data.job.contact);assert(data.job.description);
  const legacy=await get(id,"",true);assert(legacy.restricted);assert(!legacy.contact);assert(legacy.description);
 }
 const open=await get(904);assert.deepEqual(Object.keys(open.job.contact),["phone"]);assert.equal(open.job.canApply,false);
 await blocked(904,"","",401);
 console.log("PASS HTTP: master/worker/guest, both APIs, 24/48h access, selected contacts only, opt-out and early POST denial, anonymous messaging denied.");
})().catch(e=>{console.error(e.stack);process.exitCode=1});
