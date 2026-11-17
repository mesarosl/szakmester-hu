"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises"),assert=require("node:assert/strict");
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out="generated-artifacts/home-search-image-release";
(async()=>{
 const chrome=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage",
  "--remote-debugging-port=19351","--user-data-dir=/tmp/hu-home-search-image-browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;for(let i=0;i<80;i++){try{version=await(await fetch("http://127.0.0.1:19351/json/version")).json();break;}catch{await sleep(150);}}
  socket=new WebSocket(version.webSocketDebuggerUrl);await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let serial=0;const pending=new Map();
  socket.addEventListener("message",event=>{const v=JSON.parse(event.data),p=pending.get(v.id);if(p){pending.delete(v.id);v.error?p.reject(Error(v.error.message)):p.resolve(v.result);}});
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
  const {targetId}=await call("Target.createTarget",{url:"about:blank"}),{sessionId}=await call("Target.attachToTarget",{targetId,flatten:true});
  const c=(m,p)=>call(m,p,sessionId),evaluate=async expression=>{const r=await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  await c("Page.enable");await c("Runtime.enable");await c("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await c("Page.navigate",{url:"https://www.szakmester.hu/"});
  let ready=false;for(let i=0;i<120;i++){
   try{ready=await evaluate('document.readyState==="complete"&&!!document.querySelector(".direction-hero__story")&&[...document.querySelectorAll(".direction-hero img")].filter(i=>i.getBoundingClientRect().width).every(i=>i.complete&&i.naturalWidth>0)');}catch{}
   if(ready)break;await sleep(200);
  }
  assert(ready,"Homepage did not finish rendering");
  await evaluate('document.fonts.ready');await fs.mkdir(out,{recursive:true});
  if(process.argv.includes("--capture")){
   const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:90});
   await fs.writeFile(out+"/current-homepage.jpg",Buffer.from(shot.data,"base64"));
   console.log("Captured current live homepage, no page content or styles changed");return;
  }
  const result=await evaluate(`(()=>{
   const nodes=[];const visit=x=>{if(!x||typeof x!=="object")return;if(x["@type"])nodes.push(x);Object.values(x).forEach(visit)};
   document.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{visit(JSON.parse(s.textContent))}catch{}});
   return {og:document.querySelector('meta[property="og:image"]')?.content,
    twitter:document.querySelector('meta[name="twitter:image"]')?.content,
    page:nodes.find(n=>n["@type"]==="WebPage"&&n.url==="https://www.szakmester.hu/"),
    organization:nodes.find(n=>n["@type"]==="Organization"&&n.name==="Szakmester.hu"),
    favicon:document.querySelector('link[rel="icon"]')?.href,
    script:[...document.scripts].find(s=>s.src.includes("/js/hu-approved-copy.js"))?.src,
    width:document.querySelector('meta[property="og:image:width"]')?.content,
    canonical:document.querySelector('link[rel="canonical"]')?.href};
  })()`);
  const image="https://www.szakmester.hu/images/szakmester-hu-fooldal-keresesi-elonezet.webp";
  assert.equal(result.og,image);assert.equal(result.twitter,image);assert.equal(result.page.primaryImageOfPage.contentUrl,image);
  assert(!result.organization.logo.includes("favicon"));assert(result.favicon&&result.favicon!==image);
  assert.equal(result.width,"1440");assert.equal(result.canonical,"https://www.szakmester.hu/");
  const runtimeHash=require("node:crypto").createHash("sha256").update(await fs.readFile("artifacts/szakmester/public/js/hu-approved-copy.js")).digest("hex").slice(0,16);
  assert(result.script.includes("v="+runtimeHash));
  await fs.writeFile(out+"/browser-verification.json",JSON.stringify(result,null,2));
  console.log("PASS final browser metadata uses website preview, keeps favicon separate, and loads the refreshed runtime");
 }finally{socket?.close();chrome.kill("SIGTERM");}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
