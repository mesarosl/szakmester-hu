"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const trimName=process.argv.includes("--trim-name");
const root="/szakmester.hu/public_html",out="generated-artifacts/optional-contact-release"+(trimName?"-final":"");
const version="optional-contact-20261117"+(trimName?"-b":""),oldVersion=trimName?"optional-contact-20261117":"contact-alignment-20261117-b";
const manifest={
 "js/ad-profile-layout-v2.js":"contact-alignment-final",
 "js/master-onboarding-form-v1.js":"contact-alignment-release",
 "mester-adatlap-feladas.php":"contact-alignment-release",
 "index.html":"contact-alignment-final",
 "php/live-catalog-bootstrap.php":"contact-alignment-final",
};
async function save(name,bytes){const p=path.join(out,name);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,bytes);}
(async()=>{
 const client=await connect(),files=[];
 try{
  for(const [name,baseline] of Object.entries(manifest)){
   const before=await read(client,root+"/"+name);
   assert(before?.equals(await fs.readFile("generated-artifacts/"+(trimName?"optional-contact-release":baseline)+"/after/"+name)),"Unreviewed live difference: "+name);
   const after=["index.html","php/live-catalog-bootstrap.php"].includes(name)
    ?Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v="+oldVersion,"ad-card-presentation.js?v="+version))
    :await fs.readFile("artifacts/szakmester/public/"+name);
   if(after.equals(before))continue;
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   await save("before/"+name,before);await save("after/"+name,after);
   files.push({name,before,after});
  }
  for(const f of files)assert((await read(client,root+"/"+f.name))?.equals(f.before),"Concurrent live edit");
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".optional-stage"+path.extname(f.name);
   assert.equal(await read(client,stage),null);
   assert((await read(client,target))?.equals(f.before),"Concurrent live edit");
   try{
    await client.uploadFrom(Readable.from(f.after),stage);
    assert((await read(client,stage))?.equals(f.after));
    await client.rename(stage,target);assert((await read(client,target))?.equals(f.after));
   }finally{await client.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{client.close();}
 for(const f of files.filter(f=>f.name.endsWith(".js"))){
  const r=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(f.after));
 }
 assert((await(await fetch("https://www.szakmester.hu/")).text()).includes("ad-card-presentation.js?v="+version));
 await save("receipt.json",JSON.stringify({version,accountDataUntouched:true,files:files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)}))},null,2));
 console.log("PASS live hashes and current cache version; no account data changed");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
