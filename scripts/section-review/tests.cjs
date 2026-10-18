"use strict";
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),{parseHTML}=require("../node_modules/linkedom");
const {html,php}=require("./publish.cjs");
const {window}=parseHTML('<html><head></head><body><header id="site-header">Fejléc</header><nav>Menü</nav><main><section id="hero"><h1>Bevezető</h1></section><section id="ads"><h2>Hirdetések</h2><article data-master-id="test-one">Próba</article></section><form><input name="county" value="Pest"></form></main><footer>Lábléc</footer></body></html>');
Object.defineProperty(window.document,"currentScript",{value:{src:"https://www.szakmester.hu/js/section-review.js"}});
window.Element.prototype.getClientRects=function(){return [{}];};
window.Element.prototype.getBoundingClientRect=function(){return {width:500,height:70,top:10,left:0,right:500,bottom:80};};
const location=new URL("https://www.szakmester.hu/"),store=new Map();
const ctx={window:null,document:window.document,location,URL,Node:window.Node,innerHeight:1000,innerWidth:1200,scrollX:0,scrollY:0,
 getComputedStyle:()=>({visibility:"visible"}),fetch:async()=>({ok:true,json:async()=>({routes:{}})}),
 localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},MutationObserver:class{observe(){}},
 addEventListener(){},setTimeout:fn=>setTimeout(fn,0),clearTimeout,console};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+"/public.js","utf8"),ctx);
(async()=>{
 await new Promise(r=>setTimeout(r,20));
 const doc=window.document;
 assert.equal(doc.querySelector("header").getAttribute("data-review-section"),"1.1");
 const heroId=doc.querySelector("#hero").getAttribute("data-review-section");
 doc.querySelector("main").appendChild(doc.querySelector("#hero"));ctx.SectionReview.snapshot();
 assert.equal(doc.querySelector("#hero").getAttribute("data-review-section"),heroId,"Moved block keeps identity");
 assert.equal(doc.querySelector('input[name="county"]').value,"Pest");
 assert(doc.querySelector("article[data-master-id]"));assert(doc.querySelector("footer"));
 location.hash="#/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";ctx.SectionReview.snapshot();
 assert.equal(doc.querySelector("header").getAttribute("data-review-section"),"2.1");
 location.hash="#/szakmesterek_mesterek_szakemberek";ctx.SectionReview.snapshot();
 assert.equal(doc.querySelector("header").getAttribute("data-review-section"),"3.1");
 const marked=html("<html><body>Megőrzendő tartalom</body></html>","v1");
 assert(marked.includes("Megőrzendő tartalom"));assert.equal((html(marked,"v2").match(/data-section-review-loader/g)||[]).length,1);
 const wrapped=php('<?php declare(strict_types=1); ?><html><body>Űrlap</body></html>',"abc");
 require("node:child_process").execFileSync("php",["-l"],{input:wrapped});
 assert(wrapped.includes("Űrlap"));
 console.log("PASS: page prefixes 1/2/3, retained block references, no content/input removal, idempotent HTML/PHP injection.");
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
