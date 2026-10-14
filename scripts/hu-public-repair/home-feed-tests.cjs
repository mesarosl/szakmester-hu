"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const {parseHTML}=require("../../node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/cjs/index.js");
async function run(masterPayload,workerPayload,preview) {
  const dom=parseHTML("<html><head></head><body><main><section class='editorial-top'><div class='editorial-top__layout'><div><h2>Top 6 Szakmester</h2></div><div data-testid='status-home-top-empty'><h3>Régi üres állapot</h3></div></div></section><section id='existing-jobs'>Munkabörze</section></main></body></html>");
  const document=dom.document;
  const window={
    Element:dom.window.Element,HTMLElement:dom.window.HTMLElement,MutationObserver:dom.window.MutationObserver,
    addEventListener:(...args)=>dom.window.addEventListener(...args),
  };
  const origin=preview?"https://preview.replit.dev/szakmester/":"https://www.szakmester.hu/";
  window.setInterval=()=>0;
  window.setTimeout=setTimeout;
  Object.defineProperty(document,"currentScript",{writable:true,value:null});
  const sandbox={
    window,document,location:new URL(origin),URL,URLSearchParams,navigator:{},history:{},
    AbortController,MutationObserver:window.MutationObserver,Element:window.Element,HTMLElement:window.HTMLElement,NodeFilter:{SHOW_TEXT:4},
    requestAnimationFrame:callback=>setTimeout(callback,0),
    fetch:async url=>{
      if(String(url).includes("public-workers")) {
        const request=new URL(url);
        assert.equal(request.searchParams.get("country"),"HU");
        assert.equal(request.searchParams.get("sort"),"latest");
        assert.equal(request.searchParams.get("limit"),"8");
        return {ok:true,json:async()=>workerPayload};
      }
      return {ok:true,json:async()=>masterPayload};
    },
  };
  for(const name of ["public.js","home-workers.js"]) {
    const script=document.createElement("script");script.src=new URL("js/"+name,origin).href;
    if(preview)script.dataset.preview="hu";
    document.currentScript=script;
    vm.runInNewContext(fs.readFileSync("scripts/hu-public-repair/"+name,"utf8"),sandbox);
  }
  await new Promise(resolve=>setTimeout(resolve,70));
  assert.equal(document.querySelectorAll("[data-hu-public-repair='home-cards'] .hu-master-card").length,Math.min(8,masterPayload.records.length));
  assert(document.querySelector("#existing-jobs"),"The existing jobs section must remain");
  const section=document.querySelector("[data-hu-public-repair='home-workers']");
  assert(section,"Separate worker homepage section");
  assert.equal(section.querySelectorAll(".hu-master-card").length,Math.min(8,workerPayload.items.length));
  if(!workerPayload.items.length)assert(section.textContent.includes("nincs jóváhagyott nyilvános"));
  const latest=masterPayload.records.slice().sort((a,b)=>Date.parse(b.approvedAt)-Date.parse(a.approvedAt))[0];
  assert.equal(document.querySelector("[data-hu-public-repair='home-cards'] .hu-master-card").dataset.masterId,latest.id);
  assert.equal(document.querySelectorAll("[data-hu-public-repair='home-workers']").length,1);
}
async function main() {
  const masterResponse=await fetch("https://www.szakmester.hu/php/hu-public-masters.php",{signal:AbortSignal.timeout(15000)});
  assert.equal(masterResponse.status,200);
  const masterPayload=await masterResponse.json();
  const workerResponse=await fetch("https://www.szakmester.hu/php/public-workers.php?country=HU&limit=8&sort=latest",{signal:AbortSignal.timeout(15000)});
  assert.equal(workerResponse.status,200);
  const workerPayload=await workerResponse.json();
  await run(masterPayload,workerPayload,true);
  console.log("PASS artifact-base homepage: latest 8 masters; real worker count:",workerPayload.total);
  await run(masterPayload,workerPayload,false);
  console.log("PASS Loopia homepage: latest 8 masters, separate worker state, original Munkabörze retained");
  const fixture={items:Array.from({length:20},(_,index)=>({id:index+1,displayName:"Csak tesztadat",bio:"Nem publikált teszt-fixture",approvedAt:"2026-10-14T00:00:00Z"})),total:20};
  await run(masterPayload,fixture,true);
  console.log("PASS isolated fixture: worker homepage clamps to 8; no fixture was published");
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
