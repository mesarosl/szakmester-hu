"use strict";
const fs=require("node:fs/promises"),sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const target=(await(await fetch("http://127.0.0.1:9229/json")).json()).find(t=>t.type==="page");
 const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener("open",r,{once:true}));
 let id=0;const pending=new Map(),failures=[],errors=[];
 ws.addEventListener("message",e=>{const m=JSON.parse(e.data);
  if(m.method==="Network.responseReceived"&&m.params.response.status>=400)failures.push({url:m.params.response.url,status:m.params.response.status});
  if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}
 });
 const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>(await call("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true})).result.value;
 await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
 const results=[];
 async function navigate(path,mobile=false){
  failures.length=0;errors.length=0;
  await call("Emulation.setDeviceMetricsOverride",{width:mobile?390:1440,height:900,deviceScaleFactor:1,mobile});
  await call("Page.navigate",{url:"https://www.szakmester.hu"+path});await sleep(8500);
  const data=await evaluate(`({url:location.href,ready:!!window.HuAuditFixes,body:document.body.innerText.slice(0,160),cards:document.querySelectorAll('.hu-master-card').length,login:[...document.querySelectorAll('header a')].filter(a=>a.textContent.trim()==='Belépés').map(a=>a.href),mobile:[...document.querySelectorAll('[data-hu-mobile-account-access] a')].map(a=>({text:a.textContent,visible:a.getBoundingClientRect().height>0})),clips:[...document.querySelectorAll('.master-finder-slider__trade')].map(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right}}),catalogText:[...document.querySelectorAll('p')].filter(p=>/194 szakmakategória/.test(p.textContent)).length,videoLinks:document.querySelectorAll('[data-hu-video-external]').length})`);
  data.errors=[...errors];data.failures=[...failures];results.push(data);
  console.log("RESULT",JSON.stringify(data));
  const shot=await call("Page.captureScreenshot",{format:"jpeg",quality:65});
  await fs.writeFile("generated-artifacts/hu-audit-fixes/verified-"+results.length+".jpg",Buffer.from(shot.data,"base64"));
 }
 await navigate("/premium-shop/index.php");
 await navigate("/sos-mentoszolgalat.php");
 await navigate("/master/dashboard.php");
 await navigate("/szakember-kategoria-mester-kategoriak-mestersegek-leirasai",true);
 await navigate("/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester");
 const before=await evaluate("document.querySelectorAll('.hu-master-card').length");
 const clicked=await evaluate("(()=>{const b=document.querySelector('.hu-public-results__more');if(!b)return false;b.click();return true})()");
 await sleep(300);
 const after=await evaluate("document.querySelectorAll('.hu-master-card').length");
 results.push({test:"incremental cards",before,clicked,after,passed:before===24&&after===48});console.log("PAGINATION",results.at(-1));
 await navigate("/registration.php?country=hu&role=master&mode=login",true);
 results.push({test:"native login form",result:await evaluate("({form:!!document.querySelector('#registration-form'),emailDisabled:document.querySelector('input[name=email]')?.disabled,passwordDisabled:document.querySelector('input[name=password]')?.disabled,button:document.querySelector('#registration-submit')?.textContent})")});
 await fs.writeFile("generated-artifacts/hu-audit-fixes/verification.json",JSON.stringify(results,null,2));ws.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
