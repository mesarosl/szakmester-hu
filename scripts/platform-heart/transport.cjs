"use strict";
// Private staging only. This transport cannot replace public production files.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const privateRoot="/szakmester.hu/public_html/admin-data/platform-heart";
const canonical=value=>{
 if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
 if(value&&typeof value==="object")return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}";
 return JSON.stringify(value);
};
const allowed=name=>typeof name==="string"&&/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*\.[a-z0-9]+$/.test(name)&&!name.split("/").some(p=>["data","admin-data","uploads","vendor","node_modules","email-registration-vendor"].includes(p)||p.includes(".."))&&(/\.(?:js|css|html|php)$/.test(name)||/^platform-heart\/.*\.json$/.test(name));
(async()=>{
 let input="";for await(const part of process.stdin)input+=part;
 const request=JSON.parse(input),c=await connect();
 c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 try{
  const bytes=await read(c,privateRoot+"/active.json");
  if(!bytes)throw Error("Előbb a főadminban jóvá kell hagyni a hivatalos alapváltozatot.");
  const active=JSON.parse(bytes);
  if(request.operation==="state"){console.log(JSON.stringify(active));return;}
  if(request.operation!=="stage")throw Error("Ismeretlen privát előkészítési művelet.");
  const proposal=request.proposal;
  if(!proposal||! /^[a-f0-9]{64}$/.test(proposal.id)||sha(Buffer.from(canonical(proposal.request)))!==proposal.id||proposal.request.kind!=="release"||proposal.request.baseVersion!==active.version)throw Error("Hibás vagy elavult javaslat.");
  const manifest=proposal.request.manifest;
  const changed=Object.keys(manifest.files).filter(name=>canonical(manifest.files[name])!==canonical(active.manifest.files[name]||null));
  if(changed.length>100||Object.keys(active.manifest.files).some(name=>!manifest.files[name]))throw Error("Túl nagy módosítás vagy fájltörlés.");
  const stage=privateRoot+"/pending/"+proposal.id;
  if(await read(c,stage+"/ready"))throw Error("Ez a javaslat már előkészített; nem írható felül.");
  const base=path.resolve(request.directory,"files");
  for(const name of changed){
   if(!allowed(name))throw Error("Védett útvonal elutasítva.");
   const local=path.resolve(base,name);
   if(!local.startsWith(base+path.sep))throw Error("Érvénytelen helyi előkészítési út.");
   const value=await fs.readFile(local);
   if(value.length!==manifest.files[name].size||sha(value)!==manifest.files[name].sha256)throw Error("Megváltozott helyi fájl: "+name);
   await c.ensureDir(path.posix.dirname(stage+"/files/"+name));
   await c.uploadFrom(Readable.from(value),stage+"/files/"+name);
   if(!(await read(c,stage+"/files/"+name))?.equals(value))throw Error("Az előkészített fájl nem egyezik: "+name);
  }
  await c.ensureDir(stage);
  const publicProposal=Buffer.from(canonical(proposal));
  await c.uploadFrom(Readable.from(publicProposal),stage+"/proposal.json");
  if(!(await read(c,stage+"/proposal.json"))?.equals(publicProposal))throw Error("A javaslat visszaellenőrzése sikertelen.");
  const latest=await read(c,privateRoot+"/active.json");
  if(!latest||JSON.parse(latest).version!==active.version)throw Error("Az alapváltozat időközben megváltozott.");
  await c.uploadFrom(Readable.from(Buffer.from(proposal.id)),stage+"/ready");
  console.log(JSON.stringify({staged:true,published:false,proposalId:proposal.id,files:changed.length,approvalUrl:"https://www.szakmester.hu/admin/?tab=platform-heart"}));
 }finally{c.close();}
})().catch(e=>{console.error("Platform-heart:",e.code||e.message);process.exitCode=1;});
