"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const frameFix=process.argv.includes("--final-frame");
const root="/szakmester.hu/public_html",out="generated-artifacts/detail-approval-release"+(frameFix?"-final":"");
const oldVersion=frameFix?"detail-approval-20261117":"detail-social-still-20261116",version="detail-approval-20261117"+(frameFix?"-b":"");
async function save(name,bytes){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
(async()=>{
 const client=await connect(),files=[];
 try{
  for(const name of ["php/hu-ad-profile-core.php","css/ad-profile-layout-v2.css","js/ad-profile-layout-v2.js","index.html","php/live-catalog-bootstrap.php"]){
   const before=await read(client,root+"/"+name);assert(before,"Missing live file: "+name);
   const baseline=await fs.readFile("generated-artifacts/"+(frameFix?"detail-approval-release":"social-still-release")+"/after/"+name);
   assert(before.equals(baseline),"Unreviewed live difference: "+name);
   const after=["index.html","php/live-catalog-bootstrap.php"].includes(name)
    ?Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v="+oldVersion,"ad-card-presentation.js?v="+version))
    :await fs.readFile("artifacts/szakmester/public/"+name);
   if(after.equals(before))continue;
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files)assert((await read(client,root+"/"+f.name)).equals(f.before),"Concurrent live edit");
  for(const f of files){
   const target=root+"/"+f.name,extension=path.extname(f.name),stage=target+".approval-stage"+extension;
   assert.equal(await read(client,stage),null);
   assert((await read(client,target)).equals(f.before),"Concurrent live edit");
   try{
    await client.uploadFrom(Readable.from(f.after),stage);
    assert((await read(client,stage)).equals(f.after),"Stage mismatch");
    await client.rename(stage,target);assert((await read(client,target)).equals(f.after),"Published mismatch");
   }finally{await client.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{client.close();}
 for(const f of files.filter(f=>/\.(css|js)$/.test(f.name))){
  const r=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(f.after));
 }
 const data=await(await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=platform%3APADS-HU-C-116&check="+version)).json();
 assert.equal(data.record.verification.approved,true);assert.equal(data.record.website,"https://www.szakmester.hu/");
 assert((await(await fetch("https://www.szakmester.hu/")).text()).includes("ad-card-presentation.js?v="+version));
 await save("receipt.json",JSON.stringify({version,accountDataUntouched:true,files:files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)}))},null,2));
 console.log("PASS live hashes, website, server approval and homepage cache version; no account data changed");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
