"use strict";
const {parseHTML}=require("../node_modules/linkedom"),vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/community-action.js","utf8");
function fixture({host="preview.test",base="/szakmester/",route="/szakmester/"}={}){
 const {window,document}=parseHTML('<html><head></head><body><section class="promotions-editorial" data-review-section="1.50"><div class="editorial-shell"><div class="promotions-empty"><p id="original">Eredeti tartalom</p><a href="/rolunk">Rólunk</a></div></div></section></body></html>');
 // Linkedom windows proxy custom globals; reset this singleton per fixture.
 delete window.HuHomeCommunityAction;
 const script=document.createElement("script");script.src="https://"+host+base+"js/hu-home-promotions.js?v=test-version";document.head.append(script);
 Object.defineProperty(document,"currentScript",{value:script});
 Object.defineProperty(document,"baseURI",{value:"https://"+host+route});
 const location={hostname:host,pathname:route,hash:""};
 const queue=[];window.requestAnimationFrame=fn=>{queue.push(fn);};
 const original=document.getElementById("original");
 const context={window,document,location,URL,MutationObserver:class{observe(){}}};
 vm.runInNewContext(source,context);
 function refresh(){window.HuHomeCommunityAction?.refresh();while(queue.length)queue.shift()();}
 return{window,document,location,original,refresh,context};
}
const hu=fixture();
assert.equal(hu.document.querySelectorAll("#hu-home-community-action").length,1);
assert.equal(hu.document.getElementById("original"),hu.original,"Preserve original nodes and content");
assert.equal(hu.document.querySelector("section").getAttribute("data-review-section"),"1.50");
assert.equal(hu.document.querySelector("#hu-home-community-action img").getAttribute("src"),"https://preview.test/szakmester/images/szakmester-magyarorszag-kozos-munkalehetosegek.webp?v=test-version");
const copy=hu.document.getElementById("hu-home-community-action").textContent;
for(const phrase of ["Cselekedj és keress","jobbra változzon az életed","Minél többen vagyunk","Hívd meg ismerőseidet és a mestereket","jobb munkalehetőséggel","mi együtt dolgozunk"])assert(copy.includes(phrase),phrase);
hu.refresh();hu.refresh();vm.runInNewContext(source,hu.context);
assert.equal(hu.document.querySelectorAll("#hu-home-community-action").length,1);
hu.location.hash="#/rolunk";hu.refresh();
assert(!hu.document.getElementById("hu-home-community-action"));
assert.equal(hu.document.getElementById("original"),hu.original);
hu.location.hash="#/";hu.refresh();
assert.equal(hu.document.querySelectorAll("#hu-home-community-action").length,1);
const live=fixture({host:"www.szakmester.hu",base:"/",route:"/"});
assert(live.document.querySelector("#hu-home-community-action img").src.includes("szakmester.hu/images/"));
assert(!fixture({host:"www.masterbun.ro",base:"/",route:"/"}).document.getElementById("hu-home-community-action"));
assert(!fixture({route:"/szakmester/kategoriak"}).document.getElementById("hu-home-community-action"));
console.log("PASS: HU home only, original content/links/numbering retained, all requested copy, correct versioned asset paths, no duplicates and safe SPA revisits.");
