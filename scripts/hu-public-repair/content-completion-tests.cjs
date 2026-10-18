"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-content-completion.js","utf8");
const pages=["arjegyzek","munkat-keresok","hirdetes-feladasa","kontakt","mesterek-hirdetesei","munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"];
for(const route of pages){
 let fixture='<html lang="hu"><head></head><body><main><h1>Meglévő oldal</h1><form><input name="existing" value="Megőrzendő"><button>Beküldés</button></form></main><footer>Meglévő lábléc</footer></body></html>';
 if(route==="kontakt")fixture=fixture.replace("<main>","<div id='page'><div class='hero'>").replace("</h1>","</h1></div>").replace("</main>","</div>");
 const{window}=parseHTML(fixture);
 const d=window.document,form=d.querySelector("form"),input=d.querySelector("input");
 Object.defineProperty(d,"currentScript",{value:{src:"https://www.szakmester.hu/js/hu-content-completion.js"}});
 Object.defineProperty(d,"readyState",{value:"complete"});
 const callbacks=[],context={window:{},document:d,location:{href:"https://www.szakmester.hu/#/"+route,pathname:"/",hash:"#/"+route},URL,
  addEventListener(){},setTimeout(fn){callbacks.push(fn);return callbacks.length;},clearTimeout(){},
  MutationObserver:class{observe(){}}};
 vm.runInNewContext(source,context);callbacks.splice(0).forEach(fn=>fn());
 assert.equal(d.querySelectorAll("[data-hu-service-guide]").length,1,route+": guide");
 if(route==="kontakt")assert.ok(d.querySelector("#page [data-hu-service-guide]"),"Non-main page wrapper supported");
 assert.ok(d.querySelectorAll("details summary").length>=3);
 assert.equal(d.querySelector("form"),form);assert.equal(d.querySelector("input"),input);
 if(route==="kontakt")assert.ok(form.classList.contains("hu-contact-readable"),"Contact labels remain readable");
 assert.equal(input.getAttribute("value"),"Megőrzendő");
 assert.equal(d.querySelector("footer").textContent,"Meglévő lábléc");
 assert.equal(d.body.lastElementChild,d.querySelector("footer"),"Footer remains last");
 assert.ok(d.querySelector("[data-hu-service-guide] a").href.startsWith("https://www.szakmester.hu/"));
 vm.runInNewContext(source,context);
 assert.equal(d.querySelectorAll("[data-hu-service-guide]").length,1,"No duplicates");
}
const access=fs.readFileSync("scripts/hu-public-repair/private-data.htaccess","utf8");
assert.match(access,/RewriteRule \^ - \[F,L\]/);
assert.doesNotMatch(access,/Deny from|Require all granted/i);
console.log("PASS: six contextual guides, real destination links, preserved forms/entered values/footer, repeat-load guard and fail-closed access rules.");
