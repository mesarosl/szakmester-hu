"use strict";
// Read-only cold-load laboratory measurement; optional local response overrides.
const fs = require("node:fs/promises"), {spawn} = require("node:child_process");
const {connect} = require("../logo-factory/cdp-client.cjs");
const wait = ms => new Promise(r => setTimeout(r, ms));
const option = (name, fallback) => process.argv.find(x=>x.startsWith("--"+name+"="))?.split("=").slice(1).join("=") || fallback;
const out = "generated-artifacts/szakmester-cls-repair";
async function main(){
  await fs.mkdir(out,{recursive:true});
  const phase=option("phase","before"),manifest=option("manifest",""),limit=Number(option("seconds","15"));
  const overrides=manifest?JSON.parse(await fs.readFile(manifest,"utf8")):{};
  const profile=await fs.mkdtemp("/tmp/hu-cls-probe-"),port=19831;
  const browser=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage",`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,"about:blank"],{stdio:"ignore"});
  let c;
  try{
    for(let i=0;i<80&&!c;i++){try{c=await connect(port);}catch{await wait(150);}}
    if(!c)throw Error("Browser unavailable");
    await c.send("Page.enable");await c.send("Network.enable");
    await c.send("Network.setCacheDisabled",{cacheDisabled:true});
    if(manifest){
      // Fetch interception is handled by a separate raw CDP socket.
      const tabs=await(await fetch(`http://localhost:${port}/json/list`)).json();
      const ws=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl);
      await new Promise(r=>ws.addEventListener("open",r,{once:true}));
      let id=900000;
      ws.addEventListener("message",async e=>{
        const m=JSON.parse(e.data);if(m.method!=="Fetch.requestPaused")return;
        const requestId=m.params.requestId,url=new URL(m.params.request.url),file=overrides[url.pathname];
        if(file){
          const body=await fs.readFile(file);
          ws.send(JSON.stringify({id:++id,method:"Fetch.fulfillRequest",params:{requestId,responseCode:200,responseHeaders:[{name:"Content-Type",value:url.pathname.endsWith(".css")?"text/css":url.pathname.endsWith(".js")?"application/javascript":"text/html; charset=utf-8"}],body:body.toString("base64")}}));
        }else ws.send(JSON.stringify({id:++id,method:"Fetch.continueRequest",params:{requestId}}));
      });
      ws.send(JSON.stringify({id:++id,method:"Fetch.enable",params:{patterns:[{urlPattern:"https://www.szakmester.hu/*",requestStage:"Request"}]}}));
      c.overrideSocket=ws;
    }
    await c.send("Page.addScriptToEvaluateOnNewDocument",{source:`(()=>{
      window.__clsProbe={shifts:[],timeline:[],errors:[]};
      addEventListener("error",e=>{if(e.message)__clsProbe.errors.push(e.message)});
      new PerformanceObserver(list=>{for(const e of list.getEntries())__clsProbe.shifts.push({value:e.value,time:e.startTime,hadRecentInput:e.hadRecentInput,sources:(e.sources||[]).map(s=>({html:s.node?.outerHTML?.slice(0,1600),parent:s.node?.parentElement?.outerHTML?.slice(0,350),before:s.previousRect?.toJSON(),after:s.currentRect?.toJSON()}))})}).observe({type:"layout-shift",buffered:true});
      let last="",pending=false;
      new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;let h=[...document.querySelectorAll("h1")].map(n=>n.textContent.trim());let top=[...document.querySelectorAll("#root > *,#root > div > *,#root main > *,#root .flex-1 > *")].map(n=>({tag:n.tagName,cls:n.className,y:Math.round(n.getBoundingClientRect().y),height:Math.round(n.getBoundingClientRect().height),text:n.innerText?.slice(0,80)}));let sig=JSON.stringify(top);if(sig!==last){last=sig;__clsProbe.timeline.push({t:performance.now(),h,top});}})}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style"]});
    })()`});
    const prefix="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
    const routes=JSON.parse(option("routes",JSON.stringify([prefix+"/belsoepitesz",prefix+"/belsoepitesz/3d-latvanytervezes-es-fotorealisztikus-kepek"])));
    const rows=[];
    for(const width of JSON.parse(option("widths","[1365,390]")))for(const route of routes){
      await c.send("Emulation.setDeviceMetricsOverride",{width,height:width>500?900:844,deviceScaleFactor:1,mobile:width<500});
      await c.send("Page.navigate",{url:"https://www.szakmester.hu"+route});await wait(limit*1000);
      const data=await c.evaluate(`(async()=>({...__clsProbe,url:location.href,title:document.title,h1:[...document.querySelectorAll("h1")].map(n=>n.innerText),body:document.body.innerText.slice(0,1800),overflow:document.documentElement.scrollWidth>innerWidth+2,ready:document.readyState,banners:[...document.querySelectorAll("aside[data-banner-studio-live]")].map(n=>({number:n.dataset.slotNumber,height:n.getBoundingClientRect().height})),bannerErrors:[...document.querySelectorAll("[role=alert]")].map(n=>n.innerText),resources:performance.getEntriesByType("resource").filter(r=>r.name.includes("banners")||r.responseStatus>=400).map(r=>({name:r.name,status:r.responseStatus,duration:r.duration})),bannerResponse:await fetch("/api/banners.php").then(async r=>({status:r.status,data:(await r.text()).slice(0,450)}))}))()`);
      let current=0,first=0,last=-Infinity,cls=0;
      for(const s of data.shifts.filter(s=>!s.hadRecentInput).sort((a,b)=>a.time-b.time)){if(s.time-last>=1000||s.time-first>=5000){first=s.time;current=0;}current+=s.value;last=s.time;cls=Math.max(cls,current);}
      const row={route,width,cls,...data};rows.push(row);
      await fs.writeFile(`${out}/${phase}.json`,JSON.stringify(rows,null,2));
      const image=await c.send("Page.captureScreenshot",{format:"jpeg",quality:80});
      await fs.writeFile(`${out}/${phase}-${rows.length}.jpg`,Buffer.from(image.data,"base64"));
      console.log(JSON.stringify({phase,route,width,cls,h1:data.h1,errors:data.errors}));
    }
  }finally{c?.overrideSocket?.close();c?.close();browser.kill("SIGTERM");await wait(800);await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
}
main().catch(e=>{console.error(e);process.exitCode=1});
