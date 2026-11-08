"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const catalogue=JSON.parse(fs.readFileSync("generated-artifacts/hu-shop-product-redesign/public-categories.json","utf8"));
const {document,window:dom}=parseHTML('<html><body><main id="master-market" data-type="all" data-base="" data-endpoint="/php/master-suite.php"><form id="market-search"><input name="q"><button>Keresés</button><section id="market-categories" hidden></section></form><p id="market-count"></p><section id="market-results"></section></main></body></html>');
const location={href:"https://www.szakmester.hu/premium-shop/index.php",search:"",pathname:"/premium-shop/index.php"};
const fetch=async(url)=>{
 const params=new URL(url,location.href).searchParams;
 return {ok:true,json:async()=>params.get("action")==="categories"
  ?{ok:true,categories:catalogue.filter(c=>c.transaction_type===params.get("transaction_type"))}
  :{ok:true,products:[{id:"a".repeat(32),title:"Valódi termék",price:6999,trade_type:"sale",images:[]}],total:1}};
};
const context=vm.createContext({document,window:{location,dispatchEvent:()=>{}},location,history:{replaceState:()=>{}},fetch,URL,URLSearchParams,Intl,CustomEvent:dom.CustomEvent,console});
vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-suite-market.js","utf8"),context);
(async()=>{
 await new Promise(resolve=>setImmediate(resolve));
 const input=document.querySelector('input[name="q"]'),panel=document.getElementById("market-categories");
 const enter=value=>{input.value=value;input.dispatchEvent(new dom.Event("input",{bubbles:true}))};
 assert(panel.hidden);assert.equal(panel.querySelectorAll("a").length,0);
 assert.equal(document.querySelectorAll(".market-product-card").length,1);
 assert.equal(document.querySelectorAll("details").length,0);
 enter("polo");assert(!panel.hidden);
 assert([...panel.querySelectorAll("a")].some(a=>a.getAttribute("href").includes("SHOP210_SZAKMESTER_POLOK")));
 assert.equal(document.querySelectorAll(".market-product-card").length,1);
 enter("");assert(panel.hidden);assert.equal(panel.querySelectorAll("a").length,0);
 enter("a");assert(panel.querySelectorAll("a").length<=12);
 document.body.dispatchEvent(new dom.Event("click",{bubbles:true}));assert(panel.hidden);
 const rental=catalogue.find(c=>c.transaction_type==="RENTAL");
 enter(rental.name);assert([...panel.querySelectorAll("a")].some(a=>a.getAttribute("href").includes("type=rental&category="+rental.seed_key)));
 enter("NINCS_ILYEN_KATEGORIA_123");assert.equal(panel.querySelectorAll("a").length,0);
 console.log("PASS: no category wall/default list; accent-insensitive search-only suggestions; products remain visible; clearing/outside dismiss; bounded results and rental links.");
})().catch(e=>{console.error(e);process.exitCode=1});
