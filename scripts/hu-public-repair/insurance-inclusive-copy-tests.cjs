"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/section-review.js","utf8");
const start=source.indexOf("  function extendHomeInsurance(){"),end=source.indexOf("  function removeHomeInformation",start);
assert(start>=0&&end>start);
const code=source.slice(start,end)+";extendHomeInsurance();";
for(const supplement of [false,true]){
 const {document}=parseHTML(`<html><body><section><div><h2 id="insurance-heading">Védett szakember =<br><span>sikeres vállalkozás</span></h2><p>Felelősségbiztosítás nélkül minden munkánál kockára teszi az egész vállalkozását.</p>${supplement?'<div data-hu-insurance-residential>Korábban jóváhagyott lakossági tájékoztató</div>':''}</div><form><input name="name" value="Megőrzendő"><input name="consent" type="checkbox"></form></section></body></html>`);
 const form=document.querySelector("form"),input=form.querySelector("input"),span=document.querySelector("h2 span"),text=document.querySelector("h2").firstChild;
 const context={document,route:()=>"/",host:"szakmester.hu",base:{pathname:"/"},Array};
 vm.runInNewContext(code,context);
 assert.match(document.querySelector("h2").textContent,/Biztosítás\s*mindenkinek/);
 assert.match(document.querySelector("p").textContent,/magánszemélyeknek, családoknak, mestereknek és vállalkozásoknak/);
 assert.match(document.querySelector("p").textContent,/lakossági vagy vállalkozói/);
 assert.equal(document.querySelector("h2 span"),span);assert.equal(document.querySelector("h2").firstChild,text);
 assert.equal(document.querySelector("form"),form);assert.equal(form.querySelector("input"),input);assert.equal(input.value,"Megőrzendő");
 vm.runInNewContext("extendHomeInsurance();",context);
 assert.equal(document.querySelectorAll("[data-hu-insurance-residential]").length,1);
 if(supplement)assert.match(document.querySelector("[data-hu-insurance-residential]").textContent,/Korábban jóváhagyott/);
}
const {document}=parseHTML('<html><body><div><h2 id="insurance-heading">Védett szakember = sikeres vállalkozás</h2><p>Felelősségbiztosítás nélkül</p></div></body></html>');
vm.runInNewContext(code,{document,route:()=>"/",host:"fachmeister.eu",base:{pathname:"/"},Array});
assert.match(document.querySelector("h2").textContent,/Védett szakember/);
console.log("PASS inclusive primary heading/introduction, existing supplement retained, no duplicates, React text nodes/form/input values unchanged, HU-only.");
