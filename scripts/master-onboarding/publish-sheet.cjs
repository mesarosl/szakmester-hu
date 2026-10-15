"use strict";
// Narrow, guarded HU-only release. No private data, configuration, or country exports.
const fs=require("node:fs/promises"),path=require("node:path"),os=require("node:os"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",version="hu-repair-15";
const output="generated-artifacts/hu-master-sheet-release";
const existing=[
  "php/master-onboarding-core.php","php/master-registration-core.php","php/master-registration-admin-core.php",
  "php/master-onboarding.php","php/master-account-service.php",
  "php/hu-ad-profile-core.php","php/public-member-registrations.php","php/hu-master-media.php","php/hu-master-inquiry.php",
  "admin/master-registration-controller.php","admin/master-registration-detail.php"];
const added=["php/master-form-policy.php","php/master-form-actions.php","php/master-account-sheet.php",
  "php/master-sheet-admin.php","admin/master-sheet-review.php"];
async function merge(remote,file){
  const current=await fs.readFile(local+"/"+file);
  // This owned adapter was flattened by the previous publisher. Its replacement
  // intentionally routes all old entry calls through the new protected controller.
  if(file==="php/master-account-service.php"&&remote.toString().includes("$_GET['role'] = 'master';"))return current;
  if(remote.equals(current))return current;
  let base;
  try{base=execFileSync("git",["show","HEAD:"+local+"/"+file],{maxBuffer:5000000,stdio:["ignore","pipe","ignore"]});}
  catch{throw Error("No trustworthy source baseline: "+file);}
  if(remote.equals(base)||current.equals(base))return remote.equals(base)?current:remote;
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),"hu-sheet-merge-"));
  try{
    for(const [name,data] of [["live",remote],["base",base],["local",current]])await fs.writeFile(temp+"/"+name,data);
    try{return execFileSync("git",["merge-file","-p",temp+"/live",temp+"/base",temp+"/local"],{maxBuffer:5000000,stdio:["ignore","pipe","pipe"]});}
    catch(error){
      let resolved=String(error.stdout||"");
      if(file==="php/master-registration-core.php") {
        resolved=resolved.replace(/^<<<<<<<[^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>>[^\n]*(?:\n|$)/gm,(block,live,edited)=>{
          const expected="if(isset($input['_expectedStatus']) && $row['status']!==$input['_expectedStatus'])throw new InvalidArgumentException('A kérelem állapota közben megváltozott.');";
          const exactGuard=current.toString().match(/        if \(isset\(\$input\['edit_version'\]\)[\s\S]*?throw new InvalidArgumentException\('A jelentkezés időközben változott\. Frissítsen az elbírálás előtt\.'\);\n/)?.[0];
          if(live.trim()===""&&edited===exactGuard)return edited;
          return live.trim()===expected&&edited.includes("hash_equals(hash('sha256',json_encode($row,JSON_THROW_ON_ERROR))")&&edited.trim().endsWith(expected)?edited:block;
        });
        if(resolved&&!/^<<<<<<<|^=======|^>>>>>>>/m.test(resolved))return Buffer.from(resolved);
      }
      const destination=output+"/conflicts/"+file;
      await fs.mkdir(path.dirname(destination),{recursive:true});
      await fs.writeFile(destination,error.stdout||"");
      throw Error("Live/source conflict; not overwritten: "+file);
    }
  }finally{await fs.rm(temp,{recursive:true,force:true});}
}
(async()=>{
  const client=await connect(),baseline=new Map(),files=new Map();
  try{
    if(await read(client,root+"/php/worker-account.php"))existing.push("php/worker-account.php");
    for(const file of existing){
      const live=await read(client,root+"/"+file);
      if(!live)throw Error("Required live dependency is missing: "+file);
      baseline.set(file,live);files.set(file,await merge(live,file));
    }
    for(const file of added){
      const bytes=await fs.readFile(local+"/"+file),live=await read(client,root+"/"+file);
      if(live&&!live.equals(bytes))throw Error("Unexpected existing new module: "+file);
      baseline.set(file,live);files.set(file,bytes);
    }
    for(const file of ["js/master-onboarding-form-v1.js","css/master-onboarding-form-v1.css"]){
      baseline.set(file,await read(client,root+"/"+file));files.set(file,await fs.readFile(local+"/"+file));
    }
    const renderer=await fs.readFile("scripts/hu-public-repair/ad-detail.js");
    baseline.set("js/master-ad-preview.js",await read(client,root+"/js/master-ad-preview.js"));
    files.set("js/master-ad-preview.js",renderer);
    const publicJs=await fs.readFile("scripts/hu-public-repair/public.js");
    const livePublic=await read(client,root+"/js/hu-public-repair.js");
    if(!livePublic?.subarray(livePublic.length-publicJs.length).equals(publicJs))throw Error("Public runtime tail changed; preserve live file.");
    baseline.set("js/hu-public-repair.js",livePublic);
    files.set("js/hu-public-repair.js",Buffer.concat([renderer,Buffer.from("\n"),publicJs]));
    for(const file of ["index.html"]){
      const live=await read(client,root+"/"+file);if(!live)throw Error("No live entry");
      let text=live.toString();
      text=text.replace(/((?:master-onboarding-form-v1|hu-public-repair)\.(?:js|css))\?v=[^"'<> ]+/g,"$1?v="+version);
      if(!text.includes('data-hu-ad-registration-entry'))throw Error("Live registration preload anchor missing");
      baseline.set(file,live);files.set(file,Buffer.from(text));
    }
    await fs.mkdir(output,{recursive:true});
    for(const [file,data]of files){
      const destination=output+"/files/"+file;await fs.mkdir(path.dirname(destination),{recursive:true});await fs.writeFile(destination,data);
      if(file.endsWith(".php"))execFileSync("php",["-l",destination],{stdio:"pipe"});
      if(file.endsWith(".js"))execFileSync("node",["--check",destination],{stdio:"pipe"});
      if(baseline.get(file)){const dest=output+"/baseline/"+file;await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,baseline.get(file));}
    }
    const manifest=[...files].map(([file,data])=>({file,before:baseline.get(file)?sha(baseline.get(file)):null,after:sha(data)}));
    await fs.writeFile(output+"/manifest.json",JSON.stringify({version,scope:"szakmester.hu only",files:manifest},null,2));
    if(!process.argv.includes("--activate")){console.log("HU-only release staged and syntax checked: "+files.size+" files. No live changes.");return;}
    // Recheck every baseline before changing anything.
    for(const [file,before]of baseline){
      const now=await read(client,root+"/"+file);
      if((before===null)!==(now===null)||(before&&sha(before)!==sha(now)))throw Error("Live baseline changed: "+file);
    }
    // Dependencies first, entry last. Every individual replacement is atomic.
    const ordered=[...added,"js/master-ad-preview.js",...existing,
      "css/master-onboarding-form-v1.css","js/hu-public-repair.js","js/master-onboarding-form-v1.js","index.html"];
    for(const file of ordered){
      const data=files.get(file),temporary=root+"/"+file+".sheet-"+crypto.randomBytes(6).toString("hex");
      await client.uploadFrom(Readable.from(data),temporary);
      if(sha(await read(client,temporary))!==sha(data))throw Error("Uploaded checksum mismatch: "+file);
      await client.rename(temporary,root+"/"+file);
      console.log("Updated HU source: "+file);
    }
    for(const [file,data]of files)if(sha(await read(client,root+"/"+file))!==sha(data))throw Error("Live checksum mismatch: "+file);
    console.log("HU-only release uploaded and verified. No private store/config or sister site was written.");
  }finally{client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
