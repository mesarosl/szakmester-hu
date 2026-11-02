"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),port=19427;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const out="generated-artifacts/hu-performance"+(process.argv.includes("--after")?"/after":"");
const paths=["/","/#/szakmesterek","/szakmesterek/asztalos","/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","/munka-feladas.php","/mester-adatlap-feladas.php","/munkat-keresok","/kontakt","/arjegyzek","/tippek-trukkok","/premium-shop/index.php?type=sale","/premium-shop/index.php?type=rental","/registration.php?country=hu&role=master","/sos-mentoszolgalat.php"];
async function main(){
 await fs.mkdir(out,{recursive:true,mode:0o700});
 const timings=[];
 for(const p of paths){const start=Date.now();try{const r=await fetch("https://www.szakmester.hu"+p,{signal:AbortSignal.timeout(20000)});const first=Date.now()-start,b=await r.arrayBuffer();timings.push({path:p,status:r.status,firstByte:first,total:Date.now()-start,bytes:b.byteLength,final:r.url});}catch(e){timings.push({path:p,error:e.name,ms:Date.now()-start});}}
 await fs.writeFile(out+"/http.json",JSON.stringify(timings,null,2));console.log("HTTP",JSON.stringify(timings));
 const child=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage",`--remote-debugging-port=${port}`,`--user-data-dir=/tmp/hu-perf-${process.pid}`,"about:blank"],{stdio:"ignore"});let socket;
 try{
  let tab;for(let i=0;i<100;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==="page");if(tab)break;}catch{}await pause(100);}
  if(!tab)throw Error("Performance browser unavailable");
  socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.addEventListener("open",r,{once:true});socket.addEventListener("error",j,{once:true});});
  let id=0;const pending=new Map();
  const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,t=setTimeout(()=>reject(Error("CDP timeout")),25000);pending.set(n,{resolve,reject,t});socket.send(JSON.stringify({id:n,method,params}));});
  socket.addEventListener("message",e=>{const x=JSON.parse(e.data),p=pending.get(x.id);if(p){clearTimeout(p.t);pending.delete(x.id);x.error?p.reject(Error(x.error.message)):p.resolve(x.result);}});
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
  await call("Page.addScriptToEvaluateOnNewDocument",{source:`window.__perf={shifts:[],long:[],samples:[],errors:[]};new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__perf.shifts.push({t:e.startTime,v:e.value,nodes:e.sources?.map(s=>({node:s.node?.tagName,cls:String(s.node?.className||"").slice(0,110),before:s.previousRect.toJSON(),after:s.currentRect.toJSON()}))});})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>__perf.long.push({t:e.startTime,d:e.duration}))).observe({type:'longtask',buffered:true});addEventListener('error',e=>{if(e.message)__perf.errors.push({m:e.message,f:e.filename,l:e.lineno});});let last='',n=0;let timer=setInterval(()=>{let main=document.querySelector('main'),h=main?.querySelector('h1'),s=JSON.stringify({url:location.pathname+location.hash,main:main?.className,top:Math.round(main?.getBoundingClientRect().top||0),height:Math.round(main?.getBoundingClientRect().height||0),header:Math.round(document.querySelector('header')?.getBoundingClientRect().height||0),h:h?.textContent?.slice(0,80)});if(s!==last){__perf.samples.push({t:performance.now(),...JSON.parse(s)});last=s;}if(++n>120)clearInterval(timer);},100);`});
  const pages=[];
  for(const p of ["/#/szakmesterek","/szakmesterek/asztalos","/munka-feladas.php","/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"]){
   await call("Page.navigate",{url:"https://www.szakmester.hu"+p});await pause(12500);
   const r=await call("Runtime.evaluate",{expression:`(()=>{const n=performance.getEntriesByType('navigation')[0];return{url:location.href,nav:n?.toJSON(),paints:performance.getEntriesByType('paint').map(x=>({name:x.name,t:x.startTime})),...__perf,resources:performance.getEntriesByType('resource').map(x=>({url:x.name,initiator:x.initiatorType,start:x.startTime,ms:x.duration,bytes:x.transferSize})).filter(x=>x.ms>400||x.bytes>150000||/font|shell|review|repair|onboarding/.test(x.url)).sort((a,b)=>b.ms-a.ms).slice(0,25)}})()`,returnByValue:true});
   const d=r.result?.value||{error:r.exceptionDetails};pages.push(d);console.log("BROWSER",JSON.stringify({path:p,paint:d.paints,cls:d.shifts?.reduce((n,x)=>n+x.v,0),maxTask:Math.max(0,...(d.long||[]).map(x=>x.d)),samples:d.samples,errors:d.errors}));
   await fs.writeFile(out+"/browser.json",JSON.stringify({at:new Date().toISOString(),pages},null,2));
  }
 }finally{socket?.close();child.kill("SIGTERM");}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
