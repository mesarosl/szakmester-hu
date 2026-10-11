const test=require("node:test"),assert=require("node:assert/strict");
const {parseHTML}=require("linkedom");
const vm=require("node:vm"),fs=require("node:fs");
const sandbox={module:{exports:{}},URL,URLSearchParams};
vm.runInNewContext(fs.readFileSync(__dirname+"/category-page-parity.js","utf8"),sandbox);
const {context,text,apply}=sandbox.module.exports;
test("native route, country and script are retained",()=>{
  for(const [url,locale,indexPage] of [
    ["https://www.werkbijons.eu/categorieen/", "nl",true],
    ["https://www.masterbun.ro/#/categorii/tamplar","ro",false],
    ["https://www.dobrymistrz.pl/kategorie","pl",true],
    ["https://www.fachmeister.eu/#/at/gewerke","de",true],
    ["https://www.mojmajstor.eu/?script=cyr#/srbija/kategorije","rsCyr",true],
    ["https://www.mojmajstor.eu/#/makedonija/zanati","mk",true],
  ]){const c=context(new URL(url));assert.equal(c.locale,locale);assert.equal(c.indexPage,indexPage);}
  assert.equal(context(new URL("https://www.fachmeister.eu/")).category,false);
});
test("text edits retain every React-owned element and its parent",()=>{
  const {document}=parseHTML("<h1>Old <em>title</em></h1>");
  const h=document.querySelector("h1"),em=h.querySelector("em");
  text(h,"Opisy zawodów");assert.equal(h.textContent,"Opisy zawodów");assert.equal(em.parentElement,h);
  text(h,"Opisy zawodów");assert.equal(em.parentElement,h);
});
test("index update retains input, links, descriptions and native IDs",()=>{
  const {document}=parseHTML("<main><header class='hero'><h1>Old</h1><p class='page-lead'>Old lead</p><input value='retained'></header><section><article><a href='/kategorie/stolarz'>Stolarz</a><p>Approved description</p><a href='/kategorie/stolarz/meble'>Child</a></article><article><a href='/kategorie/ciesla'>Cieśla</a></article></section></main>");
  const input=document.querySelector("input"),parent=input.parentElement;
  apply(document,new URL("https://www.dobrymistrz.pl/kategorie/"));
  assert.equal(document.querySelector("h1").textContent,"Opisy zawodów");
  assert.equal(input.parentElement,parent);assert.equal(input.value,"retained");
  assert.equal(document.querySelectorAll("a").length,3);
  assert.ok(document.body.textContent.includes("Approved description")||document.querySelector("main").textContent.includes("Approved description"));
  assert.equal(document.querySelectorAll("[data-country-category-card]").length,2);
});
test("approved additions use central IDs, retain legacy routes and participate in search",async()=>{
  const {document}=parseHTML("<html><head></head><body><main><header class='hero'><h1>Old</h1></header><input value=''><section><h2>Haus</h2><div><a href='/de/gewerke/zimmerer--1'>Zimmerer</a><a href='/de/gewerke/old--9'>Legacy</a></div></section></main></body></html>");
  Object.defineProperty(document,"currentScript",{value:{src:"https://www.fachmeister.eu/js/category-page-parity.js"}});
  const s={module:{exports:{}},URL,URLSearchParams,console,document,location:{href:"https://www.fachmeister.eu/de/gewerke"},window:{document,addEventListener(){},SzakmesterPublicCategoryReference:[{id:1,slug:"acs",group:"haz"},{id:2,slug:"smart-home",group:"haz"}]},MutationObserver:class{observe(){}},setTimeout(){return 1},clearTimeout(){},fetch:async()=>({ok:true,json:async()=>({entries:[{key:"category:smart-home",kind:"category",name:"Smart Home",shortDescription:"Approved text",canonical:"https://www.fachmeister.eu/de/gewerke/smart-home"}]})})};
  vm.runInNewContext(fs.readFileSync(__dirname+"/category-page-parity.js","utf8"),s);
  const run=()=>s.module.exports.apply(document,new URL(s.location.href));
  run();await new Promise(setImmediate);run();await new Promise(setImmediate);run();
  assert.equal(document.querySelector("main").dataset.countryCanonicalCategoryCount,"2");
  assert.equal(document.querySelectorAll("[data-country-added-category]").length,1);
  assert.ok(document.querySelector('a[href="/de/gewerke/old--9"]'));
  assert.equal(document.querySelectorAll("[data-country-legacy-category]").length,1);
  document.querySelector("input").value="smart";run();
  assert.equal(document.querySelector("[data-country-added-category]").dataset.countryCategorySearchHidden,"false");
  assert.equal(document.querySelector('a[href="/de/gewerke/zimmerer--1"]').dataset.countryCategorySearchHidden,"true");
  document.querySelector("input").value="";run();
  assert.equal(document.querySelector('a[href="/de/gewerke/zimmerer--1"]').dataset.countryCategorySearchHidden,"false");
});
test("localized copy preserves nodes and fallback search is stable across observer refreshes",async()=>{
  const {document}=parseHTML("<html><head></head><body><main><h1>Old</h1><input value=''><div><article><a href='/categorieen/manikur-mukorom'><h3>Manikűr/műköröm</h3><p>Old description</p></a></article></div></main></body></html>");
  Object.defineProperty(document,"currentScript",{value:{src:"https://www.werkbijons.eu/js/category-page-parity.js"}});
  const entry={slug:"manikur-mukorom",kind:"category",name:"Nagelstyling",shortDescription:"Nieuwe beschrijving",canonical:"https://www.werkbijons.eu/categorieen/manikur-mukorom",translationOriginal:{name:"Manikűr/műköröm",shortDescription:"Old description"}};
  const s={module:{exports:{}},URL,URLSearchParams,console,document,location:{href:"https://www.werkbijons.eu/categorieen/"},window:{document,addEventListener(){}},MutationObserver:class{observe(){}},setTimeout(){return 1},clearTimeout(){},fetch:async()=>({ok:true,json:async()=>({entries:[entry]})})};
  vm.runInNewContext(fs.readFileSync(__dirname+"/category-page-parity.js","utf8"),s);
  const run=()=>s.module.exports.apply(document,new URL(s.location.href)),h=document.querySelector("h3"),parent=h.parentElement;
  run();await new Promise(setImmediate);run();
  assert.equal(h.textContent,"Nagelstyling");assert.equal(h.parentElement,parent);
  assert.equal(document.querySelector("article p").textContent,"Nieuwe beschrijving");
  document.querySelector("article").remove();
  document.querySelector("input").value="nagelstyling";run();
  const result=document.querySelector("[data-country-localized-results]");
  assert.ok(result);assert.equal(result.querySelector("h3").textContent,"Nagelstyling");
  run();assert.equal(document.querySelector("[data-country-localized-results]"),result);
  document.querySelector("input").value="";run();
  assert.equal(document.querySelector("[data-country-localized-results]"),null);
});
