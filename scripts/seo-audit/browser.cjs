"use strict";
// Public navigation only. Every outgoing non-GET/HEAD/OPTIONS request is aborted.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const out="generated-artifacts/hu-seo-ai-audit",origin="https://www.szakmester.hu",port=19378;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const pages=[
 ["home","/"],["category","/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/asztalos-beepitett-butor"],
 ["masters","/szakmesterek/asztalos"],["jobs","/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"],
 ["workers","/munkat-keresok"],["contact","/kontakt"],["pricing","/arjegyzek"],["mobile-home","/"],
];
const snapshot=`(()=>{
 const visible=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>1&&r.height>1&&s.visibility!=="hidden"&&s.display!=="none";};
 const meta=name=>document.head.querySelector('meta[name="'+name+'"],meta[property="'+name+'"]')?.content||"";
 const text=document.body.innerText,main=document.querySelector("main")||document.body;
 const schemas=[...document.head.querySelectorAll('script[type="application/ld+json"]')].map(n=>{try{const s=JSON.parse(n.textContent);return {type:s["@type"]||"graph",invalid:false};}catch{return {invalid:true};}});
 return {url:location.href,title:document.title,description:meta("description"),ogDescription:meta("og:description"),
 canonical:document.head.querySelector('link[rel="canonical"]')?.href,robots:meta("robots"),
 viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,
 domH1:[...document.querySelectorAll("h1")].map(n=>n.textContent.trim()).filter(Boolean),
 visibleH1:[...document.querySelectorAll("h1")].filter(visible).map(n=>n.textContent.trim()).filter(Boolean),
 headings:[...main.querySelectorAll("h1,h2,h3")].filter(visible).map(n=>n.textContent.trim()).filter(Boolean).slice(0,16),
 textExcerpt:text.slice(0,11000),textLength:text.length,
 visibleAlerts:[...document.querySelectorAll('[role="alert"],.text-destructive,[data-error]')].filter(visible).map(n=>n.innerText.trim()).filter(Boolean).slice(0,10),
 categoryButtons:document.querySelectorAll("button[data-category]").length,schemas,
 errors:(window.__readonlySeoErrors||[]).slice(0,12),
 brokenVisibleImages:[...document.images].filter(n=>visible(n)&&n.complete&&!n.naturalWidth).map(n=>({src:n.currentSrc||n.src,alt:n.alt})).slice(0,12),
 footerPresent:!!document.querySelector("footer")
 };
})()`;
async function main(){
 await fs.mkdir(out,{recursive:true});
 const child=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage",`--remote-debugging-port=${port}`,`--user-data-dir=/tmp/hu-readonly-seo-${process.pid}`,"about:blank"],{stdio:"ignore"});
 let socket;const report={mode:"READ_ONLY_BROWSER_NO_SUBMISSIONS",pages:[],blockedWrites:[],limitations:["Eight public page/viewport samples only; no forms, authentication or account operations.","POST/PUT/PATCH/DELETE requests, including analytics, were blocked by this auditor, not by the live site."]};
 try{
  let tab;for(let i=0;i<80;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==="page");if(tab)break;}catch{}await pause(100);}
  if(!tab)throw Error("Audit Chromium did not start");
  socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  let id=0;const pending=new Map(),badResources=[],requests=new Map(),blockedIds=new Set();
  const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error("CDP timeout: "+method));},18000);pending.set(n,{resolve,reject,timer});socket.send(JSON.stringify({id:n,method,params}));});
  socket.addEventListener("message",event=>{
   const x=JSON.parse(event.data),p=pending.get(x.id);
   if(p){pending.delete(x.id);clearTimeout(p.timer);x.error?p.reject(Error(x.error.message)):p.resolve(x.result);return;}
   if(x.method==="Fetch.requestPaused"){
    const r=x.params;
    if(!["GET","HEAD","OPTIONS"].includes(r.request.method)){
     blockedIds.add(r.networkId);report.blockedWrites.push({method:r.request.method,url:r.request.url.split("?")[0]});
     call("Fetch.failRequest",{requestId:r.requestId,errorReason:"Aborted"}).catch(()=>{});
    }else call("Fetch.continueRequest",{requestId:r.requestId}).catch(()=>{});
   }
   if(x.method==="Network.requestWillBeSent")requests.set(x.params.requestId,x.params.request.url);
   if(x.method==="Network.responseReceived"){
    const r=x.params.response;if(r.url.startsWith(origin)&&r.status>=400)badResources.push({url:r.url,status:r.status});
   }
   if(x.method==="Network.loadingFailed"&&!blockedIds.has(x.params.requestId)){
    const url=requests.get(x.params.requestId)||"";if(url.startsWith(origin)&&!x.params.canceled)badResources.push({url,error:x.params.errorText});
   }
  });
  const evaluate=async expression=>{const r=await call("Runtime.evaluate",{expression,returnByValue:true});if(r.exceptionDetails)throw Error("Evaluation exception");return r.result?.value;};
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Fetch.enable",{patterns:[{urlPattern:"*",requestStage:"Request"}]});
  await call("Page.addScriptToEvaluateOnNewDocument",{source:`window.__readonlySeoErrors=[];addEventListener('error',e=>{if(e.message)window.__readonlySeoErrors.push(String(e.message));});addEventListener('unhandledrejection',e=>window.__readonlySeoErrors.push(String(e.reason?.message||e.reason||'').slice(0,250)));`});
  for(const [name,path]of pages){
   badResources.length=0;requests.clear();blockedIds.clear();
   await call("Emulation.setDeviceMetricsOverride",{width:name==="mobile-home"?390:1440,height:1000,deviceScaleFactor:1,mobile:name==="mobile-home"});
   try{
    await call("Page.navigate",{url:origin+path});await pause(3500);
    let data=await evaluate(snapshot);
    for(let i=0;i<4&&(data?.textLength<1500||!data?.domH1?.length);i++){await pause(1500);data=await evaluate(snapshot);}
    if(!data)throw Error("No rendered snapshot");
    data.name=name;data.requestedPath=path;data.failedOwnResources=[...badResources];report.pages.push(data);
    if(["home","category","mobile-home"].includes(name)){
     const image=await call("Page.captureScreenshot",{format:"jpeg",quality:65});await fs.writeFile(`${out}/${name}.jpg`,Buffer.from(image.data,"base64"));
    }
    console.log(JSON.stringify({name,title:data.title,h1:data.domH1.length,alerts:data.visibleAlerts.length,errors:data.errors.length,failedResources:data.failedOwnResources.length,width:data.viewport,scrollWidth:data.scrollWidth}));
   }catch(error){report.pages.push({name,path,error:error.message});console.log(name+": "+error.message);}
   await fs.writeFile(out+"/browser.json",JSON.stringify(report,null,2));
  }
 }finally{socket?.close();child.kill();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
