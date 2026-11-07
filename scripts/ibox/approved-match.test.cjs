"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-ibox.js","utf8");
const begin=source.indexOf("  function approvedMatch("),end=source.indexOf("  function recordQuestion(",begin);
const match=vm.runInNewContext("("+source.slice(begin,end)+")");
const rules=[
 {question:"Más témakör",keys:["regisztracio"],text:"Ne ezt válassza az első egyezés miatt."},
 {question:"Hol találom a regisztrációt?",keys:["regisztracio"],text:"A főadmin által javított teljes válasz."},
 {question:"Álláskereső",keys:["munkat keresek"],text:"Munkát keresek."},
 {question:"Munkafeladó",keys:["munkat"],text:"Munkafeladás."}
];
assert.equal(match("HOL TALALOM A REGISZTRACIOT!!!",rules).rule.text,rules[1].text);
assert.equal(match("HOL TALALOM A REGISZTRACIOT!!!",rules).exact,true);
assert.equal(match("Most munkát keresek",rules).rule.text,"Munkát keresek.");
assert.equal(match("regisztráció",rules),null,"equally strong keywords do not choose arbitrary first answer");
assert.equal(match("kvantumelmélet",rules),null);
assert(source.includes('aiConsent.checked && !approved?.exact'),"external model must not rewrite exact approved corrections");
assert(source.includes('await loadKnowledge(true)'),"new corrections refresh on the next question");
console.log("I-Box approved answers: 7 checks passed.");
