"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const proc=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=19381","--user-data-dir=/tmp/shop-footer-compare","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;for(let i=0;i<60;i++){try{version=await(await fetch("http://127.0.0.1:19381/json/version")).json();break;}catch{await sleep(100);}}
  socket=new WebSocket(version.webSocketDebuggerUrl);await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let id=0;const pending=new Map();
  socket.addEventListener("message",e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id);}});
  const call=(method,params={},sessionId)=>new Promise(resolve=>{const n=++id;pending.set(n,resolve);socket.send(JSON.stringify({id:n,method,params,...sessionId?{sessionId}:{}}));});
  const target=await call("Target.createTarget",{url:"about:blank"}),session=await call("Target.attachToTarget",{targetId:target.targetId,flatten:true});
  const c=(method,params)=>call(method,params,session.sessionId);
  await c("Page.enable");await c("Runtime.enable");
  await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await fs.mkdir("generated-artifacts/shop-footer",{recursive:true});
  for(const [name,url] of [["home","https://www.szakmester.hu/"],["shop","https://www.szakmester.hu/premium-shop/index.php"]]){
   await c("Page.navigate",{url});await sleep(6500);
   const r=await c("Runtime.evaluate",{returnByValue:true,expression:`(()=>{const f=document.querySelector("footer");f.scrollIntoView({block:"start"});const a=f.querySelector("li a"),s=getComputedStyle(a);return {html:f.outerHTML,text:f.innerText,styles:{background:getComputedStyle(f).backgroundColor,font:getComputedStyle(f).fontFamily,width:f.getBoundingClientRect().width,linkHeight:a.getBoundingClientRect().height,minHeight:s.minHeight,lineHeight:s.lineHeight,padding:s.padding},previous:[f.previousElementSibling?.outerHTML.slice(0,600)],before:[...f.parentElement.children].filter(e=>e!==f&&e.compareDocumentPosition(f)&Node.DOCUMENT_POSITION_FOLLOWING).slice(-6).map(e=>({tag:e.tagName,attrs:[...e.attributes].map(a=>[a.name,a.value]),text:e.innerText.slice(0,160)})),sheets:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href)}})()`});
   await fs.writeFile("generated-artifacts/shop-footer/"+name+".json",JSON.stringify(r.result.value,null,2));
   console.log(name,JSON.stringify({text:r.result.value.text,styles:r.result.value.styles,previous:r.result.value.previous}));
   const image=await c("Page.captureScreenshot",{format:"jpeg",quality:75});await fs.writeFile("generated-artifacts/shop-footer/"+name+".jpg",Buffer.from(image.data,"base64"));
  }
 }finally{socket?.close();proc.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
