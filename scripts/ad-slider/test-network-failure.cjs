"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("artifacts/szakmester/public/js/network-ad-slider.js","utf8");
const setup=source.slice(source.indexOf("  var api ="),source.indexOf("  var mounted ="));
for(const [origin,prefix] of [["https://preview.example","/szakmester/"],["https://www.szakmester.hu","/"]]){
 const ctx={URL,location:{hostname:new URL(origin).hostname},ownScript:{src:origin+prefix+"js/network-ad-slider.js",dataset:{site:"szakmester.hu",api:"https://www.szakmester.hu/php/ad-slider.php"}}};
 vm.runInNewContext(setup,ctx);
 assert.equal(ctx.api,origin+prefix+"php/ad-slider.php");
}
const refresh=source.slice(source.indexOf("  async function refresh()"),source.indexOf("  new MutationObserver(",source.indexOf("  async function refresh()")));
function context(fetch){
 return {Date,JSON,Error,Array,encodeURIComponent,fetch,market:()=>"hu",mounted:null,record:{_key:"old-valid-ad"},activeMarket:"hu",loading:false,
  attemptedMarket:"",retryAt:0,api:"https://example.invalid/php/ad-slider.php",surface:null,surfaceKey:"",surfaceMounted:null,
  resetSurface(){},schedule(){},window:{dispatchEvent(){}},Event:function(){},console:{error(){throw Error("Fatal advertising error popup would be triggered");},warn(){}}};
}
(async()=>{
 let calls=0;const ctx=context(async()=>{calls++;throw Error("NetworkError when attempting to fetch resource.");});
 const saved=ctx.record;
 await vm.runInNewContext(refresh+";refresh();",ctx);
 assert.equal(ctx.loading,false);assert(ctx.retryAt>Date.now());assert.equal(ctx.record,saved);
 await vm.runInNewContext("refresh();",ctx);assert.equal(calls,1);
 const ok=context(async(url)=>({ok:true,json:async()=>url.includes("ad-surface")?{record:null}:{record:{active:true,slides:[{},{},{}]}}}));
 await vm.runInNewContext(refresh+";refresh();",ok);
 assert.equal(ok.record.slides.length,3);assert.equal(ok.retryAt,0);
 console.log("PASS same-origin preview/live URLs; network failure causes no fatal popup, retains valid advertising, schedules retry; healthy loading still works.");
})().catch(error=>{console.error(error);process.exitCode=1;});
