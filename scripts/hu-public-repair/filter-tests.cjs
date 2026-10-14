"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

async function main() {
  const response = await fetch("https://www.szakmester.hu/php/hu-public-masters.php", {cache:"no-store"});
  assert.equal(response.status,200);
  const payload = await response.json();
  assert.equal(payload.ok,true);
  const inputs = [
    {id:"category",value:"asztalos-beepitett-butor"},
    {id:"subcategory",value:""},
    {id:"county",value:""},
    {id:"input-zip-code",value:""},
  ].map(input=>({...input,dataset:{},getAttribute:()=>""}));
  const scope = {querySelectorAll:()=>inputs};
  const location = new URL("https://www.szakmester.hu/?category=asztalos-beepitett-butor#/szakmesterek");
  const document = {
    currentScript:{src:"https://www.szakmester.hu/js/hu-public-repair.js",dataset:{}},
    body:{},hidden:false,
    querySelector: selector=>selector.startsWith("main[")?scope:null,
    querySelectorAll:()=>[],
    addEventListener:()=>{},
    createElement:()=>({dataset:{}}),
    head:{append:()=>{}},
  };
  const window = {addEventListener:()=>{},setInterval:()=>{},setTimeout};
  const sandbox = {
    window,document,location,URL,URLSearchParams,
    navigator:{},history:{},AbortController,
    MutationObserver:class {observe(){}},
    Element:class {},HTMLElement:class {},
    requestAnimationFrame:()=>{},
    fetch:async()=>({ok:true,json:async()=>payload}),
  };
  const source = fs.readFileSync("scripts/hu-public-repair/public.js","utf8");
  const marker = "  load();\n})();";
  assert(source.includes(marker),"Test hook must match the actual production script");
  vm.runInNewContext(source.replace(marker,
    "  window.filterProof={collectFilters,filterRecords};\n"+marker),sandbox);
  await new Promise(resolve=>setImmediate(resolve));
  const proof = window.filterProof;
  const selected = proof.filterRecords(payload.records,proof.collectFilters());
  assert(selected.length>0 && selected.length<payload.records.length);
  console.log("PASS native category narrows results:",selected.length);
  inputs.forEach(input=>input.value="");
  assert.equal(proof.collectFilters().category,"");
  const cleared = proof.filterRecords(payload.records,proof.collectFilters());
  assert.equal(cleared.length,payload.records.length);
  console.log("PASS empty controls override stale category URL:",cleared.length);
  inputs[3].value="1051";
  const zipRows = proof.filterRecords(payload.records,proof.collectFilters());
  assert(zipRows.length>0);
  assert(zipRows.every(row=>row.zip==="1051" || row.city==="Budapest"));
  console.log("PASS postcode 1051 resolves its actual Budapest locality:",zipRows.length);
  inputs[3].value="";
  inputs[2].value="Pest";
  const countyRows = proof.filterRecords(payload.records,proof.collectFilters());
  assert(countyRows.every(row=>row.county==="Pest"));
  assert(!countyRows.some(row=>row.county==="Budapest"));
  console.log("PASS Pest county does not include Budapest");
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
