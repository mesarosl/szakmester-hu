"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const{connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const profile=await fs.mkdtemp("/tmp/hu-critical-browser-"),port=9458,result={checks:[],screenshots:[]};
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  for(let i=0;i<60;i++){try{const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();if(tabs.some(t=>t.type==="page"))break;}catch{}await wait(150);}
  c=await connect(port);await c.send("Page.enable");
  await c.send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  const menus=[];
  for(const host of ["https://szakmester.hu/","https://www.szakmester.hu/"]){
   await c.send("Page.navigate",{url:host});
   let ready=false;for(let i=0;i<80;i++){if(await c.evaluate('Boolean(document.querySelector(\'[data-testid="link-hero-direction-5"]\'))')){ready=true;break;}await wait(200);}
   assert(ready,"Existing home direction tiles did not load");
   const view=await c.evaluate('({url:location.href,menu:[...document.querySelectorAll("header nav a")].filter(e=>e.getClientRects().length).map(e=>e.textContent.trim()),h1:[...document.querySelectorAll("h1")].filter(e=>e.getClientRects().length).map(e=>e.textContent.trim())})');
   assert.equal(new URL(view.url).hostname,"www.szakmester.hu");menus.push(view);
  }
  assert.deepEqual(menus[0].menu,menus[1].menu);
  result.checks.push({name:"Fresh apex and www both settle on www with identical visible navigation",passed:true,menuItems:menus[1].menu.length});
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/"});
  let label;
  for(let i=0;i<100;i++){
   label=await c.evaluate('(()=>{const e=document.querySelector(\'[data-testid="link-hero-direction-5"] .direction-hero__column-label\');if(!e)return null;return {text:e.textContent.trim(),client:e.clientWidth,scroll:e.scrollWidth,whiteSpace:getComputedStyle(e).whiteSpace,rect:e.getBoundingClientRect().toJSON(),tiles:document.querySelectorAll("a.direction-hero__column").length}})()');
   if(label?.whiteSpace==="normal")break;await wait(150);
  }
  assert(label);assert.equal(label.tiles,5);assert.equal(label.whiteSpace,"normal");assert(label.scroll<=label.client+1);
  result.checks.push({name:"Fifth mobile tile label no longer clips; all five existing tiles retained",passed:true,metrics:label});
  const capture=await c.send("Page.captureScreenshot",{format:"jpeg",quality:78,captureBeyondViewport:false});
  const image="generated-artifacts/hu-critical-repair/mobile-after.jpg";await fs.writeFile(image,Buffer.from(capture.data,"base64"));result.screenshots.push(image);
  await c.send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/nyilaszaro-es-arnyekolastechnika"});
  let visible;for(let i=0;i<80;i++){visible=await c.evaluate('({h1:[...document.querySelectorAll("h1")].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=="none").map(e=>e.textContent.trim()),oldClaim:document.body.innerText.includes("kizárólag ellenőrzött")})');if(visible.h1.length)break;await wait(200);}
  assert.equal(visible.h1.length,1);assert.equal(visible.oldClaim,false);
  result.checks.push({name:"Category retains one visible H1 and no unsupported verification claim",passed:true});
  await fs.writeFile("generated-artifacts/hu-critical-repair/browser-after.json",JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
 }finally{c?.close();browser.kill();await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
})().catch(error=>{console.error("Critical browser check:",error.message);process.exitCode=1;});
