"use strict";
const {parseHTML}=require("../node_modules/linkedom"),vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/hu-approved-prices.js","utf8");
const plans=JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/pricing-default.json","utf8")).plans;
(async()=>{
 const {document,window}=parseHTML('<html><head></head><body><section data-package-section>'+plans.map(p=>'<article data-package-card><h3>'+p.name+'</h3><p class="modern-package-description">Eredeti leírás</p><ul><li>Eredeti lehetőség</li></ul><button data-package-toggle>Részletek</button></article>').join('')+'</section></body></html>');
 const script=document.createElement("script");script.src="https://www.szakmester.hu/js/hu-approved-package-prices.js";
 Object.defineProperty(document,"currentScript",{value:script});
 const mutations=[];
 vm.runInNewContext(source,{window,document,location:{hostname:"www.szakmester.hu"},URL,setTimeout:fn=>fn(),
  MutationObserver:class{constructor(fn){mutations.push(fn);}observe(){}},
  fetch:async()=>({ok:true,json:async()=>({plans})})});
 await new Promise(resolve=>setImmediate(resolve));
 const cards=[...document.querySelectorAll("[data-package-card]")];
 assert.deepEqual(cards.map(c=>c.querySelector(".hu-package-price").textContent),["1 100 Ft/hó","1 700 Ft/hó","3 200 Ft/hó"]);
 assert(cards[1].textContent.includes("6 hónapig ajándék Profi"));
 assert(cards[1].textContent.includes("első 600 magyarországi"));
 assert(cards[1].textContent.includes("nem vált automatikusan fizetős"));
 assert.equal(document.querySelectorAll(".hu-package-gift").length,1);
 assert.equal(document.querySelectorAll("[data-package-toggle]").length,3);
 mutations.forEach(fn=>fn());
 assert.equal(document.querySelectorAll("[data-hu-approved-price]").length,3,"Repeated scan does not duplicate content");
 assert(cards.every(c=>c.querySelector("li").textContent==="Eredeti lehetőség"),"Existing features preserved");
 assert(cards.every(c=>c.querySelector("[data-hu-approved-price]").hasAttribute("data-package-information")),"Modal can copy approved information");
 console.log("PASS: three approved HUF fees, six-month Profi gift, activation condition, no automatic paid conversion, original features/buttons preserved, idempotent rendering, popup information contract.");
})().catch(error=>{console.error(error);process.exitCode=1;});
