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
  socket.addEventListener("message",e=>{const x=JSON.parse(e.data);if(jobs.has(x.id)){jobs.get(x.id)(x.result);jobs.delete(x.id);}});
  const call=(method,params={},sessionId)=>new Promise(resolve=>{const n=++id;jobs.set(n,resolve);socket.send(JSON.stringify({id:n,method,params,...sessionId?{sessionId}:{}}));});
  const target=await call("Target.createTarget",{url:"about:blank"}),session=await call("Target.attachToTarget",{targetId:target.targetId,flatten:true});
  const c=(method,params)=>call(method,params,session.sessionId);
  const evaluate=async expression=>(await c("Runtime.evaluate",{expression,returnByValue:true})).result?.value;
  await c("Page.enable");await c("Runtime.enable");
  await c("Page.navigate",{url:"https://www.szakmester.hu/webshop"});await sleep(6000);
  console.log(JSON.stringify(await evaluate(`({url:location.href,products:document.querySelectorAll(".market-product-card").length,shortcuts:document.querySelectorAll(".market-shortcut").length,utilityNav:!!document.querySelector(".market-site-tools"),slides:document.querySelectorAll("[data-market-slide]").length})`)));
  console.log("Slider controls",await evaluate(`(()=>{const slider=document.querySelector("[data-market-slider]");if(!slider)return null;const active=()=>[...slider.querySelectorAll("[data-market-slide]")].findIndex(s=>s.classList.contains("is-active"));const first=active();slider.querySelector("[data-market-next]").click();const next=active();slider.querySelector("[data-market-prev]").click();const previous=active();slider.querySelector("[data-market-pause]").click();return {first,next,previous,pause:slider.querySelector("[data-market-pause]").textContent}})()`));
  await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  console.log("Mobile layout",await evaluate(`({width:innerWidth,documentWidth:document.documentElement.scrollWidth,shortcuts:[...document.querySelectorAll(".market-shortcut")].map(a=>({name:a.innerText,visible:a.getBoundingClientRect().right<=innerWidth&&a.getBoundingClientRect().left>=0}))})`));
  const point=await evaluate(`(()=>{const a=document.querySelector(".sm-market-gallery");a.scrollIntoView({block:"center"});const r=a.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,top:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,400)}})()`);
  console.log("Click target",point);
  await c("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",clickCount:1});
  await c("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",clickCount:1});await sleep(4000);
  console.log("After click",await evaluate(`({url:location.href,title:document.title,detail:!!document.querySelector("#market-product-detail"),text:document.body.innerText.slice(0,200)})`));
 }finally{socket?.close();proc.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
