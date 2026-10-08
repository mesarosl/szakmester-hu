/* Targeted release. Guard all public assets; never upload application/private data. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {connect,download}=require("./official-country-mirror.cjs");
const root="/szakmester.hu/public_html",staging="/szakmester.hu/private-data";
const local=path.resolve("artifacts/szakmester/public"),base="/tmp/professional-cv-baseline";
const protectedFiles=["index.php",".htaccess","php/worker-account-core.php","php/worker-quiz-core.php",
  "php/public-workers.php","admin-data/approved-workers.json","admin-data/pending-munkas.json"];
const entryFiles=["index.html","munkat-keresok/index.html"];
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
async function get(c,name){try{return await download(c,root+"/"+name);}catch(e){if(e.code===550)return null;throw e;}}
async function names(){
  const manifest=JSON.parse(await fs.readFile(path.join(local,"job-seeker-resources/manifest.json")));
  if(manifest.cv.length!==10||manifest.letters.length!==5)throw Error("10 CV and 5 original letters required");
  const values=["js/job-seeker-toolkit-v1.js","css/job-seeker-toolkit-v1.css","job-seeker-resources/manifest.json"];
  for(const item of manifest.cv)for(const field of ["pdf","preview","docx","doc","rtf"]){
    const name=item[field];
    if(typeof name!=="string"||!/^job-seeker-resources\/oneletrajz-\d{2}-profi(?:-matching)?\.(?:pdf|png|docx|doc|rtf)$/.test(name))throw Error("CV download allowlist failed");
    values.push(name);
  }
  return [...new Set(values)];
}
async function capture(){
  const files=await names(),c=await connect();
  try{
    await fs.mkdir(base,{recursive:true,mode:0o700});
    const manifest={};
    for(const name of [...files,...entryFiles,...protectedFiles]){
      const bytes=await get(c,name);manifest[name]=bytes?{sha256:hash(bytes),bytes:bytes.length}:{absent:true};
      if(bytes&&entryFiles.includes(name))await fs.writeFile(path.join(base,name.replaceAll("/","_")),bytes,{mode:0o600});
    }
    if(manifest["index.html"].absent||manifest["js/job-seeker-toolkit-v1.js"].absent)throw Error("Existing toolkit release required");
    await fs.writeFile(path.join(base,"manifest.json"),JSON.stringify(manifest,null,2),{mode:0o600});
    console.log(JSON.stringify({captured:Object.keys(manifest).length,noLiveWrites:true}));
  }finally{c.close();}
}
function entryVersion(bytes){
  const html=bytes.toString();
  if(!html.includes('data-job-seeker-toolkit="v1"'))throw Error("Existing toolkit entry missing");
  return Buffer.from(html
    .replace(/\/js\/job-seeker-toolkit-v1\.js(?:\?[^"'\s<>]*)?/g,"/js/job-seeker-toolkit-v1.js?v=matching-cvs-3")
    .replace(/\/css\/job-seeker-toolkit-v1\.css(?:\?[^"'\s<>]*)?/g,"/css/job-seeker-toolkit-v1.css?v=matching-cvs-3"));
}
async function publish(){
  const manifest=JSON.parse(await fs.readFile(path.join(base,"manifest.json"))),files=await names(),c=await connect(),released=[];
  try{
    for(const [name,old]of Object.entries(manifest)){const bytes=await get(c,name);if(old.absent?bytes!==null:!bytes||hash(bytes)!==old.sha256)throw Error("Live drift: "+name);}
    // Manifest is switched last so it never points at an incomplete set.
    const ordered=files.filter(x=>x.startsWith("job-seeker-resources/")&&!x.endsWith("/manifest.json"))
      .concat("job-seeker-resources/manifest.json","css/job-seeker-toolkit-v1.css","js/job-seeker-toolkit-v1.js",entryFiles.filter(x=>!manifest[x].absent));
    for(const name of ordered){
      const bytes=entryFiles.includes(name)?entryVersion(await fs.readFile(path.join(base,name.replaceAll("/","_")))):await fs.readFile(path.join(local,name));
      const old=manifest[name];if(!old.absent&&hash(bytes)===old.sha256)continue;
      const temp=path.join(base,"stage-"+path.basename(name));await fs.writeFile(temp,bytes,{mode:0o600});
      const remote=staging+"/.professional-cv-"+crypto.randomBytes(12).toString("hex");await c.uploadFrom(temp,remote);
      if(hash(await download(c,remote))!==hash(bytes))throw Error("Staged readback failed");
      const current=await get(c,name);if(old.absent?current!==null:!current||hash(current)!==old.sha256)throw Error("Concurrent public change: "+name);
      await c.rename(remote,root+"/"+name);if(hash(await get(c,name))!==hash(bytes))throw Error("Published readback failed");
      released.push({name,sha256:hash(bytes),bytes:bytes.length});
    }
    for(const name of protectedFiles){const bytes=await get(c,name),old=manifest[name];if(old.absent?bytes!==null:!bytes||hash(bytes)!==old.sha256)throw Error("Protected file changed: "+name);}
    await fs.mkdir("artifacts/szakmester/review",{recursive:true});
    await fs.writeFile("artifacts/szakmester/review/professional-cvs-release.json",JSON.stringify({at:new Date().toISOString(),site:"szakmester.hu",released,protectedFilesUnchanged:protectedFiles,legacyPdfsAndLettersPreserved:true,privateDataUploaded:false},null,2));
    console.log(JSON.stringify({released:released.length,privateDataWrites:false,protectedChecks:protectedFiles.length}));
  }finally{c.close();}
}
if(require.main===module){
  const operation=process.argv[2];
  if(!["capture","publish"].includes(operation))throw Error("Use capture or publish");
  (operation==="capture"?capture():publish()).catch(e=>{console.error(e.message);process.exitCode=1;});
}
