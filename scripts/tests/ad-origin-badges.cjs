"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom");
const {document}=parseHTML('<html><head></head><body></body></html>');
document.body.innerHTML='<article class="proba-card" data-proba-kind="worker" data-is-test="true">Próba</article>';
const window={addEventListener(){}};
Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/ad-card-presentation.js?v=test",dataset:{}}});
const context={window,document,location:new URL("https://www.szakmester.hu/"),URL,Map,Set,console,
  MutationObserver:class{observe(){}},fetch:async()=>({ok:true,json:async()=>({ok:true,records:[]})})};
vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/ad-card-presentation.js","utf8"),context);
const decorate=window.HuAdCardPresentation.decorate;
assert.equal(document.querySelector(".proba-card").getAttribute("data-ad-origin-logo"),"true");
for(const type of ["master","worker","company"]){
  for(const country of ["HU","AT","DE","RO","PL","NL","HR","RS","IT"]){
    const card=document.createElement("article");
    const child=document.createElement("button");card.append(child);
    decorate(card,{originCountryName:"",originCountryCode:country},type);
    assert.equal(card.getAttribute("data-ad-origin-logo"),"true",type+" "+country);
    assert(card.getAttribute("data-ad-origin-legend"));
    assert(card.getAttribute("style").includes("webp"));
    assert.equal(card.firstElementChild,child,"App-owned content must not move");
  }
}
const promo=document.createElement("article");
promo.dataset.originCountry="ro";
decorate(promo,{},"worker");
assert.equal(promo.getAttribute("data-ad-origin-country"),"Románia");
assert(promo.getAttribute("style").includes("masterbun-kis-logo.webp"));
const explicit=document.createElement("article");
decorate(explicit,{originCountryName:"Románia",publicationCountry:"HU"},"master");
assert.equal(explicit.getAttribute("data-ad-origin-country"),"Románia","Destination must not replace origin");
const job=document.createElement("article");decorate(job,{originCountry:"HU"},"job");
assert.equal(job.hasAttribute("data-ad-presentation-frame"),false,"No unrelated change to work posts");
console.log("Compact origin logos verified across master/worker/company cards, countries and native metadata.");
