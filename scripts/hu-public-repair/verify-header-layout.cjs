"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{connect}=require("../logo-factory/cdp-client.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const browser=await connect(),results=[];
 const routes=[
  ["jobs","munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",1280],
  ["masters","szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",1280],
  ["tips","tippek-trukkok",390]
 ];
 try{
  await browser.send("Network.setCacheDisabled",{cacheDisabled:true});
  for(const[name,route,width]of routes){
   await browser.send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<600});
   await browser.send("Page.navigate",{url:"https://www.szakmester.hu/#/"+route});
   const previousDocument=await browser.evaluate("performance.timeOrigin");
   // Changing only #/route keeps the previous document and its executed scripts.
   // A release check must load the newly published document, not that old SPA.
   await browser.send("Page.reload",{ignoreCache:true});
   for(let i=0;i<50;i++){
    if(await browser.evaluate(`performance.timeOrigin!==${previousDocument}&&!!document.querySelector('#root > div > header')&&!!document.querySelector('main')`))break;
    await pause(200);
   }
   await pause(1000);
   const samples=[];
   for(let i=0;i<9;i++){
    samples.push(await browser.evaluate(`({
      header:document.querySelector('#root > div > header')?.getBoundingClientRect().height,
      unwanted:!!document.querySelector('[data-hu-live-job-entry]'),
      textLine:document.body.innerText.includes('Munka feladása – beküldés adminisztrátori ellenőrzésre'),
      title:document.querySelector('main h1')?.innerText,
      titleTop:document.querySelector('main h1')?.getBoundingClientRect().top,
      heroHeight:document.querySelector('[data-job-board-hero-copy-compat]')?.getBoundingClientRect().height,
      overflow:document.documentElement.scrollWidth>innerWidth+2
    })`));await pause(500);
   }
   assert(samples.every(s=>!s.unwanted&&!s.textLine),name+": unsolicited line returned");
   assert(samples.every(s=>!s.overflow),name+": horizontal overflow");
   const heights=samples.map(s=>s.header);
   assert(Math.max(...heights)-Math.min(...heights)<=1,name+": site header changes height");
   if(name==="jobs"){
    const tops=samples.map(s=>s.titleTop);
    assert(Math.max(...tops)-Math.min(...tops)<=1,"Munkabörze title still shifts");
   }
   if(name==="tips"){
    const tipState=await browser.evaluate(`(()=>{
      const header=document.querySelector('main header'),s=getComputedStyle(header);
      return{minHeight:s.minHeight,background:s.backgroundColor,notes:document.querySelectorAll('.tips-home-note').length,
       articles:document.querySelectorAll('.daily-tips-card').length};
    })()`);
    assert.equal(tipState.minHeight,"0px");
    assert.equal(tipState.background,"rgba(0, 0, 0, 0)");
    assert.equal(tipState.notes,6);assert(tipState.articles>0);
    await browser.evaluate(`document.querySelector('.tips-home-note').click()`);
    await pause(350);
    assert(await browser.evaluate(`!!document.querySelector('dialog[open]')`),"Tip article does not open");
    const dialogState=await browser.evaluate(`(()=>{const d=document.querySelector('dialog[open]');return{width:d.getBoundingClientRect().width,height:d.getBoundingClientRect().height,viewport:innerWidth}})()`);
    assert(dialogState.width<=dialogState.viewport);
    await browser.evaluate(`document.querySelector('dialog[open]').close()`);
    tipState.dialog=dialogState;results.push({name,samples,tipState});
   }else results.push({name,samples});
   const shot=await browser.send("Page.captureScreenshot",{format:"jpeg",quality:75});
   fs.mkdirSync("generated-artifacts/header-layout",{recursive:true});
   fs.writeFileSync("generated-artifacts/header-layout/"+name+"-after.jpg",Buffer.from(shot.data,"base64"));
   console.log("PASS",name,"header height stable; no added line; no horizontal overflow");
  }
  fs.writeFileSync("generated-artifacts/header-layout/live-check.json",JSON.stringify(results,null,2));
 }finally{browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
