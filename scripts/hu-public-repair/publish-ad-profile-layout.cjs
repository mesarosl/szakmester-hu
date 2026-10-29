"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/ad-profile-layout";
const updated=["js/ad-card-presentation.js","js/hu-public-repair.js","js/master-onboarding-form-v1.js","php/hu-ad-profile-core.php","php/public-member-registrations.php","php/hu-public-masters.php","php/master-form-policy.php"];
const added=["js/ad-profile-layout-v2.js","css/ad-profile-layout-v2.css","php/hu-ad-profile-extras.php"];
async function save(name,bytes){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
function patchOnlyChangedHunks(remote,name){
  const diff=execFileSync("git",["diff","--no-ext-diff","--unified=3","--","artifacts/szakmester/public/"+name],{encoding:"utf8",maxBuffer:10000000});
  const hunks=diff.split(/^@@[^\n]*\n/m).slice(1);
  if(!hunks.length)throw Error("Missing scoped local change: "+name);
  let next=remote;
  for(const hunk of hunks){
    const lines=hunk.split("\n");if(lines.at(-1)==="")lines.pop();
    const old=lines.filter(l=>l.startsWith(" ")||l.startsWith("-")).map(l=>l.slice(1)).join("\n")+"\n";
    const replacement=lines.filter(l=>l.startsWith(" ")||l.startsWith("+")).map(l=>l.slice(1)).join("\n")+"\n";
    if(!old)throw Error("Empty scoped hunk: "+name);
    if(next.split(old).length!==2){
      if(replacement&&next.split(replacement).length===2)continue; // A prior scoped release already applied this exact hunk.
      throw Error("Live source differs at requested hunk: "+name);
    }
    next=next.replace(old,replacement);
  }
  return Buffer.from(next);
}
(async()=>{
 const client=await connect(),entries=[];
 const refresh=process.argv.includes("--refresh-assets");
 const prior=refresh?JSON.parse(await fs.readFile(out+"/receipt.json","utf8")):null;
 try{
  const sourceFiles=refresh?(process.argv.includes("--refresh-public-fields")?["php/hu-ad-profile-core.php","php/public-member-registrations.php"]:[]):updated;
  for(const name of sourceFiles){
   const before=await read(client,root+"/"+name);if(!before)throw Error("Missing live file: "+name);
   await save("before/"+name,before);
   entries.push({name,before,after:patchOnlyChangedHunks(before.toString(),name)});
  }
  for(const name of added){
   const before=await read(client,root+"/"+name),after=await fs.readFile("artifacts/szakmester/public/"+name);
   if(before&&!before.equals(after)&&(!refresh||!prior.files.some(e=>e.name===name&&e.sha===sha(before))))
       throw Error("New filename already exists with different content: "+name);
   entries.push({name,before,after});
  }
  const version="profile-"+sha(Buffer.concat(entries.map(e=>e.after))).slice(0,12);
  for(const name of ["index.html","index.php","php/platform-ad-page-shell.php","hirdetes.php","js/platform-shell-v1.js"]){
   const before=await read(client,root+"/"+name);if(!before)throw Error("Missing live entry: "+name);
   let text=before.toString();
   text=text.replace(/ad-card-presentation\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,"ad-card-presentation.js?v="+version)
    .replace(/hu-public-repair\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,"hu-public-repair.js?v="+version)
    .replace(/master-onboarding-form-v1\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,"master-onboarding-form-v1.js?v="+version);
   entries.push({name,before,after:Buffer.from(text)});
  }
  // Existing output callbacks can override HTML cache versions; update only these three requested JS names.
  const name="php/live-catalog-bootstrap.php",before=await read(client,root+"/"+name);
  if(!before)throw Error("Missing output callback");
  const marker="    /* HU_AD_PROFILE_LAYOUT_CACHE */",end="    /* END_HU_AD_PROFILE_LAYOUT_CACHE */";
  const block=marker+"\n    $html=preg_replace('~(ad-card-presentation|master-onboarding-form-v1)\\\\.js(?:\\\\?[^\"\\'<>\\\\s]*)?~','$1.js?v="+version+"',$html);\n"+end+"\n";
  let text=before.toString(),a=text.indexOf(marker),b=text.indexOf(end);
  if(a>=0){if(b<a)throw Error("Malformed output cache marker");text=text.slice(0,a)+block+text.slice(b+end.length).replace(/^\r?\n/,"");}
  else{const anchor="    $end=stripos($html,'</head>');";if(!text.includes(anchor))throw Error("Unknown HTML output boundary");text=text.replace(anchor,block+anchor);}
  entries.push({name,before,after:Buffer.from(text)});
  for(const entry of entries){
   if(entry.name.endsWith(".php"))execFileSync("php",["-l"],{input:entry.after});
   if(entry.name.endsWith(".js"))execFileSync("node",["--check"],{input:entry.after});
   await save("after/"+entry.name,entry.after);if(entry.before)await save("before/"+entry.name,entry.before);
  }
  console.log("Prepared scoped HU source patches; validated "+entries.length+" files.");
  if(process.argv.includes("--prepare-only"))return;
  // Dependencies first; render/template cache changes last. Never write any managed data file.
  entries.sort((a,b)=>Number(!added.includes(a.name))-Number(!added.includes(b.name)));
  for(const entry of entries){
   if(entry.before?.equals(entry.after))continue;
   const current=await read(client,root+"/"+entry.name);
   if(entry.before?!current?.equals(entry.before):current!==null)throw Error("Concurrent live change: "+entry.name);
   const stage=root+"/"+entry.name+".profile-layout-stage";
   try{
    await client.uploadFrom(Readable.from(entry.after),stage);
    if(!(await read(client,stage))?.equals(entry.after))throw Error("Stage verification failed: "+entry.name);
    await client.rename(stage,root+"/"+entry.name);
    if(!(await read(client,root+"/"+entry.name))?.equals(entry.after))throw Error("Readback failed: "+entry.name);
   }finally{await client.remove(stage).catch(()=>{});}
  }
  const files=[...(prior?.files||[]).filter(e=>!entries.some(current=>current.name===e.name)),...entries.map(e=>({name:e.name,sha:sha(e.after)}))];
  await save("receipt.json",JSON.stringify({version,scope:"HU ad card/detail only; account data untouched",files},null,2));
  console.log("Published and readback-verified scoped HU ad layout: "+version);
 }finally{client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
