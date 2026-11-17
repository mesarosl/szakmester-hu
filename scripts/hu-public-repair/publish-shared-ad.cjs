"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/shared-ad-release",version="shared-ad-20261117";
const newFiles=["php/hu-ad-share-url.php","css/shared-master-ad.css","js/shared-master-ad.js"];
const existing=["js/hu-public-repair.js","js/ad-profile-layout-v2.js","php/hu-public-masters.php",
 "php/listing-seo-core.php","hirdetes.php",".htaccess","index.html","php/live-catalog-bootstrap.php"];
async function save(name,bytes){const p=path.join(out,name);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,bytes);}
(async()=>{
 const c=await connect(),files=[];
 try{
  for(const name of [...newFiles,...existing]){
   const before=await read(c,root+"/"+name);
   if(newFiles.includes(name))assert.equal(before,null,"Unexpected existing new module");
   else assert(before?.equals(await fs.readFile(out+"/before/"+name)),"Live baseline changed: "+name);
   let after;
   if(["index.html","php/live-catalog-bootstrap.php"].includes(name)){
    assert(before.toString().includes("ad-card-presentation.js?v=optional-contact-20261117-b"));
    after=Buffer.from(before.toString().replaceAll("ad-card-presentation.js?v=optional-contact-20261117-b","ad-card-presentation.js?v="+version));
   }else after=await fs.readFile("artifacts/szakmester/public/"+name);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
   assert(!before?.equals(after),"Missing intended change: "+name);
   await save("after/"+name,after);files.push({name,before,after});
  }
  // Validate every baseline before staging anything; stage names keep their real type.
  for(const f of files){const current=await read(c,root+"/"+f.name);assert(f.before?current?.equals(f.before):current===null,"Concurrent live edit");}
  try{
   for(const f of files){
    f.target=root+"/"+f.name;f.stage=f.target+".shared-ad-stage"+(path.extname(f.name)||".txt");
    assert.equal(await read(c,f.stage),null);
    await c.uploadFrom(Readable.from(f.after),f.stage);assert((await read(c,f.stage))?.equals(f.after));
   }
   for(const f of files){
    const current=await read(c,f.target);assert(f.before?current?.equals(f.before):current===null,"Concurrent live edit");
    await c.rename(f.stage,f.target);assert((await read(c,f.target))?.equals(f.after));
    console.log("Published",f.name);
   }
  }finally{for(const f of files)if(f.stage)await c.remove(f.stage).catch(()=>{});}
 }finally{c.close();}
 for(const f of files.filter(f=>/\.(js|css)$/.test(f.name))){
  const r=await fetch("https://www.szakmester.hu/"+f.name+"?v="+version);
  assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(f.after));
 }
 const api=await(await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=platform%3APADS-HU-C-116")).json();
 assert.equal(api.ok,true);const url=api.record.publicUrl;
 assert.match(url,/^https:\/\/www\.szakmester\.hu\/hirdetes\/szakmester-hu-autobonto-budapest-\d+\/$/);
 const page=await fetch(url);assert.equal(page.status,200);const html=await page.text();
 assert(html.includes('href="tel:+436677855141"')&&html.includes('data-hu-shared-master'));
 assert(html.includes('<link rel="canonical" href="'+url+'"')&&html.includes('js/shared-master-ad.js'));
 const old=await fetch("https://www.szakmester.hu/hirdetes.php?type=master&id=platform%3APADS-HU-C-116",{redirect:"manual"});
 assert.equal(old.status,301);assert.equal(old.headers.get("location"),url);
 const invalid=await fetch("https://www.szakmester.hu/hirdetes/nem-letezo-hirdetes-0/");assert.equal(invalid.status,404);
 await save("receipt.json",JSON.stringify({version,url,accountDataUntouched:true,files:files.map(f=>({name:f.name,before:f.before?sha(f.before):null,after:sha(f.after)}))},null,2));
 console.log("PASS live hashes, clean address, public contacts, old link redirect and unknown-record rejection",url);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
