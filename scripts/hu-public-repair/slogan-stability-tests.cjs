"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/network-ad-slider.js","utf8");
const a=source.indexOf("  function updateSlogan() {"),b=source.indexOf("  function market()",a);
assert.ok(a>=0&&b>a);
const update=source.slice(a,b);
for(const native of [false,true]){
 const {window}=parseHTML(`<html><head></head><body><header${native?' class="topbar"':""}><a>LOGO</a>${native?"":'<span class="header-slogan" style="font-family:Dancing Script">Dolgozzunk együtt!</span><span class="mobile-slogan">Dolgozzunk együtt!</span>'}<button>Menü</button></header><main><h2 data-site-slogan>Dolgozzunk együtt!</h2><div id="finder">Szakmester Kereső</div></main></body></html>`);
 const document=window.document;
 const token={slogan:"DOLGOZZUNK EGYÜTT!",logoSlogan:"Dolgozzunk együtt!"};
 const context={document,window:{PlatformSlogan:token},location:{pathname:"/kontakt",hash:""},ownScript:null,market:()=>"hu"};
 vm.createContext(context);vm.runInContext(update,context);
 vm.runInContext("updateSlogan()",context);
 const originals=[...document.querySelectorAll("header [data-logo-slogan]")].map(n=>n.firstChild);
 for(let i=0;i<60;i++){
  vm.runInContext("updateSlogan()",context);
  const captions=[...document.querySelectorAll("header [data-logo-slogan]")];
  assert.equal(captions.length,native?1:2);
  captions.forEach((node,j)=>{
   assert.equal(node.textContent,token.logoSlogan);
   assert.ok(node.hasAttribute("data-platform-slogan-font"));
   assert.equal(node.firstChild,originals[j],"Repeated refresh must not replace slogan text nodes");
  });
  assert.equal(document.querySelector("main h2").textContent,token.slogan,"Unrelated marketing copy stays uppercase");
  assert.equal(document.querySelectorAll("[data-finder-slogan]").length,1);
  assert.equal(document.querySelector("[data-finder-slogan]").textContent,token.logoSlogan,"Finder must be created with the canonical slogan, never an old placeholder");
 }
 if(native)assert.equal(document.querySelector("header [data-logo-slogan]").style.fontSize,"20px");
}
const config=fs.readFileSync("artifacts/szakmester/src/hooks/useSiteConfig.ts","utf8");
assert.ok(!config.includes("PlatformSlogan?.slogan"));
assert.ok(config.includes('slogan: "Dolgozzunk együtt!"'));
for(const page of ["InformationalHome","Home","Szakmesterek"]){
 const pageSource=fs.readFileSync(`artifacts/szakmester/src/pages/${page}.tsx`,"utf8");
 assert.ok(!pageSource.includes("Ide egy szakmester kell!"));
 assert.ok(pageSource.includes("Dolgozzunk együtt!"));
}
assert.ok(!source.includes('oldSlogan.textContent = "Ide egy szakmester kell!"'));
const shared=fs.readFileSync("scripts/ad-slider/network-ad-slider.js","utf8");
assert.equal(update,shared.slice(shared.indexOf("  function updateSlogan() {"),shared.indexOf("  function market()")));
console.log("PASS: canonical initial page slogans and finder creation; 60 stable refreshes per header variant; no old placeholder emission; marketing copy and typography preserved.");
