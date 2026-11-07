"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-slider-mobile";
const names=["data/home-hero-defaults.json","css/hu-approved-copy.css","js/hu-approved-copy.js","php/hu-approved-copy.php"];
async function main(){
 const expected=new Map();
 for(const folder of ["hu-slider","hu-slider-text-sync","hu-slider-master-left","hu-employment-resources","hu-slider-left-title","hu-slider-right-copy"]){
  const receipt=JSON.parse(await fs.readFile("generated-artifacts/"+folder+"/release.json"));
  for(const f of receipt.files)expected.set(f.name,f.after);
 }
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const plans=[];
  for(const name of names){
   const before=await read(c,root+name),next=await fs.readFile("artifacts/szakmester/public/"+name);
   assert.equal(sha(before),expected.get(name),"Concurrent live change: "+name);
   if(name.endsWith(".json")){
    const a=JSON.parse(before),b=JSON.parse(next);a.entries[0].introDescription=b.entries[0].introDescription;
    assert.deepEqual(a,b,"Only the left description may change");
   }
   plans.push({name,before,next});
  }
  const stored=await read(c,root+"admin-data/site-config.json");
  assert(!JSON.parse(stored).homeHero,"Do not overwrite admin-owned slider entries");
  const backup="/szakmester.hu/private-data/slider-mobile/"+new Date().toISOString().replace(/\D/g,"");
  await c.ensureDir(backup);
  for(const p of plans){
   const dest=backup+"/"+p.name.replaceAll("/","_");await c.uploadFrom(Readable.from(p.before),dest);
   assert.equal(sha(await read(c,dest)),sha(p.before),"Backup verification");
  }
  const receipt={backup,files:[],scope:"Only approved master left paragraph, mobile story contrast/readability, touch pause compatibility and cache versions; titles, right text, images, links and page metadata preserved"};
  await fs.mkdir(out,{recursive:true});
  for(const p of plans){
   const stage=root+p.name+".mobile-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);assert.equal(sha(await read(c,stage)),sha(p.next));
    assert.equal(sha(await read(c,root+p.name)),sha(p.before));
    await c.rename(stage,root+p.name);assert.equal(sha(await read(c,root+p.name)),sha(p.next));
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.files.push({name:p.name,before:sha(p.before),after:sha(p.next)});
   await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified:",p.name);
  }
  assert.equal(sha(await read(c,root+"admin-data/site-config.json")),sha(stored));
 }finally{c.close();}
}
main().catch(e=>{console.error("Mobile slider release:",e.name,e.message);process.exitCode=1;});
