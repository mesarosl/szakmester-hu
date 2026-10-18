"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-live-launch",local="artifacts/szakmester/public";
function once(text,a,b){if(!text.includes(a)||text.indexOf(a)!==text.lastIndexOf(a))throw Error("Unexpected live baseline at "+a.slice(0,70));return text.replace(a,b);}
function between(text,a,b){const i=text.indexOf(a),j=text.indexOf(b,i+a.length);if(i<0||j<0)throw Error("Source region missing");return text.slice(i,j);}
async function transform(name,live){
 const source=await fs.readFile(local+"/"+name,"utf8");
 if(name==="php/registration-page-gate.php")return once(live,"require_once __DIR__ . '/registration-access-gate.php';",
   between(source,"require_once __DIR__.'/hu-live-launch.php';","require_once __DIR__ . '/registration-access-gate.php';")+"require_once __DIR__ . '/registration-access-gate.php';");
 if(name==="php/registration-access-gate.php")return once(live,"    registrationAccessDeny();\n}",
   between(source,"    require_once __DIR__.'/hu-live-launch.php';","    registrationAccessDeny();\n}")+"    registrationAccessDeny();\n}");
 if(name==="php/master-onboarding.php"){
   live=once(live,"declare(strict_types=1);","declare(strict_types=1);\nrequire_once __DIR__.'/hu-live-launch.php';");
   return once(live,"'publicationPaused' => true","'publicationPaused' => !huLiveLaunchEnabled()");
 }
 if(name==="php/submit.php"){
   const a="$publicSubmissionsPaused = true;",b="\n    header('Cache-Control: no-store');";
   live=once(live,between(live,a,b),between(source,a,b));
   const marker="if (!is_array($data)) $data = [];\n";
   live=once(live,marker,marker+between(source,"if ($huJobAccount !== null) {","$rawData = json_decode($raw);"));
   live=once(live,"    if (!is_array($items)) $items = [];","    if (!is_array($items)) { flock($handle, LOCK_UN); fclose($handle); return false; }");
   const save="        if (!savePending('job', $data)) {";
   return once(live,save,between(source,"        if ($huJobAccount !== null) {",save)+save);
 }
 if(name==="munkakereso-jelentkezes.php")return once(live,
   "a nyilvános munkabörze feladása jelenleg szünetel. Regisztrálni és munkakeresői profilt beküldeni ettől függetlenül lehet; a profil csak jóváhagyás után jelenhet meg.",
   "az e-mailes regisztráció és a hirdetések beküldése elindult. A munkakeresői profil csak adminisztrátori jóváhagyás után jelenhet meg.");
 // These three sources have an exact guarded receipt from the previous release.
 const previous=JSON.parse(await fs.readFile("generated-artifacts/hu-second-repair/followup-release.json","utf8"));
 if(sha(Buffer.from(live))!==previous.files.find(f=>f.name===name)?.after)throw Error("Concurrent HU repair change: "+name);
 return source;
}
const names=["php/hu-live-launch.php","munka-feladas.php","js/hu-job-intake.js",
 "php/registration-page-gate.php","php/registration-access-gate.php","php/submit.php",
 "php/master-onboarding.php","js/hu-function-repairs-v2.js","php/hu-route-integrity.php","php/international-seo/render.php"];
(async()=>{
 const ftp=await connect();
 try{
  if(process.argv.includes("--prepare")){
   const entries=[];
   for(const [i,name] of names.entries()){
    const old=await read(ftp,root+"/"+name);
    if(i<3&&old)throw Error("New file exists; inspect before continuing: "+name);
    if(i>=3&&!old)throw Error("Existing entry absent: "+name);
    const bytes=i<3?await fs.readFile(local+"/"+name):Buffer.from(await transform(name,old.toString()));
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:bytes,encoding:"utf8"});
    if(name.endsWith(".js"))execFileSync("node",["--check"],{input:bytes,encoding:"utf8"});
    await fs.mkdir(path.dirname(out+"/baseline/"+name),{recursive:true});
    await fs.mkdir(path.dirname(out+"/staged/"+name),{recursive:true});
    if(old)await fs.writeFile(out+"/baseline/"+name,old);
    await fs.writeFile(out+"/staged/"+name,bytes);
    entries.push({name,before:old?sha(old):null,after:sha(bytes),bytes:bytes.length});
   }
   await fs.writeFile(out+"/changes.json",JSON.stringify(entries,null,2));console.log("Prepared, baseline-guarded and linted",entries.length,"HU files");
  }else if(process.argv.includes("--upload")){
   const entries=JSON.parse(await fs.readFile(out+"/changes.json","utf8")),receipt=[];
   for(const entry of entries){
    if(!names.includes(entry.name))throw Error("Out of scope");
    const old=await read(ftp,root+"/"+entry.name);
    if((old?sha(old):null)!==entry.before)throw Error("Live changed: "+entry.name);
    if(sha(await fs.readFile(out+"/staged/"+entry.name))!==entry.after)throw Error("Candidate changed");
   }
   for(const entry of entries){
    const old=await read(ftp,root+"/"+entry.name);
    if((old?sha(old):null)!==entry.before)throw Error("Concurrent change: "+entry.name);
    const stage=root+"/"+entry.name+".hu-launch-stage",bytes=await fs.readFile(out+"/staged/"+entry.name);
    await ftp.uploadFrom(Readable.from(bytes),stage);
    if(sha(await read(ftp,stage))!==entry.after)throw Error("Stage mismatch");
    await ftp.rename(stage,root+"/"+entry.name);
    if(sha(await read(ftp,root+"/"+entry.name))!==entry.after)throw Error("Readback mismatch");
    receipt.push(entry);await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt},null,2));
    console.log("LIVE VERIFIED",entry.name);
   }
  }else throw Error("--prepare or --upload required");
 }finally{ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
