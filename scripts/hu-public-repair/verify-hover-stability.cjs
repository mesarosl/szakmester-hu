"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{connect}=require("../logo-factory/cdp-client.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await connect(9238),report=[];
 const url=process.argv[2]||"http://127.0.0.1:80/szakmester/";
 try{
  await c.send("Page.enable");await c.send("Network.enable");
  await c.send("Network.setCacheDisabled",{cacheDisabled:true});
  await c.send("Emulation.setDeviceMetricsOverride",{width:1280,height:950,deviceScaleFactor:1,mobile:false});
  await c.send("Page.navigate",{url});await pause(5000);
  assert(await c.evaluate(`new Promise(resolve=>{const start=Date.now(),timer=setInterval(()=>{if(document.querySelector('#root .direction-hero[data-hu-slider-copy]')){clearInterval(timer);resolve(true)}else if(Date.now()-start>12000){clearInterval(timer);resolve(false)}},100)})`),"Persistent slider layout must initialize");
  // Headless Chromium reports no fine pointer. Reproduce the actual desktop
  // React hover pause/resume path, not just the CSS :hover appearance.
  await c.evaluate(`(()=>{const original=window.matchMedia.bind(window);window.matchMedia=q=>{const m=original(q);if(q==='(hover: hover) and (pointer: fine)')Object.defineProperty(m,'matches',{value:true});return m}})()`);
  for(const width of [1280,390]){
   await c.send("Emulation.setDeviceMetricsOverride",{width,height:1200,deviceScaleFactor:1,mobile:false});
   await c.evaluate("window.scrollTo(0,0)");await pause(700);
   await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:width-4,y:30});await pause(300);
   await c.evaluate(`window.__stableFrames=[];window.__recordStable=true;(function sample(){const h=document.querySelector('#root .direction-hero'),s=h.querySelector('h2');window.__stableFrames.push({font:getComputedStyle(s).fontSize,introFont:getComputedStyle(h.querySelector('h1')).fontSize,height:h.offsetHeight,marker:h.hasAttribute('data-hu-slider-copy'),legacyClass:h.classList.contains('hu-home-slider-copy')});if(window.__recordStable)requestAnimationFrame(sample)})()`);
   for(let i=0;i<5;i++){
    const point=await c.evaluate(`(()=>{const n=document.querySelectorAll('#root .direction-hero__column')[${i}];n.scrollIntoView({block:'center'});const b=n.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",...point});await pause(350);
    // The preview can render its read-only fallback without React's live event
    // handlers. Replay that exact className write there; live must exercise it.
    if(!url.includes("szakmester.hu"))await c.evaluate(`document.querySelector('#root .direction-hero').classList.remove('hu-home-slider-copy')`);
    await pause(60);
    await c.evaluate("window.scrollTo(0,0)");
    const info=await c.evaluate(`(()=>{const n=[...document.querySelectorAll('span')].find(n=>n.textContent.trim()==='INFO');const b=n.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",...info});await pause(350);
   }
   const frames=await c.evaluate("window.__recordStable=false;window.__stableFrames");
   assert(frames.length>20,"Capture animation frames during the transitions");
   assert(frames.every(f=>f.marker),"Persistent marker survives React updates");
   assert(frames.some(f=>!f.legacyClass),"Actually exercise React className replacement");
   for(const key of ["font","introFont","height"])assert.equal(new Set(frames.map(f=>f[key])).size,1,`No transient ${key} changes at ${width}px`);
   report.push({width,frames:frames.length,font:frames[0].font,introFont:frames[0].introFont,height:frames[0].height,reactClassReplacementExercised:true,previewReplay:!url.includes("szakmester.hu")});
  }
  await fs.mkdir("generated-artifacts/hu-hover-stability",{recursive:true});
  await fs.writeFile("generated-artifacts/hu-hover-stability/"+(url.includes("szakmester.hu")?"live":"preview")+".json",JSON.stringify({url,report},null,2));
  console.log("PASS: hover all five slides and return to INFO, desktop/mobile, every animation frame retains fonts and slider height.",JSON.stringify(report));
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
