"use strict";
// Read-only live DOM and image capture. Never submits a form or modifies data.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const {connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const profile=await fs.mkdtemp("/tmp/hu-invitation-capture-"),port=9447;
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  let available=false;
  for(let i=0;i<80;i++){
   try{const r=await fetch("http://127.0.0.1:"+port+"/json/list");const tabs=await r.json();if(Array.isArray(tabs)&&tabs.some(t=>t.type==="page")){available=true;break;}}catch(_){}
   await wait(150);
  }
  if(!available)throw Error("Capture browser did not start");
  c=await connect(port);await c.send("Page.enable");
  await c.send("Emulation.setDeviceMetricsOverride",{width:1600,height:1150,deviceScaleFactor:1,mobile:false});
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/"});
  let ready=false;
  for(let i=0;i<100;i++){
   if(await c.evaluate("document.querySelectorAll('.community-card').length===3&&!!window.SectionReview")){ready=true;break;}
   await wait(200);
  }
  if(!ready)throw Error("Live community cards not available");
  await c.evaluate("document.querySelector('.community-suggestions').scrollIntoView({block:'start'}); true");
  await c.evaluate(`Promise.race([
    Promise.all(Array.from(document.querySelectorAll(".community-card img")).map(image=>image.decode().catch(()=>null))),
    new Promise(resolve=>setTimeout(resolve,12000))
  ]).then(()=>true)`);
  await c.evaluate("document.querySelector('.community-suggestions').scrollIntoView({block:'start'}); true");
  await wait(500);
  const result=await c.evaluate(`Array.from(document.querySelectorAll(".community-card")).map(card=>({
    kind:card.querySelector("form").dataset.kind,
    ref:card.getAttribute("data-review-section"),
    nestedRefs:card.querySelectorAll("[data-review-section]").length,
    image:card.querySelector("img").getAttribute("src"),
    loaded:card.querySelector("img").complete&&card.querySelector("img").naturalWidth>0,
    emailRequired:!!card.querySelector('[name="email"]')?.required,
    nameRequired:!!card.querySelector('[name="name"]')?.required,
    channel:!!card.querySelector('[name="channel"]'),
    label:card.querySelector('button[type="submit"]').textContent
  }))`);
  for(const card of result){
   assert(card.loaded,"Image not loaded: "+JSON.stringify(card));
   assert(card.ref,"Card reference missing: "+card.kind);
   assert.equal(card.nestedRefs,0,"Duplicate references inside "+card.kind);
   if(card.kind!=="category"){assert(card.emailRequired);assert(card.nameRequired);assert(card.channel);}
   else assert.equal(card.emailRequired,false);
  }
  assert(new Set(result.map(c=>c.image)).size===3,"Images must be distinct");
  await fs.mkdir("generated-artifacts/community-invitations",{recursive:true});
  const shot=await c.send("Page.captureScreenshot",{format:"jpeg",quality:82});
  await fs.writeFile("generated-artifacts/community-invitations/live-desktop.jpg",Buffer.from(shot.data,"base64"));
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:1000,deviceScaleFactor:1,mobile:true});
  await c.evaluate("document.querySelector('.community-card--worker').scrollIntoView({block:'start'}); true");
  await wait(450);
  const mobile=await c.evaluate(`(()=>{const c=document.querySelector('.community-card--worker'),i=c.querySelector('img'),r=c.getBoundingClientRect();return {width:innerWidth,left:r.left,right:r.right,imageLoaded:i.complete&&i.naturalWidth>0,overflow:document.documentElement.scrollWidth>innerWidth};})()`);
  assert(mobile.left>=-1&&mobile.right<=391&&mobile.imageLoaded,"Worker mobile card is clipped");
  const mobileShot=await c.send("Page.captureScreenshot",{format:"jpeg",quality:82});
  await fs.writeFile("generated-artifacts/community-invitations/live-mobile.jpg",Buffer.from(mobileShot.data,"base64"));
  await fs.writeFile("generated-artifacts/community-invitations/live-dom.json",JSON.stringify({cards:result,mobile},null,2));
  console.log(JSON.stringify({cards:result,mobile},null,2));
 }finally{c?.close();browser.kill();await wait(200);await fs.rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:150});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
