"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/banner-studio-live.js","utf8");
function extract(name){
 let a=source.indexOf("  function "+name+"(");if(a<0)a=source.indexOf("  async function "+name+"(");
 const b=source.indexOf("\n  function ",a+1);assert(a>=0&&b>a);return source.slice(a,b);
}
function fixture(mode){
 const{document}=parseHTML('<html><body><main><aside id="hirdetes-1" class="managed-banner-slot" data-banner-studio-live="true" data-slot-number="1" data-banner-record-key="old"><a>Existing advert</a></aside><header class="job-search__hero"></header><input value="Keep my filter"></main></body></html>');
 const root=document.querySelector("main"),old=root.firstElementChild,warnings=[];
 const record={id:1,name:"Updated advert"};
 const ctx={document,Event:document.defaultView.Event,scheduled:true,activeRoute:"/munkaborze",banners:[record],ownedSelector:".managed-banner-slot[data-banner-studio-live]",
  currentRoute:()=>"/munkaborze",contentRoot:()=>root,isHome:()=>false,restoreLegacyRegions:()=>{},
  clearManagedSlots:()=>assert.fail("Must not clear a stable route"),recordForPosition:(_route,n)=>n===1?record:null,
  console:{warn:(...args)=>warnings.push(args)},window:{SzakmesterAdTrial:{build:()=>{
   if(mode==="build-error")throw Error("Broken creative");
   const n=document.createElement("aside");n.id="hirdetes-1";n.className="managed-banner-slot";n.dataset.bannerStudioLive="true";n.dataset.slotNumber="1";return n;
  }}},
  placeOtherSlot:(_root,n)=>{
   if(mode==="placement-error")throw Error("Detached placement target");
   root.insertBefore(n,root.querySelector("header"));return true;
  }};
 vm.createContext(ctx);vm.runInContext(extract("scan"),ctx);ctx.scan();
 return{document,old,warnings};
}
for(const mode of ["build-error","placement-error"]){
 const f=fixture(mode);assert(f.old.isConnected,"Last working advert must survive a bad update");
 assert.equal(f.document.querySelectorAll("#hirdetes-1").length,1);assert.equal(f.warnings.length,1);
 assert.equal(f.document.querySelector("input").getAttribute("value"),"Keep my filter");
}
const ok=fixture("success");assert(!ok.old.isConnected);assert.equal(ok.document.querySelectorAll("#hirdetes-1").length,1);assert.equal(ok.warnings.length,0);
(async()=>{
 let cancel,cleared=false,warning=0,scheduled=0;
 const old=[{id:"last-good"}];
 const ctx={pending:false,banners:old,endpoint:"/api/banners.php",AbortController,
  console:{warn:()=>warning++},window:{setTimeout:(callback,ms)=>{assert.equal(ms,8000);cancel=callback;return 7;},clearTimeout:id=>{assert.equal(id,7);cleared=true;}},
  fetch:(_url,opts)=>new Promise((_resolve,reject)=>opts.signal.addEventListener("abort",()=>reject(Error("Timed out")))),
  clearError:()=>{},validRecord:()=>true,schedule:()=>scheduled++};
 vm.createContext(ctx);vm.runInContext(extract("fetchBanners"),ctx);
 const request=ctx.fetchBanners();assert(ctx.pending);cancel();await request;
 assert(!ctx.pending);assert(cleared);assert.equal(warning,1);assert.equal(ctx.banners,old);
 ctx.fetch=async()=>({ok:true,json:async()=>[{id:"recovered"}]});await ctx.fetchBanners();
 assert.equal(ctx.banners[0].id,"recovered");assert.equal(scheduled,1);assert(!ctx.pending);
 console.log("PASS: failed creative/placement retains the working ad and filters; stalled requests abort after 8 seconds; retries recover without uncaught errors.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
