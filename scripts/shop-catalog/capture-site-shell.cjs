"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-market-shell-"),profile=dir+"/browser";
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-gpu","--remote-debugging-port=9241","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let tabs;
  for(let i=0;i<50;i++){try{tabs=await(await fetch("http://127.0.0.1:9241/json")).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}
  socket=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl);
  await new Promise((ok,no)=>{socket.addEventListener("open",ok,{once:true});socket.addEventListener("error",no,{once:true});});
  let id=0;const pending=new Map();
  socket.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{ok,no}=pending.get(m.id);pending.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result);}});
  const call=(method,params={})=>new Promise((ok,no)=>{const n=++id;pending.set(n,{ok,no});socket.send(JSON.stringify({id:n,method,params}));});
  await call("Page.enable");await call("Runtime.enable");
  await call("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await call("Page.navigate",{url:"https://www.szakmester.hu/"});
  await new Promise(r=>setTimeout(r,6500));
  const result=await call("Runtime.evaluate",{returnByValue:true,expression:`(()=>{const h=document.querySelector('header'),f=document.querySelector('footer');if(!h||!f)throw Error('Missing rendered shell');const siblings=[];for(let s=h.nextElementSibling;s&&s.tagName!=='MAIN';s=s.nextElementSibling){if(s.tagName==='FOOTER')break;siblings.push(s.outerHTML);}return{header:h.outerHTML,footer:f.outerHTML,strips:siblings,stylesheets:[...document.querySelectorAll('link[rel="stylesheet"]')].map(l=>l.href),styles:[...document.head.querySelectorAll('style')].filter(s=>/site-desktop-navigation|site-mobile-navigation|platform-wordmark|platform-slogan|@font-face/.test(s.textContent)).map(s=>s.outerHTML),title:document.title}})()`});
  if(result.exceptionDetails)throw Error(result.exceptionDetails.text);
  await fs.writeFile(dir+"/shell.json",JSON.stringify(result.result.value,null,2));
  await fs.writeFile("/tmp/hu-market-shell-location",dir,{mode:0o600});
  const s=result.result.value;console.log(JSON.stringify({directory:dir,header:s.header.slice(0,500),footer:s.footer.slice(0,180),stripCount:s.strips.length,stylesheets:s.stylesheets,inlineStyles:s.styles.length},null,2));
 }finally{socket?.close();browser.kill();}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
