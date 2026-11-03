"use strict";
// Owner-confirmed recipient only; preserve every other live setting.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const recipient=process.argv[2];
 assert(typeof recipient==="string"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)&&!/[\r\n]/.test(recipient),"Confirmed recipient required");
 const backup=JSON.parse(await fs.readFile("generated-artifacts/hu-critical-repair/full-backup/manifest.json","utf8"));assert(backup.complete);
 const c=await connect();c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 const out="generated-artifacts/hu-critical-repair/insurance-settings-backup",changes=[];
 await fs.mkdir(out,{recursive:true});
 try{
  for(const name of ["site-config.json","settings.json"]){
   const file="/szakmester.hu/public_html/admin-data/"+name,before=await read(c,file);assert(before,"Existing live settings required");
   const data=JSON.parse(before),original={...data};data.insurance_email=recipient;
   const{insurance_email:oldRecipient,...oldRest}=original,{insurance_email:newRecipient,...newRest}=data;assert.deepEqual(newRest,oldRest);
   const after=Buffer.from(JSON.stringify(data,null,2)+"\n");if(before.equals(after))continue;
   await fs.writeFile(out+"/"+name+".before",before,{mode:0o600});
   await fs.writeFile(out+"/"+name+".after",after,{mode:0o600});
   const stage=file+".owner-insurance-stage";
   try{
    await c.uploadFrom(Readable.from(after),stage);assert((await read(c,stage)).equals(after));
    assert((await read(c,file)).equals(before),"Concurrent settings change; stopped without overwriting it");
    await c.rename(stage,file);assert((await read(c,file)).equals(after));
    changes.push({name,beforeSha:sha(before),afterSha:sha(after),onlyChangedKey:"insurance_email"});
   }finally{await c.remove(stage).catch(()=>{});}
  }
  for(const name of ["site-config.json","settings.json"])assert.equal(JSON.parse(await read(c,"/szakmester.hu/public_html/admin-data/"+name)).insurance_email,recipient);
  const result={checks:[{name:"Owner-confirmed insurance recipient saved in both active settings; all other values preserved",passed:true}],changes};
  await fs.writeFile("generated-artifacts/hu-critical-repair/insurance-config-test.json",JSON.stringify(result,null,2)+"\n");
  console.log(JSON.stringify({confirmedRecipientSaved:true,changedKeysOnly:["insurance_email"],verifiedFiles:changes.length}));
 }finally{c.close();}
})().catch(error=>{console.error("Insurance settings update:",error instanceof assert.AssertionError?"Verification failed; no unrelated setting was intentionally changed":error.code||"FAILED");process.exitCode=1;});
