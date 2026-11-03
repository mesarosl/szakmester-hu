"use strict";
const {connect}=require("../logo-factory/cdp-client.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs");
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 const browser=await connect(),out="generated-artifacts/ibox/sound-scenes-verification";
 fs.mkdirSync(out,{recursive:true});
 const evaluate=code=>browser.evaluate("(()=>{const s=document.querySelector('#szakmester-ibox')?.shadowRoot;"+code+"})()");
 async function wait(code){
  for(let i=0;i<100;i++){try{if(await evaluate(code))return;}catch{}await pause(150);}
  throw Error("Timed out: "+code);
 }
 async function click(selector){
  const p=await evaluate("const r=s.querySelector("+JSON.stringify(selector)+").getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}");
  await browser.send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",clickCount:1,...p});
  await browser.send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",clickCount:1,...p});
 }
 async function shot(name){
  const r=await browser.send("Page.captureScreenshot",{format:"jpeg",quality:85});
  fs.writeFileSync(out+"/"+name+".jpg",Buffer.from(r.data,"base64"));
 }
 try{
  await browser.send("Page.enable");
  await browser.send("Page.navigate",{url:"about:blank"});
  await browser.send("Page.addScriptToEvaluateOnNewDocument",{source:`(()=>{
   window.__audioEvidence={starts:[],stops:0,contexts:[]};
   const Native=window.AudioContext;
   window.AudioContext=class extends Native{
    constructor(...args){super(...args);window.__audioEvidence.contexts.push(this);}
    createBufferSource(){const source=super.createBufferSource(),start=source.start.bind(source),stop=source.stop.bind(source);
     source.start=(...args)=>{window.__audioEvidence.starts.push({duration:source.buffer?.duration,args,state:this.state});return start(...args);};
     source.stop=(...args)=>{window.__audioEvidence.stops++;return stop(...args);};return source;}
   };
  })();`});
  await browser.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await browser.send("Page.navigate",{url:"https://www.szakmester.hu/#/tippek-trukkok"});
  await wait("return window.__audioEvidence&&s&&!document.querySelector('#szakmester-ibox').hidden&&s.querySelector('.launcher-mark').complete");
  assert(await evaluate("return s.querySelector('#i-box').hidden&&window.__audioEvidence.starts.length===0"));
  assert(await evaluate("return s.querySelector('.launcher-mark').getBoundingClientRect().width>=64"));
  await shot("closed-ring-mobile");
  await click(".launcher");
  await wait("return !s.querySelector('.sound-preview').disabled");
  const poses=new Set();
  for(let i=0;i<8;i++){poses.add(await evaluate("return s.querySelector('.character-image').src"));await pause(250);}
  assert(poses.size>=2,"Greeting should show multiple actual character poses");
  assert(await evaluate("return performance.getEntriesByType('resource').filter(r=>r.name.includes('.mp3')).length===0"),"Audio must not download before consent");
  await click(".sound-preview");
  await wait("return window.__audioEvidence.starts.length>=1");
  assert(await evaluate("return window.__audioEvidence.starts[0].state==='running'&&window.__audioEvidence.starts[0].args[2]===3"),"Real running WebAudio, capped at three seconds");
  assert(await evaluate("return performance.getEntriesByType('resource').some(r=>r.name.includes('mai-furo.mp3'))"));
  await shot("young-sound-mobile");
  const stopped=await evaluate("return window.__audioEvidence.stops");
  await click('[data-style="folk"]');
  await wait("return !s.querySelector('.sound-preview').disabled");
  assert(await evaluate("return window.__audioEvidence.stops")>stopped,"Pair switch stops the old sound");
  const count=await evaluate("return window.__audioEvidence.starts.length");
  await click(".sound-preview");
  await wait("return window.__audioEvidence.starts.length>"+count);
  assert(await evaluate("return performance.getEntriesByType('resource').some(r=>r.name.includes('regi-soprogetes.mp3'))"));
  assert(await evaluate("return s.querySelector('.chat-area').getBoundingClientRect().height>=190&&s.querySelector('form').getBoundingClientRect().bottom<=innerHeight"),"Reply and input keep usable space");
  await shot("elderly-sound-mobile");
  await click(".social-controls button:not(.sound-preview)");
  const muted=await evaluate("return window.__audioEvidence.starts.length");
  await click(".close-btn");await pause(500);
  assert(await evaluate("return s.querySelector('#i-box').hidden&&window.__audioEvidence.starts.length==="+muted));
  await browser.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  await click(".launcher");
  const fixed=await evaluate("return s.querySelector('.character-image').src");
  await pause(800);assert.equal(await evaluate("return s.querySelector('.character-image').src"),fixed);
  const evidence=await evaluate("return{starts:window.__audioEvidence.starts,stops:window.__audioEvidence.stops,poses:"+poses.size+"}");
  fs.writeFileSync(out+"/result.json",JSON.stringify({passed:true,...evidence},null,2));
  console.log("PASS real user-gesture audio, separate modern/elderly catalogs, 3-second cap, old-sound stop, multiple poses, reduced motion, click-only opening and mobile layout.");
 }finally{browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
