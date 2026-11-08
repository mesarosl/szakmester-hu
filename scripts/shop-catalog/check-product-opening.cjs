"use strict";
const {spawn}=require("node:child_process");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const proc=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=19379","--user-data-dir=/tmp/shop-opening-browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;
  for(let i=0;i<60;i++){try{version=await(await fetch("http://127.0.0.1:19379/json/version")).json();break;}catch{await sleep(100);}}
  socket=new WebSocket(version.webSocketDebuggerUrl);await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let id=0;const jobs=new Map();
  socket.addEventListener("message",e=>{const x=JSON.parse(e.data);if(jobs.has(x.id)){jobs.get(x.id)(x.result);jobs.delete(x.id);}if(x.method==="Runtime.exceptionThrown")console.log("Browser exception",x.params.exceptionDetails.exception?.description||x.params.exceptionDetails.text);});
  const call=(method,params={},sessionId)=>new Promise(resolve=>{const n=++id;jobs.set(n,resolve);socket.send(JSON.stringify({id:n,method,params,...sessionId?{sessionId}:{}}));});
  const target=await call("Target.createTarget",{url:"about:blank"}),session=await call("Target.attachToTarget",{targetId:target.targetId,flatten:true});
  const c=(method,params)=>call(method,params,session.sessionId);
  const evaluate=async expression=>(await c("Runtime.evaluate",{expression,returnByValue:true})).result?.value;
  await c("Page.enable");await c("Runtime.enable");
  const base=process.argv.includes("--preview")?"https://"+process.env.REPLIT_DEV_DOMAIN+"/szakmester":"https://www.szakmester.hu";
  await c("Page.navigate",{url:base+"/premium-shop/index.php"});await sleep(6000);
  console.log(JSON.stringify(await evaluate(`({url:location.href,products:document.querySelectorAll(".market-product-card").length,shortcuts:document.querySelectorAll(".market-shortcut").length,utilityNav:!!document.querySelector(".market-site-tools"),slides:document.querySelectorAll("[data-market-slide]").length})`)));
  const before=await evaluate(`(()=>{const slider=document.querySelector("[data-market-slider]");slider.querySelector("[data-market-pause]").click();return [...slider.querySelectorAll("[data-market-image]")].map(i=>i.src)})()`);
  await evaluate(`document.querySelector("[data-market-next]").click()`);
  for(let wait=0;wait<30;wait++){
    await sleep(200);
    if(await evaluate(`[...document.querySelectorAll("[data-market-image]")].every(i=>new URL(i.getAttribute("src"),location.href).pathname===new URL(i.dataset.frameTwo,location.href).pathname)`))break;
  }
  const paired=await evaluate(`({labels:[...document.querySelectorAll(".market-intro-panel-label")].map(e=>e.textContent),images:[...document.querySelectorAll("[data-market-image]")].map(i=>i.src),panels:[...document.querySelectorAll(".market-intro-panel")].map(e=>({href:e.href,x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,height:e.getBoundingClientRect().height}))})`);
  require("node:assert/strict").deepEqual(paired.labels,["Webshop","Bérlések"]);
  require("node:assert/strict").notDeepEqual(paired.images,before);
  require("node:assert/strict").equal(paired.panels[0].y,paired.panels[1].y);
  console.log("Paired images switch, labels stay fixed",paired);
  await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  const mobile=await evaluate(`({width:innerWidth,documentWidth:document.documentElement.scrollWidth,panels:[...document.querySelectorAll(".market-intro-panel")].map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,right:e.getBoundingClientRect().right,height:e.getBoundingClientRect().height})),rows:[...document.querySelectorAll(".market-shortcuts-row")].map(e=>({width:e.clientWidth,scrollable:e.scrollWidth>e.clientWidth}))})`);
  require("node:assert/strict").equal(mobile.width,mobile.documentWidth);
  require("node:assert/strict").equal(mobile.panels[0].y,mobile.panels[1].y);
  require("node:assert/strict").ok(mobile.panels.every(p=>p.x>=0&&p.right<=mobile.width&&p.height<=180));
  console.log("Mobile side-by-side panels",mobile);
  const point=await evaluate(`(()=>{const a=document.querySelector(".market-product-card .sm-card-description");a.scrollIntoView({block:"center"});const r=a.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,top:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,400)}})()`);
  console.log("Click target",point);
  await c("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",clickCount:1});
  await c("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",clickCount:1});await sleep(4000);
  console.log("After click",await evaluate(`({url:location.href,title:document.title,detail:!!document.querySelector("#market-product-detail"),text:document.body.innerText.slice(0,200)})`));
  const selection=await evaluate(`(()=>{document.querySelector('button[data-color="Narancssárga"]')?.click();document.querySelector('button[data-size="XL"]')?.click();const option=document.querySelector("[data-detail-variant]")?.selectedOptions[0];return {detail:!!document.querySelector("#market-product-detail"),description:document.querySelector(".market-product-description")?.textContent,colors:[...document.querySelectorAll("[data-color-choices] button")].map(b=>b.textContent),sizes:[...document.querySelectorAll("[data-size-choices] button")].map(b=>b.textContent),color:option?.dataset.color,size:option?.dataset.size}})()`);
  require("node:assert/strict").ok(selection.detail&&selection.description.length>200);
  require("node:assert/strict").equal(selection.color,"Narancssárga");
  require("node:assert/strict").equal(selection.size,"XL");
  console.log("PASS: description-area click opens full detail; color and size select a real variant.",selection);
 }finally{socket?.close();proc.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
