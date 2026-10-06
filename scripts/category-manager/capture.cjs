"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const sites={szakmester:"szakmester.hu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu",werkbijons:"werkbijons.eu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl",mastrolavoro:"mastrolavoro.it"};
async function run(){
 const out="/tmp/category-manager-baseline",c=await connect(),manifest={};
 try{
  for(const [site,domain]of Object.entries(sites)){
   const files={};
   for(const remote of ["admin/index.php",".htaccess","php/worker-professions-core.php","php/map-master-search.php","php/category-pages.php","data/categories.json","data/worker-professions.json","data/worker-profession-specialties.json","data/category-pages.json","data/map-finder-config.json","sitemap.xml"]){
    const bytes=await read(c,`/${domain}/public_html/${remote}`);
    files[remote]=bytes?sha(bytes):null;if(!bytes)continue;
    const target=out+"/"+site+"/"+remote;await fs.mkdir(path.dirname(target),{recursive:true,mode:0o700});await fs.writeFile(target,bytes,{mode:0o600});
   }
   manifest[site]={domain,files};console.log("Captured private code/catalogue baseline:",site);
  }
  await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
 }finally{c.close()}
}
if(require.main===module)run().catch(e=>{console.error("Capture failed:",e.message);process.exitCode=1});
