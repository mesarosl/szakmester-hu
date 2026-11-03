"use strict";
// Small bootstrap corrections only BEFORE the first owner reference exists.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",receiptPath="generated-artifacts/platform-heart/install/receipt.json";
(async()=>{
 const names=process.argv.slice(2);
 const allowed=["php/platform-heart/core.php","php/platform-heart/bootstrap.php","php/platform-heart.php","admin/platform-heart-controller.php","admin/platform-heart-view.php","js/platform-heart-v1.js"];
 if(!names.length||names.some(n=>!allowed.includes(n)))throw Error("Csak az új vezérlő telepítési javítása engedélyezett.");
 const receipt=JSON.parse(await fs.readFile(receiptPath,"utf8")),c=await connect();
 c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 const staging=root+"/admin-data/platform-heart/bootstrap-correction";
 try{
  if(await read(c,root+"/admin-data/platform-heart/active.json"))throw Error("Aktív referencia mellett csak tulajdonosi kiadás engedélyezett.");
  for(const name of names){
   const record=receipt.files.find(r=>r.name===name),current=await read(c,root+"/"+name);
   if(!record||!current||sha(current)!==record.sha256)throw Error("Ismeretlen élő módosítás: "+name);
   const after=await fs.readFile("artifacts/szakmester/public/"+name);
   if(current.equals(after))continue;
   const local="generated-artifacts/platform-heart/install/corrections/"+name;
   await fs.mkdir(path.dirname(local),{recursive:true});await fs.writeFile(local,current,{mode:0o600});
   await c.ensureDir(path.posix.dirname(staging+"/"+name));await c.uploadFrom(Readable.from(after),staging+"/"+name);
   if(!(await read(c,staging+"/"+name))?.equals(after))throw Error("A javítás előkészítése hibás.");
   if(!(await read(c,root+"/"+name))?.equals(current))throw Error("Párhuzamos fájlváltozás.");
   await c.rename(staging+"/"+name,root+"/"+name);
   if(!(await read(c,root+"/"+name))?.equals(after))throw Error("A javítás éles ellenőrzése hibás.");
   record.sha256=sha(after);console.log("BOOTSTRAP VERIFIED",name);
  }
  receipt.bootstrapCorrectionAt=new Date().toISOString();
  await fs.writeFile(receiptPath,JSON.stringify(receipt,null,2));
  await c.removeDir(staging);
 }finally{c.close();}
})().catch(e=>{console.error("Platform-heart bootstrap:",e.code||e.message);process.exitCode=1;});
