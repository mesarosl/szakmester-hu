"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const{renames,canonicalHtaccess,correctLabels,correctPages,factualBody}=require("./critical-repair-transform.cjs");
test("canonical host rule preserves original rules and avoids mutation/API redirects",()=>{
 const original="DirectoryIndex index.php\nRewriteRule ^php/ - [L]\n";
 const result=canonicalHtaccess(original);
 assert(result.endsWith(original));assert.equal(canonicalHtaccess(result),result);
 assert(result.includes("%{REQUEST_URI} [R=301,L,NE]"));
 assert(result.includes("^(?:GET|HEAD)$"));assert(result.includes("(?:api|php|admin|adriagroup)"));
});
test("exactly five approved label corrections preserve stable IDs, slugs, counts and unrelated data",()=>{
 const records=renames.map(x=>({id:x.id,slug:x.slug,name:x.before,description:"Megőrzendő tartalom"}));
 records.push({id:1100,slug:"ugyved",name:"Ügyvéd"});
 const changed=correctLabels(records);
 assert.equal(changed.length,records.length);
 for(let i=0;i<records.length;i++){assert.equal(changed[i].id,records[i].id);assert.equal(changed[i].slug,records[i].slug);assert.equal(changed[i].description,records[i].description);}
 assert.deepEqual(changed.slice(0,5).map(x=>x.name),renames.map(x=>x.after));
 assert.deepEqual(changed.at(-1),records.at(-1));
});
test("unverified collective guarantees become factual advice without deleting professional descriptions",()=>{
 const input="Megőrzendő szakmaleírás. Éppen ezért a Szakmester.hu-n kizárólag ellenőrzött, engedéllyel rendelkező mestereket gyűjtöttünk össze. További egyedi információ.";
 const result=factualBody(input);
 assert(!result.includes("kizárólag ellenőrzött"));assert(result.includes("Megőrzendő szakmaleírás."));assert(result.includes("További egyedi információ."));
 assert(!result.includes("Éppen ezért a A"));assert(result.includes("engedélyeket"));
});
test("category metadata uses real names and retains IDs, full text and every non-SEO field",()=>{
 const value=[{id:56,slug:"villanyszerelo-szakemberek",name:"Villanyszerelő",description:"A villanyszerelési feladatok közé tartozik a hálózatok javítása.",servicesOffered:["Hálózatjavítás"],metaTitle:"Garanciát ígérő régi cím"}];
 const result=correctPages(value,new Map([["villanyszerelo-szakemberek","Villanyszerelő"]]));
 assert.equal(result[0].id,56);assert.deepEqual(result[0].servicesOffered,value[0].servicesOffered);
 assert.equal(result[0].description,value[0].description);assert.equal(result[0].metaTitle,"Villanyszerelő – szakmaleírás | Szakmester.hu");
 assert(result[0].metaDescription.startsWith("Villanyszerelő:"));assert(result[0].metaDescription.length<=160);
});
