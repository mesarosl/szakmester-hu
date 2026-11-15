"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/shared-recommendation-release";
const version="detail-shared-cards-20261115";
async function save(name,data){const target=path.join(out,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,data);}
(async()=>{
 const c=await connect(),files=[];
 try{
  for(const name of ["js/hu-public-repair.js","css/ad-profile-layout-v2.css","index.html","php/live-catalog-bootstrap.php"]){
   const before=await read(c,root+"/"+name);assert(before);
   let after;
   if(name.endsWith(".js")){
    const local=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
    const start='        track.replaceChildren();\n';
    const end='        message.textContent = track.childElementCount';
    const a=before.toString().indexOf(start),b=before.toString().indexOf(end,a);
    const x=local.indexOf(start),y=local.indexOf(end,x);
    assert(a>=0&&b>a&&x>=0&&y>x);
    assert(before.toString().slice(a,b).includes('node("button", "sm-recommendation-card")'));
    after=Buffer.from(before.toString().slice(0,a)+local.slice(x,y)+before.toString().slice(b));
    execFileSync(process.execPath,["--check"],{input:after});
   }else if(name.endsWith(".css")){
    const baseline=await fs.readFile("generated-artifacts/recommendation-image-release/after/"+name);
    assert(before.equals(baseline),"Concurrent stylesheet change");
    after=await fs.readFile("artifacts/szakmester/public/"+name);
   }else{
    assert(before.toString().includes("ad-card-presentation.js?v=detail-recommendations-20261115"),"Unexpected cache version");
    let text=before.toString().replaceAll("ad-card-presentation.js?v=detail-recommendations-20261115","ad-card-presentation.js?v="+version);
    if(name==="index.html")text=text.replace(/hu-public-repair\.js(?:\?[^"'<> \t\r\n]*)?/g,"hu-public-repair.js?v="+sha(files[0].after).slice(0,16));
    after=Buffer.from(text);
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   }
   await save("before/"+name,before);await save("after/"+name,after);files.push({name,before,after});
  }
  for(const f of files)assert((await read(c,root+"/"+f.name)).equals(f.before),"Concurrent live edit");
  for(const f of files){
   const target=root+"/"+f.name,stage=target+".shared-cards-stage";
   assert.equal(await read(c,stage),null);assert((await read(c,target)).equals(f.before));
   try{
    await c.uploadFrom(Readable.from(f.after),stage);
    assert((await read(c,stage)).equals(f.after));
    await c.rename(stage,target);
    assert((await read(c,target)).equals(f.after));
   }finally{await c.remove(stage).catch(()=>{});}
   console.log("Published",f.name);
  }
 }finally{c.close();}
 for(const f of files.filter(f=>/\.(js|css)$/.test(f.name))){
  const response=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(response.status,200);assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(f.after));
 }
 const home=await fetch("https://www.szakmester.hu/?shared-card-check=20261115");
 const html=await home.text();
 assert(html.includes("ad-card-presentation.js?v="+version));
 assert(html.includes("hu-public-repair.js?v="+sha(files[0].after).slice(0,16)));
 await save("receipt.json",JSON.stringify(files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),null,2));
 console.log("PASS live CSS/JS hashes and both rendered cache versions");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
