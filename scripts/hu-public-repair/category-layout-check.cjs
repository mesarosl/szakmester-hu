"use strict";
// Read-only CDP audit, including mutations before any page scripts run.
const fs=require("node:fs");
const assert=require("node:assert/strict");
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function main(){
  const targets=await(await fetch("http://127.0.0.1:9229/json")).json();
  const ws=new WebSocket(targets.find(target=>target.type==="page").webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
  let next=0;const pending=new Map();
  ws.addEventListener("message",event=>{
    const message=JSON.parse(event.data),item=pending.get(message.id);
    if(!item)return;pending.delete(message.id);
    if(message.error)item.reject(Error(message.error.message));else item.resolve(message.result);
  });
  function call(method,params={}){
    return new Promise((resolve,reject)=>{const id=++next;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  }
  async function evaluate(expression){
    const value=await call("Runtime.evaluate",{expression,returnByValue:true});
    if(value.exceptionDetails)throw Error(value.exceptionDetails.text);
    return value.result.value;
  }
  await call("Page.enable");await call("Network.enable");
  await call("Network.setCacheDisabled",{cacheDisabled:true});
  await call("Page.addScriptToEvaluateOnNewDocument",{source:`
    window.__categoryAdInsertions=0;
    const observer=new MutationObserver(mutations=>{
      for(const mutation of mutations)for(const node of mutation.addedNodes){
        if(node.nodeType!==1)continue;
        if(node.matches("[data-platform-category-ad]"))window.__categoryAdInsertions++;
        window.__categoryAdInsertions+=node.querySelectorAll("[data-platform-category-ad]").length;
      }
    });
    observer.observe(document,{childList:true,subtree:true});
  `});
  const route="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
  for(const url of [
    "https://www.szakmester.hu/#"+route+"/autobonto",
    "https://www.szakmester.hu/#"+route,
    "http://localhost:22750/szakmester"+route+"/autobonto",
  ]){
    await call("Page.navigate",{url});
    await delay(8000);
    const result=await evaluate(`({
      title:document.querySelector("h1")?.textContent,
      insertions:window.__categoryAdInsertions,
      present:document.querySelectorAll("[data-platform-category-ad]").length,
      bodyLength:document.body.innerText.length
    })`);
    assert.equal(result.insertions,0,"An intrusive ad must never be inserted, even briefly");
    assert.equal(result.present,0);
    assert(result.title && result.bodyLength>1000,"Category content must remain visible");
    console.log("PASS",url,JSON.stringify(result));
  }
  // Internal navigation must not reinstall the unwanted category card.
  await call("Page.navigate",{url:"https://www.szakmester.hu/#/"});
  await delay(7000);
  assert.equal(await evaluate(`document.querySelectorAll("[data-hu-public-repair='home-cards'] .hu-master-card").length`),8);
  await evaluate(`window.__categoryAdInsertions=0;location.hash=${JSON.stringify(route+"/autobonto")}`);
  await delay(5000);
  assert.equal(await evaluate("window.__categoryAdInsertions"),0);
  console.log("PASS homepage 8 ads retained; internal category navigation has zero intrusive insertions");
  await evaluate(`document.querySelector("h1")?.scrollIntoView({block:"start"})`);
  const screenshot=await call("Page.captureScreenshot",{format:"png"});
  fs.writeFileSync("/tmp/hu-category-layout-fixed.png",Buffer.from(screenshot.data,"base64"));
  ws.close();
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
