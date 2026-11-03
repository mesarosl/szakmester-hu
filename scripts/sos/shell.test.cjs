"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {execFileSync}=require("node:child_process"),{parseHTML}=require("../node_modules/linkedom");
const root=path.resolve(__dirname,"../.."),view=path.join(root,"artifacts/szakmester/public/php/sos-view.php");
function render(base=".",embedded=false){
 const php=`require_once ${JSON.stringify(path.join(path.dirname(view),"sos-core.php"))};$sosBase=${JSON.stringify(base)};$sosContext=["brand"=>"Szakmester.hu","domain"=>"szakmester.hu"];$sosCategories=sosCategories();$_GET=${embedded?'["view"=>"master"]':"[]"};require ${JSON.stringify(view)};`;
 return parseHTML(execFileSync("php",["-r",php],{encoding:"utf8"})).document;
}
test("SOS uses the actual shared header, notice and footer with the native market route",()=>{
 const doc=render();
 assert.equal(doc.querySelectorAll("header").length,1);
 assert.equal(doc.querySelectorAll("footer").length,1);
 assert(doc.querySelector(".market-site-page > header .site-desktop-navigation"));
 assert(doc.querySelector(".market-site-page > footer[data-platform-final-footer]"));
 assert.equal(doc.querySelectorAll(".sos-header,.sos-site-navigation,.sos-mobile-navigation,.sos-footer").length,0);
 assert.equal([...doc.querySelectorAll("a")].filter(a=>a.textContent.trim()==="Webshop"||/\/(?:#\/)?webshop(?:$|[?#])/.test(a.getAttribute("href"))).length,0);
 const market=[...doc.querySelectorAll("header a,footer a")].filter(a=>a.textContent.trim()==="Online piac és bérlés");
 assert(market.length>=3);market.forEach(a=>assert.equal(a.getAttribute("href"),"https://www.szakmester.hu/premium-shop/index.php"));
 assert(doc.querySelector('a[href="#sos-master-area"]'));
 for(const part of ["header","notice","footer"]){
  const fragment=execFileSync("php",["-r",`require ${JSON.stringify(path.join(root,"artifacts/szakmester/public/php/market-site-shell.php"))};marketSiteRenderSnapshot("${part}");`],{encoding:"utf8"});
  assert(doc.documentElement.outerHTML.includes(parseHTML(fragment).document.toString().replace(/^<!DOCTYPE html>/i,"")));
 }
});
test("SOS requests, master controls and story images are preserved against the captured live baseline",{skip:!fs.existsSync(path.join(root,"generated-artifacts/sos-shared-shell/before.html"))},()=>{
 const before=parseHTML(fs.readFileSync(path.join(root,"generated-artifacts/sos-shared-shell/before.html"),"utf8")).document,after=render();
 const fields=doc=>[...doc.querySelectorAll("#sos-app input,#sos-app select,#sos-app textarea")].map(n=>[n.tagName,n.id,n.getAttribute("name"),n.getAttribute("type"),n.hasAttribute("required")]);
 assert.deepEqual(fields(after),fields(before));
 const ids=doc=>[...doc.querySelectorAll(".sos-main-grid [id]")].map(n=>n.id);
 assert.deepEqual(ids(after),ids(before));
 const images=doc=>[...doc.querySelectorAll("#sos-app picture img")].map(n=>[n.getAttribute("src"),n.getAttribute("alt")]);
 assert.deepEqual(images(after),images(before));
});
test("shared mobile navigation opens, closes and handles Escape without replacing SOS forms",()=>{
 const doc=render(),location=new URL("https://www.szakmester.hu/sos-mentoszolgalat.php");
 const window={matchMedia:()=>({addEventListener(){}})};
 vm.runInNewContext(fs.readFileSync(path.join(root,"artifacts/szakmester/public/js/market-site-shell.js"),"utf8"),{document:doc,window,location});
 const button=doc.querySelector('.site-mobile-navigation-toggle[aria-controls="paused-mobile-navigation"]'),panel=doc.getElementById("paused-mobile-navigation");
 assert(button&&panel);button.click();assert.equal(button.getAttribute("aria-expanded"),"true");assert.equal(panel.hidden,false);
 button.click();assert.equal(button.getAttribute("aria-expanded"),"false");assert.equal(panel.hidden,true);
 button.click();const escape=new (doc.defaultView.Event)("keydown",{bubbles:true});escape.key="Escape";doc.dispatchEvent(escape);assert.equal(panel.hidden,true);
 const register=doc.querySelector('button[aria-controls="paused-registration-options"]');register.click();assert.equal(register.getAttribute("aria-expanded"),"true");doc.dispatchEvent(escape);assert.equal(register.getAttribute("aria-expanded"),"false");
});
test("preview keeps shared links inside its base and the embedded master view retains its mode",()=>{
 const doc=render("/szakmester",true);
 assert(doc.body.classList.contains("sos-master-embedded"));
 const links=[...doc.querySelectorAll("header a,footer a")].filter(a=>a.textContent.trim()==="Online piac és bérlés");
 assert(links.length>=3);links.forEach(a=>assert.equal(a.getAttribute("href"),"/szakmester/premium-shop/index.php"));
 assert(doc.querySelector('#sos-app[data-endpoint="/szakmester/php/sos.php"]'));
});
