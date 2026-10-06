"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {markets,localDate}=require("./markets.cjs"),{connect,read,request}=require("./remote.cjs");
const market=markets.find(m=>m.country==="hu"),file="/tmp/daily-tip-ui-original.json";
(async()=>{
 const ftp=await connect();let key;
 try{key=(await read(ftp,"/"+market.domain+"/public_html/admin-data/daily-tips-private/key")).toString().trim();}finally{ftp.close();}
 const state=await request(market,key,{action:"state",country:"hu"}),id=localDate(new Date(),market.timezone)+"-1";
 const current=state.articles.find(a=>a.id===id);assert.ok(current,"first daily tip not available");
 if(process.argv.includes("--snapshot")){
  await fs.writeFile(file,JSON.stringify(current),{mode:0o600});
  const image=await fetch("https://www."+market.domain+"/"+current.image);
  await fs.writeFile("/tmp/daily-tip-ui-image.webp",Buffer.from(await image.arrayBuffer()),{mode:0o600});
  console.log("SNAPSHOT READY: protected original and cover image preserved.");
 }else if(process.argv.includes("--restore")){
  const original=JSON.parse(await fs.readFile(file,"utf8"));
  const normalize=s=>s.replace(/\r\n?/g,"\n");
  assert.equal(normalize(current.body),normalize(original.body),"body changed outside test; do not overwrite");
  assert.equal(normalize(current.excerpt),normalize(original.excerpt),"excerpt changed outside test; do not overwrite");
  assert.ok([original.title,original.title+" — teszt"].includes(current.title),"title changed outside test; do not overwrite");
  await request(market,key,{action:"replace",country:"hu",id,version:current.version,article:{
   title:original.title,body:original.body,excerpt:original.excerpt,image:original.image,imageAlt:original.imageAlt,published:original.published
  }});
  console.log("RESTORED: original title, cover, alt text and publication state.");
 }else throw new Error("Choose snapshot or restore");
})().catch(()=>{console.error("UI_TEST_HELPER_FAILED; no private fields logged.");process.exitCode=1;});
