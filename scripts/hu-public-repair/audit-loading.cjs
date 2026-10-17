"use strict";
const fs = require("node:fs/promises");
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const target = (await (await fetch("http://127.0.0.1:9229/json")).json()).find(t => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r, {once:true}));
  let id = 0; const pending = new Map(), failures = [], errors = [], requests = new Map();
  ws.addEventListener("message", e => {
    const m = JSON.parse(e.data);
    if(m.method==="Network.requestWillBeSent")requests.set(m.params.requestId,m.params.request.url);
    if(m.method==="Network.loadingFinished"||m.method==="Network.loadingFailed")requests.delete(m.params.requestId);
    if (m.method === "Network.responseReceived" && m.params.response.status >= 400) failures.push({url:m.params.response.url,status:m.params.response.status});
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails);
    if (pending.has(m.id)) {const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}
  });
  const call = (method,params={}) => new Promise((resolve,reject) => {const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");
  await call("Network.setCacheDisabled",{cacheDisabled:true});
  const urls = process.argv.slice(2);
  const results=[];
  await fs.mkdir("generated-artifacts/szakmester-audit-20261017",{recursive:true});
  for(const url of urls.length ? urls : ["https://www.szakmester.hu/","https://www.szakmester.hu/szakemberek-mesterek-szakik-specialistak"]) {
    failures.length=0;errors.length=0;requests.clear();
    await call("Page.navigate",{url:"about:blank"});await sleep(150);
    await call("Page.navigate",{url});await sleep(11000);
    const r=await call("Runtime.evaluate",{returnByValue:true,expression:`({
      url:location.href,title:document.title,text:document.body.innerText,
      cards:document.querySelectorAll(".hu-master-card").length,
      links:[...document.querySelectorAll("header a[href],nav a[href]")].map(a=>({text:a.textContent,href:a.href})),
      h1:[...document.querySelectorAll("h1")].map(n=>n.textContent),
      description:document.querySelector('meta[name=description]')?.content,
      canonical:document.querySelector('link[rel=canonical]')?.href,
      overflow:document.documentElement.scrollWidth>innerWidth+2,
      forms:[...document.forms].map(f=>({action:f.getAttribute("action"),inputs:f.querySelectorAll("input,select,textarea").length,
        disabled:f.querySelectorAll("input:disabled,select:disabled,button:disabled").length})),
      footer:[...document.querySelectorAll("footer")].map(f=>({text:f.innerText,y:f.getBoundingClientRect().y,height:f.getBoundingClientRect().height})),
      documentHeight:document.documentElement.scrollHeight,
      flags:[...document.images].filter(i=>/flag|zaszl/i.test(i.src+" "+i.alt+" "+i.className)).map(i=>({src:i.src,alt:i.alt,loaded:i.complete&&i.naturalWidth>0,loading:i.loading,
        y:i.getBoundingClientRect().y,inHeader:!!i.closest("header"),inFooter:!!i.closest("footer")})),
      contentLinks:[...document.querySelectorAll("main a[href],footer a[href]")].map(a=>({text:a.textContent.trim(),href:a.href})).slice(0,200),
      selects:[...document.querySelectorAll("select")].map(s=>({name:s.name,count:s.options.length})),
      scripts:[...document.scripts].map(s=>s.src).filter(Boolean)
    })`});
    results.push({...r.result.value,failures:[...failures],errors:[...errors],pendingRequests:[...requests.values()]});
    const image=await call("Page.captureScreenshot",{format:"jpeg",quality:55});
    const screenshot="page-"+results.length+".jpg";
    await fs.writeFile("generated-artifacts/szakmester-audit-20261017/"+screenshot,Buffer.from(image.data,"base64"));
    results.at(-1).screenshot=screenshot;
    await fs.writeFile("generated-artifacts/szakmester-audit-20261017/pages.json",JSON.stringify(results,null,2));
    console.log(JSON.stringify({url:r.result.value.url,title:r.result.value.title,cards:r.result.value.cards,failures:[...failures],errors:errors.length}));
  }
  await fs.writeFile("/tmp/sm-loading-audit.json",JSON.stringify(results,null,2));
  ws.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
