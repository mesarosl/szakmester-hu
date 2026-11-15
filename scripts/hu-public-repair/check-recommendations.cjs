"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const chrome=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--remote-debugging-port=19349","--user-data-dir=/tmp/hu-recommendations-browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;
  for(let i=0;i<80;i++){try{version=await(await fetch("http://127.0.0.1:19349/json/version")).json();break;}catch{await sleep(150);}}
  socket=new WebSocket(version.webSocketDebuggerUrl);
  await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let serial=0;const pending=new Map();
  socket.addEventListener("message",event=>{const v=JSON.parse(event.data),p=pending.get(v.id);if(p){pending.delete(v.id);v.error?p.reject(Error(v.error.message)):p.resolve(v.result);}});
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
  const {targetId}=await call("Target.createTarget",{url:"about:blank"});
  const {sessionId}=await call("Target.attachToTarget",{targetId,flatten:true});
  const c=(m,p)=>call(m,p,sessionId);
  const evaluate=async expression=>{const r=await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  await c("Page.enable");await c("Runtime.enable");
  await c("Network.enable");await c("Network.setCacheDisabled",{cacheDisabled:true});
  await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await c("Page.navigate",{url:process.argv.includes("--preview")?"http://127.0.0.1:80/szakmester/#/szakmesterek":"https://www.szakmester.hu/#/szakmesterek"});
  for(let i=0;i<100;i++){try{if(await evaluate('!!document.querySelector(".hu-master-card button.hu-master-card__open")'))break;}catch(e){if(!/navigat|context|closed/i.test(e.message))throw e;}await sleep(300);}
  await evaluate('document.querySelector(".hu-master-card button.hu-master-card__open").click()');
  for(let i=0;i<100;i++){if(await evaluate('!!document.querySelector("dialog[open] .sm-recommendation-item [data-hu-ad-profile-v2-card-details]")'))break;await sleep(300);}
  console.log("SOURCES",JSON.stringify(await evaluate('({url:location.href,scripts:[...document.scripts].map(s=>s.src).filter(s=>/hu-public-repair|ad-card-presentation/.test(s))})')));
  const directory="generated-artifacts/recommendations";
  await fs.mkdir(directory,{recursive:true});
  if(process.argv.includes("--fix-preview")){
   const css=await fs.readFile("artifacts/szakmester/public/css/ad-profile-layout-v2.css","utf8");
   await evaluate(`(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(css)};document.head.append(s)})()`);
  }
  const results=[];
  for(const width of [1440,390,320]){
   await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
   await evaluate('document.querySelector("dialog[open] .sm-recommendation-section").scrollIntoView({block:"end"})');
   await sleep(400);
   const result=await evaluate(`(()=>{
    const d=document.querySelector("dialog[open]"),t=d.querySelector(".sm-recommendation-track");
    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
    return {width:innerWidth,dialog:rect(d),track:rect(t),scrollWidth:t.scrollWidth,cards:[...t.children].slice(0,4).map(e=>({id:e.dataset.masterId,text:e.textContent,rect:rect(e),image:e.querySelector("img")?{...rect(e.querySelector("img")),natural:e.querySelector("img").naturalWidth,fit:getComputedStyle(e.querySelector("img")).objectFit}:null,style:{display:getComputedStyle(e).display,height:getComputedStyle(e).height,overflow:getComputedStyle(e).overflow},html:e.outerHTML.slice(0,1800)}))};
   })()`);
   console.log(JSON.stringify(result));results.push(result);
   if(result.cards.some(card=>card.image?.fit!=="contain"||card.image?.natural===0))throw Error("Recommendation image cropped or unavailable");
   const failures=await evaluate(`(()=>{
    const cards=[...document.querySelectorAll("dialog[open] .sm-recommendation-item")];
    return cards.filter(card=>{
      const r=card.getBoundingClientRect(),button=card.querySelector(".hu-master-card__open"),b=button?.getBoundingClientRect();
      return !card.querySelector(".sm-card-header")||!card.querySelector("[data-hu-ad-profile-v2-card-details]")||
        !card.querySelector(".sm-card-footer .sm-status-badge")||!b||b.left<r.left||b.right>r.right||b.bottom>r.bottom;
    }).map(card=>card.dataset.masterId);
   })()`);
   if(failures.length)throw Error("Shared recommendation card incomplete or clipped: "+failures.join(","));
   const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:80});
   await fs.writeFile(directory+"/"+(process.argv.includes("--fix-preview")?"fixed":"live")+"-"+width+".jpg",Buffer.from(shot.data,"base64"));
  }
  await evaluate('document.querySelector("dialog[open] .sm-carousel-arrow:last-child").click()');
  await sleep(700);
  if(!(await evaluate('document.querySelector("dialog[open] .sm-recommendation-track").scrollLeft>0')))throw Error("Next recommendations arrow did not scroll");
  console.log("PASS recommendation arrow scroll");
  const before=await evaluate('document.querySelector("dialog[open]").dataset.masterId');
  const next=await evaluate('(()=>{const b=document.querySelector("dialog[open] .sm-recommendation-item");const id=b.dataset.masterId;b.querySelector(".hu-master-card__open").click();return id})()');
  await sleep(1400);
  const actual=await evaluate('({id:document.querySelector("dialog[open]")?.dataset.masterId,title:document.querySelector("dialog[open] .hu-master-dialog__title")?.textContent,scrollTop:document.querySelector("dialog[open]")?.scrollTop})');
  console.log("OPEN",JSON.stringify({before,expected:next,actual}));
  if(actual.id!==next||actual.scrollTop>2)throw Error("Recommended advertisement did not open at its beginning");
  await fs.writeFile(directory+"/report.json",JSON.stringify(results,null,2));
 }finally{socket?.close();chrome.kill("SIGTERM");}
})().catch(e=>{console.error(e);process.exitCode=1;});
