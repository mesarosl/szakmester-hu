"use strict";
const fs=require("node:fs/promises"),origin="https://www.szakmester.hu";
const paths=["/api/banners.php","/php/hu-public-masters.php","/data/categories.json","/php/category-pages.php",
 "/php/subcategories.php?parent=asztalos","/php/master-ads.php","/php/master-ads.php?action=categories",
 "/php/master-ads.php?action=context","/php/public-workers.php","/php/worker-professions.php",
 "/php/master-suite.php?action=context","/php/master-suite.php?action=categories&transaction_type=SALE",
 "/php/master-suite.php?action=categories&transaction_type=RENTAL","/php/master-suite.php?action=products",
 "/php/sos.php?action=context","/php/szakmester_favorit_motor.php","/robots.txt","/sitemap.xml",
 "/site.webmanifest","/favicon.svg","/data/stats.json","/data/masters.json","/api/content.php","/php/articles.php"];
(async()=>{
 const dir="generated-artifacts/szakmester-audit-20261017";await fs.mkdir(dir,{recursive:true});
 const results=[];let next=0;
 async function worker(){
  while(next<paths.length){
   const path=paths[next++],start=Date.now();
   try{
    const r=await fetch(origin+path,{signal:AbortSignal.timeout(35000)}),text=await r.text();
    let data;try{data=JSON.parse(text);}catch{}
    const summary={};
    if(Array.isArray(data))summary.count=data.length;
    else if(data&&typeof data==="object"){
     for(const k of ["ok","authenticated","error","country","status"])if(k in data)summary[k]=data[k];
     for(const [key,value]of Object.entries(data))if(Array.isArray(value)){
      summary[key+"Count"]=value.length;
      if(key==="records")summary.kinds=value.reduce((o,r)=>(o[r.kind||"unspecified"]=(o[r.kind||"unspecified"]||0)+1,o),{});
     }
    }
    results.push({path,status:r.status,type:r.headers.get("content-type"),bytes:Buffer.byteLength(text),milliseconds:Date.now()-start,
     cache:r.headers.get("cache-control"),headers:{hsts:r.headers.has("strict-transport-security"),csp:r.headers.has("content-security-policy"),nosniff:r.headers.get("x-content-type-options"),frame:r.headers.get("x-frame-options")},
     summary,text:/robots|sitemap|webmanifest/.test(path)?text.slice(0,6000):undefined});
   }catch(e){results.push({path,error:e.name,milliseconds:Date.now()-start});}
   await fs.writeFile(dir+"/http.json",JSON.stringify(results,null,2));
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
