/* HU-only additive release. Mutable data, admin and authentication are never uploaded. */
"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const{execFileSync}=require("node:child_process"),ftp=require("../node_modules/basic-ftp");
const root=path.resolve(__dirname,"../.."),base=path.join(root,"artifacts/szakmester/public");
const remote="/szakmester.hu/public_html",sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const assets=["php/hu-job-board-core.php","php/hu-job-board.php","php/hu-job-media.php",
 "php/hu-live-launch.php","php/hu-public-jobs.php","php/submit.php","js/hu-job-intake.js",
 "js/hu-job-board-map.js","js/hu-job-board-ui.js","css/hu-job-intake.css","css/hu-job-board-ui.css","munka-feladas.php"];
async function main(){
 const activate=process.argv.includes("--activate"),client=new ftp.Client(45000);
 const priorManifest=process.argv.includes("--refresh")?JSON.parse(await fs.readFile((await fs.readFile("/tmp/hu-job-release-location","utf8")).trim()+"/manifest.json","utf8")):null;
 let dir=activate?(await fs.readFile("/tmp/hu-job-release-location","utf8")).trim():await fs.mkdtemp("/tmp/hu-job-release-");
 await fs.chmod(dir,0o700);let serial=0;
 async function read(name,optional=false){
  const file=dir+"/read-"+serial++;
  try{await client.downloadTo(file,remote+"/"+name);return await fs.readFile(file);}
  catch(e){if(optional&&e.code===550)return null;throw e;}
 }
 async function upload(name,bytes){
  const file=dir+"/payload-"+serial++;await fs.writeFile(file,bytes,{mode:0o600});
  const stage=remote+"/"+name+".stage-"+crypto.randomUUID();
  await client.uploadFrom(file,stage);
  if(sha(await read(name+stage.slice((remote+"/"+name).length)))!==sha(bytes))throw Error("Staged readback mismatch: "+name);
  await client.rename(stage,remote+"/"+name);
  if(sha(await read(name))!==sha(bytes))throw Error("Activated readback mismatch: "+name);
 }
 try{
  if(!process.env.FTP_HOST||!process.env.FTP_USER||!process.env.FTP_PASSWORD)throw Error("Existing FTP configuration is incomplete");
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  if(!activate){
   const manifest={files:[],protected:[],preparedAt:new Date().toISOString()};
   const mismatches=[];
   for(const name of assets){
    const before=await read(name,true);let next=await fs.readFile(path.join(base,name));
    let reviewed=null;
    try{reviewed=execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+name],{cwd:root,stdio:["ignore","pipe","ignore"]});}catch{}
    if(before&&priorManifest?.files.some(f=>f.name===name&&f.next===sha(before)))reviewed=before;
    if(name==="php/submit.php"&&before){
     const live=before.toString("utf8"),old="        $data['images'] = [];",replacement="        if ($huJobAccount === null) $data['images'] = [];";
     if(!live.includes("huLiveLaunchJobInput($data,$huJobAccount,$categories)"))throw Error("Live job authorization differs; do not update submit");
     if(live.includes(replacement))next=before;
     else if(live.split(old).length===2)next=Buffer.from(live.replace(old,replacement));
     else throw Error("Unrecognized live job image guard");
     reviewed=before;
    }
    if(name==="munka-feladas.php"&&before&&reviewed){
     const live=before.toString("utf8"),prior=reviewed.toString("utf8");
     const marker="require_once __DIR__.'/php/hu-live-launch.php';";
     const prefix=live.slice(0,live.indexOf(marker));
     const tail=live.match(/<script defer data-unified-map-search=[\s\S]*?<\/body><\/html>\s*$/)?.[0];
     if(!prefix.includes("/* OWNER_SECTION_REVIEW */")||prefix.length>1800||!tail||tail.length>1200)
      throw Error("Unrecognized live form review/map wrappers");
     const reconcile=source=>prefix+source.slice(source.indexOf(marker)).replace(/<script defer data-unified-map-search=[\s\S]*?<\/body><\/html>\s*$/,tail);
     if(sha(Buffer.from(reconcile(prior)))!==sha(before))throw Error("Live form differs beyond reviewed owner numbering/ad-control wrappers");
     next=Buffer.from(reconcile(next.toString("utf8")));reviewed=before;
    }
    if(before&&sha(before)!==sha(next)&&(!reviewed||sha(before)!==sha(reviewed))){
     await fs.writeFile(dir+"/unreviewed-"+name.replaceAll("/","_"),before,{mode:0o600});
     mismatches.push(name);
     continue;
    }
    const index=manifest.files.length;
    if(before)await fs.writeFile(dir+"/"+index+"-before",before,{mode:0o600});
    await fs.writeFile(dir+"/"+index+"-next",next,{mode:0o600});
    manifest.files.push({name,before:before?sha(before):null,next:sha(next),index});
   }
   if(mismatches.length)throw Error("Unreviewed live files: "+mismatches.join(", ")+"; saved private baselines at "+dir);
   const version=sha(Buffer.concat(await Promise.all(["js/hu-job-board-map.js","js/hu-job-board-ui.js"].map(n=>fs.readFile(path.join(base,n)))))).slice(0,14);
   for(const name of ["index.html","index.static.html"]){
    const before=await read(name,true);if(!before)continue;
    let html=before.toString("utf8");
    if(!html.includes("</body>"))throw Error("Unrecognized existing HTML: "+name);
    html=html.replace(/<script\b[^>]*data-hu-job-board-release[^>]*>[\s\S]*?<\/script>\s*/g,"");
    const tags=`<script defer data-hu-job-board-release="${version}" src="/js/hu-job-board-map.js?v=${version}"></script>\n<script defer data-hu-job-board-release="${version}" src="/js/hu-job-board-ui.js?v=${version}"></script>\n`;
    const next=Buffer.from(html.replace("</body>",tags+"</body>")),index=manifest.files.length;
    await fs.writeFile(dir+"/"+index+"-before",before,{mode:0o600});await fs.writeFile(dir+"/"+index+"-next",next,{mode:0o600});
    manifest.files.push({name,before:sha(before),next:sha(next),index});
   }
   for(const name of ["index.php",".htaccess","data/categories.json","data/subcategories.json","data/jobs-munkaborze.json","php/worker-account-core.php","admin/index.php"]){
    const bytes=await read(name,true);manifest.protected.push({name,hash:bytes?sha(bytes):null});
   }
   await fs.writeFile(dir+"/manifest.json",JSON.stringify(manifest,null,2),{mode:0o600});
   await fs.writeFile("/tmp/hu-job-release-location",dir,{mode:0o600});
   console.log("Prepared and byte-reviewed "+manifest.files.length+" HU files; no production write. "+dir);
   return;
  }
  const manifest=JSON.parse(await fs.readFile(dir+"/manifest.json","utf8")),receipt=[];
  for(const item of manifest.protected){const now=await read(item.name,true);if((now?sha(now):null)!==item.hash)throw Error("Protected production file changed: "+item.name);}
  for(const item of manifest.files){
   const now=await read(item.name,true),hash=now?sha(now):null;
   if(hash!==item.before&&hash!==item.next)throw Error("Concurrent file change: "+item.name);
   const bytes=await fs.readFile(dir+"/"+item.index+"-next");
   if(sha(bytes)!==item.next)throw Error("Reviewed payload changed: "+item.name);
   if(hash!==item.next)await upload(item.name,bytes);
   receipt.push({name:item.name,hash:item.next,verified:true});
   await fs.writeFile(dir+"/receipt.json",JSON.stringify(receipt,null,2),{mode:0o600});
   console.log("Verified "+item.name);
  }
  for(const item of manifest.protected){const now=await read(item.name,true);if((now?sha(now):null)!==item.hash)throw Error("Protected production file changed during release: "+item.name);}
  const response=await fetch("https://www.szakmester.hu/?hu-job-board-check="+Date.now(),{cache:"no-store"});
  if(!response.ok||!(await response.text()).includes("data-hu-job-board-release="))throw Error("Published HTTP entry does not include new board loaders");
  console.log("HU-only activation complete; protected data and authentication byte-identical. Receipt "+dir+"/receipt.json");
 }finally{client.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
