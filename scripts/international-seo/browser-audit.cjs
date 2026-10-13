"use strict";
// Read-only rendered-head verification. No account/admin interactions.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{spawn}=require("node:child_process"),{build}=require("./model.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const model=build(JSON.parse(await fs.readFile("generated-artifacts/international-seo/baseline.json")));
 const profile=await fs.mkdtemp("/tmp/international-seo-browser-");
 const browser=spawn("/repl/tools/bin/chromium",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9252","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let socket;const pending=new Map();let id=0;
 try{
  let page;for(let i=0;i<60&&!page;i++){try{page=(await(await fetch("http://127.0.0.1:9252/json")).json()).find(x=>x.type==="page");}catch{}if(!page)await pause(200);}
  if(!page)throw Error("SEO_BROWSER_NOT_READY");
  socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
  socket.onmessage=e=>{const a=JSON.parse(e.data),p=pending.get(a.id);if(p){pending.delete(a.id);clearTimeout(p.timer);a.error?p.reject(Error(a.error.message)):p.resolve(a.result);}};
  const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error("SEO_CDP_TIMEOUT"));},30000);pending.set(n,{resolve,reject,timer});socket.send(JSON.stringify({id:n,method,params}));});
  await call("Page.enable");const results=[];
  for(const row of model.rows.filter(r=>r.family==="tips")){
   const expected="https://www."+row.domain+row.path;
   await call("Page.navigate",{url:expected});await pause(3500);
   const r=await call("Runtime.evaluate",{returnByValue:true,expression:`JSON.stringify({url:location.href,title:document.title,canonical:[...document.head.querySelectorAll('link[rel="canonical"]')].map(n=>n.href),alternates:[...document.head.querySelectorAll('link[rel="alternate"][hreflang]')].map(n=>({language:n.hreflang,url:n.href})),installed:!!window.__internationalSeoInstalled,main:!!document.querySelector("main")})`});
   const data=JSON.parse(r.result.value);data.country=row.country;results.push(data);
   console.log("RENDERED SEO",row.country,row.language,data.canonical.length,data.alternates.length,data.installed);
   assert(data.installed,expected+" runtime not installed");assert.equal(data.canonical.length,1,expected);
   assert.equal(data.canonical[0],expected,expected);
   assert.equal(data.alternates.length,13,expected);
   for(const a of row.alternates)assert(data.alternates.some(x=>x.language===a.language&&x.url===a.url),expected+" "+a.language);
   assert(data.title.includes(row.name),expected+" localized title");
  }
  // A same-document country/page change must not retain the previous cluster.
  const m=model.rows.find(r=>r.country==="hu"&&r.family==="categories");
  await call("Page.navigate",{url:"https://www.szakmester.hu/#"+m.path});await pause(2500);
  const c=await call("Runtime.evaluate",{returnByValue:true,expression:`JSON.stringify({canonical:document.querySelector('link[rel="canonical"]')?.href,links:[...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(n=>n.href)})`});
  const changed=JSON.parse(c.result.value);
  assert.equal(changed.canonical,"https://www.szakmester.hu"+m.path);
  assert(changed.links.includes("https://www.werkbijons.eu/categorieen/"));
  await fs.writeFile("generated-artifacts/international-seo/browser-audit.json",JSON.stringify(results,null,2));
  console.log("RENDERED SEO PASS",results.length,"localized pages and hash navigation");
 }finally{socket?.close();browser.kill();await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
}
main().catch(e=>{console.error("SEO_BROWSER_AUDIT_FAILED",e.message);process.exitCode=1});
