const assert=require("node:assert/strict");
const {test}=require("node:test");
const {allowed}=require("./official-country-mirror.cjs");
const {nativeText}=require("./sync-country-mirror-catalogues.cjs");
test("public mirror whitelist rejects backend, private and admin-owned records",()=>{
  for(const file of ["php/auth.php","admin/index.php","admin/index.html","data/categories.json","admin-data/subcategories.json","_private/tokens.json","images/banners/paid.jpg",".htaccess","../index.html"])
    assert.equal(allowed(file),false,file);
  for(const file of ["index.html","kategorie/stolarz/index.html","categorii/tamplar/index.html","assets/index-123.js","images/hero-1.png"])
    assert.equal(allowed(file),true,file);
});
test("missing native core text must never silently fall back to Hungarian",()=>{
  assert.throws(()=>nativeText({slug:"existing",name:"Magyar"}, "pl"),/Missing approved native/);
  assert.equal(nativeText({slug:"existing",localizations:{ro:{name:"Tâmplar",shortDescription:"Descriere",description:"Text complet"}}},"ro").name,"Tâmplar");
});
