import fs from "node:fs/promises";
import assert from "node:assert/strict";
import {ownerClient} from "./owner-client.mjs";
const base="generated-artifacts/hu-owner-audit",input=JSON.parse(await fs.readFile(base+"/private/profile-inputs.json"));
const expected=input.phoneDays.map(day=>({day,slots:[{from:input.phoneStart,to:input.phoneEnd}]}));
const rows=[];
for(const role of ["master","worker"]){
 const owner=await ownerClient(role);
 try{
  const current=await owner.request("/php/advertiser-details.php?country=hu&role="+role+"&action=status");
  assert.equal(current.status,200);assert.equal(current.data.ok,true);
  const details=current.data.details,contact=details.contacts.find(c=>c.country==="HU");
  assert.ok(contact&&contact.consent===false&&contact.email==="info@szakmester.hu"&&contact.phone==="+36306547123",role+" private contacts must be exact and non-public");
  assert.equal(details.timezone,input.phoneTimezone);assert.deepEqual(details.availability,expected);
  assert.ok(current.data.revision>=2);
  if(role==="worker"){
   const names=await owner.request("/php/hu-worker-identity.php");
   assert.ok(names.data.firstName===input.firstName&&names.data.lastName===input.lastName,"Explicit owner spellings must remain unchanged");
  }
  rows.push({role,revision:current.data.revision,actualContactsStoredPrivately:true,publicationConsent:false,exactWeekdaySchedule:true,onlyOneIntervalPerDay:true});
 }finally{await owner.logout();}
}
await fs.writeFile(base+"/profile-persistence-proof.json",JSON.stringify({at:new Date().toISOString(),rows},null,2),{mode:0o600});
console.log(JSON.stringify({rolesVerified:rows.length,exactScheduleAndPrivateContacts:true,publicationEnabled:false}));
