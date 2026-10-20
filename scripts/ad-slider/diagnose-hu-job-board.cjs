"use strict";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let tabs;
 for(let i=0;i<40;i++){try{tabs=await(await fetch("http://127.0.0.1:9787/json/list")).json();break;}catch{await wait(500);}}
 if(!tabs)throw Error("Inspection browser not ready");
 const tab=tabs.find(t=>t.type==="page"),socket=new WebSocket(tab.webSocketDebuggerUrl),pending=new Map(),scripts=new Map();
 await new Promise((r,j)=>{socket.addEventListener("open",r,{once:true});socket.addEventListener("error",j,{once:true});});
 let seq=0;
 const send=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error("Timeout "+method));},18000);
  pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));
 });
 socket.addEventListener("message",e=>{
  const m=JSON.parse(e.data);
  if(m.id){const p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}return;}
  if(m.method==="Debugger.scriptParsed")scripts.set(m.params.scriptId,m.params.url);
  if(m.method==="Runtime.exceptionThrown")console.log("EXCEPTION",JSON.stringify(m.params.exceptionDetails).slice(0,3500));
  if(m.method==="Debugger.paused"){
   console.log("STACK",m.params.reason,m.params.callFrames.slice(0,9).map(f=>({fn:f.functionName,url:scripts.get(f.location.scriptId),line:f.location.lineNumber+1})));
   if(m.params.reason==="exception")void send("Debugger.resume").catch(()=>{});
  }
 });
 try{
  await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Debugger.enable");
  await send("Debugger.setPauseOnExceptions",{state:"uncaught"});
  await send("Network.setBlockedURLs",{urls:["*.mp4","*.webm"]});
  await send("Page.addScriptToEvaluateOnNewDocument",{source:'window.__huJobErrors=[];addEventListener("error",e=>window.__huJobErrors.push(e.message));addEventListener("unhandledrejection",e=>window.__huJobErrors.push(String(e.reason?.message||e.reason)));'});
  const preview=process.argv.includes("--preview");
  await send("Page.navigate",{url:preview
   ?"http://127.0.0.1/szakmester/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"
   :"https://www.szakmester.hu/?job-crash-inspection=1#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"});
  await wait(10000);
  for(const field of ["category","county","order"]){
   const r=await send("Runtime.evaluate",{expression:`(()=>{const s=document.getElementById("job-${field}");if(!s)return "missing";const o=[...s.options].find(o=>o.value&&!o.disabled);if(!o)return "no-option";s.value=o.value;s.dispatchEvent(new Event("change",{bubbles:true}));return s.value})()`,returnByValue:true});
   console.log("FILTER",field,r.result?.value);
   await wait(2000);
  }
  await send("Runtime.evaluate",{expression:'document.querySelector(\'[data-testid="button-reset-filters"]\')?.click();window.dispatchEvent(new Event("focus"));'});
  await wait(10000);
  await send("Debugger.pause");
  await wait(500);
  await send("Debugger.resume");
  const r=await send("Runtime.evaluate",{expression:'JSON.stringify({url:location.href,errors:window.__huJobErrors,ad:!!document.querySelector("#hirdetes-1"),adjacent:document.querySelector("#hirdetes-1")?.nextElementSibling===document.querySelector(".job-search__hero"),fields:document.querySelectorAll("#job-category,#job-county,#job-city").length,mapFields:document.querySelectorAll(".nmf-form select").length,overlay:document.querySelectorAll("vite-error-overlay").length,timing:performance.getEntriesByType("navigation").map(n=>({dom:n.domContentLoadedEventEnd,load:n.loadEventEnd})),text:document.body.innerText.slice(-300)})',returnByValue:true});
  console.log("DOM",r.result?.value);
 }finally{socket.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
