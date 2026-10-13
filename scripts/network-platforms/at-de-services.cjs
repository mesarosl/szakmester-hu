"use strict";
// Guarded common service installation; never copies configuration or stored records.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const source="artifacts/szakmester/public",target="artifacts/fachmeister/public";
const entries=["php/worker-account.php","php/master-account-service.php","php/master-onboarding.php","php/worker-quiz.php","php/worker-photo.php"];
async function collect(file,files){
 if(files.has(file))return;
 if(!/^(php|services)\//.test(file)||/config|settings|connection/i.test(file))throw Error("UNSAFE_SERVICE_DEPENDENCY "+file);
 const bytes=await fs.readFile(file==="php/services/ImageOptimizer.php"?"services/ImageOptimizer.php":source+"/"+file);files.set(file,bytes);
 const text=bytes.toString();
 for(const m of text.matchAll(/(?:require|include)(?:_once)?\s*(?:\(?\s*)?__DIR__\s*\.\s*['"]([^'"]+\.php)['"]/g)){
  const dependency=path.posix.normalize(path.posix.dirname(file)+"/"+m[1]);
  await collect(dependency,files);
 }
}
async function main(){
 const files=new Map();for(const entry of entries)await collect(entry,files);
 // The dynamic video autoloader cannot be inferred from literal requires.
 for(const folder of ["Models","Services","Controllers"]){
  const dir=source+"/php/video/"+folder;
  for(const item of await fs.readdir(dir,{withFileTypes:true}).catch(e=>e.code==="ENOENT"?[]:Promise.reject(e))){
   if(item.isFile()&&item.name.endsWith(".php"))await collect("php/video/"+folder+"/"+item.name,files);
  }
 }
 const out="generated-artifacts/at-de-parity/service-baseline";await fs.mkdir(out,{recursive:true});
 const ftp=await connect(),root="/fachmeister.eu/public_html",manifest=[];
 try{
  for(const [file,bytes]of files){
   const remote=root+"/"+file,before=await read(ftp,remote);
   if(!before||sha(before)!==sha(bytes)){
    if(before){const backup=out+"/"+file;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,before);}
    await ftp.ensureDir(path.posix.dirname(remote));
    await ftp.uploadFrom(Readable.from(bytes),remote+".at-de-service-stage");
    if(sha(await read(ftp,remote+".at-de-service-stage"))!==sha(bytes))throw Error("SERVICE_STAGE_MISMATCH "+file);
    const current=await read(ftp,remote);
    if((current?sha(current):null)!==(before?sha(before):null))throw Error("CONCURRENT_SERVICE_CHANGE "+file);
    await ftp.rename(remote+".at-de-service-stage",remote);
    if(sha(await read(ftp,remote))!==sha(bytes))throw Error("SERVICE_READBACK_MISMATCH "+file);
   }
   await fs.mkdir(path.dirname(target+"/"+file),{recursive:true});await fs.writeFile(target+"/"+file,bytes);
   manifest.push({file,created:!before,changed:!before||sha(before)!==sha(bytes)});
   console.log("COMMON COUNTRY SERVICE",file,before?"updated/preserved":"installed");
  }
  await fs.writeFile("generated-artifacts/at-de-parity/services.json",JSON.stringify(manifest,null,2));
 }finally{ftp.close();}
}
if(require.main===module)main().catch(e=>{console.error("AT_DE_SERVICE_FAILED",e.message);process.exitCode=1;});
module.exports={collect,entries};
