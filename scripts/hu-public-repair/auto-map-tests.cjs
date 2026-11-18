"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom");
function mapBlock(source){
 const start=source.indexOf('    const mapQuery = google.consent');
 const end=source.indexOf('    content.append(details,googleSection);',start);
 assert(start>0&&end>start);return source.slice(start,end);
}
const paths=["artifacts/szakmester/public/js/hu-public-repair.js","artifacts/szakmester/public/js/hu-public-repair.category-ebf93d095712.js"];
for(const path of paths){
 const source=mapBlock(fs.readFileSync(path,"utf8"));
 for(const [kind,consent,isSample,query] of [
  ["platform",true,true,"1051 Budapest, Széchenyi István tér"],
  ["platform",false,true,"Budapest"],
  ["platform",true,true,""],
  ["master",true,true,"Budapest"],
  ["master",true,false,"Budapest"],
  ["master",false,false,"Budapest"],
 ]){
  const {document}=parseHTML("<html><body><section></section></body></html>"),googleSection=document.querySelector("section");
  const google={consent,isSample,mapQuery:query};
  const make=(tag,cls,text)=>{const node=document.createElement(tag);node.className=cls||"";node.textContent=text||"";return node;};
  vm.runInNewContext(source,{google,record:{kind},googleSection,make,textValue:v=>String(v||"").trim(),safeWebUrl:v=>v,URL,signal:new AbortController().signal});
  const auto=kind==="platform"&&consent&&isSample&&!!query;
  assert.equal(googleSection.querySelectorAll("iframe").length,auto?1:0);
  const button=googleSection.querySelector("button");
  if(auto){
   const frame=googleSection.querySelector("iframe");
   assert.equal(frame.loading,"eager");assert.equal(new URL(frame.src).searchParams.get("q"),query);
   assert(!button);assert(!googleSection.textContent.includes("gomb megnyomása"));
  }else if(consent&&query){
   assert(button,"Member map still requires an explicit click");
   button.click();button.click();assert.equal(googleSection.querySelectorAll("iframe").length,1);
   assert.equal(googleSection.querySelector("iframe").loading,"lazy");
  }else assert(!button,"No map or loading control without consent and location");
 }
}
assert.equal(mapBlock(fs.readFileSync(paths[0],"utf8")),mapBlock(fs.readFileSync(paths[1],"utf8")));
console.log("PASS both entry scripts: own map loads automatically once, members remain click-to-load, consent and query remain mandatory");
