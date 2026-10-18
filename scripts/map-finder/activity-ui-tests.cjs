"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const config=JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/map-finder-config.json","utf8")).variants.hu;
config.categories=[{id:"asztalos",name:"Asztalos"}];
const {window}=parseHTML('<html><head></head><body><header>Fejléc</header><main><div data-hu-map-placeholder></div><section id="keep">Meglévő tartalom</section></main><footer>Lábléc</footer></body></html>');
Object.defineProperty(window.HTMLSelectElement.prototype,"value",{
 configurable:true,get(){return this.getAttribute("data-value")||"";},set(v){this.setAttribute("data-value",String(v));}
});
window.Element.prototype.getClientRects=function(){return [{}];};
Object.defineProperty(Object.getPrototypeOf(window.document.querySelector("[data-hu-map-placeholder]").style),
 "getPropertyPriority",{configurable:true,value(){return "";}});
const location=new URL("https://www.szakmester.hu/");
let navigation="";
location.assign=url=>{navigation=url;};
const context={document:window.document,location,URL,URLSearchParams,console,Date,Promise,
 HTMLElement:window.HTMLElement,HTMLSelectElement:window.HTMLSelectElement,HTMLInputElement:window.HTMLInputElement,Event:window.Event,
 CustomEvent:window.CustomEvent,PopStateEvent:window.Event,addEventListener(){},dispatchEvent(){},
 history:{state:null,replaceState(a,b,url){location.href=String(url);}}};
context.window=context;
vm.createContext(context);
for(const file of ["core.js","view.js","hu-activity.js"])vm.runInContext(fs.readFileSync("scripts/map-finder/"+file,"utf8"),context);
const counts={totals:{masters:25,workers:2,jobs:1},counties:config.map.regions.map(r=>({
 county:r.name==="Csongrád"?"Csongrád-Csanád":r.name,masters:r.name==="Pest"?7:1,workers:0,jobs:0
}))};
const transport=async url=>({ok:true,json:async()=>String(url).includes("map-activity")?counts:[{parentSlug:"asztalos",slug:"butor",name:"Bútor"}]});
(async()=>{
 context.HuMapActivity.scan(config,transport,null);
 await new Promise(r=>setTimeout(r,5));
 const root=window.document.querySelector("[data-hu-map-activity]");
 assert(root);assert.equal(root.querySelectorAll("[data-region-id]").length,20);
 assert.equal(root.querySelectorAll("table td")[0].textContent,"25");
 assert.equal(root.querySelector("[role=status]").textContent,"");
 assert(root.querySelector("select").textContent.includes("Csongrád-Csanád"));
 root.querySelector('[data-region-id="pest"]').dispatchEvent(new window.Event("click",{bubbles:true}));
 assert.equal(root.querySelector("select").value,"pest");
 assert.equal(root.querySelector("caption").textContent,"Pest");
 assert.equal(root.querySelectorAll("table td")[0].textContent,"7");
 assert.equal(location.searchParams.get("county"),"Pest");
 assert.equal(location.hash,"","County selection must not navigate away");
 root.querySelector("form").dispatchEvent(new window.Event("submit",{bubbles:true,cancelable:true}));
 assert(navigation.includes("/szakmesterek_"));
 assert(navigation.includes("county=Pest"));
 assert(window.document.getElementById("keep"));
 assert.equal(window.document.querySelector("footer").textContent,"Lábléc");
 context.HuMapActivity.cleanup();
 location.href="https://www.szakmester.hu/munka-feladas.php";
 window.document.querySelector("main").innerHTML='<h1>Munka meghirdetése</h1><form id="intake"><input name="county" value=""><input name="title" value="Megőrzendő piszkozat"></form>';
 context.HuMapActivity.scan(config,transport,null);
 await new Promise(r=>setTimeout(r,5));
 const compact=window.document.querySelector("[data-hu-map-activity]");
 compact.querySelector('[data-region-id="budapest"]').dispatchEvent(new window.Event("click",{bubbles:true}));
 assert.equal(window.document.querySelector('#intake input[name="county"]').value,"Budapest");
 assert.equal(window.document.querySelector('#intake input[name="title"]').value,"Megőrzendő piszkozat");
 compact.querySelector("form").dispatchEvent(new window.Event("submit",{bubbles:true,cancelable:true}));
 assert(navigation.startsWith("https://www.szakmester.hu/#/szakmesterek_"));
 assert(navigation.includes("county=Budapest"));
 console.log("PASS: canonical 20-county stats, Csongrád alias, map→quick field, county-only submit→masters, other content preserved.");
 console.log("PASS: standalone intake county prefill preserves other fields and quick search leaves PHP for the SPA.");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
