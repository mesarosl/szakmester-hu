"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-description-check-");
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-gpu","--remote-debugging-port=9243","--remote-allow-origins=*","--user-data-dir="+dir+"/browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let tabs;for(let i=0;i<50;i++){try{tabs=await(await fetch("http://127.0.0.1:9243/json")).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}
  socket=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl);
  await new Promise((ok,no)=>{socket.addEventListener("open",ok,{once:true});socket.addEventListener("error",no,{once:true});});
  let id=0;const pending=new Map();
  socket.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{ok,no}=pending.get(m.id);pending.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result);}});
  const call=(method,params={})=>new Promise((ok,no)=>{const n=++id;pending.set(n,{ok,no});socket.send(JSON.stringify({id:n,method,params}));});
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
  await call("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  for(const[path,wantMap]of [["/",true],["/#/szakember-kategoria-mester-kategoriak-mestersegek-leirasai",false],["/premium-shop/",false]]){
   await call("Page.navigate",{url:"https://www.szakmester.hu"+path});
   await new Promise(r=>setTimeout(r,5500));
   const result=await call("Runtime.evaluate",{returnByValue:true,expression:`(()=>{const desc=a=>/szakember-kategoria-mester-kategoriak-mestersegek-leirasai|mesters%C3%A9gek|mesterségek/.test(a.getAttribute('href')||'');return{url:location.href,heading:document.querySelector('h1')?.textContent.trim(),headerDescriptions:[...document.querySelectorAll('header a')].filter(desc).length,footerDescriptions:[...document.querySelectorAll('footer a')].filter(desc).length,maps:document.querySelectorAll('[data-hu-map-activity]').length,bodyText:document.body.innerText.length,navLinks:document.querySelectorAll('.site-desktop-navigation a').length}})()`});
   const d=result.result.value;
   if(d.headerDescriptions||!d.footerDescriptions||d.navLinks<9||!d.bodyText||Boolean(d.maps)!==wantMap)throw Error("Unexpected page state "+JSON.stringify(d));
   console.log("PASS "+path+" "+JSON.stringify(d));
   if(!wantMap&&path.startsWith("/#")){
    const shot=await call("Page.captureScreenshot",{format:"jpeg",quality:70});await fs.writeFile(dir+"/descriptions.jpg",Buffer.from(shot.data,"base64"));
   }
  }
  console.log("Screenshot: "+dir+"/descriptions.jpg");
 }finally{socket?.close();browser.kill();}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
