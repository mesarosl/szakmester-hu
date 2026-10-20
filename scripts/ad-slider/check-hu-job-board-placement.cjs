"use strict";
const{spawn}=require("node:child_process"),fs=require("node:fs/promises"),assert=require("node:assert/strict");
const{connect}=require("../logo-factory/cdp-client.cjs"),wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-job-placement-browser-"),port=9684;
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  for(let i=0;i<80;i++){try{await fetch("http://127.0.0.1:"+port+"/json");break;}catch{await wait(100);}}
  c=await connect(port);await c.send("Page.enable");await c.send("Network.enable");
  await c.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm"]});
  await c.send("Emulation.setDeviceMetricsOverride",{width:1920,height:1100,deviceScaleFactor:1,mobile:false});
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"});
  await wait(9500);
  for(const width of [1920,390]){
   await c.send("Emulation.setDeviceMetricsOverride",{width,height:1100,deviceScaleFactor:1,mobile:width<600});
   await wait(600);
   for(let pass=0;pass<2;pass++){
    const result=await c.evaluate(`(()=>{
     const slot=document.querySelector("#hirdetes-1"),target=document.querySelector(".job-search__hero");
     const a=slot?.getBoundingClientRect(),b=target?.getBoundingClientRect();
     return{adjacent:!!slot&&slot.nextElementSibling===target,slotId:slot?.getAttribute("data-review-section"),targetId:target?.getAttribute("data-review-section"),
      count:document.querySelectorAll("#hirdetes-1").length,adVisible:!!a&&a.height>0,above:!!a&&!!b&&a.bottom<=b.top+1,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth};
    })()`);
    console.log(JSON.stringify({width,pass,...result}));
    assert(result.adjacent&&result.above&&result.adVisible,"Existing advert must immediately precede the target");
    assert.equal(result.slotId,"4.4");assert.equal(result.targetId,"4.27");assert.equal(result.count,1);
    assert(result.scroll<=result.viewport+1,"No horizontal overflow");
    if(pass===0)await wait(1600);
   }
   if(width===1920){
    await c.evaluate('document.querySelector("#hirdetes-1").scrollIntoView({block:"start"})');await wait(350);
    const image=await c.send("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
    await fs.mkdir("generated-artifacts/hu-job-placement",{recursive:true});
    await fs.writeFile("generated-artifacts/hu-job-placement/live-desktop.jpg",Buffer.from(image.data,"base64"));
   }
  }
  console.log("PASS live: original 4.4 immediately above original 4.27 on desktop/mobile, stable after delayed refresh, exactly one advert and no horizontal overflow.");
 }finally{
  if(c){await c.send("Browser.close").catch(()=>{});c.close();}
  browser.kill();await wait(150);await fs.rm(dir,{recursive:true,force:true,maxRetries:4,retryDelay:100});
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
