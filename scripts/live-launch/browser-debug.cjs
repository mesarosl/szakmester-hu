"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),port=19419;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const child=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage",`--remote-debugging-port=${port}`,`--user-data-dir=/tmp/hu-functional-debug-${process.pid}`,"about:blank"],{stdio:"ignore"});let socket;
 try{
  let tab;for(let n=0;n<100;n++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==="page");if(tab)break;}catch{}await pause(100);}
  if(!tab)throw Error("Diagnostic browser unavailable");
  socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.addEventListener("open",r,{once:true});socket.addEventListener("error",j,{once:true});});
  let id=0;const pending=new Map(),network=[];
  const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,t=setTimeout(()=>reject(Error("CDP timeout")),20000);pending.set(n,{resolve,reject,t});socket.send(JSON.stringify({id:n,method,params}));});
  socket.addEventListener("message",e=>{const x=JSON.parse(e.data),p=pending.get(x.id);if(p){clearTimeout(p.t);pending.delete(x.id);x.error?p.reject(Error(x.error.message)):p.resolve(x.result);}else if(x.method==="Network.responseReceived"&&/hu-job-board|market-commerce|job-board-ui/.test(x.params.response.url))network.push({url:x.params.response.url,status:x.params.response.status});});
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");
  await call("Page.addScriptToEvaluateOnNewDocument",{source:"window.__functionalErrors=[];addEventListener('error',e=>{if(e.message)__functionalErrors.push({message:e.message,file:e.filename,line:e.lineno});});addEventListener('unhandledrejection',e=>__functionalErrors.push({message:String(e.reason?.stack||e.reason)}));"});
  const results=[];
  for(const pathname of process.argv.includes("--geometry")?["/munka-feladas.php","/#/szakmesterek"]:process.argv.includes("--cart-only")?["/premium-shop/index.php?type=rental"]:["/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","/premium-shop/index.php?type=rental"]){
   await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
   await call("Page.navigate",{url:"https://www.szakmester.hu"+pathname});await pause(9500);
   const r=await call("Runtime.evaluate",{expression:`(()=>{const n=document.querySelector('[data-hj-loading]'),cart=document.querySelector('.sm-commerce-cart-trigger'),s=document.querySelector('[data-hj-results]');return{url:location.href,jobModule:!!window.HuJobBoardUI,jobHost:!!n,loadingHidden:n?.hidden,emptyHidden:document.querySelector('[data-hj-empty]')?.hidden,mainClass:document.querySelector('main')?.className,filters:!!document.querySelector('#job-category'),selects:[...document.querySelectorAll('main select')].map(x=>({id:x.id,name:x.name,options:x.options.length,visible:!!x.getClientRects().length})),mapFilters:document.querySelectorAll('main .nmf-form').length,resultParent:s?.parentElement?.className,cart:cart?{position:getComputedStyle(cart).position,rect:cart.getBoundingClientRect().toJSON(),parent:cart.parentElement?.id}:null,errors:window.__functionalErrors};})()`,returnByValue:true});
   results.push(r.result?.value||{exception:r.exceptionDetails});console.log(JSON.stringify(results.at(-1)));
   if(process.argv.includes("--geometry"))for(const width of [390,765,1440]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:false});await pause(500);
    const geometry=await call("Runtime.evaluate",{expression:`(()=>{const m=document.querySelector('[data-hu-map-activity]'),h=document.querySelector('header'),i=document.querySelector('[class~="bg-[#f97316]"][class~="overflow-hidden"]');return{width:innerWidth,mapHeight:m?.getBoundingClientRect().height,mapMargin:m?[getComputedStyle(m).marginTop,getComputedStyle(m).marginBottom]:null,headerHeight:h?.getBoundingClientRect().height,infoHeight:i?.getBoundingClientRect().height,mainParent:document.querySelector('main')?.parentElement?.id,seo:document.querySelector('[data-hu-initial-category]')?.parentElement?.id}})()`,returnByValue:true});console.log("GEOMETRY",JSON.stringify(geometry.result?.value));
   }
   if(pathname.includes("premium-shop")){const shot=await call("Page.captureScreenshot",{format:"jpeg",quality:75});await fs.writeFile("generated-artifacts/hu-functional-audit/mobile-market-after.jpg",Buffer.from(shot.data,"base64"));}
  }
  await fs.writeFile("generated-artifacts/hu-functional-audit/browser-debug.json",JSON.stringify({at:new Date().toISOString(),results,network},null,2));
 }finally{socket?.close();child.kill("SIGTERM");}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
