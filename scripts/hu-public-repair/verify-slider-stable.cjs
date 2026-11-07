"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{connect}=require("../logo-factory/cdp-client.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await connect(9238),results=[];
 try{
  await c.send("Page.enable");await c.send("Network.enable");await c.send("Network.setCacheDisabled",{cacheDisabled:true});
  await c.send("Page.navigate",{url:process.argv[2]||"http://127.0.0.1:80/szakmester/"});await pause(5000);
  assert(await c.evaluate(`new Promise(resolve=>{const start=Date.now(),timer=setInterval(()=>{if(document.querySelectorAll('.direction-hero__column').length===5){clearInterval(timer);resolve(true)}else if(Date.now()-start>20000){clearInterval(timer);resolve(false)}},200)})`),"Hero must finish loading");
  for(const width of [1280,390,320]){
   await c.send("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:false});await pause(800);
   const sizes=[];
   for(let i=0;i<5;i++){
    await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:width-2,y:2});
    const point=await c.evaluate(`(()=>{const a=document.querySelectorAll('.direction-hero__column')[${i}];a.scrollIntoView({block:'center'});const b=a.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",...point});await pause(1100);
    const size=await c.evaluate(`(()=>{const h=document.querySelector('.direction-hero'),s=h.querySelector('.direction-hero__story'),r=h.querySelector('.direction-hero__right'),b=s.getBoundingClientRect(),p=r.getBoundingClientRect();return {active:[...h.querySelectorAll('.direction-hero__column')].findIndex(n=>n.classList.contains('is-active')),hero:h.offsetHeight,intro:h.querySelector('.direction-hero__intro').offsetHeight,tiles:h.querySelector('.direction-hero__columns').offsetHeight,right:r.offsetHeight,story:s.offsetHeight,clipped:b.bottom>p.bottom+1||b.left<0||b.right>innerWidth+1,title:s.querySelector('h2').textContent}})()`);
    assert.equal(size.active,i,"Actual hovered slide");assert(!size.clipped,"Text must fit");sizes.push(size);
   }
   for(const key of ["hero","intro","tiles","right"]){
    const values=sizes.map(s=>s[key]);assert(Math.max(...values)-Math.min(...values)<=1,`Stable ${key} at ${width}px: ${values}`);
   }
   results.push({width,sizes});
  }
  await fs.mkdir("generated-artifacts/hu-slider-stable",{recursive:true});
  await fs.writeFile("generated-artifacts/hu-slider-stable/"+(process.argv[2]?"live":"preview")+"-sizes.json",JSON.stringify(results,null,2));
  console.log("PASS: five slides at 1280/390/320px; constant hero, intro, thumbnail and image-panel heights; no clipped text.");
 }finally{c.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
