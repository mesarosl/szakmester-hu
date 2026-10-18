"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-function-repairs-v2.js","utf8");
(async()=>{
 for(const route of ["/webshop","/"]){
  const{window}=parseHTML('<html><head></head><body><p data-hu-market-entry>Az eladási és bérlési kategóriák megnyitása →</p><header id="original-header"><a href="https://www.szakmester.hu/#/webshop">Online piac és bérlés</a></header><main><h1>Eredeti tartalom</h1><div id="original-market"></div></main></body></html>');
  const document=window.document;
  Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/hu-function-repairs-v2.js"}});
  Object.defineProperty(document,"readyState",{value:"complete"});
  const location=new URL("https://www.szakmester.hu"+route);
  const callbacks=[];
  const context={window:{},document,location,URL,WeakSet,Element:window.Element,
   MutationObserver:class{observe(){}},requestAnimationFrame:fn=>callbacks.push(fn),
   addEventListener(){},fetch(){throw Error("No network expected");}};
  vm.runInNewContext(source,context);
  while(callbacks.length)callbacks.shift()();
  assert.equal(document.querySelectorAll("[data-hu-market-entry]").length,0);
  assert.equal(document.body.firstElementChild.id,"original-header");
  assert.ok(document.getElementById("original-market"));
  assert.equal(document.querySelector("header a").getAttribute("href"),"https://www.szakmester.hu/premium-shop/index.php");
 }
 console.log("PASS: unwanted strip removed on shop and after navigation; header, original content and market navigation preserved.");
})().catch(e=>{console.error(e);process.exitCode=1;});
