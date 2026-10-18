"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/platform-shell-v1.js","utf8");
const start=source.indexOf("/* HU active navigation:");
assert.ok(start>=0);
const controller=source.slice(start,source.indexOf("\n})();",start)+6);
const links=[
 ["/","home"],["/szakember-kategoria-mester-kategoriak-mestersegek-leirasai","categories"],
 ["/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester","masters"],
 ["/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","jobs"],
 ["/munkat-keresok","workers"],["/tippek-trukkok","tips"],["/rolunk","about"],
 ["/kontakt","contact"],["/mesterek-hirdetesei","ads"],["/premium-shop/index.php","shop"],
 ["/sos-mentoszolgalat.php","sos"],["/aszf","legal"],["/adatvedelem","privacy"],
 ["/hirdetes-feladasa","advertising"],["/master/dashboard.php","dashboard"]
];
function scenario(path,expected,origin="https://www.szakmester.hu",prefix=""){
 const anchors=links.map(([href,key])=>`<a href="${prefix}${href}" data-key="${key}"${key==="tips"?' data-tip-title-orange="true" style="--tips-title-orange:#ff9b32"':""}><span>${key}</span></a>`).join("");
 const{window}=parseHTML(`<html><head></head><body><header><nav class="site-desktop-navigation">${anchors}</nav><nav class="site-mobile-navigation">${anchors}</nav></header><h1 data-tip-title-orange="true">Tippek és trükkök</h1><div id="platform-mobile-navigation"></div><footer><a id="footer-brand" href="/"><span>SZAK</span>MESTER</a><ul>${anchors}</ul><section class="master-suite-footer-explainer"><h2>Mit jelent az SOS 0–24?</h2><h2>Maximalista · brigádok · gépbérlet</h2></section><a id="footer-mail" href="mailto:test@example.invalid">E-mail</a></footer></body></html>`);
 const document=window.document,shadow=document.getElementById("platform-mobile-navigation").attachShadow({mode:"open"});
 shadow.innerHTML="<nav>"+anchors+"</nav>";
 Object.defineProperty(document,"currentScript",{value:{src:origin+prefix+"/js/platform-shell-v1.js"}});
 Object.defineProperty(document,"readyState",{value:"complete"});
 const location=new URL(origin+prefix+path),frames=[],events={};
 const context={window:{},document,location,URL,WeakSet,MutationObserver:class{observe(){}},
  requestAnimationFrame:f=>frames.push(f),addEventListener:(name,f)=>{events[name]=f;}};
 vm.runInNewContext(controller,context);
 const drain=()=>{let n=0;while(frames.length){assert.ok(++n<10,"Update must settle");frames.shift()();}};
 drain();
 function verify(key){
  for(const nav of [...document.querySelectorAll("nav"),document.querySelector("footer ul"),shadow.querySelector("nav")]){
   assert.equal(nav.querySelectorAll('[aria-current="page"]').length,key?1:0,path);
   for(const link of nav.querySelectorAll("a")){
    assert.equal(link.style.getPropertyValue("color"),link.dataset.key===key?"#f97316":"#ffffff",path);
    assert.equal(link.hasAttribute("data-tip-title-orange"),false);
   }
  }
 }
 if(origin==="https://www.dobrymistrz.pl"){assert.equal(frames.length,0);assert.equal(context.window.__huActiveNavigation,undefined);return;}
 verify(expected);
 assert.equal(document.querySelectorAll("footer .master-suite-footer-explainer h2").length,2);
 for(const heading of document.querySelectorAll("footer .master-suite-footer-explainer h2"))assert.equal(heading.style.getPropertyValue("color"),"#ffffff");
 for(const id of ["footer-brand","footer-mail"])assert.equal(document.getElementById(id).hasAttribute("aria-current"),false);
 assert.ok(document.querySelector("h1[data-tip-title-orange]"),"Content title formatting preserved");
 location.href=origin+prefix+"/#/kontakt";events.hashchange();drain();verify("contact");
 location.href=origin+prefix+"/";events.popstate();drain();verify("home");
}
for(const[path,key]of [
 ["/","home"],["/#/tippek-trukkok","tips"],["/tippek-trukkok/cikk","tips"],
 ["/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/villanyszerelo","categories"],
 ["/szakmesterek/123","masters"],["/munkaborze/123","jobs"],
 ["/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/123","jobs"],
 ["/munkat-keresok","workers"],["/rolunk","about"],["/kontakt","contact"],
 ["/mesterek-hirdetesei/123","ads"],["/webshop","shop"],["/premium-shop/index.php?type=rental","shop"],
 ["/sos-mentoszolgalat.php","sos"],["/nem-letezik",null],
 ["/aszf","legal"],["/adatvedelem","privacy"],["/hirdetes-feladasa","advertising"],["/master/dashboard.php","dashboard"]
])scenario(path,key);
scenario("/kontakt","contact","http://localhost","/szakmester");
scenario("/",null,"https://www.dobrymistrz.pl");
console.log("PASS: 21 route/host scenarios; current header/footer/mobile link orange, other links white; both footer headings white; logo/contact links untouched; hash/popstate updates.");
