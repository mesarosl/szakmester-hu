"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-shop-shell-check-");
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-gpu","--remote-debugging-port=9242","--remote-allow-origins=*","--user-data-dir="+dir+"/browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let tabs;for(let i=0;i<50;i++){try{tabs=await(await fetch("http://127.0.0.1:9242/json")).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}
  socket=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl);
  await new Promise((ok,no)=>{socket.addEventListener("open",ok,{once:true});socket.addEventListener("error",no,{once:true});});
  let id=0;const pending=new Map();
  socket.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{ok,no}=pending.get(m.id);pending.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result);}});
  const call=(method,params={})=>new Promise((ok,no)=>{const n=++id;pending.set(n,{ok,no});socket.send(JSON.stringify({id:n,method,params}));});
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
  for(const width of [1280,390]){
   await call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<500});
   await call("Page.navigate",{url:process.argv[2]||"https://www.szakmester.hu/premium-shop/"});
   await new Promise(r=>setTimeout(r,4000));
   let result=await call("Runtime.evaluate",{returnByValue:true,expression:`(()=>{const h=document.querySelector('header'),f=document.querySelector('footer'),links=[...document.querySelectorAll('.site-desktop-navigation a')];return{header:!!h,footer:!!f,headerColor:h?getComputedStyle(h).backgroundColor:null,links:links.map(a=>a.textContent.trim()),current:links.filter(a=>a.getAttribute('aria-current')==='page').map(a=>a.textContent.trim()),cart:!!document.querySelector('#market-commerce-ui'),catalogButtons:document.querySelectorAll('[data-category]').length,overflow:document.documentElement.scrollWidth>innerWidth+2,footerLast:f?.getBoundingClientRect().bottom>=document.querySelector('main')?.getBoundingClientRect().bottom}})()`});
   const report=result.result.value;
   if(!report.header||!report.footer||report.links.length<9||!report.cart||!report.catalogButtons||report.overflow||!report.footerLast)throw Error("Invalid shell: "+JSON.stringify(report));
   if(width<500){
    result=await call("Runtime.evaluate",{returnByValue:true,expression:`(()=>{const b=document.querySelector('.site-mobile-navigation-toggle');b.click();const menu=document.getElementById(b.getAttribute('aria-controls'));return{expanded:b.getAttribute('aria-expanded'),visible:!!menu&&getComputedStyle(menu).display!=='none',links:menu?.querySelectorAll('a').length}})()`});
    if(result.result.value.expanded!=='true'||!result.result.value.visible)throw Error("Mobile navigation broken");
    report.mobile=result.result.value;
   }
   const shot=await call("Page.captureScreenshot",{format:"jpeg",quality:70});
   await fs.writeFile(dir+"/"+width+".jpg",Buffer.from(shot.data,"base64"));
   console.log(width+"px "+JSON.stringify(report));
  }
  console.log("Screenshots: "+dir);
 }finally{socket?.close();browser.kill();}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
