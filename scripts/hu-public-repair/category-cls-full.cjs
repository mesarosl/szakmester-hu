"use strict";
// Full, resumable cold-load CLS measurement. Two isolated browser contexts;
// no user actions, account requests or writes to application data.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const OUT="generated-artifacts/szakmester-cls-repair";
const TIME=16000,PORT=19841;
async function main(){
  const source=(await fs.readFile("generated-artifacts/szakmester-category-full-audit/browser-vitals-final.jsonl","utf8")).trim().split("\n").map(JSON.parse);
  if(source.length!==776)throw Error("Expected full 776-row baseline");
  const file=OUT+"/full-after.jsonl",latest=new Map();
  for(const line of (await fs.readFile(file,"utf8").catch(()=>"")).trim().split("\n").filter(Boolean)){const r=JSON.parse(line);latest.set(r.href+"|"+r.viewport,r);}
  const profile=await fs.mkdtemp("/tmp/hu-full-cls-");
  const proc=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage",`--remote-debugging-port=${PORT}`,`--user-data-dir=${profile}`,"about:blank"],{stdio:"ignore"});
  let ws;const errors=[];
  try{
    let version;
    for(let i=0;i<80&&!version;i++){try{version=await(await fetch(`http://localhost:${PORT}/json/version`)).json();}catch{await wait(150);}}
    if(!version)throw Error("No measurement browser");
    ws=new WebSocket(version.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true});});
    let id=0;const pending=new Map();
    ws.addEventListener("message",e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);});
    const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error("CDP timeout "+method));},30000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});
    let writing=Promise.resolve();
    const store=row=>{writing=writing.then(async()=>{await fs.appendFile(file,JSON.stringify(row)+"\n");latest.set(row.href+"|"+row.viewport,row);
      const rows=[...latest.values()],summary={expected:776,captured:rows.length,passed:rows.filter(r=>r.success).length,goodCLS:rows.filter(r=>r.success&&r.cls<=.1).length,poorCLS:rows.filter(r=>r.success&&r.cls>.25).length,complete:rows.length===776&&rows.every(r=>r.success)};
      await fs.writeFile(OUT+"/full-after-summary.json",JSON.stringify(summary,null,2));
      console.log(JSON.stringify({...summary,viewport:row.viewport,href:row.href,cls:row.cls,success:row.success,failure:row.failure}));
    });return writing;};
    await Promise.all(["desktop","mobile"].map(async viewport=>{
      const context=await send("Target.createBrowserContext");
      const page=await send("Target.createTarget",{url:"about:blank",browserContextId:context.browserContextId});
      const attached=await send("Target.attachToTarget",{targetId:page.targetId,flatten:true});
      const call=(m,p={})=>send(m,p,attached.sessionId);
      const evaluate=async expression=>{const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
      await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
      await call("Emulation.setDeviceMetricsOverride",{width:viewport==="desktop"?1365:390,height:viewport==="desktop"?900:844,deviceScaleFactor:1,mobile:viewport==="mobile"});
      await call("Page.addScriptToEvaluateOnNewDocument",{source:`window.__clsFull={entries:[],lcp:null,errors:[]};new PerformanceObserver(l=>{for(const e of l.getEntries())__clsFull.entries.push({startTime:e.startTime,value:e.value,hadRecentInput:e.hadRecentInput})}).observe({type:"layout-shift",buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())__clsFull.lcp=e.startTime}).observe({type:"largest-contentful-paint",buffered:true});addEventListener("error",e=>{if(e.message)__clsFull.errors.push(e.message)});`});
      let consecutive=0;
      for(const baseline of source.filter(r=>r.viewport===viewport)){
        const key=baseline.href+"|"+viewport;if(latest.get(key)?.success)continue;
        const started=Date.now();let row={href:baseline.href,viewport,measuredAt:new Date().toISOString(),observationMinimumMs:TIME,baselineMeasuredAt:baseline.measuredAt};
        try{
          await call("Page.navigate",{url:baseline.href});await wait(TIME);
          const data=await evaluate(`(()=>{const n=performance.getEntriesByType("navigation")[0];const conf=JSON.parse(document.getElementById("hu-category-public-data")?.textContent||"{}");return {...__clsFull,url:location.href,h1:[...document.querySelectorAll("h1")].map(n=>n.innerText.trim()),canonical:document.querySelector('link[rel="canonical"]')?.href,title:document.title,observationMs:performance.now(),ttfb:n?n.responseStart-n.requestStart:null,httpStatus:n?.responseStatus,initialPath:conf.initial?.path,initialCategoryCount:conf.initial?.categories?.length,bannerPending:document.documentElement.hasAttribute("data-hu-category-banner-pending"),bannerCount:document.querySelectorAll('aside[data-banner-studio-live][data-slot-number="1"]').length,overflow:document.documentElement.scrollWidth>innerWidth+2}})()`);
          let cls=0,current=0,first=0,last=-Infinity;
          for(const e of data.entries.filter(e=>!e.hadRecentInput).sort((a,b)=>a.startTime-b.startTime)){if(e.startTime-last>=1000||e.startTime-first>=5000){first=e.startTime;current=0;}current+=e.value;last=e.startTime;cls=Math.max(cls,current);}
          const pathname=new URL(baseline.href).pathname;
          row={...row,...data,cls,clsMethod:"max-session-window",success:data.httpStatus===200&&new URL(data.url).pathname===pathname&&data.initialPath===pathname&&data.initialCategoryCount===194&&data.h1.length===1&&data.h1[0]===baseline.data.h1[0]&&data.canonical===baseline.href&&!data.bannerPending&&data.errors.length===0,durationMs:Date.now()-started};
          if(!row.success)row.failure="HTTP, public bootstrap, heading, canonical, pending layout or JavaScript validation failed";
          consecutive=0;
        }catch(e){row={...row,success:false,failure:e.message,durationMs:Date.now()-started};consecutive++;errors.push(e.message);}
        await store(row);
        if(consecutive>=2)throw Error("Stopping after two browser failures; retained rows can be resumed");
      }
      await send("Target.disposeBrowserContext",{browserContextId:context.browserContextId});
    }));
    await writing;
    const rows=[...latest.values()];if(rows.length!==776||rows.some(r=>!r.success))throw Error("Full measurement has missing or failed rows");
  }finally{ws?.close();proc.kill("SIGTERM");await wait(800);await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
