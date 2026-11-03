"use strict";
// Owner-approved private fixture only. Never creates or publishes a category.
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const{connect,read}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",file=root+"/admin-data/community-suggestions-hu.json";
const tag="hu-private-"+crypto.randomBytes(8).toString("hex");
const proposal="PRIVÁT PRÓBA – NEM PUBLIKÁLANDÓ – "+tag;
const invitation=process.argv.includes("--invitation");
const result={tag,scope:invitation?"private owner-mailbox master invitation":"private category suggestion",checks:[],cleanup:false};
async function post(payload){
 const r=await fetch("https://www.szakmester.hu/php/community-suggestions.php",{method:"POST",
  headers:{"Content-Type":"application/json",Origin:"https://www.szakmester.hu"},body:JSON.stringify(payload),signal:AbortSignal.timeout(30000)});
 let body;try{body=await r.json();}catch{throw Error("NON_JSON_FORM_RESPONSE");}return{status:r.status,body};
}
(async()=>{
 const c=await connect();c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 const base={market:"hu",kind:"category",category:proposal,message:"Tulajdonosi engedéllyel végzett privát működési próba. Nem valódi kategóriajavaslat.",consent:true};
 let fixtureId;
 try{
  const missing=await post({...base,category:"",subcategory:""});
  assert([400,422].includes(missing.status)&&typeof missing.body.error==="string");
  result.checks.push({name:"Missing category rejected with meaningful JSON error",passed:true,status:missing.status});
  const noConsent=await post({...base,consent:false});
  assert([400,422].includes(noConsent.status));result.checks.push({name:"Explicit consent required",passed:true,status:noConsent.status});
  const trap=await post({...base,website:"https://example.invalid/"});
  assert([400,422].includes(trap.status));result.checks.push({name:"Honeypot rejected",passed:true,status:trap.status});
  const before=await read(c,file);assert(before,"Existing protected suggestion store required");
  const payload=invitation?{...base,kind:"master",name:proposal,email:process.env.LOOPIA_SMTP_USER}:base;
  if(invitation)assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email||""),"Owner SMTP login is not an email address; no external recipient substituted");
  const created=await post(payload);
  assert([200,201].includes(created.status));assert.equal(typeof created.body.id,"string");fixtureId=created.body.id;
  result.checks.push({name:"Real production submit accepted",passed:true,status:created.status});
  const stored=JSON.parse(await read(c,file)),row=stored.find(x=>x.id===fixtureId&&x.category===proposal);
  assert(row,"Submitted fixture missing from the actual protected admin store");
  assert(["new","pending"].includes(row.status));assert.equal(row.kind,payload.kind);
  if(invitation){assert.equal(row.mailStatus,"smtp-accepted");result.checks.push({name:"Owner-mailbox invitation handed to configured SMTP",passed:true});}
  result.checks.push({name:"Persisted in the real pending admin queue, never a public category",passed:true});
  const catalogue=await(await fetch("https://www.szakmester.hu/data/categories.json")).json();
  assert(!catalogue.some(x=>x.name===proposal||x.slug===tag));
  result.checks.push({name:"No public category created",passed:true});
 }finally{
  // Selective cleanup, retaining all other records and detecting concurrent edits.
  for(let attempt=0;attempt<3;attempt++){
   const current=await read(c,file);if(!current)break;
   const rows=JSON.parse(current),own=rows.filter(x=>x.category===proposal&&(!fixtureId||x.id===fixtureId));
   if(!own.length){result.cleanup=true;break;}
   const updated=Buffer.from(JSON.stringify(rows.filter(x=>!own.includes(x)),null,2)+"\n");
   const stage=file+"."+tag+".stage";
   try{
    await c.uploadFrom(Readable.from(updated),stage);
    if(!(await read(c,stage))?.equals(updated))throw Error("Cleanup stage verification failed");
    if(!(await read(c,file))?.equals(current)){await c.remove(stage);continue;}
    await c.rename(stage,file);
    assert(!(JSON.parse(await read(c,file))).some(x=>x.category===proposal));result.cleanup=true;break;
   }finally{await c.remove(stage).catch(()=>{});}
  }
  c.close();
  await fs.writeFile("generated-artifacts/hu-critical-repair/"+(invitation?"private-invitation-test.json":"private-category-test.json"),JSON.stringify(result,null,2));
  console.log(JSON.stringify({checks:result.checks,cleanup:result.cleanup}));
  if(!result.cleanup)throw Error("PRIVATE_FIXTURE_CLEANUP_NOT_CONFIRMED");
 }
})().catch(error=>{console.error("Private category test:",error.code||error.message);process.exitCode=1;});
