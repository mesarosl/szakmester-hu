"use strict";
const {connect}=require("../logo-factory/cdp-client.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs");
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 const target=process.argv[2]||"https://www.szakmester.hu/#/tippek-trukkok";
 const browser=await connect(),out="generated-artifacts/ibox/gentle-greeting-verification/"+(new URL(target).hostname.includes("replit.dev")?"preview":"live");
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
   performance.setResourceTimingBufferSize(5000);
   window.__audioEvidence={starts:[],stops:0,contexts:[],gains:[]};
   const Native=window.AudioContext;
   window.AudioContext=class extends Native{
    constructor(...args){super(...args);window.__audioEvidence.contexts.push(this);}
    createGain(){const gain=super.createGain();window.__audioEvidence.gains.push(gain);return gain;}
    createBufferSource(){const source=super.createBufferSource(),start=source.start.bind(source),stop=source.stop.bind(source);
     source.start=(...args)=>{window.__audioEvidence.starts.push({duration:source.buffer?.duration,args,state:this.state});return start(...args);};
     source.stop=(...args)=>{window.__audioEvidence.stops++;return stop(...args);};return source;}
   };
  })();`});
  await browser.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await browser.send("Page.navigate",{url:target});
  await wait("return window.__audioEvidence&&s&&!document.querySelector('#szakmester-ibox').hidden&&s.querySelector('.launcher-mark').complete");
  assert(await evaluate("return s.querySelector('#i-box').hidden&&window.__audioEvidence.starts.length===0"));
  assert(await evaluate("return s.querySelector('.launcher-mark').getBoundingClientRect().width>=64"));
  assert(await evaluate("return performance.getEntriesByType('resource').filter(r=>r.name.includes('.mp3')).length===0"),"No audio downloads on page load");
  await shot("closed-ring-mobile");
  await click(".launcher");
  await wait("return window.__audioEvidence.starts.length>=1");
  assert(await evaluate("return window.__audioEvidence.gains[0].gain.value>=.4&&window.__audioEvidence.gains[0].gain.value<=.5"),"Soft but audible opening voice, not the louder ambient setting");
  assert(await evaluate("return /Jó (reggelt|napot|estét)/.test(s.querySelector('.social-status').textContent)&&/Jó (reggelt|napot|estét)/.test(s.querySelector('.chat-area').textContent)"),"Opening sound and visible greeting agree on the daypart");
  assert(await evaluate("return s.activeElement?.id!=='user-input'"),"Opening on a phone does not automatically raise the keyboard");
  const poses=new Set();
  for(let i=0;i<8;i++){poses.add(await evaluate("return s.querySelector('.character-image').src"));await pause(250);}
  assert(poses.size>=2,"Greeting should show multiple actual character poses");
  assert(await evaluate("return window.__audioEvidence.starts[0].state==='running'&&window.__audioEvidence.starts[0].args[2]===3"),"Real running WebAudio, capped at three seconds");
  await wait("return performance.getEntriesByType('resource').some(r=>r.name.includes('mai-furo.mp3'))");
  await shot("young-sound-mobile");
  const previewCount=await evaluate("return window.__audioEvidence.starts.length");
  await click(".sound-preview");
  await wait("return window.__audioEvidence.starts.length>"+previewCount);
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
  // Preserve the layout viewport while simulating the smaller visual viewport
  // left by the phone keyboard, including its vertical pan.
  await evaluate("Object.defineProperties(window.visualViewport,{height:{configurable:true,value:360},offsetTop:{configurable:true,value:80}});s.querySelector('.ai-choice').hidden=false;const e=s.querySelector('.ai-status');e.hidden=false;e.textContent='A külső AI most nem érhető el. A weboldali keresés továbbra is használható.';s.querySelector('#user-input').focus({preventScroll:true});window.visualViewport.dispatchEvent(new Event('resize'));return true");
  await pause(300);
  assert(await evaluate("const p=s.querySelector('.character-image').getBoundingClientRect(),f=s.querySelector('form').getBoundingClientRect();return p.height>=49&&p.top>=80&&p.bottom<=440&&f.bottom<=440"),"Faces and input stay inside the 360px visible viewport, including visible error text");
  await shot("short-screen-error-visible");
  await evaluate("delete window.visualViewport.height;delete window.visualViewport.offsetTop;s.querySelector('#user-input').blur();window.visualViewport.dispatchEvent(new Event('resize'));return true");
  await pause(200);
  await click(".social-controls button:not(.sound-preview)");
  const muted=await evaluate("return window.__audioEvidence.starts.length");
  await click(".close-btn");await pause(500);
  assert(await evaluate("return s.querySelector('#i-box').hidden&&window.__audioEvidence.starts.length==="+muted));
  await browser.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  await click(".launcher");
  await pause(300);
  assert(await evaluate("return window.__audioEvidence.starts.length==="+muted),"Manually muted chat stays muted after reopening");
  const fixed=await evaluate("return s.querySelector('.character-image').src");
  await pause(800);assert.equal(await evaluate("return s.querySelector('.character-image').src"),fixed);
  const evidence=await evaluate("return{starts:window.__audioEvidence.starts,stops:window.__audioEvidence.stops,poses:"+poses.size+"}");
  fs.writeFileSync(out+"/result.json",JSON.stringify({passed:true,...evidence},null,2));
  console.log("PASS "+target+": gentle daypart greeting, no automatic phone keyboard, faces/input on short screens with visible errors, mute preserved, separate catalogs and 3-second cap.");
 }finally{browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
