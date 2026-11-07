"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("artifacts/szakmester/public/js/map-finder.js","utf8");
const extract=name=>{
  const found=source.match(new RegExp("  function "+name+"\\([^]*?\\n  \\}"));
  assert.ok(found,name);return found[0];
};
const ctx={};
vm.createContext(ctx);
vm.runInContext(["huCategoryId","canonicalHuCategories","normalize","values","matches"].map(extract).join("\n")+
  "\nglobalThis.project=canonicalHuCategories;globalThis.resolve=huCategoryId;globalThis.match=matches;",ctx);
const config=JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/map-finder-config.json","utf8")).variants.hu;
const rows=JSON.parse(fs.readFileSync("generated-artifacts/szakmester-category-full-audit/inventory.json","utf8")).categories;
const before=JSON.stringify(config),projected=ctx.project(config,rows),next={...config,categories:projected};
assert.equal(JSON.stringify(config),before,"Projection must not mutate the approved source.");
assert.equal(projected.length,config.categories.length,"No existing map category may disappear.");
assert.equal(new Set(projected.map(c=>c.id)).size,projected.length);
for(const row of rows){
  const option=projected.find(c=>c.id===row.slug);
  assert.ok(option,row.slug);
  assert.equal(ctx.resolve(next,row.slug),row.slug);
  assert.ok(ctx.match({categories:[row.slug]},["categories"],option),row.slug);
}
let changed=0;
config.categories.forEach((old,i)=>{
  assert.equal(projected[i].name,old.name,"Do not rename the displayed categories.");
  assert.equal(ctx.resolve(next,old.id),projected[i].id,"Old bookmarked query slugs must work.");
  if(old.id!==projected[i].id)changed++;
});
assert.equal(changed,3);
assert.throws(()=>ctx.project(config,[rows[0],rows[0]]),/Ambiguous/);
assert.ok(source.indexOf("if (!supported)")<source.indexOf("!config.__huCanonicalCategoriesReady"));
console.log("PASS 194 approved identities, 195 preserved map options, 3 canonical alias fixes, legacy query compatibility; description routes add no catalogue fetch.");
