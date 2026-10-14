"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function main(){
  const targets=await(await fetch("http://127.0.0.1:9229/json")).json();
  const ws=new WebSocket(targets.find(target=>target.type==="page").webSocketDebuggerUrl);
  await new Promise(resolve=>ws.addEventListener("open",resolve,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener("message",event=>{
    const message=JSON.parse(event.data),item=pending.get(message.id);
    if(!item)return;pending.delete(message.id);
    message.error?item.reject(Error(message.error.message)):item.resolve(message.result);
  });
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));
  });
  const evaluate=async(expression)=>{
    const result=await call("Runtime.evaluate",{expression,returnByValue:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await call("Page.enable");await call("Network.enable");
  await call("Network.setCacheDisabled",{cacheDisabled:true});
  const payload=await(await fetch("https://www.szakmester.hu/php/hu-public-masters.php")).json();
  for(const viewport of [{width:1920,height:1080},{width:1280,height:900},{width:390,height:844}]){
    await call("Emulation.setDeviceMetricsOverride",{...viewport,deviceScaleFactor:1,mobile:viewport.width<500});
    await call("Page.navigate",{url:"https://www.szakmester.hu/#/"});
    await delay(7500);
    assert.equal(await evaluate(`document.querySelectorAll("[data-hu-public-repair='home-cards'] .hu-master-card").length`),8);
    const cardId=await evaluate(`document.querySelector(".hu-master-card--logo").dataset.masterId`);
    const record=payload.records.find(row=>row.id===cardId);assert(record);
    await evaluate(`document.querySelector(".hu-master-card--logo button").scrollIntoView({block:"center"})`);
    await delay(1200);
    const card=await evaluate(`(()=>{const i=document.querySelector(".hu-master-card--logo img"),r=document.querySelector(".hu-master-card--logo button").getBoundingClientRect();return {fit:getComputedStyle(i).objectFit,loaded:i.complete&&i.naturalWidth>0,x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    assert.equal(card.fit,"contain");assert(card.loaded);
    await call("Input.dispatchMouseEvent",{type:"mousePressed",x:card.x,y:card.y,button:"left",clickCount:1});
    await call("Input.dispatchMouseEvent",{type:"mouseReleased",x:card.x,y:card.y,button:"left",clickCount:1});
    for(let attempt=0;attempt<25;attempt++){
      if(await evaluate(`(()=>{const i=document.querySelector(".hu-master-dialog[open] img");return i?.complete&&i.naturalWidth>0;})()`))break;
      await delay(200);
    }
    const result=await evaluate(`(()=>{const d=document.querySelector(".hu-master-dialog[open]"),i=d?.querySelector(".hu-master-dialog__hero img");return {open:!!d,fit:i&&getComputedStyle(i).objectFit,loaded:i?.complete&&i?.naturalWidth>0,text:d?.textContent,width:d?.clientWidth,scrollWidth:d?.scrollWidth,body:[...d?.querySelectorAll(".hu-master-dialog__content section p")||[]].map(p=>p.textContent)};})()`);
    assert(result.open && result.loaded);assert.equal(result.fit,"contain");
    const position=await evaluate(`(()=>{const r=document.querySelector(".hu-master-dialog[open]").getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,viewportX:innerWidth/2,viewportY:innerHeight/2};})()`);
    assert(Math.abs(position.x-position.viewportX)<=8,"Advertisement must be horizontally centered");
    assert(Math.abs(position.y-position.viewportY)<=1,"Advertisement must be vertically centered");
    console.log("CENTER",viewport.width,JSON.stringify(position));
    assert(result.scrollWidth<=result.width+2,"No sideways clipping");
    for(const value of [record.title,record.category,record.city,record.phone,record.email,record.website].filter(Boolean))assert(result.text.includes(value),"Missing public field");
    assert(result.body.includes(record.description),"Full description, without truncation");
    const image=await call("Page.captureScreenshot",{format:"png"});
    fs.writeFileSync(`/tmp/hu-ad-details-${viewport.width}.png`,Buffer.from(image.data,"base64"));
    console.log("PASS",viewport.width,"full uncropped logos on card and dialog; real click; all public fields and complete description; no horizontal clipping");
  }
  ws.close();
}
main().catch(error=>{console.error(error.stack);process.exit(1);});
