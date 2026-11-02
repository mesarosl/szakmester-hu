"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom"),{patch}=require("./sections-only.cjs");
const source=patch(fs.readFileSync(__dirname+"/public.js","utf8"));
test("new numbering is enabled only for HU and its own preview",()=>{
  const fn=source.match(/function sectionsOnly\(\)\{[\s\S]*?\n  \}/)[0];
  for(const host of ["fachmeister.eu","masterbun.ro","mojmajstor.eu"]){
    assert.equal(vm.runInNewContext("("+fn+")()",{host,base:new URL("https://"+host+"/at/")}),false);
  }
  assert.equal(vm.runInNewContext("("+fn+")()",{host:"localhost",base:new URL("https://localhost/szakmester/")}),true);
});
test("HU hides review numbers while retaining content and legacy layout hooks",async()=>{
  const {window}=parseHTML('<html><head></head><body><header id="header">Fejléc</header><nav>Menü</nav><main><section id="hero" data-review-section="1.20"><h1>Magyar tartalom</h1><section id="nested">Belső szekció</section><article id="card">Hirdetés</article><form><input value="Pest"><button>Mehet</button></form></section><section id="news"><h2>Hírek</h2></section></main><footer>Lábléc</footer></body></html>');
  const document=window.document;
  Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/section-review.js"}});
  window.Element.prototype.getClientRects=()=>[{}];
  window.Element.prototype.getBoundingClientRect=()=>({width:500,height:100,top:10,left:0,right:500,bottom:110});
  const ctx={document,location:new URL("https://www.szakmester.hu/"),URL,Node:window.Node,innerHeight:1000,innerWidth:1200,getComputedStyle:()=>({visibility:"visible"}),fetch:async()=>({ok:true,json:async()=>({routes:{"/":{page:"1",blocks:{stale:{number:900}}}}})}),localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{observe(){}},addEventListener(){},setTimeout:fn=>setTimeout(fn,0),console};
  ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
  await new Promise(r=>setTimeout(r,30));
  assert.deepEqual(Array.from(ctx.SectionReview.page().sections,r=>r.id),["1.1","1.2","1.3","1.4","1.5"]);
  assert.equal(document.querySelector("#hero").getAttribute("data-review-section"),"1.20");
  for(const selector of ["#nested","#card","form","button","input"])assert(!document.querySelector(selector).hasAttribute("data-review-visible-section"));
  assert.equal(document.querySelector("input").value,"Pest");
  assert.equal(document.querySelectorAll(".review-number").length,0,"Retired HU numbering creates no visible badges");
  const late=document.createElement("section");late.innerHTML="<h2>Később betöltődő szekció</h2>";document.querySelector("main").prepend(late);
  ctx.SectionReview.snapshot();
  assert.deepEqual(Array.from(ctx.SectionReview.page().sections,r=>r.id),["1.1","1.2","1.3","1.4","1.5","1.6"]);
  assert.equal(late.getAttribute("data-review-visible-section"),"1.3");
  assert.equal(document.querySelector("footer").getAttribute("data-review-visible-section"),"1.6");
  assert.equal(document.querySelectorAll(".review-number").length,0,"Late sections must not restore badges");
  assert.equal(patch(source),source);
});
