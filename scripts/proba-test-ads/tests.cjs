"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),{execFileSync}=require("node:child_process");
const {parseHTML}=require("../node_modules/linkedom"),catalog=require("./catalog.cjs"),patch=require("./release-tools.cjs");
const code=fs.readFileSync(__dirname+"/public.js","utf8");let passed=0;
async function page(address,markup='<main><h1>Original page</h1><p id="original">Original content</p></main><footer>Original footer</footer>'){
 const url=new URL(address),{window}=parseHTML("<!doctype html><html><head></head><body>"+markup+"</body></html>"),calls=[];
 window.__probaTestAdsInstalled=false;
 Object.defineProperty(window.document,"currentScript",{value:{src:url.origin+"/js/proba-test-ads.js?v=test"}});
 window.HTMLDialogElement=window.HTMLElement;
 window.HTMLElement.prototype.showModal=function(){this.open=true;};
 window.HTMLElement.prototype.close=function(){this.open=false;};
 const context={window,document:window.document,Element:window.Element,URL,URLSearchParams,location:url,history:{state:{},replaceState(_,__,address){url.href=address;}},console,
  fetch:async(input,options)=>{calls.push({url:String(input),options});return{ok:true,json:async()=>structuredClone(catalog)};},
  requestAnimationFrame:fn=>setTimeout(fn,0),MutationObserver:window.MutationObserver,setTimeout};
 vm.runInNewContext(code,context);
 await new Promise(resolve=>setTimeout(resolve,15));
 return {window,document:window.document,calls,url};
}
(async()=>{
 assert.equal(catalog.items.length,6);
 for(const item of catalog.items){assert(item.isTest&&!item.isRealMember&&!item.countInRealStatistics&&!item.canOrder&&!item.canRent&&!item.canSendMessages);assert.equal(item.title,"Próba");}passed+=7;
 const homes=[["szakmester.hu","/","hu"],["masterbun.ro","/","ro"],["dobrymistrz.pl","/","pl"],["werkbijons.eu","/","nl"],["fachmeister.eu","/at","de"],["fachmeister.eu","/de","de"],
 ["mojmajstor.eu","/hrvatska","hr"],["mojmajstor.eu","/slovenija","sl"],["mojmajstor.eu","/srbija","sr"],["mojmajstor.eu","/srbija?script=cyr","sr-Cyrl"],["mojmajstor.eu","/bosna","bs"],["mojmajstor.eu","/crna-gora","cnr"],["mojmajstor.eu","/makedonija","mk"],["mastrolavoro.it","/","it"]];
 for(const [host,path,locale]of homes){
  const p=await page("https://www."+host+path);
  assert.equal(p.document.querySelectorAll("[data-proba-kind]").length,6,host+path);
  assert.equal(p.document.querySelector("[data-proba-test-ads]").lang,locale);
  assert.equal(p.document.querySelector("#original").parentElement.tagName,"MAIN");
  assert.equal(p.document.querySelector("body").lastElementChild.tagName,"FOOTER");
  assert(p.calls.every(c=>c.options.credentials==="omit"&&!c.options.method));passed++;
 }
 for(const [path,ids]of [["/szakmesterek",["master"]],["/munkat-keresok",["worker"]],["/mester-hirdetesek",["ad"]],["/premium-shop/index.php?type=sale",["flower"]],["/premium-shop/index.php?type=rental",["mixer"]],["/premium-shop/index.php?type=all",["flower","mixer"]]]){
  const p=await page("https://www.szakmester.hu"+path);
  assert.deepEqual([...p.document.querySelectorAll("[data-proba-kind]")].map(n=>n.dataset.probaKind),ids);passed++;
 }
 for(const [host,path]of [["masterbun.ro","/magazin/"],["dobrymistrz.pl","/sklep/"],["werkbijons.eu","/webshop/"],["fachmeister.eu","/at/webshop"],["fachmeister.eu","/de/webshop"],["mojmajstor.eu","/slovenija/spletna-trgovina"],["mojmajstor.eu","/srbija/veb-prodavnica"]]){
  const p=await page("https://www."+host+path);assert.deepEqual([...p.document.querySelectorAll("[data-proba-kind]")].map(n=>n.dataset.probaKind),["flower","mixer"]);passed++;
 }
 const native=await page("https://www.szakmester.hu/premium-shop/index.php?type=sale",'<main id="master-market"><h1>Shop</h1><div id="market-results"></div></main><footer>Footer</footer>');
 assert.equal(native.document.querySelector("[data-proba-test-ads]").parentElement.id,"market-results");passed++;
 const switched=await page("https://www.mojmajstor.eu/hrvatska",'<main id="old"><h1>Old country</h1></main><main id="new" hidden><h1>New country</h1></main><footer>Footer</footer>');
 switched.document.getElementById("old").hidden=true;switched.document.getElementById("new").hidden=false;
 switched.url.href="https://www.mojmajstor.eu/srbija?script=cyr";
 switched.window.dispatchEvent(new switched.window.Event("hashchange"));
 await new Promise(resolve=>setTimeout(resolve,15));
 assert.equal(switched.document.querySelector("[data-proba-test-ads]").parentElement.id,"new");
 assert.equal(switched.document.querySelector("[data-proba-test-ads]").lang,"sr-Cyrl");passed++;
 const detail=await page("https://www.szakmester.hu/?proba=flower");
 const modal=detail.document.querySelector("#proba-test-dialog");assert(modal?.open);assert(modal.textContent.includes("info@proba.com"));passed++;
 detail.document.querySelector("[data-proba-simulate]").dispatchEvent(new detail.window.Event("click",{bubbles:true}));
 assert(detail.document.querySelector("[data-proba-result]").textContent.includes("Nem jött létre"));assert.equal(detail.calls.length,1);passed++;
 for(const path of ["/registration.php","/admin/","/master/dashboard.php","/munkakereso-jelentkezes.php?mode=login"]){
  const p=await page("https://www.szakmester.hu"+path);assert.equal(p.document.querySelectorAll("[data-proba-test-ads]").length,0);passed++;
 }
 const html=patch.html("<html><body>Original</body></html>","abc");assert(html.includes('data-proba-loader'));assert.equal(patch.html(html,"abc"),html);passed++;
 for(const php of ["<?php\ndeclare(strict_types=1);\necho '<body>Original</body>';","<?php\n$x=1;?>\n<body>Original</body>"]){
  execFileSync("php",["-l"],{input:patch.php(php,"abc")});passed++;
 }
 console.log("PASS: "+passed+" catalog, localization, placement, private-page, read-only action and release checks");
})().catch(error=>{console.error(error);process.exitCode=1});
