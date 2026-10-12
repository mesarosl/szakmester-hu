const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("scripts/platform-category-ads/ui/public.js","utf8");
const blocks=["isHomeRoute","renderHomeAd"].map(name=>{
  const start=source.indexOf("  function "+name+"("),rest=source.slice(start),end=rest.indexOf("\n  function ",1);
  assert(start>=0);return end<0?rest:rest.slice(0,end);
}).join("\n");
let card=null,created=0;
const original={preserved:true},target={dataset:{},original,
  querySelector:()=>card,append:value=>{card=value;}};
const env={knownCountries:new Set(["hu","de","rs"]),countryAliases:{srbija:"rs"},normalize:value=>String(value||"").toLowerCase(),
  document:{querySelector:()=>target,querySelectorAll:()=>[]},makeCard:()=>{created++;return {dataset:{},classList:{add(){}},remove(){card=null;}}}};
vm.createContext(env);vm.runInContext(blocks,env);
assert(env.isHomeRoute("/"));assert(env.isHomeRoute("/de/"));assert(env.isHomeRoute("/rs/index.html"));
assert(env.isHomeRoute("/srbija"));
assert(!env.isHomeRoute("/kategoria/autobonto"));assert(!env.isHomeRoute("/home/private"));
const records=[{id:"DE",country:"de",status:"approved",categoryKey:"category:116"},
  {id:"HU-CHILD",country:"hu",status:"approved",categoryKey:"subcategory:116"},
  {id:"HU",country:"hu",status:"approved",categoryKey:"category:116",body:"Original"}];
env.renderHomeAd(records,"hu");assert.equal(target.dataset.platformHomeSlot,"1");assert.equal(created,1);
assert.equal(target.original,original,"React-owned placeholder content was removed");
env.renderHomeAd(records,"hu");assert.equal(created,1,"Duplicate home card");
records[2].body="Updated";env.renderHomeAd(records,"hu");assert.equal(created,2,"Owner edit remained stale");
records[2].status="paused";env.renderHomeAd(records,"hu");assert.equal(card,null);assert(!target.dataset.platformHomeSlot);
env.document.querySelector=()=>null;env.renderHomeAd(records,"de");assert.equal(created,2,"New unrequested section fabricated");
console.log("Homepage slot: approved own country/category only, original children preserved, no duplicates, edits refreshed, pauses restored, no invented section.");
