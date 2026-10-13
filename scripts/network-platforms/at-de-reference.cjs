"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const pages=[
 ["hu","home","https://www.szakmester.hu/"],["at","home","https://www.fachmeister.eu/at/"],["de","home","https://www.fachmeister.eu/de/"],
 ["hu","workers","https://www.szakmester.hu/munkat-keresok/"],["at","workers","https://www.fachmeister.eu/at/arbeitssuchende/"],["de","workers","https://www.fachmeister.eu/de/arbeitssuchende/"],
 ["hu","jobs","https://www.szakmester.hu/munkaborze/"],["at","jobs","https://www.fachmeister.eu/at/jobboerse/"],["de","jobs","https://www.fachmeister.eu/de/jobboerse/"],
 ["hu","categories","https://www.szakmester.hu/kategoriak/"],["at","categories","https://www.fachmeister.eu/at/kategorien/"],["de","categories","https://www.fachmeister.eu/de/kategorien/"]
];
async function main(){
 const out="generated-artifacts/at-de-parity";await fs.mkdir(out,{recursive:true});
 const profile=await fs.mkdtemp("/tmp/at-de-reference-");
 const browser=spawn("/repl/tools/bin/chromium",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9254","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let socket,id=0;const pending=new Map(),results=[];
 try{
  let page;for(let i=0;i<60&&!page;i++){try{page=(await(await fetch("http://127.0.0.1:9254/json")).json()).find(x=>x.type==="page");}catch{}if(!page)await pause(200);}
  if(!page)throw Error("BROWSER_NOT_READY");
  socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
  socket.onmessage=e=>{const a=JSON.parse(e.data),p=pending.get(a.id);if(p){pending.delete(a.id);clearTimeout(p.timer);a.error?p.reject(Error(a.error.message)):p.resolve(a.result);}};
  const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>reject(Error("CDP_TIMEOUT")),30000);pending.set(n,{resolve,reject,timer});socket.send(JSON.stringify({id:n,method,params}));});
  await call("Page.enable");await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  for(const[country,family,url]of pages){
   await call("Page.navigate",{url});await pause(5500);
   const r=await call("Runtime.evaluate",{returnByValue:true,expression:`JSON.stringify({url:location.href,title:document.title,headings:[...document.querySelectorAll('h1,h2,h3')].filter(n=>n.getClientRects().length).map(n=>n.innerText),links:[...document.querySelectorAll('a[href]')].filter(n=>n.getClientRects().length).map(n=>({text:n.innerText.trim(),url:n.href})),scripts:[...document.scripts].filter(n=>n.src).map(n=>n.src),styles:[...document.querySelectorAll('link[rel=stylesheet]')].map(n=>n.href),buttons:[...document.querySelectorAll('button')].filter(n=>n.getClientRects().length).map(n=>n.innerText.trim()),text:document.body.innerText,sections:[...document.querySelectorAll('section')].map(n=>({id:n.id,class:n.className,title:n.querySelector('h1,h2,h3')?.innerText})),inputs:[...document.querySelectorAll('input,select,textarea')].map(n=>({name:n.name,type:n.type,placeholder:n.placeholder,options:n.options?.length}))})`});
   const data=JSON.parse(r.result.value);data.country=country;data.family=family;results.push(data);
   const image=await call("Page.captureScreenshot",{format:"jpeg",quality:80});await fs.writeFile(out+"/"+country+"-"+family+"-before.jpg",Buffer.from(image.data,"base64"));
   await fs.writeFile(out+"/reference.json",JSON.stringify(results,null,2));
   console.log("REFERENCE",country,family,data.url,JSON.stringify(data.headings.slice(0,14)),data.scripts.length,"scripts",data.text.length,"text");
  }
 }finally{socket?.close();browser.kill();await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
}
main().catch(e=>{console.error("REFERENCE_FAILED",e.message);process.exitCode=1;});
