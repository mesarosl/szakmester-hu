"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/ad-dialog-spacing";
const names=["css/ad-profile-layout-v2.css","js/ad-card-presentation.js","php/live-catalog-bootstrap.php","hirdetes.php"];
(async()=>{
 const client=await connect(),plans=[];
 try{
  for(const name of names){
   let after=await fs.readFile("artifacts/szakmester/public/"+name);
   const before=await read(client,root+name);
   const baseline=execFileSync("git",["show","HEAD:artifacts/szakmester/public/"+name]);
   if(name==="php/live-catalog-bootstrap.php"){
    // Other completed releases own unrelated bootstrap lines. Apply only our
    // exact cache-version change to the captured live document.
    const oldLine=baseline.toString().split("\n").find(l=>l.includes("shared-ad-20261117"));
    const newLine=after.toString().split("\n").find(l=>l.includes("compact-hours-20261118"));
    assert(oldLine&&newLine);
    const live=before.toString();
    assert(live.split(oldLine).length===2||live.includes(newLine),"Live cache owner changed");
    after=Buffer.from(live.includes(newLine)?live:live.replace(oldLine,newLine));
   }else assert(before?.equals(baseline)||before?.equals(after),"Live baseline differs: "+name);
   for(const [dir,bytes]of [["before",before],["after",after]]){
    const file=out+"/"+dir+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   plans.push({name,before,after,target:root+name,stage:root+name+".spacing-stage"+path.extname(name)});
  }
  if(process.argv.includes("--prepare-only")){console.log("PASS live baselines and scoped cache owner");return;}
  for(const p of plans){
   if(p.before.equals(p.after))continue;
   assert.equal(await read(client,p.stage),null);
   try{
    await client.uploadFrom(Readable.from(p.after),p.stage);
    assert((await read(client,p.stage))?.equals(p.after));
    assert((await read(client,p.target))?.equals(p.before),"Concurrent modification");
    await client.rename(p.stage,p.target);
    assert((await read(client,p.target))?.equals(p.after));
   }finally{await client.remove(p.stage).catch(()=>{});}
  }
 }finally{client.close();}
 for(const p of plans.filter(p=>!p.name.endsWith(".php"))){
  const r=await fetch("https://www.szakmester.hu/"+p.name+"?v=compact-hours-20261118");
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(p.after));
 }
 const r=await fetch("https://www.szakmester.hu/");
 assert.equal(r.status,200);assert((await r.text()).includes("ad-card-presentation.js?v=compact-hours-20261118"));
 await fs.writeFile(out+"/receipt.json",JSON.stringify({files:plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)})),scope:"HU ad modal spacing; no record or content changes"},null,2));
 console.log("PASS guarded FTPS release, staged readback, HTTP hashes and live cache version");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
