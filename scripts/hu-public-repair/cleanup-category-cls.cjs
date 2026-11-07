"use strict";
// Remove only the two superseded, backed-up release assets after full verification.
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {rewrite}=require("../hu-cleanup/compile-at-copy.cjs");
async function main(){
  const out="generated-artifacts/szakmester-cls-repair",summary=JSON.parse(await fs.readFile(out+"/report-summary.json","utf8"));
  if(!summary.complete||summary.passed!==776)throw Error("Full post-release verification is required before cleanup");
  const plan=JSON.parse(await fs.readFile(out+"/release/plan.json","utf8"));
  const approved=await fs.readFile("generated-artifacts/szakmester-category-full-audit/fast-data-release/after-index.category-fast-data-04ec87e2f8e2.js");
  const candidates=[[plan.original,approved],[plan.oldVariant,Buffer.from(rewrite(approved.toString()))]];
  const c=await connect(),root="/szakmester.hu/public_html/";
  try{
    const map=await read(c,root+"php/master-category-route-assets.json");
    if(JSON.parse(map.toString()).original!==plan.next)throw Error("The active release changed");
    const listing=await c.list(root);
    const entries=listing.filter(x=>x.isFile&&x.name.endsWith(".html"));
    const documents=[map.toString()];
    for(const file of entries)documents.push((await read(c,root+file.name)).toString());
    await fs.mkdir(out+"/obsolete-assets",{recursive:true});
    for(const [name,expected] of candidates){
      if(!name||documents.some(doc=>doc.includes(name))){console.log("Retained referenced asset",name);continue;}
      const current=await read(c,root+name.slice(1));if(!current){console.log("Already absent",name);continue;}
      if(!current.equals(expected))throw Error("Superseded asset changed: "+name);
      const backup=out+"/obsolete-assets/"+path.basename(name);await fs.writeFile(backup,current);
      if(sha(await fs.readFile(backup))!==sha(current))throw Error("Backup failed");
      await c.remove(root+name.slice(1));console.log("Removed verified unreferenced asset",name);
    }
  }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
