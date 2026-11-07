"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync(__dirname+"/home-tips.js","utf8");
test("all phone, tablet, desktop and ultrawide previews contain exactly two rows",()=>{
 const fn=source.match(/  function columns\(\) \{[\s\S]*?\n  \}/)[0];
 for(const [width,cols] of [[320,1],[379,1],[380,2],[390,2],[767,2],[768,3],[1024,3],[1200,4],[1440,5],[1920,6],[2400,10],[3840,10]]){
  const actual=vm.runInNewContext(fn+"\ncolumns()",{window:{matchMedia:q=>({matches:width>=Number(q.match(/\d+/)[0])})}});
  assert.equal(actual,cols);assert(source.includes("size = count * 2"));
 }
});
test("importance respects editorial flags, safety, season and freshness without mutating articles",()=>{
 const repair=fs.readFileSync("artifacts/szakmester/public/js/hu-tips-repair.js","utf8");
 const normalize=repair.slice(repair.indexOf("  function searchable("),repair.indexOf("  function matchesTipWords"));
 const rank=repair.slice(repair.indexOf("  function importantTips("),repair.indexOf("  window.HuPublicRepair.importantTipIds"));
 const context={};vm.createContext(context);vm.runInContext(normalize+rank+";this.rank=importantTips;",context);
 const tips=[{id:"new",title:"Közösségi hirdetés",date:"2026-11-03"},{id:"winter",title:"Téli autózás",date:"2026-11-01"},{id:"safety",title:"Szén-monoxid-érzékelő",date:"2026-10-01"},{id:"summer",title:"Nyári hőség és klíma",date:"2026-09-01"}];
 const original=JSON.stringify(tips);
 assert.deepEqual(Array.from(context.rank(tips,11),a=>a.id),["safety","winter","new","summer"]);
 assert.equal(context.rank(tips,7)[1].id,"summer");
 assert.equal(context.rank([...tips,{id:"owner",title:"Tulajdonosi kiemelés",featured:true}],11)[0].id,"owner");
 assert.equal(JSON.stringify(tips),original);
});
test("real module caps matching cards, prioritizes actual DOM order and restores the entire archive",()=>{
 const {parseHTML}=require("../node_modules/linkedom");
 const {document,window:dom}=parseHTML('<html><head></head><body><div id="keep">Más tartalom</div><section class="sn-section"><span class="sn-demo-badge">Próbamegjelenés</span><div class="sn-grid">Eredeti rövid cetlik</div><section id="daily-tips" data-daily-tips="hu"><div class="daily-tips-cards">'+Array.from({length:26},(_,i)=>`<article id="daily-tip-${i}" class="daily-tips-card"><button>Tipp ${i}</button></article>`).join("")+'</div></section></section></body></html>');
 Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/section-review.js",nonce:"test-nonce"}});
 let width=390;const handlers={},frames=[],location=new URL("https://www.szakmester.hu/");
 const context={document,location,URL,console,MutationObserver:class{observe(){}},
  requestAnimationFrame:fn=>frames.push(fn),matchMedia:q=>({matches:width>=Number(q.match(/\d+/)[0])}),
  addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)},HuPublicRepair:{importantTipIds:()=>["25","24","23","22"]}};
 context.window=context;vm.createContext(context);vm.runInContext(source,context);
 const flush=()=>{while(frames.length)frames.shift()();},fire=n=>{(handlers[n]||[]).forEach(f=>f());flush();};
 const cards=[...document.querySelectorAll("article")],visible=()=>cards.filter(c=>!c.hidden&&!c.hasAttribute("data-hu-home-offpage"));
 assert.equal(visible().length,4);assert.equal(document.querySelector(".daily-tips-cards").firstElementChild.id,"daily-tip-25");
 assert.equal(document.querySelector("style").nonce,"test-nonce");
 for(const [w,size]of [[320,2],[390,4],[768,6],[1200,8],[1440,10],[1920,12],[2560,20]]){width=w;fire("resize");assert.equal(visible().length,size);}
 width=390;cards.forEach((c,i)=>{c.hidden=i>=3});fire("hu-tips-feed-ready");assert.equal(visible().length,3);
 assert.equal(document.querySelectorAll(".hu-home-tips-more").length,1);
 location.hash="#/tippek-trukkok";fire("hashchange");
 assert.equal(document.querySelectorAll("[data-hu-home-offpage]").length,0);
 assert.equal(document.querySelector(".daily-tips-cards").firstElementChild.id,"daily-tip-0");
 assert.equal(document.querySelectorAll(".hu-home-tips-more").length,0);
 assert.equal(document.documentElement.hasAttribute("data-hu-home-tips-two-rows"),false);
 cards.forEach(c=>c.hidden=false);location.hash="#/";fire("hashchange");assert.equal(visible().length,4);
 assert.equal(cards.filter(c=>c.isConnected).length,26);assert.equal(document.getElementById("keep").textContent,"Más tartalom");
});
