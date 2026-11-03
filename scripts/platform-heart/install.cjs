"use strict";
// One-time HU bootstrap. Once a reference is active, changes must use heart.py propose.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/platform-heart/install",source="artifacts/szakmester/public";
const modules=["platform-heart/registry.json","platform-heart/locales/hu.json","js/platform-heart-bindings-v1.js","js/platform-heart-v1.js","php/platform-heart/core.php","php/platform-heart/bootstrap.php","php/platform-heart.php","admin/platform-heart-controller.php","admin/platform-heart-view.php"];
const touched=["index.html","admin/index.php","js/job-seeker-tests-ui-v1.js"];
function once(text,regex,replacement,label){
 const matches=text.match(regex);if(matches?.length!==1)throw Error("Ismeretlen élő illesztési határ: "+label);
 return text.replace(regex,replacement);
}
function patch(name,bytes){
 let text=bytes.toString("utf8");
 if(name==="index.html"){
  if(text.includes("PLATFORM_HEART_V1"))throw Error("A központi betöltő már szerepel az élő oldalon.");
  text=once(text,/<head(?:\s[^>]*)?>/gi,match=>match+'\n<!-- PLATFORM_HEART_V1: no public layout changes -->\n<script defer src="/js/platform-heart-bindings-v1.js?v=1"></script>\n<script defer src="/js/platform-heart-v1.js?v=1"></script>',name);
  text=once(text,/js\/job-seeker-tests-ui-v1\.js(?:\?[^"'<> ]*)?/g,"js/job-seeker-tests-ui-v1.js?v=platform-heart-v1","quiz cache");
 }else if(name==="admin/index.php"){
  if(text.includes("PLATFORM_HEART_CONTROLLER_V1"))throw Error("A központi adminvezérlő már szerepel.");
  text=once(text,/define\('SITE_URL',\s*'https:\/\/www\.szakmester\.hu'\);/g,"require_once __DIR__.'/../php/platform-heart/bootstrap.php';\ndefine('SITE_URL', platformHeartOrigin('https://www.szakmester.hu'));","admin country origin");
  text=once(text,/^\$msgType\s*=\s*'success';\s*$/gm,match=>match+"\n// PLATFORM_HEART_CONTROLLER_V1\nif ($tab === 'platform-heart') require __DIR__.'/platform-heart-controller.php';","admin dispatch");
  text=once(text,/<a href="\?tab=owner-overview"[^>]*>[\s\S]*?<\/a>/g,match=>match+`\n    <?php if (isAdmin()): ?><a href="?tab=platform-heart" class="<?= $tab==='platform-heart'?'active':'' ?>">Rendszervédelem – központi vezérlő</a><?php endif; ?>`,"admin navigation");
  text=once(text,/elseif\s*\(\$tab\s*===\s*'owner-overview'\s*&&\s*isAdmin\(\)\s*\):/g,match=>"elseif ($tab === 'platform-heart' && isAdmin()):\n  require __DIR__.'/platform-heart-view.php';\n"+match,"admin view");
 }else{
  text=once(text,/var url = new URL\('job-seeker-tests\/manifest\.json\?v=logic-list-20261008', baseUrl\)\.href;/g,
   "var manifestPath = window.SzakmesterHeart ? window.SzakmesterHeart.endpoint('practice-tests', 'manifest') : new URL('job-seeker-tests/manifest.json', baseUrl).href;\n    var url = new URL(manifestPath);\n    url.searchParams.set('v', 'logic-list-20261008');\n    url = url.href;","quiz binding");
 }
 return Buffer.from(text);
}
(async()=>{
 const mode=process.argv[2]||"capture";
 if(!["capture","publish","resume"].includes(mode))throw Error("capture, publish vagy resume szükséges.");
 await fs.mkdir(out,{recursive:true});
 const c=await connect();c.prepareTransfer=require("../node_modules/basic-ftp").enterPassiveModeIPv4;
 const stage=root+"/admin-data/platform-heart/install/staging";
 try{
  if(await read(c,root+"/admin-data/platform-heart/active.json"))throw Error("Már van jóváhagyott alapváltozat. Használja a Python jóváhagyási folyamatát.");
  if(mode==="capture"){
   if(await fs.stat(out+"/baseline.json").catch(()=>null))throw Error("Meglévő telepítési mentés nem írható felül.");
   const records={};
   for(const name of [...modules,...touched]){
    const before=await read(c,root+"/"+name);
    if(modules.includes(name)&&before)throw Error("Névütközés, meglévő modul: "+name);
    if(touched.includes(name)&&!before)throw Error("Hiányzó illesztési fájl: "+name);
    records[name]={sha256:before?sha(before):null};
    if(before){const file=out+"/before/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,before,{mode:0o600});}
   }
   for(const name of [".htaccess",".user.ini"]){const bytes=await read(c,root+"/"+name);records[name]={guard:true,sha256:bytes?sha(bytes):null};}
   await fs.writeFile(out+"/baseline.json",JSON.stringify(records,null,2),{mode:0o600});
   console.log(JSON.stringify({captured:Object.keys(records).length,liveWrites:false}));return;
  }
  const records=JSON.parse(await fs.readFile(out+"/baseline.json","utf8"));
  // New bootstrap dependencies may be added locally after the read-only capture.
  // Only a newly named, still absent module may extend that baseline.
  for(const name of modules)if(!Object.prototype.hasOwnProperty.call(records,name)){
   if(await read(c,root+"/"+name))throw Error("Új függőség névütközése: "+name);
   records[name]={sha256:null};
   await fs.writeFile(out+"/baseline.json",JSON.stringify(records,null,2),{mode:0o600});
  }
  const updates=[];
  for(const name of modules)updates.push({name,after:await fs.readFile(source+"/"+name),before:null});
  for(const name of touched){
   const before=await fs.readFile(out+"/before/"+name),after=patch(name,before);updates.push({name,before,after});
   const candidate=out+"/after/"+name;await fs.mkdir(path.dirname(candidate),{recursive:true});await fs.writeFile(candidate,after,{mode:0o600});
   if(name.endsWith(".php")){try{execFileSync("php",["-l",candidate],{stdio:"pipe"});}catch{throw Error("Az előkészített PHP szintaktikailag hibás.");}}
  }
  const payload=updates.map(u=>({name:u.name,sha256:sha(u.after)})),payloadText=JSON.stringify(payload);
  const prior=await fs.readFile(out+"/payload.json","utf8").catch(()=>null);
  if(prior&&prior!==payloadText)throw Error("A telepítési csomag megváltozott.");
  if(!prior)await fs.writeFile(out+"/payload.json",payloadText);
  for(const [name,record]of Object.entries(records)){
   const current=await read(c,root+"/"+name),hash=current?sha(current):null,expected=updates.find(u=>u.name===name);
   if(hash!==record.sha256&&!(mode==="resume"&&expected&&current?.equals(expected.after)))throw Error("Párhuzamos élő változtatás: "+name);
  }
  for(const update of updates){
   if(mode==="resume"&&(await read(c,root+"/"+update.name))?.equals(update.after))continue;
   await c.ensureDir(path.posix.dirname(stage+"/"+update.name));
   await c.uploadFrom(Readable.from(update.after),stage+"/"+update.name);
   if(!(await read(c,stage+"/"+update.name))?.equals(update.after))throw Error("Az előkészítés visszaellenőrzése sikertelen: "+update.name);
  }
  const promoted=[];
  try{
   for(const update of updates){
    const current=await read(c,root+"/"+update.name);
    if(mode==="resume"&&current?.equals(update.after)){console.log("ALREADY VERIFIED",update.name);continue;}
    if((current?sha(current):null)!==records[update.name].sha256)throw Error("Kiadás közbeni változtatás: "+update.name);
    await c.ensureDir(path.posix.dirname(root+"/"+update.name));
    await c.rename(stage+"/"+update.name,root+"/"+update.name);promoted.push(update);
    if(!(await read(c,root+"/"+update.name))?.equals(update.after))throw Error("Hibás éles fájl: "+update.name);
    console.log("LIVE VERIFIED",update.name);
   }
   for(const [name,record]of Object.entries(records).filter(([,r])=>r.guard)){
    const current=await read(c,root+"/"+name);if((current?sha(current):null)!==record.sha256)throw Error("A tárhelyvédelmi beállítás változott.");
   }
   await fs.writeFile(out+"/receipt.json",JSON.stringify({at:new Date().toISOString(),files:payload,privateBusinessDataTouched:false,scope:"HU only"},null,2));
  }catch(error){
   for(const update of promoted.reverse()){
    const current=await read(c,root+"/"+update.name);
    if(!current?.equals(update.after))continue;
    if(!update.before)await c.remove(root+"/"+update.name);
    else{
     await c.ensureDir(path.posix.dirname(stage+"/"+update.name));
     await c.uploadFrom(Readable.from(update.before),stage+"/"+update.name);
     if(!(await read(c,stage+"/"+update.name))?.equals(update.before))throw Error("A helyreállítás ellenőrzése sikertelen.");
     await c.rename(stage+"/"+update.name,root+"/"+update.name);
    }
   }
   throw error;
  }
  await c.removeDir(root+"/admin-data/platform-heart/install");
  console.log(JSON.stringify({installed:updates.length,publicLayoutPreserved:true,ownerApprovalRequired:true}));
 }finally{c.close();}
})().catch(e=>{console.error("Platform-heart install:",e.code||e.message);process.exitCode=1;});
