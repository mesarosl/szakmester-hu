"use strict";
// Public GET requests only. Does not submit forms or change website records.
const fs=require("node:fs/promises");
const origin="https://www.szakmester.hu",out="generated-artifacts/hu-fresh-audit";
const routes=[
 ["/","page"],["/premium-shop/index.php","page"],["/premium-shop/index.php?type=sale","page"],["/premium-shop/index.php?type=rental","page"],
 ["/master/dashboard.php","page"],["/master/login.php","page"],["/sos/","page"],["/admin/index.php","gated"],
 ["/api/banners.php","json"],["/php/hu-public-masters.php","json"],["/data/categories.json","json"],
 ["/php/category-pages.php","json"],["/php/subcategories.php?parent=asztalos","json"],["/php/master-ads.php","json"],
 ["/php/master-ads.php?action=categories","json"],["/php/master-ads.php?action=context","json"],
 ["/php/public-workers.php","json"],["/php/worker-professions.php","json"],
 ["/php/master-suite.php?action=context","json"],["/php/master-suite.php?action=categories&transaction_type=SALE","json"],
 ["/php/master-suite.php?action=categories&transaction_type=RENTAL","json"],["/php/master-suite.php?action=products","json"],
 ["/php/master-suite.php?action=products&type=sale&category=SHOP425_001","json"],
 ["/php/master-suite.php?action=products&type=rental&category=SHOP210_001","json"],
 ["/php/sos.php?action=context","json"],["/php/contact.php","json"],["/php/szakmester_favorit_motor.php","json"],
 ["/data/stats.json","json"],["/data/masters.json","json"],["/api/content.php","json"],["/php/articles.php","json"],
 ["/robots.txt","text"],["/sitemap.xml","xml"],["/site.webmanifest","json"],["/favicon.svg","svg"],
 ["/opengraph.jpg","image"],["/this-audit-route-does-not-exist-20261017","negative-route"]
];
function summary(data){
 if(Array.isArray(data))return{count:data.length};
 if(!data||typeof data!=="object")return{};
 const s={keys:Object.keys(data).filter(k=>!/csrf|token|session/i.test(k))};
 for(const k of ["ok","authenticated","error","country","status","total","quota","maximalista","verifiedMaster","catalogRequired"])if(k in data)s[k]=data[k];
 for(const [k,v]of Object.entries(data))if(Array.isArray(v)){
  s[k+"Count"]=v.length;
  if(k==="records")s.kinds=v.reduce((a,r)=>(a[r.kind||"unspecified"]=(a[r.kind||"unspecified"]||0)+1,a),{});
 }
 return s;
}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const results=[];
 for(const [path,expected] of routes){
  const start=Date.now();
  try{
   const r=await fetch(origin+path,{signal:AbortSignal.timeout(22000)}),bytes=Buffer.from(await r.arrayBuffer());
   const type=r.headers.get("content-type")||"",text=/image\/(?!svg)/i.test(type)?"":bytes.toString("utf8");
   let parsed;try{parsed=JSON.parse(text);}catch{}
   const result={path,expected,status:r.status,url:r.url,type,bytes:bytes.length,milliseconds:Date.now()-start,
    validJSON:parsed!==undefined,html:/^\s*(?:<!doctype html|<html)/i.test(text),summary:summary(parsed)};
   if(expected==="page"||expected==="gated"||expected==="negative-route"){
    result.title=(text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"").replace(/\s+/g," ").trim();
    result.heading=(text.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim();
    result.mainFallback=!!text.includes('id="root"');
   }
   if(path==="/robots.txt")result.rules=text.slice(0,4000);
   if(path==="/sitemap.xml")result.locationCount=(text.match(/<loc>/g)||[]).length;
   if(path==="/site.webmanifest")result.icons=parsed?.icons;
   results.push(result);
  }catch(e){results.push({path,expected,error:e.name,milliseconds:Date.now()-start});}
  await new Promise(r=>setTimeout(r,120));
 }
 const payload={at:new Date().toISOString(),scope:"Public live GET only; no submissions or mutations.",results};
 await fs.writeFile(out+"/http.json",JSON.stringify(payload,null,2));
 for(const r of results)console.log(JSON.stringify(r));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
