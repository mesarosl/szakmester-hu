"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises"),assert=require("node:assert/strict");
const office=process.argv.includes("--office-hours");
const hoursStatus=process.argv.includes("--hours-status");
const automaticMap=process.argv.includes("--auto-map");
const sampleMap=automaticMap||process.argv.includes("--sample-map");
const fullSocial=process.argv.includes("--full-social");
const out=hoursStatus?"generated-artifacts/ad-hours-status":automaticMap?"generated-artifacts/ad-auto-map":fullSocial?"generated-artifacts/ad-social-full":sampleMap?"generated-artifacts/ad-sample-map":office?"generated-artifacts/ad-office-hours":process.argv.includes("--social-icons")?"generated-artifacts/ad-social-icons":"generated-artifacts/ad-dialog-spacing",sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const chrome=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=19356","--user-data-dir=/tmp/hu-dialog-spacing","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let browser;for(let i=0;i<80;i++){try{browser=await(await fetch("http://127.0.0.1:19356/json/version")).json();break;}catch{await sleep(150);}}
  socket=new WebSocket(browser.webSocketDebuggerUrl);await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let id=0;const pending=new Map(),mapResponses=[];
  socket.addEventListener("message",e=>{const v=JSON.parse(e.data),p=pending.get(v.id);if(p){pending.delete(v.id);v.error?p.reject(Error(v.error.message)):p.resolve(v.result);}
   if(v.method==="Network.responseReceived"&&v.params.type==="Document"&&v.params.response.url.includes("google.com/maps"))mapResponses.push({url:v.params.response.url,status:v.params.response.status});});
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});
  const {targetId}=await call("Target.createTarget",{url:"about:blank"});
  const {sessionId}=await call("Target.attachToTarget",{targetId,flatten:true});
  const c=(m,p)=>call(m,p,sessionId);
  const evaluate=async expression=>{const r=await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  await c("Page.enable");await c("Runtime.enable");
  if(automaticMap)await c("Network.enable");
  await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await c("Page.navigate",{url:"https://www.szakmester.hu/hirdetes/szakmester-hu-autobonto-budapest-3146635280/"});
  let ready=false;for(let i=0;i<120;i++){try{ready=await evaluate('!!document.querySelector("dialog[open] [data-profile-area=hours]")');}catch{}if(ready)break;await sleep(250);}
  assert(ready,"Public detail did not open");await fs.mkdir(out,{recursive:true});
  if(sampleMap){
   await c("Network.enable");
   assert(await evaluate('!!document.querySelector("dialog[open] .hu-ad-sample-location")'),"Sample address is visibly labeled");
   if(automaticMap){
    assert(await evaluate('!!document.querySelector("dialog[open] .hu-ad-detail__map-frame")&&!document.querySelector("dialog[open] .hu-ad-detail__load-map")'),"Map exists before any click; no obsolete load button");
   }else{
    assert(await evaluate('!document.querySelector("dialog[open] .hu-ad-detail__map-frame")'),"No third-party map before click");
    await evaluate('document.querySelector("dialog[open] .hu-ad-detail__load-map").click()');
   }
   await evaluate('document.querySelector("dialog[open] .hu-ad-detail__map-frame").scrollIntoView({block:"center"})');
   for(let i=0;i<60&&!mapResponses.some(r=>r.status===200);i++)await sleep(200);
   assert(mapResponses.some(r=>r.status===200),"Google Maps embed document returned HTTP 200");
   await sleep(2000);
  }
  if(process.argv.includes("--local-css")){
   const css=await fs.readFile("artifacts/szakmester/public/css/ad-profile-layout-v2.css","utf8");
   await evaluate(`(()=>{const s=document.createElement("style");s.nonce=document.querySelector("script[nonce]")?.nonce||"";s.textContent=${JSON.stringify(css)};document.head.append(s)})()`);
  }
  const report=[];
  for(const width of [1440,390,320]){
   await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
   await evaluate('document.querySelector("[data-profile-area=socialPreview]")?.scrollIntoView({block:"center"})');
   await evaluate('Promise.race([Promise.all([...document.querySelectorAll("dialog[open] img")].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,4000))])');
   const result=await evaluate(`(()=>{
    const d=document.querySelector("dialog[open]"),flow=d.querySelector(".hu-ad-profile-v2-flow");
    const rect=area=>{const e=d.querySelector('[data-profile-area="'+area+'"]'),r=e?.getBoundingClientRect();return r?{top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width}:null};
    const image=d.querySelector(".hu-ad-profile-v2-social-still"),hours=d.querySelector("[data-profile-area=hours]"),table=hours.querySelector("table");
    const preview=rect("socialPreview"),socials=rect("socials"),h=rect("hours"),map=rect("map");
    return {width:innerWidth,preview,socials,hours:h,map,
      imageHeight:image?.getBoundingClientRect().height||0,imageFit:image?getComputedStyle(image).objectFit:null,
      imageWidth:image?.getBoundingClientRect().width||0,naturalWidth:image?.naturalWidth||0,naturalHeight:image?.naturalHeight||0,
      days:table.querySelectorAll("tbody tr").length,tableDisplay:getComputedStyle(table.querySelector("tbody")).display,
      overflow:d.scrollWidth>d.clientWidth+2,
      content:flow.textContent.replace(/\\s+/g," ").trim(),formCount:d.querySelectorAll("form").length,
      gapBeforeHours:h.top-Math.max(preview?.bottom||0,socials.bottom),
      gapAfterHours:map.top-h.bottom,
      style:[...document.querySelectorAll('link[rel=stylesheet]')].find(l=>l.href.includes("ad-profile-layout-v2.css"))?.href,
      socialRows:[...d.querySelectorAll("[data-profile-area=socials] .hu-ad-social-profile")].map(r=>({
       platform:r.dataset.socialPlatform,name:r.querySelector(".hu-ad-social-profile__name")?.textContent,
       href:r.getAttribute("href"),tag:r.tagName,disabled:r.getAttribute("aria-disabled"),
       icon:!!r.querySelector("svg path"),opacity:r.querySelector("svg")?getComputedStyle(r.querySelector("svg")).opacity:null,
       target:r.getAttribute("target"),iconWidth:r.querySelector("svg")?.getBoundingClientRect().width
      })),
      office:!!hours.querySelector(".hu-ad-office-contact"),officeText:hours.querySelector(".hu-ad-office-contact")?.textContent,
      officeActions:[...hours.querySelectorAll(".hu-ad-office-contact a")].map(a=>a.getAttribute("href")),
      sampleText:d.querySelector(".hu-ad-sample-location")?.textContent,
      status:hours.querySelector(".hu-premium-open-status")?.textContent,
      expectedStatus:window.SMMasterModalComponent?.openingStatus(window.SMMasterModalComponent.schedule(d.__huPublicProfileView?.record||{})),
      budapestTime:new Intl.DateTimeFormat("hu-HU",{timeZone:"Europe/Budapest",dateStyle:"short",timeStyle:"short"}).format(new Date()),
      mapFrames:[...d.querySelectorAll(".hu-ad-detail__map-frame")].map(f=>({src:f.src,width:f.getBoundingClientRect().width,height:f.getBoundingClientRect().height})),
      daySlots:[...table.querySelectorAll("tbody tr")].map(row=>[...row.querySelectorAll(".hu-ad-office-hours__slot,.hu-ad-office-hours__closed")].map(s=>s.textContent))};
   })()`);
   if(!process.argv.includes("--baseline")){
    assert(!result.overflow,"No horizontal clipping");
    if(fullSocial){
     assert(result.naturalWidth>0,"Selected preview actually loaded");
     assert(Math.abs(result.imageWidth-result.preview.width)<3,"Preview spans full right-column width");
     assert(Math.abs(result.imageHeight-result.imageWidth*result.naturalHeight/result.naturalWidth)<2,"Full image retains its natural ratio without letterboxing or crop");
     const insta=result.socialRows.find(r=>r.platform==="Instagram");
     assert.equal(insta.href,"https://www.instagram.com/szakmester/");assert.equal(insta.name,"szakmester");
    }else assert(result.imageHeight<=281,"Social still is bounded");
    assert.equal(result.imageFit,"contain","Whole social still remains visible");
    assert.equal(result.days,7,"Every weekday remains visible");
    assert(result.formCount>0,"Inquiry form remains available");
    if(process.argv.includes("--social-icons")){
     assert.equal(result.socialRows.length,7);
     for(const row of result.socialRows){
      assert(row.icon&&row.iconWidth>=25,"Visible brand icon: "+row.platform);
      assert(row.name&&!row.name.includes("https://"),"Profile name instead of full URL");
      if(row.href){assert.equal(row.tag,"A");assert.equal(row.target,"_blank");assert.equal(row.opacity,"1");}
      else{assert.equal(row.tag,"SPAN");assert.equal(row.disabled,"true");assert(Number(row.opacity)<=.4);}
     }
     assert.equal(result.socialRows.find(r=>r.platform==="TikTok").name,"@szakmester");
     assert.equal(result.socialRows.find(r=>r.platform==="Facebook").name,"SzakMesterOnline");
     assert(await evaluate('document.querySelectorAll("[data-profile-area=socials] .hu-ad-detail__contact-label").length===0'),"No orphan platform-name labels");
    }
    if(width>800){
     assert.equal(result.tableDisplay,"grid");
     assert(result.hours.height<(office?500:260),"Desktop hours stay compact");
     assert(Math.abs(result.gapBeforeHours)<3,"No reserved gap before opening hours");
     assert(Math.abs(result.gapAfterHours)<3,"No reserved gap after opening hours");
    }
    if(office){
     assert(result.office&&result.officeText.includes("Ügyfélfogadás kizárólag telefonon és e-mailben."));
     assert.equal(result.officeActions.length,2);assert(result.officeActions.some(h=>h.startsWith("tel:")));assert(result.officeActions.some(h=>h.startsWith("mailto:")));
     assert(result.daySlots.slice(0,5).every(slots=>JSON.stringify(slots)===JSON.stringify(["09:00–12:00","14:00–18:00"])));
     assert.deepEqual(result.daySlots[5],["09:00–11:00"]);assert.deepEqual(result.daySlots[6],["Zárva"]);
    }
    if(hoursStatus)assert.equal(result.status,result.expectedStatus,"Visible live status follows this exact profile's schedule in Budapest time");
    if(sampleMap){
     assert(result.sampleText.includes("1051 Budapest, Széchenyi István tér"));
     assert(result.sampleText.includes("nem a Szakmester valódi központja"));
     assert.equal(result.mapFrames.length,1);
     assert.equal(new URL(result.mapFrames[0].src).searchParams.get("q"),"1051 Budapest, Széchenyi István tér");
     assert(result.mapFrames[0].height>=200&&result.mapFrames[0].width>=230);
    }
   }
   if(width!==320){
    await evaluate(`document.querySelector("[data-profile-area=${hoursStatus?"hours":sampleMap?"map":fullSocial?"socialPreview":office?"hours":"socials"}]").scrollIntoView({block:"start"})`);
    const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85});
    await fs.writeFile(`${out}/${process.argv.includes("--baseline")?"before":"after"}-${width}.jpg`,Buffer.from(shot.data,"base64"));
   }
   report.push(result);console.log(JSON.stringify({...result,content:undefined}));
  }
  if(!process.argv.includes("--baseline"))assert(report.every(r=>r.content===report[0].content),"Responsive layout preserves every section");
  await fs.writeFile(out+"/"+(process.argv.includes("--baseline")?"before":"after")+".json",JSON.stringify(report,null,2));
 }finally{socket?.close();chrome.kill("SIGTERM");}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
