"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom");
const code=fs.readFileSync("artifacts/szakmester/public/js/live-catalog-counts.js","utf8");
const sandbox={module:{exports:{}},URL};
vm.runInNewContext(code,sandbox);
const {render}=sandbox.module.exports;
const {document}=parseHTML(`<html><body><main><div id="card"><span id="total">190</span><span>Szakma kategória</span></div><p id="inline">190 szakmakategória</p><p id="filter">2 kategória kiválasztva</p><a href="/szakmak/a"><small id="per">8 alkategória</small></a><p id="selected">190 kategória a keresésre</p></main><nav><span>55</span><span>Kategóriák</span></nav></body></html>`);
const initial={ok:true,categoryCount:2,subcategoryCount:3,groupCount:1,subcategoryCounts:{a:1}};
const house=document.createElement("aside");
house.setAttribute("data-banner-studio-live","true");
house.innerHTML='<p><b id="house-count">139 szakmakategória, áttekinthetően.</b> Ismerje meg a szakmákat.</p><footer>Szakmester.hu saját tájékoztatója</footer>';
document.body.append(house);
const paid=document.createElement("aside");
paid.setAttribute("data-banner-studio-live","true");
paid.innerHTML='<p id="paid-count">10 szakmakategória, a cégünk kínálatában.</p>';
document.body.append(paid);
render(document,null);
assert.equal(document.querySelector("#total").textContent,"—");
render(document,initial);
assert.equal(document.querySelector("#total").textContent,"2");
assert.equal(document.querySelector("#house-count").textContent,"2 szakmakategória, áttekinthetően.");
assert.equal(document.querySelector("#paid-count").textContent,"10 szakmakategória, a cégünk kínálatában.");
assert.equal(document.querySelector("#inline").textContent,"2 szakmakategória");
assert.equal(document.querySelector("#per").textContent,"1 alkategória");
assert.equal(document.querySelector("#filter").textContent,"2 kategória kiválasztva");
assert.equal(document.querySelector("#selected").textContent,"190 kategória a keresésre");
assert.equal(document.querySelector("nav span").textContent,"55");
assert.equal(document.querySelector("[data-live-subcategory-count]").textContent,"3 alkategória");
render(document,{...initial,categoryCount:4,subcategoryCount:7,subcategoryCounts:{a:5}});
assert.equal(document.querySelector("#total").textContent,"4");
assert.equal(document.querySelector("#per").textContent,"5 alkategória");
assert.equal(document.querySelectorAll("[data-live-subcategory-count]").length,1);
render(document,null);assert.equal(document.querySelector("#total").textContent,"—");
render(document,{...initial,categoryCount:0,subcategoryCount:0});
assert.equal(document.querySelector("#total").textContent,"0");
console.log("PASS stale legacy totals replaced; global/per-parent counts refresh; selected/search results and menus untouched; recovery and zero; no duplicate UI.");

(async()=>{
  let interval,ms,clock=1000,broken=false,next=initial;
  const listeners={},requests=[];
  Object.defineProperty(document,"currentScript",{value:{src:"https://preview.example/szakmester/js/live-catalog-counts.js"},configurable:true});
  const browser={
    document,URL,AbortController,
    Date:class extends Date{static now(){return clock;}},
    window:{addEventListener(name,fn){listeners[name]=fn;},dispatchEvent(){}},
    CustomEvent:class {},
    MutationObserver:class {observe(){}},
    requestAnimationFrame(fn){fn();},
    setInterval(fn,delay){interval=fn;ms=delay;return 1;},
    setTimeout(){return 1;},clearTimeout(){},
    async fetch(url,options){requests.push({url:String(url),cache:options.cache});if(broken)throw Error("offline");return {ok:true,json:async()=>next};},
  };
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  vm.runInNewContext(code,browser);await tick();
  assert.equal(ms,30000);
  assert.equal(document.querySelector("#total").textContent,"2");
  next={...initial,categoryCount:5};interval();await tick();
  assert.equal(document.querySelector("#total").textContent,"5");
  next={...initial,categoryCount:6};listeners.focus();await tick();
  assert.equal(document.querySelector("#total").textContent,"6");
  broken=true;clock=95000;interval();await tick();
  assert.equal(document.querySelector("#total").textContent,"—");
  broken=false;next={...initial,categoryCount:0};listeners.pageshow();await tick();
  assert.equal(document.querySelector("#total").textContent,"0");
  assert(requests.every(r=>r.cache==="no-store"&&r.url==="https://preview.example/szakmester/php/public-catalog-summary.php"));
  console.log("PASS actual browser runtime: 30-second polling, focus/pageshow refresh, expired offline data cleared, zero recovery, same-origin prefixed no-store requests.");
})().catch(error=>{console.error(error);process.exitCode=1;});
