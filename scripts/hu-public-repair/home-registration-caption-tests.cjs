"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-function-repairs-v2.js","utf8");
for(const path of ["/","/#/","/kontakt"]){
 for(const wrapper of ["main","div"]){
 for(const caption of ["E-mailes regisztráció.","A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.","Másik tájékoztató."]){
  const{window}=parseHTML(`<html><head></head><body><header><p id="top">Novemberben kezdünk. E-mailes regisztráció már elérhető.</p><a href="/registration.php">Regisztráció</a></header><${wrapper}><h1>Tájékoztató</h1><section role="status"><p id="caption">${caption}</p><p id="map">A térkép, a szakmakategóriák és a tájékoztató oldalak továbbra is elérhetők.</p></section></${wrapper}><footer><p id="footer">E-mailes regisztráció.</p></footer></body></html>`);
  const document=window.document;
  Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/hu-function-repairs-v2.js"}});
  Object.defineProperty(document,"readyState",{value:"complete"});
  const frames=[],context={window:{},document,location:new URL("https://www.szakmester.hu"+path),
   URL,WeakSet,Element:window.Element,MutationObserver:class{observe(){}},requestAnimationFrame:f=>frames.push(f),addEventListener(){}};
  vm.runInNewContext(source,context);while(frames.length)frames.shift()();
  assert.equal(document.getElementById("caption").style.getPropertyValue("display")==="none",path!=="/kontakt"&&caption!=="Másik tájékoztató.");
  for(const id of ["map","top","footer"])assert.notEqual(document.getElementById(id).style.getPropertyValue("display"),"none");
  assert.ok(document.querySelector('a[href="/registration.php"]'));
 }
 }
}
const selector='section[role="status"].border-amber-200.bg-amber-50';
for(const[html,count]of [
 ['<section id="notice" class="border-amber-200 bg-amber-50" role="status"><p id="caption">E-mailes regisztráció.</p><p>Térkép és kategóriák</p></section>',1],
 ['<section id="notice" class="border-amber-200 bg-amber-50" role="status"><p>Térkép és kategóriák</p></section>',1],
 ['<section role="status"><p>Másik értesítés</p><p>További részletek</p></section>',0]
]){
 const{window}=parseHTML(html);assert.equal(window.document.querySelectorAll(selector).length,count);
 if(count)assert.equal(window.document.querySelector(selector).id,"notice");
}
assert.ok(fs.readFileSync("artifacts/szakmester/index.html","utf8").includes('id="hu-home-registration-caption"'));
assert.ok(!fs.readFileSync("artifacts/szakmester/src/pages/InformationalHome.tsx","utf8").includes("A térkép, a szakmakategóriák és a tájékoztató oldalak továbbra is elérhetők."));
console.log("PASS: only the slider-to-map notice removed in old/new layouts; upper strip, registration links and unrelated status panels preserved.");
