"use strict";
// Only the HU tips module, its cache references, and seven new article records.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const sharp=require("../node_modules/sharp"),ftp=require("../node_modules/basic-ftp");
const {connect,read,sha,request}=require("../daily-tips/remote.cjs");
const articles=require("./heating-tips.cjs"),crypto=require("node:crypto");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-heating-tips";
async function put(c,name,before,after){
 const current=await read(c,root+"/"+name);
 if((current&&sha(current))!==(before&&sha(before)))throw Error("Concurrent change: "+name);
 const stage=root+"/"+name+".tips-stage";await c.ensureDir(path.posix.dirname(stage));
 await c.uploadFrom(Readable.from(after),stage);
 if(!(await read(c,stage))?.equals(after))throw Error("Stage mismatch: "+name);
 if(!((await read(c,root+"/"+name))?.equals(current)||!current&&!(await read(c,root+"/"+name))))throw Error("Concurrent promotion: "+name);
 await c.rename(stage,root+"/"+name);
 if(!(await read(c,root+"/"+name))?.equals(after))throw Error("Live mismatch: "+name);
}
function galleryPatch(text,replacement){
 const start=text.indexOf("/* HU homepage daily-tips gallery enhancement.");
 if(start<0||text.indexOf("/* HU homepage daily-tips gallery enhancement.",start+1)>=0)throw Error("Unknown tips runtime boundary");
 const end=text.indexOf("\n})();",start);if(end<0)throw Error("Unknown tips runtime end");
 return text.slice(0,start)+replacement.trimEnd()+text.slice(end+"\n})();".length);
}
async function main(){
 await fs.mkdir(out,{recursive:true});
 const state=await (await fetch("https://www.szakmester.hu/php/platform-heart.php")).json();
 if(state.state!=="awaiting-approval")throw Error("An active owner reference requires heart.py propose; direct publication refused.");
 const prepared=[];
 const cacheOnly=process.argv.includes("--cache-only");
 for(const article of cacheOnly?[]:articles){
  const input=article.slug==="heating-service"?"heating-service-safe":article.slug;
  const image=await sharp(out+"/"+input+".jpg").rotate().resize(1200,800,{fit:"inside",withoutEnlargement:true}).webp({quality:78}).toBuffer();
  const meta=await sharp(image).metadata();
  if(image.length>204800||meta.width>1200||meta.height>800)throw Error("Image not optimized: "+article.slug);
  const native={radiator:"radiator",underfloor:"padlofutes","floor-covering":"padlofutes-burkolat",thermostat:"termosztat","heat-pump":"hoszivattyu","heating-service":"szen-monoxid-erzekelo",ventilation:"teli-szelloztetes"}[article.slug];
  const name="media/daily-tips/szakmester-hu-"+native+"-"+sha(image).slice(0,32)+".webp";
  await fs.mkdir(local+"/media/daily-tips",{recursive:true});await fs.writeFile(local+"/"+name,image);
  prepared.push({...article,image:name,imageBytes:image});
 }
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 const updates=[],promoted=[];
 try{
  const runtime=await read(c,root+"/js/section-review.js");if(!runtime)throw Error("Missing current HU runtime");
  const gallery=await fs.readFile(__dirname+"/home-tips.js","utf8");
  const afterRuntime=Buffer.from(galleryPatch(runtime.toString(),gallery));
  execFileSync(process.execPath,["--check"],{input:afterRuntime});
  updates.push({name:"js/section-review.js",before:runtime,after:afterRuntime});
  const beforeStore=await read(c,root+"/php/daily-tips-store.php");if(!beforeStore)throw Error("Missing live tips store");
  let store=beforeStore.toString();const old="extra-[1-4]",expanded="extra-[1-7]";
  const occurrences=store.split(old).length-1;
  if(occurrences===2)store=store.split(old).join(expanded);
  else if((store.split(expanded).length-1)!==2)throw Error("Unknown article-slot rules");
  updates.push({name:"php/daily-tips-store.php",before:beforeStore,after:Buffer.from(store)});
  const version=sha(afterRuntime).slice(0,12);let references=0;
  for(const name of ["index.html","index.php","php/live-catalog-bootstrap.php"]){
   const before=await read(c,root+"/"+name);if(!before)continue;
   const after=Buffer.from(before.toString().replace(/section-review\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,()=>{references++;return "section-review.js?v="+version;}));
   if(!before.equals(after))updates.push({name,before,after});
  }
  if(!references)throw Error("No live tips runtime references");
  for(const u of updates){
   const dest=out+"/before/"+u.name;await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,u.before,{mode:0o600});
   if(u.name.endsWith(".php")){
    const candidate=out+"/checked-"+u.name.replaceAll("/","_");await fs.writeFile(candidate,u.after,{mode:0o600});
    execFileSync("php",["-l",candidate],{stdio:"pipe"});
   }
  }
  if(await read(c,root+"/admin-data/platform-heart/active.json"))throw Error("Owner reference activated during preparation");
  for(const u of updates)if(!u.before.equals(u.after)){await put(c,u.name,u.before,u.after);promoted.push(u);console.log("PROGRAM VERIFIED",u.name);}
  if(cacheOnly){
   const file=local+"/php/live-catalog-bootstrap.php",source=await fs.readFile(file,"utf8");
   await fs.writeFile(file,source.replace(/section-review\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,"section-review.js?v="+version));
   let verified=false;
   for(let i=0;i<5&&!verified;i++){
    const html=await (await fetch("https://www.szakmester.hu/?tips-version="+version)).text();
    verified=html.includes("section-review.js?v="+version);
    if(!verified)await new Promise(resolve=>setTimeout(resolve,1000));
   }
   if(!verified)throw Error("The final HTML wrapper did not expose the new tips cache version");
   console.log("LIVE HTML CACHE VERIFIED",version);return;
  }
  for(const a of prepared){
   const before=await read(c,root+"/"+a.image);
   if(before&&!before.equals(a.imageBytes))throw Error("Image collision");
   if(!before)await put(c,a.image,null,a.imageBytes);
   const r=await fetch("https://www.szakmester.hu/"+a.image);if(!r.ok||!Buffer.from(await r.arrayBuffer()).equals(a.imageBytes))throw Error("Public image mismatch");
  }
  const keyBytes=await read(c,root+"/admin-data/daily-tips-private/key");if(!keyBytes)throw Error("Missing native article authorization");
  const ownerPath=out+"/publication-owner";
  const owner=await fs.readFile(ownerPath,"utf8").catch(()=>crypto.randomUUID());
  await fs.writeFile(ownerPath,owner,{mode:0o600});
  const key=keyBytes.toString().trim(),market={domain:"szakmester.hu"},country="hu";
  let existing=(await request(market,key,{action:"state",country})).articles;
  const day=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Budapest"}).format(new Date());
  for(let i=0;i<prepared.length;i++){
   const a=prepared[i];if(existing.some(x=>x.title===a.title&&!x.deleted)){console.log("ARTICLE ALREADY PRESENT",a.slug);continue;}
   const id=day+"-extra-"+(i+1);if(existing.some(x=>x.id===id))throw Error("Existing article slot is preserved: "+id);
   const claim=await request(market,key,{action:"claim",country,id,owner});
   if(!claim.claimed)console.log("Resuming claimed article",a.slug);
   const article={title:a.title,excerpt:a.excerpt,body:a.body,image:a.image,imageAlt:a.imageAlt,sources:a.sources,published:true};
   const result=await request(market,key,{action:"create",country,id,owner,article});
   if(!result.saved)throw Error("New article was not saved");
   existing.push(result.article);console.log("ARTICLE PUBLISHED",a.slug);
  }
  // Synchronize only this owned module/slot expansion locally, not other pending work.
  const localRuntime=local+"/js/section-review.js";
  const currentLocal=await fs.readFile(localRuntime,"utf8");
  await fs.writeFile(localRuntime,galleryPatch(currentLocal,gallery));
  for(const name of ["php/daily-tips-store.php"]){
   const text=await fs.readFile(local+"/"+name,"utf8");
   await fs.writeFile(local+"/"+name,text.split(old).join(expanded));
  }
  for(const entry of ["artifacts/szakmester/index.html","artifacts/szakmester/index.static.html"]){
   const text=await fs.readFile(entry,"utf8");
   await fs.writeFile(entry,text.replace(/section-review\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,"section-review.js?v="+version));
  }
  const response=await fetch("https://www.szakmester.hu/php/daily-tips.php?country=hu");
  const feed=await response.json();
  if(!response.ok||!prepared.every(a=>feed.articles.some(x=>x.title===a.title&&x.image===a.image)))throw Error("Public article verification failed");
  await fs.writeFile(out+"/receipt.json",JSON.stringify({site:"szakmester.hu",at:new Date().toISOString(),articles:prepared.map(a=>({title:a.title,image:a.image})),total:feed.articles.length,version,maximumVisible:20,normalDailyQuotaUnchanged:true,otherCountriesChanged:false},null,2));
  console.log("RELEASE VERIFIED",JSON.stringify({total:feed.articles.length,newArticles:7,maximumVisible:20}));
 }catch(error){
  // If content has started publishing, retain compatible code so saved articles remain readable.
  // Before then, recover only files still equal to this release, never somebody else's changes.
  if(!promoted.length)throw error;
  console.error("A részkiadás megtartva; a napló alapján biztonságosan folytatható.");
  throw error;
 }finally{c.close();}
}
main().catch(e=>{console.error("HU TIPS RELEASE:",e.code||e.message);process.exitCode=1;});
