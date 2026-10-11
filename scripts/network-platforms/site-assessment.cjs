/* Anonymous, read-only assessment. Does not submit forms or visit Italy. */
"use strict";
const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");
// scripts is an ESM package; evaluate the browser/UMD registry in a CJS shim.
const registry = { exports: {} };
require("node:vm").runInNewContext(require("node:fs").readFileSync(__dirname+"/registration-context.js","utf8"),
  {module:registry, URLSearchParams, globalThis:{}});
const { families, roles } = registry.exports;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const output = process.argv[2] || "/tmp/national-site-assessment.json";
const phase = process.env.ASSESSMENT_PHASE || "before";
async function main() {
  const profile = await fs.mkdtemp("/tmp/site-assessment-");
  const port = 9247;
  const browser = spawn("chromium", ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
    "--remote-debugging-port="+port, "--remote-allow-origins=*", "--user-data-dir="+profile, "about:blank"], {stdio:"ignore"});
  const results = [], sockets = [];
  try {
    for (let i=0;i<60;i++) { try { await fetch(`http://127.0.0.1:${port}/json`); break; } catch { await sleep(100); } }
    async function worker(queue) {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {method:"PUT"})).json();
      const socket = new WebSocket(target.webSocketDebuggerUrl); sockets.push(socket);
      await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
      let id=0; const pending=new Map(), failures=[], errors=[];
      socket.addEventListener("message", event => {
        const m=JSON.parse(event.data);
        if (pending.has(m.id)) { const p=pending.get(m.id);clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result); }
        if (m.method==="Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.text);
        if (m.method==="Network.responseReceived" && m.params.response.status>=400) {
          const r=m.params.response; failures.push({path:new URL(r.url).pathname,status:r.status});
        }
      });
      const call = (method,params={})=>new Promise((resolve,reject)=>{
        const current=++id,timer=setTimeout(()=>{pending.delete(current);reject(Error("Browser timeout: "+method));},18000);
        pending.set(current,{resolve,reject,timer});socket.send(JSON.stringify({id:current,method,params}));
      });
      await call("Page.enable"); await call("Runtime.enable"); await call("Network.enable");
      await call("Network.setBlockedURLs",{urls:["*mastrolavoro.it*"]});
      await call("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
      for (const row of queue) {
        failures.length=0; errors.length=0;
        try {
          await call("Page.navigate",{url:row.url});
           await sleep(Number(process.env.ASSESSMENT_WAIT_MS)|| (row.role ? 3400 : 6500));
          const inspection=await call("Runtime.evaluate",{returnByValue:true,expression:`(() => {
            const own=document.querySelector('[data-country-registration-page]');
            const forms=[...document.querySelectorAll('form')];
            const visible=n=>n.getBoundingClientRect().width>0 && getComputedStyle(n).visibility!=='hidden';
            const main=document.querySelector('main,.mb-main,[data-network-shell-main]')||own?.parentElement||document.querySelector('#root');
             return {title:document.title,lang:document.documentElement.lang,
               actualPathname:location.pathname,actualHash:location.hash.split('?')[0],
               registrationDependenciesComplete:!!window.CountryRegistrationIntegration,
              headings:[...document.querySelectorAll('h1')].filter(visible).map(n=>n.textContent.trim().slice(0,180)),
              registrationPage:!!own, registrationRole:own?.dataset.registrationRole||null,
              inputs:forms.reduce((n,f)=>n+f.querySelectorAll('input:not([type=hidden]),select,textarea').length,0),
              usableEmailInputs:[...document.querySelectorAll('input[type=email]')].filter(n=>visible(n)&&!n.matches(':disabled')).length,
              activeSubmitButtons:forms.flatMap(f=>[...f.querySelectorAll('button[type=submit],input[type=submit]')]).filter(n=>visible(n)&&!n.matches(':disabled')).length,
              disabledInputs:[...document.querySelectorAll('input,select,textarea')].filter(n=>n.matches(':disabled')).length,
              nativeHungarianGeography:[...document.querySelectorAll('option')].some(n=>/Bács-Kiskun|Győr-Moson|Hajdú-Bihar/.test(n.textContent)),
              hasFooter:!!document.querySelector('footer,.footer,.mb-footer,[data-network-shell-footer]'),
              overflow:document.documentElement.scrollWidth>innerWidth+2,
              mainText:(main?.innerText||'').slice(0,1000),
              navigation:[...document.querySelectorAll('header a[href],.header a[href],.mb-header a[href]')].map(a=>({text:a.textContent.trim(),href:a.href})).filter(a=>a.text),
              formActions:forms.map(f=>f.getAttribute('action')||'client-managed'),
              mainPresent:!!main};
          })()`});
          results.push({...row,...inspection.result.value, failures:[...failures], errors:[...errors]});
          console.log(JSON.stringify({market:row.market,kind:row.role||"home",registrationPage:inspection.result.value.registrationPage,headings:inspection.result.value.headings,errors:errors.length}));
        } catch(e) {results.push({...row,assessmentError:e.message});}
        await fs.writeFile(output,JSON.stringify({phase,checkedAt:new Date().toISOString(),scope:"12 countries, 6 domain families; Italy explicitly excluded",results},null,2));
      }
      await call("Page.close").catch(()=>{});
    }
    const queues=[[],[]]; let n=0;
    for(const [family,def] of Object.entries(families)) {
      for(const [market,prefix,locale,label] of def.markets) {
        const base=`https://www.${def.host}/`, definition=roles[locale]||roles.south;
        const pages=phase==="after" ? [] : [{family,market,locale,label,url:base+(prefix ? "#"+prefix : ""),role:null}];
        for(const [i,role] of ["master","worker","customer"].entries()) pages.push({family,market,locale,label,role,
          url:base+"#"+prefix+"/"+definition[0]+"/"+definition[i+1]});
         if(phase==="after")pages.push({family,market,locale,label,role:"worker",native:true,
           url:base+(prefix?prefix.replace(/^\//,"")+"/":"")+definition[0]+"/"+definition[2]+"/"});
        if(market==="rs") pages.push({family,market:"rs-cyr",locale:"sr-Cyrl",label:"Szerbia – cirill",role:"master",
          url:base+"?script=cyr#"+prefix+"/"+definition[0]+"/"+definition[1]});
        for(const row of pages) queues[n++%2].push(row);
      }
      if(phase==="before" && def.markets.length>1) queues[n++%2].push({family,market:family+"-hub",locale:"hub",label:def.host+" központi kezdőlap",role:null,url:`https://www.${def.host}/`});
    }
     if(process.env.ASSESSMENT_TARGETS) {
       queues[0]=[];queues[1]=[];
       JSON.parse(await fs.readFile(process.env.ASSESSMENT_TARGETS,"utf8")).forEach((row,index)=>queues[index%2].push(row));
     }
     await Promise.all(queues.map(worker));
    console.log(JSON.stringify({output,pages:results.length,phase}));
  } finally {
    sockets.forEach(s=>s.close()); browser.kill("SIGTERM");
    await fs.rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200}).catch(()=>{});
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
