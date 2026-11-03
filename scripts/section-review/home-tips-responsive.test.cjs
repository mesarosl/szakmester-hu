"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync(__dirname+"/home-tips.js","utf8");
function policy(width){
 const columns=source.match(/  function columns\(\) \{[\s\S]*?\n  \}/)[0];
 const pageSize=source.match(/  function pageSize\(\) \{[\s\S]*?\n  \}/)[0];
 return vm.runInNewContext(columns+"\n"+pageSize+"\n({columns:columns(),size:pageSize()})",{window:{matchMedia:q=>({matches:width>=Number(q.match(/\d+/)[0])})}});
}
test("phone, tablet, desktop and ultrawide use complete two/three-row pages capped at 20",()=>{
 for(const [width,columns,size] of [[320,1,3],[379,1,3],[380,2,6],[390,2,6],[767,2,6],[768,3,9],[1024,3,9],[1200,4,12],[1440,5,15],[1920,6,18],[2399,6,18],[2400,10,20],[3840,10,20]]){
  const actual=policy(width);assert.equal(actual.columns,columns);assert.equal(actual.size,size);
  assert.equal(size%columns,0);assert(size<=20);assert([2,3].includes(size/columns));
 }
});
test("last page overlaps rather than duplicating or dropping articles, and fills available width",()=>{
 for(const width of [390,768,1200,1440,1920,2560]){
  const size=policy(width).size,total=37,all=new Set();
  for(let page=0;page<Math.ceil(total/size);page++){
   const start=Math.max(0,Math.min(page*size,total-size));
   const visible=Array.from({length:Math.min(size,total)},(_,i)=>start+i);
   assert.equal(new Set(visible).size,visible.length);visible.forEach(i=>all.add(i));
  }assert.equal(all.size,total);
 }
 assert(source.includes("flex-wrap:wrap"));assert(source.includes('style.setProperty("--hu-tips-columns"'));
 assert(source.includes('logicalPath() !== "/tippek-trukkok"'));
});
test("the real gallery reflows, paginates, searches and releases without deleting source cards",()=>{
 const {parseHTML}=require("../node_modules/linkedom");
 const {document,window:dom}=parseHTML('<html><head></head><body><div id="keep">Más tartalom</div><section id="daily-tips" data-daily-tips="hu" data-review-section="1.34"><div data-hu-tip-search><input type="search"></div><div class="daily-tips-cards">'+Array.from({length:37},(_,i)=>`<article class="daily-tips-card" data-index="${i}"><button>Tipp ${i}</button></article>`).join("")+'</div></section></body></html>');
 Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/section-review.js"}});
 let width=2560,serial=0;const handlers={},timers=new Map(),location=new URL("https://www.szakmester.hu/#/");
 const context={document,location,URL,Element:dom.Element,HTMLInputElement:dom.HTMLInputElement,console,
  MutationObserver:class {observe(){} disconnect(){}},setTimeout:fn=>{timers.set(++serial,fn);return serial;},
  clearTimeout:id=>timers.delete(id),setInterval:()=>99,clearInterval(){},
  matchMedia:q=>({matches:q.includes("min-width")?width>=Number(q.match(/\d+/)[0]):false}),
  addEventListener:(k,fn)=>{(handlers[k]||=[]).push(fn);}};
 context.window=context;vm.createContext(context);vm.runInContext(source,context);
 const flush=()=>{for(let i=0;timers.size&&i<30;i++){const batch=[...timers.values()];timers.clear();batch.forEach(fn=>fn());}};
 const fire=kind=>(handlers[kind]||[]).forEach(fn=>fn());
 const cards=[...document.querySelectorAll("article.daily-tips-card")];
 const visible=()=>cards.filter(c=>!c.hidden&&!c.hasAttribute("data-hu-home-offpage"));
 flush();assert.equal(visible().length,20);
 document.querySelector(".hu-home-tips-next").click();assert.equal(visible().length,20);assert.equal(visible()[0].dataset.index,"17");
 for(const w of [320,390,768,1200,1440,1920,2560]){width=w;fire("resize");assert.equal(visible().length,policy(w).size);}
 width=390;fire("resize");const input=document.querySelector("input");input.value="fűtés";
 cards.forEach((c,i)=>{c.hidden=i>=5;});input.dispatchEvent(new dom.Event("input",{bubbles:true}));flush();assert.equal(visible().length,5);
 input.value="";cards.forEach(c=>{c.hidden=false;});input.dispatchEvent(new dom.Event("input",{bubbles:true}));flush();assert.equal(visible().length,6);
 location.hash="#/kontakt";fire("hashchange");assert.equal(document.querySelectorAll("[data-hu-home-offpage]").length,0);assert.equal(cards.filter(c=>c.isConnected).length,37);
 location.hash="#/tippek-trukkok";fire("hashchange");flush();assert.equal(visible().length,6);assert.equal(document.querySelectorAll(".hu-home-tips-controls").length,1);
 assert.equal(document.getElementById("keep").textContent,"Más tartalom");
});
