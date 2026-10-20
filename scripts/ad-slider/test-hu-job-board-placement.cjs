"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/banner-studio-live.js","utf8");
function extract(name){
 const start=source.indexOf("  function "+name+"("),end=source.indexOf("\n  function ",start+1);
 assert(start>=0&&end>start);return source.slice(start,end);
}
function fixture(host="www.szakmester.hu",basePath="",hash="#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"){
 const{document}=parseHTML('<html><body><main><section id="intro">Meglévő bevezető</section><aside id="hirdetes-1" data-review-section="4.4"><a href="/reklam">Megőrzendő reklám</a></aside><section id="guide">Meglévő útmutató</section><section class="job-search"><header class="job-search__hero" data-review-section="4.27"><h1>A következő munka</h1></header><form><input value="Megőrzendő"></form></section></main><footer>Lábléc</footer></body></html>');
 const ctx={document,location:{hash,pathname:basePath+"/",hostname:host},basePath,ownedSelector:".managed-banner-slot"};
 vm.createContext(ctx);vm.runInContext(["insertAfter","directContentChildren","placeOtherSlot"].map(extract).join("\n"),ctx);
 return{...ctx,root:document.querySelector("main"),slot:document.querySelector("aside"),target:document.querySelector(".job-search__hero")};
}
for(const [host,base]of [["www.szakmester.hu",""],["preview.example","/szakmester"]]){
 const f=fixture(host,base),html=f.slot.innerHTML,other=[...f.root.children].filter(n=>n!==f.slot);
 const targetParent=f.target.parentNode,link=f.slot.querySelector("a"),input=f.document.querySelector("input");
 link.marker="existing-event-state";
 for(let i=0;i<12;i++)assert.equal(f.placeOtherSlot(f.root,f.slot,1),true);
 assert.equal(f.slot.nextElementSibling,f.target);assert.equal(f.slot.parentNode,targetParent);
 assert.equal(f.target.parentNode,targetParent);assert.equal(f.slot.innerHTML,html);
 assert.equal(f.slot.getAttribute("data-review-section"),"4.4");assert.equal(f.target.getAttribute("data-review-section"),"4.27");
 assert.equal(f.slot.querySelector("a"),link);assert.equal(link.marker,"existing-event-state");
 assert.equal(f.document.querySelector("input"),input);assert.equal(input.getAttribute("value"),"Megőrzendő");
 assert.deepEqual([...f.root.children],other);assert.equal(f.document.querySelectorAll("#hirdetes-1").length,1);
 const missing=fixture(host,base);missing.target.remove();
 assert.equal(missing.placeOtherSlot(missing.root,missing.slot,1),false,"Never place above the intro while waiting for the approved target");
}
const foreign=fixture("www.masterbun.ro");
foreign.placeOtherSlot(foreign.root,foreign.slot,1);
assert.notEqual(foreign.slot.nextElementSibling,foreign.target,"No sister-site layout change");
const second=fixture();second.placeOtherSlot(second.root,second.slot,2);
assert.notEqual(second.slot.parentNode,second.target.parentNode,"Other ad positions retain their original rules");
console.log("PASS: only HU first job-board advert moves immediately before 4.27; original nodes, IDs, content, links and inputs preserved; repeated placement stable; missing target and other countries/positions covered.");
