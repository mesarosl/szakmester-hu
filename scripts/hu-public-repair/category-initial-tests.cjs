"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process"),vm=require("node:vm");
const inventory=JSON.parse(fs.readFileSync("generated-artifacts/szakmester-category-full-audit/inventory.json","utf8"));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"hu-initial-tests-"));
try{
  fs.mkdirSync(dir+"/data");fs.mkdirSync(dir+"/admin-data");
  fs.writeFileSync(dir+"/data/categories.json",JSON.stringify(inventory.categories.map(c=>({...c,privateOwnerToken:"MUST_NOT_LEAK"}))));
  fs.writeFileSync(dir+"/admin-data/category-pages.json",JSON.stringify(inventory.pages.map(p=>({...p,privateOwnerToken:"MUST_NOT_LEAK"}))));
  fs.writeFileSync(dir+"/admin-data/subcategories.json",JSON.stringify(inventory.subcategories.map(p=>({...p,privateOwnerToken:"MUST_NOT_LEAK"}))));
  const file=path.resolve("artifacts/szakmester/public/php/hu-category-initial.php");
  const code=`require ${JSON.stringify(file)};$root=${JSON.stringify(dir)};$cats=json_decode(file_get_contents($root.'/data/categories.json'),true);$subs=json_decode(file_get_contents($root.'/admin-data/subcategories.json'),true);$results=[];function compactBoot($b){if(count($b['categories'])!==194)throw new RuntimeException('Bad category count');$b['categories']=[$b['categories'][0]];return $b;}foreach($cats as $c){$m=['categorySlug'=>$c['slug']];$results[]=compactBoot(huCategoryInitial('/test/'.$c['slug'],$m,$root));}foreach($subs as $s){$m=['categorySlug'=>$s['parentSlug'],'subcategorySlug'=>$s['slug']];$results[]=compactBoot(huCategoryInitial('/test/'.$s['parentSlug'].'/'.$s['slug'],$m,$root));}echo json_encode($results);`;
  const rows=JSON.parse(execFileSync("php",["-r",code],{maxBuffer:80*1024*1024}).toString());
  assert.equal(rows.length,388);
  for(const row of rows){
    assert.equal(row.categories.length,1);assert(row.page.slug);assert(!("privateOwnerToken" in row.page));
    assert(!("privateOwnerToken" in row.categories[0]));assert(!("description" in row.categories[0]));
    assert(row.children.every(x=>!("privateOwnerToken" in x)));
    assert.equal(row.path,"/test/"+(row.page.parentSlug?row.page.parentSlug+"/":"")+row.page.slug);
  }
  // Exercise the deployed bootstrap parser without running React.
  const source=require("./publish-category-cls.cjs").patchBundle(fs.readFileSync("generated-artifacts/szakmester-category-full-audit/fast-data-release/after-index.category-fast-data-04ec87e2f8e2.js","utf8"));
  const helper=source.slice(source.indexOf("const huCategoryBoot ="),source.indexOf("let state = huInitialCategory()"));
  for(const row of rows){
    const context={document:{getElementById:()=>({textContent:JSON.stringify({initial:row})})},window:{location:{pathname:row.path}}};
    vm.createContext(context);vm.runInContext(helper+";this.result=huInitialCategory();",context);assert.equal(context.result.page.slug,row.page.slug);
    context.window.location.pathname="/other";assert.equal(vm.runInContext("huInitialCategory()",context),null);
  }
  console.log("PASS 388 public bootstraps, correct page/parent identities, private-field exclusion, and navigation isolation");
}finally{fs.rmSync(dir,{recursive:true,force:true});}
