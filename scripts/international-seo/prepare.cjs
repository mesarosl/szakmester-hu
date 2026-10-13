"use strict";
// Read-only production inventory. Never reads admin stores or secrets from files.
const fs=require("node:fs/promises");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {markets}=require("../daily-tips/markets.cjs");
const out="generated-artifacts/international-seo";
async function main(){
 await fs.mkdir(out,{recursive:true});
 const ftp=await connect(),sites=[];
 try{
  for(const [site,domain] of new Map(markets.map(m=>[m.site,m.domain]))){
   const root="/"+domain+"/public_html",files={};
   for(const name of ["index.php","index.html",".htaccess","php/country-category-seo-manifest.json"]){
    const bytes=await read(ftp,root+"/"+name);if(!bytes)continue;
    files[name]={sha256:sha(bytes),content:bytes.toString()};
   }
   const listing=await ftp.list(root);
   const dirs=listing.filter(x=>x.isDirectory&&!/^(admin|admin-data|php|data|assets|js|css|images|img|media|fonts|uploads|\.|cgi)/.test(x.name));
   for(const d of dirs){
    for(const n of ["index.php","index.html"]){
     const bytes=await read(ftp,root+"/"+d.name+"/"+n);if(bytes)files[d.name+"/"+n]={sha256:sha(bytes),content:bytes.toString()};
    }
   }
   sites.push({site,domain,files});
   console.log(site,"entries",Object.keys(files).length,"routing",
    (files[".htaccess"]?.content||"").split("\n").filter(x=>/DirectoryIndex|RewriteRule|FallbackResource/.test(x)&&!/admin|php\/|assets/.test(x)).slice(-8).join(" ; "));
  }
 }finally{ftp.close();}
 await fs.writeFile(out+"/baseline.json",JSON.stringify(sites),{mode:0o600});
 for(const s of sites){
  const f=s.files["php/country-category-seo-manifest.json"];
  if(f){const m=JSON.parse(f.content);console.log(s.site,"manifest keys",Object.keys(m),"sample keys",Object.keys(Object.values(m.routes||{})[0]?.variants||{}));}
 }
}
main().catch(e=>{console.error(e.code||"SEO_INVENTORY_FAILED",e.message);process.exitCode=1});
