"use strict";
const{spawn}=require("node:child_process"),fs=require("node:fs/promises"),assert=require("node:assert/strict");
const{connect}=require("../logo-factory/cdp-client.cjs"),wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-job-placement-browser-"),attach=process.argv.find(a=>a.startsWith("--attach=")),port=attach?Number(attach.split("=")[1]):9781;
 const browser=attach?null:spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  for(let i=0;i<300;i++){try{await fetch("http://127.0.0.1:"+port+"/json");break;}catch{await wait(100);}}
  c=await connect(port);await c.send("Page.enable");await c.send("Network.enable");
  await c.send("Network.setCacheDisabled",{cacheDisabled:true});
  await c.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.__adForcedScroll=[];const original=window.scrollTo;window.scrollTo=function(){if((new Error().stack||"").includes("ad-slider-trial"))window.__adForcedScroll.push(Date.now());return original.apply(this,arguments);};`});
  await c.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm"]});
  await c.send("Emulation.setDeviceMetricsOverride",{width:1920,height:1100,deviceScaleFactor:1,mobile:false});
  const url=process.argv.includes("--preview")
   ?"http://127.0.0.1:80/szakmester/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok?adpreview=1"
   :"https://www.szakmester.hu/?adpreview=1#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  await c.send("Page.navigate",{url});
  await wait(9500);
  for(let i=0;i<40;i++){if(await c.evaluate('!!document.querySelector("#hirdetes-1")&&!!document.querySelector(".job-search__hero")'))break;await wait(500);}
  for(const width of [1920,390]){
   await c.send("Emulation.setDeviceMetricsOverride",{width,height:1100,deviceScaleFactor:1,mobile:width<600});
   await wait(600);
   for(let pass=0;pass<2;pass++){
    const result=await c.evaluate(`(()=>{
     const slot=document.querySelector("#hirdetes-1"),target=document.querySelector(".job-search__hero");
     const a=slot?.getBoundingClientRect(),b=target?.getBoundingClientRect();
     return{adjacent:!!slot&&slot.nextElementSibling===target,slotId:slot?.getAttribute("data-review-section"),targetId:target?.getAttribute("data-review-section"),
      count:document.querySelectorAll("#hirdetes-1").length,adVisible:!!a&&a.height>0,above:!!a&&!!b&&a.bottom<=b.top+1,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,forcedScroll:(window.__adForcedScroll||[]).length};
    })()`);
    console.log(JSON.stringify({width,pass,...result}));
    assert(result.adjacent&&result.above&&result.adVisible,"Existing advert must immediately precede the target");
    assert.equal(result.slotId,"4.4");assert.equal(result.targetId,"4.27");assert.equal(result.count,1);
    assert.equal(result.forcedScroll,0,"The ad preview parameter must not scroll the job board");
    assert(result.scroll<=result.viewport+1,"No horizontal overflow");
    if(pass===0)await wait(1600);
   }
   if(width===1920){
    await c.evaluate('document.querySelector(".job-search__hero").scrollIntoView({block:"start"});window.dispatchEvent(new Event("network-ad-update"));window.dispatchEvent(new Event("focus"));');
    const scrollStart=await c.evaluate("scrollY");
    for(let sample=0;sample<16;sample++){
     await wait(2000);
     const s=await c.evaluate('({correct:document.querySelector("#hirdetes-1")?.nextElementSibling===document.querySelector(".job-search__hero"),scroll:scrollY,forced:(window.__adForcedScroll||[]).length})');
     assert(s.correct,"Ad returned to a different location after an asynchronous refresh");
     assert.equal(s.forced,0,"Delayed ad rendering forced the reader to scroll");
     assert(Math.abs(s.scroll-scrollStart)<8,"Reader was scrolled back after reaching the search");
    }
    await c.evaluate('document.querySelector("#hirdetes-1").scrollIntoView({block:"start"})');await wait(350);
    const image=await c.send("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
    await fs.mkdir("generated-artifacts/hu-job-placement",{recursive:true});
    await fs.writeFile("generated-artifacts/hu-job-placement/live-desktop.jpg",Buffer.from(image.data,"base64"));
   }
  }
  console.log("PASS: original 4.4 stays immediately above 4.27 on desktop/mobile, including 32 seconds, focus/update refreshes and adpreview=1; no forced scrolling, duplicates or horizontal overflow.");
 }finally{
  if(c){if(!attach)await c.send("Browser.close").catch(()=>{});c.close();}
  if(browser)browser.kill();await wait(150);await fs.rm(dir,{recursive:true,force:true,maxRetries:4,retryDelay:100});
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
