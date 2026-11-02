"use strict";
// Production reads and rejected mutations only. Never creates listings or alerts.
const fs=require("node:fs/promises"),origin="https://www.szakmester.hu",out="generated-artifacts/hu-functional-audit";
const paths=[
 "/php/hu-public-masters.php?limit=20","/php/map-master-search.php?country=hu",
 "/php/map-activity.php?country=hu","/php/public-workers.php","/php/worker-professions.php",
 "/php/hu-job-board.php","/php/hu-job-board.php?settlements=1&county=Budapest",
  "/php/hu-job-board.php?county=Pest&category=asztalos-beepitett-butor&page=1",
 "/php/hu-job-board.php?page=0","/php/hu-job-board.php?settlements=1&county=Csongr%C3%A1d-Csan%C3%A1d",
 "/php/master-ads.php","/php/master-ads.php?action=categories","/php/master-ads.php?action=context",
 "/php/master-suite.php?action=context","/php/master-suite.php?action=products",
 "/php/master-suite.php?action=categories&transaction_type=SALE","/php/master-suite.php?action=categories&transaction_type=RENTAL",
 "/php/sos.php?action=context","/php/pricing.php","/php/articles.php","/php/news.php",
 "/php/daily-tips.php?country=hu","/php/contact.php","/php/category-pages.php",
  "/data/categories.json","/php/subcategories.php?parent=asztalos-beepitett-butor","/php/public-catalog-summary.php",
 "/php/szakmester_favorit_motor.php","/php/ad-slider.php?market=hu","/php/ad-surface.php?market=hu",
 "/api/banners.php","/api/content.php","/php/platform-category-ads.php",
 "/php/hu-ad-lifecycle.php","/php/email-registration-api.php?country=hu&role=master&action=status",
 "/php/email-registration-api.php?country=hu&role=worker&action=status",
 "/php/email-registration-api.php?country=hu&role=megrendelo&action=status"
];
const mutations=[
 "/php/contact.php","/php/hu-job-board.php","/php/hu-ad-lifecycle.php",
 "/php/submit.php?type=register-master","/php/submit.php?type=register-worker",
 "/php/submit.php?type=job","/php/master-ads.php","/php/master-suite.php","/php/sos.php"
];
async function main(){
 await fs.mkdir(out,{recursive:true,mode:0o700});
 const rows=[];
 for(const [method,urls]of [["GET",paths],["POST",mutations]]){
  for(const path of urls){
   const started=Date.now();
   try{
    const r=await fetch(origin+path,{method,headers:{Accept:"application/json",...(method==="POST"?{Origin:origin,"Content-Type":"application/json"}:{})},...(method==="POST"?{body:"{}"}:{}),signal:AbortSignal.timeout(25000)}),text=await r.text();
    let json;try{json=JSON.parse(text);}catch{}
    const item={path,method,status:r.status,milliseconds:Date.now()-started,type:r.headers.get("content-type"),json:json!==undefined,keys:json&&typeof json==="object"&&!Array.isArray(json)?Object.keys(json).filter(k=>!/token|csrf/i.test(k)):[],arrays:json&&typeof json==="object"?Object.fromEntries(Object.entries(json).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,v.length])):{},htmlFallback:r.status===200&&json===undefined,phpError:/Fatal error|Parse error|Uncaught (?:Error|Exception)|<b>Warning<\/b>/.test(text)};
    if(method==="POST")item.rejected=r.status>=400&&r.status<500;
    rows.push(item);console.log(method,r.status,path,item.phpError?"PHP_ERROR":"");
   }catch(e){rows.push({path,method,error:e.name});}
   await new Promise(r=>setTimeout(r,100));
  }
 }
 const result={at:new Date().toISOString(),scope:"Read-only production APIs and empty, unauthenticated mutation rejection.",rows,failures:rows.filter(r=>r.error||r.status>=500||r.phpError||r.htmlFallback||(r.method==="POST"&&!r.rejected))};
 await fs.writeFile(out+"/api-report.json",JSON.stringify(result,null,2),{mode:0o600});
 console.log("Functional API audit:",rows.length,"checks;",result.failures.length,"failures.");
}
main().catch(e=>{console.error(e.name,e.message);process.exitCode=1;});
