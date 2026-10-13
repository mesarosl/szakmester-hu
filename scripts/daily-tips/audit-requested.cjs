"use strict";
// Read-only live browser inspection; no account/admin actions.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),{markets}=require("./markets.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const profile=await fs.mkdtemp("/tmp/requested-tips-browser-");
 const browser=spawn("/repl/tools/bin/chromium",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9248","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let socket;const pending=new Map();let id=0;
 try{
   let page;for(let i=0;i<70&&!page;i++){try{page=(await(await fetch("http://127.0.0.1:9248/json")).json()).find(x=>x.type==="page");}catch{}if(!page)await pause(200);}
   if(!page)throw Error("BROWSER_NOT_READY");
   socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
   socket.onmessage=e=>{const a=JSON.parse(e.data),p=pending.get(a.id);if(p){pending.delete(a.id);clearTimeout(p.timer);a.error?p.reject(Error(a.error.message)):p.resolve(a.result);}};
   const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error("CDP_TIMEOUT"));},30000);pending.set(n,{resolve,reject,timer});socket.send(JSON.stringify({id:n,method,params}));});
   await call("Page.enable");await call("Emulation.setDeviceMetricsOverride",{width:1280,height:950,deviceScaleFactor:1,mobile:false});
   const results=[];
   const selected=process.argv.includes("--gaps")?markets.filter(m=>["ba","me","mk"].includes(m.country)):markets;
   for(const m of [...selected,...(process.argv.includes("--gaps")?[]:[{...markets.find(m=>m.country==="rs"),cyrl:true}])]){
     const part=process.argv.includes("--home")?(m.route.includes("/")&&!["ro","pl","nl"].includes(m.country)?m.route.split("/")[0]:""):m.route;
     const url="https://www."+m.domain+"/"+part+(m.cyrl?"?script=cyr":"");
     await call("Page.navigate",{url});await pause(6000);
     const result=await call("Runtime.evaluate",{returnByValue:true,expression:`JSON.stringify((()=>{
       const s=document.querySelector("[data-daily-tips]");
       return {url:location.href,country:s?.dataset.dailyTips,visible:!!s?.getClientRects().length,
         requested:[...s?.querySelectorAll('[id*="-extra-"]')||[]].map(n=>({id:n.id,title:n.querySelector("h3")?.textContent,image:!!n.querySelector("img")?.naturalWidth})),
         titles:[...document.querySelectorAll("[data-tip-title-orange]")].filter(n=>n.getClientRects().length).map(n=>({text:n.textContent.trim().slice(0,85),color:getComputedStyle(n).color})),
         parent:s?.parentElement.className, mains:[...document.querySelectorAll("main")].map(n=>({class:n.className,visible:!!n.getClientRects().length})),
         footerBelow:s&&[...document.querySelectorAll("footer")].some(f=>f.getClientRects().length&&(s.compareDocumentPosition(f)&Node.DOCUMENT_POSITION_FOLLOWING))};
     })())`});
     const data=JSON.parse(result.result.value);data.expected=m.country;results.push(data);
     console.log("LIVE TIPS",m.country,m.cyrl?"Cyrillic":"",data.country,"visible",data.visible,"requested",data.requested.length,"orange titles",data.titles.length);
   }
   await fs.mkdir("generated-artifacts/daily-tips-requested",{recursive:true});
   await fs.writeFile("generated-artifacts/daily-tips-requested/browser"+(process.argv.includes("--home")?"-home":process.argv.includes("--gaps")?"-gaps":"")+".json",JSON.stringify(results,null,2));
   if(results.some(r=>!r.visible||!r.country?.startsWith(r.expected+":")||r.requested.length!==4||!r.titles.length))throw Error("LIVE_TIPS_PARITY_GAP");
 }finally{socket?.close();browser.kill();await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
})().catch(e=>{console.error(e.message);process.exitCode=1});
