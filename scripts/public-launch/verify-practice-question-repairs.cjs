"use strict";
const fs=require("node:fs/promises"),{connect}=require("../logo-factory/cdp-client.cjs");
const target=process.argv[2]||"preview",out="generated-artifacts/hu-practice-test-repair";
const url=target==="live"?"https://www.szakmester.hu/munkat-keresok":"http://127.0.0.1:80/szakmester/munkat-keresok";
(async()=>{
 const c=await connect(9472);await fs.mkdir(out,{recursive:true});
 try{
  await c.send("Page.enable");await c.send("Page.bringToFront");
  await c.send("Network.enable");await c.send("Network.setCacheDisabled",{cacheDisabled:true});
  await c.send("Emulation.setDeviceMetricsOverride",{width:320,height:740,deviceScaleFactor:1,mobile:true});
  await c.send("Page.navigate",{url});
  let mounted=false;
  for(let i=0;i<100;i++){
   try{mounted=await c.evaluate(`document.readyState!=='loading'&&!!document.querySelector('#jst-quiz-topic-practice button')`);}
   catch(error){if(!/navigat|context|closed/i.test(error.message))throw error;}
   if(mounted)break;
   await new Promise(r=>setTimeout(r,200));
  }
  if(!mounted)throw Error("Quiz did not mount after navigation settled");
  await c.evaluate(`(()=>{
    const original=window.SzakmesterQuizEngine;
    window.SzakmesterQuizEngine={...original,createSession(config){
      const bank=config.bank.slice().sort((a,b)=>(b.prompt.length+Math.max(...b.options.map(x=>x.length)))-(a.prompt.length+Math.max(...a.options.map(x=>x.length)))).slice(0,35);
      window.__quizInspectionBank=bank;
      const session=original.createSession({...config,bank});window.__quizInspectionSession=session;return session;
    }};
    document.querySelector('#jst-quiz-topic-practice button').click();
    document.querySelector('#jst-quiz-acknowledgement').click();
    if(document.querySelector('#jst-quiz-save-to-account').checked)throw Error('Account mode must remain off');
    document.querySelector('#jst-quiz-v1 .jst-quiz-button').click();
  })()`);
  await c.evaluate(`(async()=>{for(let i=0;i<40;i++){if(document.querySelector('.jst-quiz-question'))return true;await new Promise(r=>setTimeout(r,100));}throw Error('Question did not mount')})()`);
  await new Promise(r=>setTimeout(r,400));
  await c.evaluate(`window.__quizInspectionOriginal={prompt:document.querySelector('.jst-quiz-question').textContent,options:[...document.querySelectorAll('.jst-quiz-option')].map(e=>e.children[1].textContent)}`);
  const results=[];
  for(const size of [{width:320,height:740,mobile:true},{width:390,height:844,mobile:true},{width:1366,height:900,mobile:false}]){
   await c.send("Emulation.setDeviceMetricsOverride",{...size,deviceScaleFactor:1});
   await new Promise(r=>setTimeout(r,80));
   const result=await c.evaluate(`(()=>{
    const panel=document.querySelector('.jst-quiz-dialog');panel.scrollTop=0;
    const question=document.querySelector('.jst-quiz-question');
    const buttons=[...document.querySelectorAll('.jst-quiz-option')];
    let worst=null,worstBottom=-Infinity;
    for(const candidate of window.__quizInspectionBank){
     question.textContent=candidate.prompt;
     buttons.forEach((button,i)=>button.children[1].textContent=candidate.options[i]);
     const bottom=Math.max(...buttons.map(e=>e.getBoundingClientRect().bottom));
     if(bottom>worstBottom){worst=candidate;worstBottom=bottom;}
    }
    question.textContent=worst.prompt;
    buttons.forEach((button,i)=>button.children[1].textContent=worst.options[i]);
    const rows=[...document.querySelectorAll('.jst-quiz-option')].map(e=>{const r=e.getBoundingClientRect();return {text:e.innerText,top:r.top,bottom:r.bottom,left:r.left,right:r.right,font:getComputedStyle(e).fontSize,visible:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}});
    const head=document.querySelector('.jst-quiz-dialog-head').getBoundingClientRect();
    const timer=document.querySelector('.jst-quiz-timer').getBoundingClientRect();
    return {viewport:{width:innerWidth,height:innerHeight},testedCandidates:window.__quizInspectionBank.length,prompt:question.innerText,questionFont:getComputedStyle(question).fontSize,headerOverlaps:head.bottom>timer.top,caption:document.querySelector('.jst-quiz-visual-label').innerText,rows,count:window.__quizInspectionSession.snapshot().count,time:window.__quizInspectionSession.snapshot().remainingMs,accountSaved:document.querySelector('#jst-quiz-save-to-account').checked};
   })()`);
   results.push(result);
   const image=await c.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
   await fs.writeFile(`${out}/${target}-${size.width}.png`,Buffer.from(image.data,"base64"));
  }
  const feedback=await c.evaluate(`(()=>{
   document.querySelector('.jst-quiz-question').textContent=window.__quizInspectionOriginal.prompt;
   [...document.querySelectorAll('.jst-quiz-option')].forEach((e,i)=>e.children[1].textContent=window.__quizInspectionOriginal.options[i]);
   const snapshot=window.__quizInspectionSession.snapshot();
   const original=window.__quizInspectionBank.find(q=>q.id===snapshot.question.id);
   const wrong=[...document.querySelectorAll('.jst-quiz-option')].find(e=>e.children[1].textContent!==original.answer);
   wrong.click();return {text:document.querySelector('[data-quiz-feedback]').innerText,visible:!document.querySelector('[data-quiz-feedback]').hidden,red:!!document.querySelector('.jst-quiz-wrong-flash'),expected:original.answer};
  })()`);
  await c.evaluate(`document.querySelector('.jst-quiz-close').click()`);
  await fs.writeFile(`${out}/${target}-browser-evidence.json`,JSON.stringify({target,url,fixture:"Actual bank's longest practice questions; original engine, anonymous, no results stored",results,feedback},null,2));
  console.log(JSON.stringify({target,results:results.map(r=>({viewport:r.viewport,optionsVisible:r.rows.filter(x=>x.visible).length,bottom:Math.max(...r.rows.map(x=>x.bottom)),caption:r.caption,font:r.rows[0].font,count:r.count,saved:r.accountSaved})),feedback},null,2));
  if(results.some(r=>r.rows.some(x=>!x.visible)||r.headerOverlaps||r.caption==="Sematikus körábra"||r.count!==35||r.accountSaved)||!feedback.visible||!feedback.red)throw Error("Browser verification failed");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
