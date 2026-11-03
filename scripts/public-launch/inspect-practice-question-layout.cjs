"use strict";
// Client-only anonymous inspection; never signs in, submits results or changes the site.
const fs=require("node:fs/promises"),{connect}=require("../logo-factory/cdp-client.cjs");
const out="generated-artifacts/hu-practice-test-audit";
(async()=>{
 const c=await connect(9471),results=[];
 try{
  await c.send("Page.bringToFront");
  await c.evaluate(`(()=>{
   document.querySelector('.jst-quiz-close')?.click();
   const original=window.SzakmesterQuizEngine;
   window.SzakmesterQuizEngine={...original,createSession(config){
    const bank=config.bank.slice().sort((a,b)=>b.prompt.length-a.prompt.length).slice(0,35);
    return original.createSession({...config,bank});
   }};
   document.querySelector('#jst-quiz-topic-practice button').click();
   const ack=document.querySelector('#jst-quiz-acknowledgement');if(!ack.checked)ack.click();
   const linked=document.querySelector('#jst-quiz-save-to-account');
   if(linked.checked)throw Error('Account mode must be off');
   document.querySelector('#jst-quiz-v1 .jst-quiz-button').click();
  })()`);
  await new Promise(r=>setTimeout(r,1000));
  for(const viewport of [{width:390,height:844,mobile:true},{width:320,height:740,mobile:true},{width:1366,height:900,mobile:false}]){
   await c.send("Emulation.setDeviceMetricsOverride",{...viewport,deviceScaleFactor:1});
   results.push(await c.evaluate(`(()=>{
    const panel=document.querySelector('.jst-quiz-dialog');panel.scrollTop=0;
    return {viewport:{width:innerWidth,height:innerHeight},fixture:'35 longest real practice questions, original renderer and timer, anonymous',
     prompt:document.querySelector('.jst-quiz-question')?.textContent,
     elements:[...document.querySelectorAll('.jst-quiz-dialog,.jst-quiz-dialog-head,.jst-quiz-dialog-body,.jst-quiz-visual-frame,.jst-quiz-question,.jst-quiz-option,.jst-quiz-timer')].map(e=>{
      const r=e.getBoundingClientRect(),s=getComputedStyle(e);
      return {class:e.className,text:e.textContent.slice(0,220),x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,
       initiallyFullyVisible:r.y>=0&&r.bottom<=innerHeight,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,
       fontSize:s.fontSize,lineHeight:s.lineHeight,overflow:s.overflow,color:s.color,background:s.backgroundColor};
     })};
   })()`));
   const shot=await c.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
   await fs.writeFile(`${out}/layout-${viewport.width}.png`,Buffer.from(shot.data,"base64"));
  }
  await fs.writeFile(out+"/layout-evidence.json",JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.map(r=>({viewport:r.viewport,prompt:r.prompt,elements:r.elements.filter(e=>/question$|option$|visual-frame|timer$/.test(e.class))})),null,2));
  await c.evaluate(`document.querySelector('.jst-quiz-close')?.click()`);
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
