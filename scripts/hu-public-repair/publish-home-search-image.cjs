"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const base="artifacts/szakmester/public/",root="/szakmester.hu/public_html/",out="generated-artifacts/home-search-image-release";
const image="images/szakmester-hu-fooldal-keresesi-elonezet.webp",names=[image,"js/hu-approved-copy.js","php/hu-approved-copy.php"];
(async()=>{
 const c=await connect(),plans=[];
 try{
  for(const name of names){
   const before=await read(c,root+name);
   const after=await fs.readFile(base+name);
   const baseline=name===image?null:await fs.readFile(out+"/before/"+name);
   const alreadyPublished=before?.equals(after);
   if(!alreadyPublished){
    if(name===image)assert.equal(before,null,"Unexpected pre-existing preview asset");
    else assert(before?.equals(baseline),"Live baseline changed: "+name);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   const destination=out+"/after/"+name;await fs.mkdir(path.dirname(destination),{recursive:true});await fs.writeFile(destination,after);
   plans.push({name,before:baseline,after,alreadyPublished,target:root+name,stage:root+name+".home-image-stage"+path.extname(name)});
  }
  try{
   for(const p of plans.filter(p=>!p.alreadyPublished)){
    assert.equal(await read(c,p.stage),null);await c.uploadFrom(Readable.from(p.after),p.stage);
    assert((await read(c,p.stage))?.equals(p.after),"Stage mismatch");
   }
   for(const p of plans.filter(p=>!p.alreadyPublished)){
    const current=await read(c,p.target);
    assert(p.before?current?.equals(p.before):current===null,"Concurrent live modification");
    await c.rename(p.stage,p.target);assert((await read(c,p.target))?.equals(p.after));
    console.log("Published",p.name);
   }
  }finally{for(const p of plans)await c.remove(p.stage).catch(()=>{});}
 }finally{c.close();}
 for(const p of plans.filter(p=>!p.name.endsWith(".php"))){
  const r=await fetch("https://www.szakmester.hu/"+p.name+"?v=hu-home-search-image-20261117");
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(p.after));
  if(p.name===image)assert(r.headers.get("content-type").startsWith("image/webp"));
 }
 for(const agent of ["Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36","Googlebot"]){
  const r=await fetch("https://www.szakmester.hu/",{headers:{"User-Agent":agent}});
  assert.equal(r.status,200);const html=await r.text();
  assert(html.includes('"primaryImageOfPage":{"@type":"ImageObject"'));
  assert(html.includes('property="og:image" content="https://www.szakmester.hu/'+image+'"'));
  assert(!html.includes('"logo":"https://www.szakmester.hu/favicon.svg"'));
  assert(html.includes('/favicon.svg?v=letters-2'));
  assert(html.includes('hu-approved-copy.js?v='+sha(plans.find(p=>p.name==="js/hu-approved-copy.js").after).slice(0,16)));
  await fs.writeFile(out+"/"+(agent==="Googlebot"?"googlebot":"public")+"-homepage.html",html);
 }
 const receipt={image:"https://www.szakmester.hu/"+image,files:plans.map(p=>({name:p.name,before:p.before?sha(p.before):null,after:sha(p.after)})),visibleContentUntouched:true};
 await fs.writeFile(out+"/receipt.json",JSON.stringify(receipt,null,2));
 console.log("PASS FTPS and HTTP hashes, public and Googlebot metadata, preserved favicon and refreshed runtime");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
