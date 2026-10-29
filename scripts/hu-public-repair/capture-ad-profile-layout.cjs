"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises");
const directory="generated-artifacts/ad-profile-layout";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const port=19339;
 const chrome=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--remote-debugging-port="+port,"--user-data-dir=/tmp/szakmester-profile-layout-browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;
  for(let i=0;i<80;i++){try{version=await(await fetch("http://127.0.0.1:"+port+"/json/version")).json();break;}catch{await sleep(150);}}
  if(!version)throw Error("Visual browser did not start");
  socket=new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  let serial=0;const pending=new Map();
  socket.addEventListener("message",event=>{const value=JSON.parse(event.data);if(value.id&&pending.has(value.id)){const item=pending.get(value.id);pending.delete(value.id);if(value.error)item.reject(Error(value.error.message));else item.resolve(value.result);}});
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
  const {targetId}=await call("Target.createTarget",{url:"about:blank"});
  const {sessionId}=await call("Target.attachToTarget",{targetId,flatten:true});
  const c=(method,params)=>call(method,params,sessionId);
  const evaluate=async expression=>(await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true})).result.value;
  await c("Page.enable");await c("Runtime.enable");
  await fs.mkdir(directory,{recursive:true});
  const report=[];
  const cardsOnly=process.argv.includes("--cards-only");
  const targets=[["preview","http://127.0.0.1:80/szakmester/#/szakmesterek"],["live","https://www.szakmester.hu/#/szakmesterek"]]
    .filter(([name])=>!process.argv.includes("--preview-only")||name==="preview")
    .filter(([name])=>!process.argv.includes("--live-only")||name==="live");
  for(const [name,url]of targets){
   await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
   await c("Page.navigate",{url});
   let ready=false;
   for(let i=0;i<100;i++){
    try{if(await evaluate('Boolean(window.HuAdvertiserProfile && document.querySelector(".hu-master-card [data-hu-ad-profile-v2-card-details]"))')){ready=true;break;}}
    catch(error){if(!/navigat|context|closed/i.test(error.message))throw error;}
    await sleep(300);
   }
   if(!ready)throw Error(name+" native cards did not load");
   await evaluate('document.querySelector(".hu-master-card").scrollIntoView({block:"start"})');
   await sleep(300);
   let shot=await c("Page.captureScreenshot",{format:"jpeg",quality:80,captureBeyondViewport:false});
   await fs.writeFile(directory+"/"+name+"-cards.jpg",Buffer.from(shot.data,"base64"));
   const cards=await evaluate('({count:document.querySelectorAll(".hu-master-card").length,formatted:document.querySelectorAll(".hu-master-card [data-hu-ad-profile-v2-card-details]").length,origins:document.querySelectorAll(".hu-master-card[data-ad-origin-country]").length,overflow:document.documentElement.scrollWidth>innerWidth})');
   if(cardsOnly){
    const dimensions=await evaluate(`(async()=>{
      const current=[...document.querySelectorAll(".hu-master-card")].slice(0,20);
      const ids=[...new Set(current.map(card=>card.dataset.masterId))];
      const script=document.querySelector("script[data-hu-ad-card-presentation]");
      const endpoint=new URL("php/hu-public-masters.php",new URL("../",script.src));
      endpoint.searchParams.set("view","cards");endpoint.searchParams.set("ids",JSON.stringify(ids));
      const response=await fetch(endpoint,{cache:"no-store"}),body=await response.json();
      if(!response.ok||!body.ok)throw Error("Baseline public records unavailable");
      const parent=current[0].parentElement,style=getComputedStyle(parent);
      const holder=document.createElement("div");holder.className=parent.className;
      holder.style.cssText="position:absolute;left:-10000px;top:0;width:"+parent.getBoundingClientRect().width+"px;display:grid;grid-template-columns:"+style.gridTemplateColumns+";gap:"+style.gap+";align-items:stretch";
      const original=window.HuAdvertiserProfile.decorateCard;
      try{
        window.HuAdvertiserProfile.decorateCard=()=>{};
        window.HuPublicRepair.renderCards(body.records,holder);
        document.body.append(holder);
        return current.map(card=>{
          const before=[...holder.children].find(node=>node.dataset.masterId===card.dataset.masterId);
          if(!before)return {id:card.dataset.masterId,error:"Missing baseline"};
          const a=card.getBoundingClientRect(),b=before.getBoundingClientRect();
          return {id:card.dataset.masterId,width:a.width,baselineWidth:b.width,height:a.height,baselineHeight:b.height,
            iconCount:card.querySelectorAll(".hu-ad-profile-v2-contact-icon").length};
        });
      }finally{holder.remove();window.HuAdvertiserProfile.decorateCard=original;}
    })()`);
    if(!Array.isArray(dimensions))throw Error(name+" baseline measurement failed");
    const grew=dimensions.filter(row=>row.error||row.height>row.baselineHeight+2||Math.abs(row.width-row.baselineWidth)>2);
    console.log(JSON.stringify({name,cards,baselineComparison:dimensions,grew}));
    if(grew.length)throw Error(name+" compact cards exceed original dimensions");
    await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await evaluate('document.querySelector(".hu-master-card").scrollIntoView({block:"start"})');
    shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
    await fs.writeFile(directory+"/"+name+"-cards-mobile.jpg",Buffer.from(shot.data,"base64"));
    report.push({name,cards,dimensions});continue;
   }
   await evaluate('document.querySelector(".hu-master-card button.hu-master-card__open")?.click()');
   let opened=false;
   for(let i=0;i<80;i++){if(await evaluate('Boolean(document.querySelector("dialog[open] .hu-ad-profile-v2-flow"))')){opened=true;break;}await sleep(250);}
   if(!opened){
    console.log(await evaluate('JSON.stringify({url:location.href,dialog:document.querySelector("dialog")?.textContent?.slice(0,1200),open:document.querySelector("dialog")?.open,layout:typeof window.HuAdvertiserProfile?.decorateDialog,firstButton:document.querySelector(".hu-master-card button")?.className,firstId:document.querySelector(".hu-master-card")?.dataset.masterId,errors:window.__profileCheckErrors})'));
    throw Error(name+" card did not open native modal");
   }
   const modal=await evaluate('({sections:[...document.querySelectorAll("dialog[open] .hu-ad-profile-v2-flow > section h3")].map(x=>x.textContent),hours:!!document.querySelector("dialog[open] .hu-ad-profile-v2-week"),form:!!document.querySelector("dialog[open] .hu-ad-detail__form"),screenshot:!!document.querySelector("dialog[open] .hu-ad-profile-v2-website-shot")})');
   shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
   await fs.writeFile(directory+"/"+name+"-modal-desktop.jpg",Buffer.from(shot.data,"base64"));
   await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
   await evaluate('document.querySelector("dialog[open] .hu-master-dialog__shell")?.scrollTo(0,0)');
   shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
   await fs.writeFile(directory+"/"+name+"-modal-mobile.jpg",Buffer.from(shot.data,"base64"));
   report.push({name,cards,modal});console.log(JSON.stringify({name,cards,modal}));
  }
  await fs.writeFile(directory+"/visual-check.json",JSON.stringify(report,null,2));
 }finally{socket?.close();chrome.kill("SIGTERM");}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
