"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-ibox.js","utf8");
const start=source.indexOf("  function bestContextAnswer("),end=source.indexOf("  // END CONTEXT SEARCH",start);
assert(start>0&&end>start);
const search=vm.runInNewContext("("+source.slice(start,end)+")");
// Use the actual visitor knowledge, not a separately invented test corpus.
const knowledge=JSON.parse(fs.readFileSync("artifacts/szakmester/public/php/ibox-seed.json","utf8"))
 .filter(r=>r.active).map(r=>({...r,text:r.answer}));
const cases=[
 ["Milyen szállítási feltételek érvényesek?","webshop","szállítás"],
 ["Hogyan adjam meg a tapasztalataimat és a nyelvtudásomat?","munkat-keresok","nyelvtudás"],
 ["Mennyibe kerül a kaució?","webshop","kauciót"],
 ["HOGYAN ADJAM MEG A TAPASZTALATAIMAT ES A NYELVTUDASOMAT?","munkat-keresok","nyelvtudás"]
];
for(const [q,path,fragment] of cases){
 const result=search(q,knowledge);assert.equal(result?.path,path,q);assert(result.text.includes(fragment),q);
 assert(knowledge.some(r=>r.text.includes(result.text)),"Answer must be a real public knowledge sentence");
}
for(const q of ["","?!","és a hogy van milyen","Kvantumgravitáció zöldbolygó","<img src=x onerror=alert(1)>"]){
 assert.equal(search(q,knowledge),null,q);
}
assert.equal(search("szállítási szállítási szállítási nyelvtudásomat",knowledge)?.path,
 search("szállítási nyelvtudásomat",knowledge)?.path,"Repeated words do not inflate score");
console.log("I-Box context search: 10 cases passed (actual public knowledge).");
assert.equal(search("garancia",[
 {question:"Első",text:"A garancia erről szól."},
 {question:"Második",text:"A garancia mást jelent."}
]),null,"equally supported topics must not pick the first answer");
