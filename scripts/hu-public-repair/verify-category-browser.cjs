"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises"),assert=require("node:assert/strict");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const browserProcess=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=19372","--user-data-dir=/tmp/hu-category-release-check","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;
  for(let i=0;i<60;i++){try{version=await(await fetch("http://127.0.0.1:19372/json/version")).json();break;}catch{await sleep(100);}}
  socket=new WebSocket(version.webSocketDebuggerUrl);await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let id=0;const jobs=new Map(),errors=[],responses=[];
  socket.addEventListener("message",event=>{const x=JSON.parse(event.data);if(jobs.has(x.id)){jobs.get(x.id)(x.result);jobs.delete(x.id);}if(x.method==="Runtime.exceptionThrown")errors.push(x.params.exceptionDetails.exception?.description||x.params.exceptionDetails.text);if(x.method==="Network.responseReceived"&&/categor/.test(x.params.response.url))responses.push({url:x.params.response.url,status:x.params.response.status});});
  const call=(method,params={},sessionId)=>new Promise(resolve=>{const n=++id;jobs.set(n,resolve);socket.send(JSON.stringify({id:n,method,params,...sessionId?{sessionId}:{}}));});
  const target=await call("Target.createTarget",{url:"about:blank"}),session=await call("Target.attachToTarget",{targetId:target.targetId,flatten:true});
  const c=(method,params)=>call(method,params,session.sessionId);
  await c("Page.enable");await c("Runtime.enable");await c("Network.enable");
  const base="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai",report=[];
  for(const suffix of process.argv.includes("--index-only")?[""]:process.argv.includes("--finish")?["/acs-teto-gerenda-fa-faszerkezet-javit-tetofedo"]:["","/acs-teto-gerenda-fa-faszerkezet-javit-tetofedo"]){
   await c("Page.navigate",{url:"https://www.szakmester.hu"+base+suffix});await sleep(7000);
   if(!suffix)for(let wait=0;wait<15;wait++){
    const ready=await c("Runtime.evaluate",{returnByValue:true,expression:"document.querySelectorAll('img[data-szakmaikon]').length>=194"});
    if(ready.result?.value)break;
    await sleep(2000);
   }
   const evaluated=await c("Runtime.evaluate",{returnByValue:true,expression:`(()=>{const icons=[...document.querySelectorAll('img[data-szakmaikon]')],main=document.querySelector('main');return {url:location.href,title:document.title,canonical:document.querySelector('link[rel="canonical"]')?.href,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent.trim()),namedIconCount:icons.length,uniqueIcons:new Set(icons.map(x=>x.dataset.szakmaikon)).size,brokenIcons:icons.filter(x=>x.complete&&x.naturalWidth===0).map(x=>x.src),unnamedCategoryIcons:[...document.images].filter(x=>/icons\\/categories|category-extension\\/catalogue/.test(x.src)).length,text:main?.innerText.slice(0,1800),bodyTextLength:document.body.innerText.length,cleanLinks:[...document.querySelectorAll('a[href]')].filter(x=>x.href.includes(${JSON.stringify(base)})&&!x.href.includes('#')).length};})()`});
   const page=evaluated.result?.value;assert.ok(page,"Browser evaluation failed");report.push(page);
   assert.ok(!page.url.includes("#"),"Category document redirected to a hash URL");
   assert.ok(page.h1.length,"Category heading missing");
   assert.equal(page.brokenIcons.length,0,"Broken named SVG icons");
   assert.equal(page.unnamedCategoryIcons,0,"Numeric/sprite filenames remain in category images");
   console.log(JSON.stringify(page));
   if(!suffix)assert.equal(page.uniqueIcons,194,"The active category list did not finish loading");
   if(suffix)assert.ok(page.title.includes("Ács"),"Human-readable category title lost after hydration");
  }
  if(process.argv.includes("--index-only")){await fs.writeFile("generated-artifacts/hu-category-icons-seo/index-browser-verification.json",JSON.stringify({pages:report,exceptions:errors},null,2));return;}
  await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await c("Page.navigate",{url:"https://www.szakmester.hu"+base});await sleep(5000);
  for(let wait=0;wait<18;wait++){
   const ready=await c("Runtime.evaluate",{returnByValue:true,expression:"document.querySelectorAll('img[data-szakmaikon]').length===194"});
   if(ready.result?.value)break;await sleep(2000);
  }
  const mobile=await c("Runtime.evaluate",{returnByValue:true,expression:`({width:innerWidth,documentWidth:document.documentElement.scrollWidth,url:location.href,icons:document.querySelectorAll('img[data-szakmaikon]').length})`});
  report.push({mobile:mobile.result?.value});
  assert.equal(mobile.result?.value?.icons,194,"Mobile category icons missing");
  assert.equal(mobile.result?.value?.documentWidth,mobile.result?.value?.width,"Horizontal mobile overflow");
  await c("Runtime.evaluate",{expression:"document.querySelector('h1')?.scrollIntoView()"});
  const picture=await c("Page.captureScreenshot",{format:"jpeg",quality:75});
  await fs.writeFile("generated-artifacts/hu-category-icons-seo/live-mobile-category-icons.jpg",Buffer.from(picture.data,"base64"));
  await fs.writeFile("generated-artifacts/hu-category-icons-seo/browser-verification.json",JSON.stringify({pages:report,exceptions:errors},null,2));
  console.log(JSON.stringify({pages:report.map(({text,...p})=>p),exceptions:errors},null,2));
  assert.equal(errors.length,0,"Unexpected browser JavaScript errors");
 }finally{socket?.close();browserProcess.kill();}
}
main().catch(error=>{console.error("Browser verification failed:",error.message);process.exitCode=1;});
