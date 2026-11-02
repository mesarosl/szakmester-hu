"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const origin="https://www.szakmester.hu",out="generated-artifacts/hu-live-launch";
async function main(){
 const evidence={at:new Date().toISOString(),pages:[],registration:[],checks:{}};
 for(const url of ["/","/szakmesterek/asztalos","/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","/munkat-keresok","/munka-feladas.php","/mesterek-hirdetesei","/premium-shop/index.php?type=sale","/premium-shop/index.php?type=rental","/sos-mentoszolgalat.php","/kontakt","/arjegyzek"]){
  const r=await fetch(origin+url,{signal:AbortSignal.timeout(30000)}),h=await r.text();
  evidence.pages.push({path:url,status:r.status,html:/html/i.test(r.headers.get("content-type")||""),testLoader:/<script[^>]+proba-test-ads/.test(h),prelaunchNotice:h.includes("Novemberben kezdünk")});
  assert.equal(r.status,200,url+" unavailable");assert.ok(!evidence.pages.at(-1).testLoader,url+" still loads retired campaign");
 }
 for(const role of ["master","worker","megrendelo"]){
  const r=await fetch(origin+"/php/email-registration-api.php?country=hu&role="+role+"&action=status"),d=await r.json();
  evidence.registration.push({role,status:r.status,enabled:d.registrationEnabled,csrf:!!d.csrfToken});
  assert.equal(r.status,200);assert.equal(d.registrationEnabled,true);assert.ok(d.csrfToken);
 }
 const map=await fetch(origin+"/php/map-master-search.php?country=hu"),masters=await map.json();
 assert.equal(map.status,200);assert.ok(Array.isArray(masters.items));
 const fake=masters.items.filter(x=>x.isTest===true||x.isFictional===true||/^trial-/.test(String(x.id||"")));
 assert.equal(fake.length,0);evidence.checks.publicMasters={count:masters.items.length,synthetic:fake.length,submissionsPaused:masters.submissionsPaused};
 const worker=await fetch(origin+"/data/worker-promo-ads.json?live="+Date.now()),w=await worker.json();
 assert.equal(w.records.length,0);assert.equal(w.anonymousExample,undefined);evidence.checks.workerSyntheticRemoved=true;
 const sitemap=await fetch(origin+"/hirdetes-sitemap.php?live="+Date.now()),xml=await sitemap.text();
 assert.equal(sitemap.status,200);assert.ok(!/trial-|proba-master|PROMO-hu-|PROMO-ANONYMOUS/.test(xml));evidence.checks.adSitemapSyntheticRemoved=true;
 const profile=await fetch(origin+"/hirdetes.php?type=master&id=master%3Atrial-at-to-hu");
 assert.ok([404,410].includes(profile.status));evidence.checks.oldTrialProfileStatus=profile.status;
 const geo=await fetch(origin+"/data/hu-settlements.json"),g=await geo.json();assert.equal(g.settlements.length,3155);evidence.checks.realGeographyPreserved=true;
 await fs.writeFile(out+"/live-verification.json",JSON.stringify(evidence,null,2),{mode:0o600});
 console.log(JSON.stringify(evidence,null,2));
}
main().catch(e=>{console.error("Live verification failed:",e.message);process.exitCode=1;});
