"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),crypto=require("node:crypto");
(async()=>{
 const tag="hu-private-"+crypto.randomBytes(8).toString("hex");
 const base={name:"PRIVÁT PRÓBA – nem valós ajánlatkérés – "+tag,phone:"000000000",email:process.env.LOOPIA_SMTP_USER,
  insuranceType:"Működési próba – NEM VALÓS BIZTOSÍTÁSI IGÉNY",message:"Tulajdonosi engedéllyel küldött működési próba. Ne dolgozzák fel, ne indítsanak ügyintézést, ne telefonáljanak. Törölhető. "+tag,consent:true};
 assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(base.email||""),"Owner-controlled return mailbox required");
 const checks=[];
 async function post(body){const r=await fetch("https://www.szakmester.hu/php/submit.php?type=insurance",{method:"POST",
  headers:{"Content-Type":"application/json",Origin:"https://www.szakmester.hu"},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});return{status:r.status,body:await r.json()};}
 for(const[name,input]of [["Consent required",{...base,consent:false}],["Required name/phone validated",{...base,name:"",phone:""}],["Honeypot rejected",{...base,website:"https://example.invalid/"}]]){
  const r=await post(input);assert.equal(r.status,422,name+" returned "+r.status+" instead of 422; code="+String(r.body.code||"none"));assert.equal(typeof r.body.error,"string");checks.push({name,passed:true,status:r.status});
 }
 const valid=await post(base);assert.equal(valid.status,200,"Insurance send returned "+valid.status+"; code="+String(valid.body.code||"none"));assert.equal(valid.body.ok,true);
 checks.push({name:"Explicitly approved marked test request accepted and handed to the owner-confirmed recipient mail transport",passed:true,status:valid.status});
 const result={tag,checks,persistentWebsiteRecordCreated:false,cleanup:"No account, public listing, or persistent website lead is created by this mail-forwarding handler.",
  deliveryLimit:"A szerver sikeresen továbbításra átvette a kérelmet. A megadott fogadó postafiókjába történő tényleges beérkezést nem állítjuk igazoltnak."};
 await fs.writeFile("generated-artifacts/hu-critical-repair/private-insurance-test.json",JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(error=>{console.error("Private insurance test:",error.code||error.message);process.exitCode=1;});
