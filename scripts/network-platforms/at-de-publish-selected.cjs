"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
async function walk(dir,prefix=""){
 const out=[];for(const d of await fs.readdir(dir,{withFileTypes:true})){const f=prefix+d.name;if(d.isDirectory())out.push(...await walk(dir+"/"+d.name,f+"/"));else out.push(f);}return out;
}
async function publish(files){
  let ftp=await connect();const root="/fachmeister.eu/public_html",backup="generated-artifacts/at-de-parity/release-baselines";
 await fs.mkdir(backup,{recursive:true});
 try{
   let count=0;
  for(const [name,bytes]of files){
    // Large releases have hit FTPS TLS/data-socket failures. Reconnect between
    // small batches rather than continuing with a potentially stale connection.
    if(count++ && count%16===0){ftp.close();ftp=await connect();}
    if(!/^(php|services|js|css|images|job-seeker-tests|job-seeker-templates|job-seeker-resources|career|career-country-parity-staging|master|premium-shop|assets|data)\//.test(name)&&!["sos-notdienst.php","testergebnisse.html","career-parity-stage-status.json","career-release-status.json","career-country-parity-static-assets.json"].includes(name))throw Error("UNAPPROVED_RELEASE_PATH "+name);
   if(/(?:^|\/)(?:admin-data|private-data|_private|node_modules)(?:\/|$)|(?:config|settings|connection|\.env)/i.test(name))throw Error("PROTECTED_RELEASE_PATH "+name);
    for(let attempt=0;attempt<3;attempt++){
     try{
      const remote=root+"/"+name,before=await read(ftp,remote);
      if(before&&sha(before)===sha(bytes))break;
      if(before){await fs.mkdir(path.dirname(backup+"/"+name),{recursive:true});await fs.writeFile(backup+"/"+name,before);}
      await ftp.ensureDir(path.posix.dirname(remote));await ftp.uploadFrom(Readable.from(bytes),remote+".at-de-stage");
      if(sha(await read(ftp,remote+".at-de-stage"))!==sha(bytes))throw Error("RELEASE_STAGE_MISMATCH "+name);
      const current=await read(ftp,remote);
      if((current?sha(current):null)!==(before?sha(before):null))throw Error("CONCURRENT_RELEASE_CHANGE "+name);
      await ftp.rename(remote+".at-de-stage",remote);
      if(sha(await read(ftp,remote))!==sha(bytes))throw Error("RELEASE_READBACK_MISMATCH "+name);
      console.log("FACH COUNTRY RELEASE",name);
      break;
     }catch(e){
      if(attempt===2||!/(?:timeout|decode error|connection closed|socket hang up|ECONNRESET|EPIPE|TLS alert)/i.test(String(e.message)))throw e;
      ftp.close();ftp=await connect();console.log("RETRY FTPS DATA CHANNEL",name);
     }
    }
  }
 }finally{ftp.close();}
}
async function main(){
 const mode=process.argv[2],files=new Map(),base="artifacts/fachmeister/public";
 if(mode==="suite"){
  const staged="generated-artifacts/at-de-parity/suite/files";
  for(const f of await walk(staged))files.set(f,await fs.readFile(staged+"/"+f));
  // The central connection adapter is maintained separately from HU code.
  files.set("services/PremiumShopCatalog.php",await fs.readFile(base+"/services/PremiumShopCatalog.php"));
  for(const [f,b]of files){await fs.mkdir(path.dirname(base+"/"+f),{recursive:true});await fs.writeFile(base+"/"+f,b);}
 }else if(mode==="questions"){
  const staged="generated-artifacts/at-de-parity/questions/banks";
  for(const f of await walk(staged)){if(!f.endsWith(".json"))continue;files.set("job-seeker-tests/"+f,await fs.readFile(staged+"/"+f));}
  for(const [f,b]of files){await fs.mkdir(path.dirname(base+"/"+f),{recursive:true});await fs.writeFile(base+"/"+f,b);}
 }else throw Error("EXPLICIT_RELEASE_MODE_REQUIRED");
 await publish(files);console.log("SELECTED COUNTRY RELEASE COMPLETE",mode,files.size);
}
if(require.main===module)main().catch(e=>{console.error("AT_DE_RELEASE_FAILED",e.message);process.exitCode=1;});
module.exports={publish,walk};
