"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {normalize}=require("./editorial.cjs");
const root="artifacts/szakmester/public/";
const contract=require("./editorial-contract.fixture.json");
const hash=value=>require("node:crypto").createHash("sha256").update(JSON.stringify(value)).digest("hex");
const correctedKeys={"logic-l2-0387":{before:"39",after:"38"},"logic-l2-0392":{before:"40",after:"38"},"logic-l2-0457":{before:"52",after:"51"}};
const manifest=JSON.parse(fs.readFileSync(root+"job-seeker-tests/manifest.json"));
const banks=manifest.categories.map(c=>JSON.parse(fs.readFileSync(root+c.file)));
const all=banks.flatMap(b=>b.questions.map(q=>({category:b.id,...q})));
test("editorial morphology is Hungarian and idempotent",()=>{
 const fixtures=[
  ["2-et, 3-et, 4-t, 5-et, 6-et","2-t, 3-at, 4-et, 5-öt, 6-ot"],
  ["3-nal, 4-nal, 5-nal, 7-nal, 10-nal","3-mal, 4-gyel, 5-tel, 7-tel, 10-zel"],
  ["12-nal, 13-szel, 20-val, 30-val, 100-val","12-vel, 13-mal, 20-szal, 30-cal, 100-zal"],
  ["Az 2. műszak; A 1. gép; A 50. eset; Az 10. eset","A 2. műszak; Az 1. gép; Az 50. eset; A 10. eset"],
  ["mérés10,08; összesen14; 10⁻10 mol/l","mérés 10,08; összesen 14; 10⁻¹⁰ mol/l"]
 ];
 for(const [input,want]of fixtures){assert.equal(normalize(input),want);assert.equal(normalize(want),want);}
 for(const q of all)for(const s of [q.prompt,...q.options,q.explanation])assert.equal(normalize(s),s,q.id);
});
test("all IDs, family ordering, difficulty balance, scope and engine rules remain unchanged",()=>{
 assert.equal(manifest.categories.length,20);assert.equal(manifest.questionCount,35);assert.equal(manifest.secondsPerQuestion,18);
 let changedAnswers=0;
 for(const bank of banks){
  assert.equal(hash(bank.questions.map(q=>[q.id,q.family,q.difficulty])),contract[bank.id][0],bank.id+" structure");
  assert.equal(hash(bank.questions.map(q=>[q.id,correctedKeys[q.id]?.before??q.answer])),contract[bank.id][1],bank.id+" unchanged answer keys");
  assert.equal(bank.questions.length,999);assert.equal(new Set(bank.questions.map(q=>q.prompt)).size,999);
  for(const level of ["basic","intermediate","advanced"])assert.equal(bank.questions.filter(q=>q.difficulty===level).length,333);
  for(let i=0;i<999;i++){
   const q=bank.questions[i];
   assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(q.options.includes(q.answer));
   if(correctedKeys[q.id]){changedAnswers++;assert.equal(q.answer,correctedKeys[q.id].after);assert.equal(bank.id,"logic");assert.equal(q.family,"inclusion-exclusion");}
  }
 }
 assert.equal(changedAnswers,3);
});
test("all set questions have feasible cardinalities and correct keys",()=>{
 for(const q of all.filter(q=>/inclusion-exclusion$/.test(q.family))){
  const [n,a,b,k]=q.prompt.match(/\d+/g).map(Number);
  assert(k<=a&&k<=b&&a+b-k<=n,q.id);assert.equal(+q.answer,n-a-b+k,q.id);
 }
});
test("Hungarian missing-word task and grammatical instruction are solvable",()=>{
 const q=all.find(q=>q.id==="hungarian-l2-0199");
 assert.equal(q.prompt.replace("___",q.answer),"Egészítsd ki: A feladatot el kell kezdeni, nem halogatni.");
 assert(!all.some(q=>q.prompt.includes("szabályos feltételes alak")));
 assert.equal(all.filter(q=>q.prompt.includes("a jó melléknév középfokát")).length,60);
 assert(!all.some(q=>q.prompt.includes("a nagyobb mínusz a kisebb 0.")));
});
test("all audited spacing, French elision and pH exponent defects are absent",()=>{
 const bad=/mérés10|bizonytalansága±|mert10|nagyobb10|intervallum10|a10,10|,2 mindkettőt|metszet2|csoportonként2|összesen14|oktáv:12|skála;1|10⁻\d/;
 for(const q of all){
  assert(!bad.test([q.prompt,...q.options,q.explanation].join("\n")),q.id);
  if(q.category==="french"||q.family.startsWith("french-"))assert(!/\bque\s+[AÀÂÁEÉÈÊIÎÍOÔÓÖŐUÚÙÛÜŰ][\p{L}]+/u.test(q.prompt),q.id);
 }
});
test("mixed retains every source and all 492 foreign exercises, now explicitly labeled",()=>{
 const foreign=["english","german","italian","romanian","dutch","french","spanish","portuguese"];
 const rows=all.filter(q=>q.category==="mixed"&&foreign.some(c=>q.family.startsWith(c+"-")));
 assert.equal(rows.length,492);
 for(const q of rows)assert(/^[\p{L}]+ nyelvi feladat\. /u.test(q.prompt),q.id);
});
test("illustration matching ignores role suffixes and retains real geometry",()=>{
 const {parseHTML}=require("../../node_modules/linkedom");
 const {document}=parseHTML("<html><body></body></html>");
 const src=fs.readFileSync(root+"js/job-seeker-tests-ui-v1.js","utf8");
 const start=src.indexOf("function createQuestionVisual("),end=src.indexOf("function syncQuestionFeedback(",start);
 const render=vm.runInNewContext("("+src.slice(start,end).trim()+")",{document,el:(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;}});
 for(const prompt of ["Szerepkör: villanyszerelő. A terv új verziója módosult.","Villanyszerelő munkakörben: Mi a helyes?","A környezet tiszta.","Körülbelül tíz darab."]){
  assert(!render({prompt},{title:"Gyakorlati tapasztalat"}).textContent.includes("Sematikus körábra"));
 }
 assert(render({prompt:"Egy kör sugara 3 cm."},{title:"Matematika"}).textContent.includes("Sematikus körábra"));
});
test("wrong-answer flash finds the pane below the shared dialog body and lasts one second",()=>{
 const {parseHTML}=require("../../node_modules/linkedom");
 const {document}=parseHTML('<html><body><div class="body"><div class="jst-quiz-question-pane"><div data-quiz-feedback hidden></div><button data-quiz-next></button></div></div></body></html>');
 const src=fs.readFileSync(root+"js/job-seeker-tests-ui-v1.js","utf8");
 const start=src.indexOf("function syncQuestionFeedback("),end=src.indexOf("function showFinished(",start);
 let removeFlash,delay,scheduled=0;
 const sync=vm.runInNewContext("("+src.slice(start,end).trim()+")",{flashTimer:0,window:{clearTimeout(){},setTimeout(fn,ms){removeFlash=fn;delay=ms;scheduled++;return 1;}},el:(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;}});
 const body=document.querySelector(".body"),pane=document.querySelector(".jst-quiz-question-pane"),snapshot={index:0,feedback:{correct:false,answer:"Helyes",explanation:"Indoklás"},canNext:false};
 sync(body,snapshot);assert(pane.classList.contains("jst-quiz-wrong-flash"));assert.equal(delay,1000);
 removeFlash();assert(!pane.classList.contains("jst-quiz-wrong-flash"));
 sync(body,snapshot);assert.equal(scheduled,1);
});
