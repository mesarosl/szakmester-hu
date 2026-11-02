"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-live-launch",root="/szakmester.hu/public_html";
async function main(){
 await fs.mkdir(out+"/before",{recursive:true,mode:0o700});
 const inventory=JSON.parse(await fs.readFile("generated-artifacts/szakmester-source-inventory/inventory.json","utf8"));
 const targets=["index.php","index.html","index.static.html","registration.php","hirdetes.php","hirdetes-sitemap.php","slider-kepek-sitemap.php","sitemap.xml","data/proba-test-ads.json","data/hu-master-trial-settlements.json","php/hu-master-trial-listings.php","php/hu-public-masters.php","php/map-master-search.php","php/hu-job-board-core.php","php/hu-public-jobs.php","php/map-activity-demos.php","php/email-registration-api.php","php/email-registration-context.php","php/email-registration-mailer.php","php/registration-access-gate.php","php/hu-live-launch.php","php/hu-ad-profile-core.php","php/hu-ad-profile-store.php","php/public-member-registrations.php"];
 targets.push(...inventory.files.filter(f=>/^(?:js|css)\/(?:proba-test-ads|public-launch-v1|email-registration-open|hu-public-repair|hu-ad-controls)[^/]*\.(?:js|css)$/.test(f.path)).map(f=>f.path));
 const manifest=[];let c=await connect(),n=0;
 try{for(const name of targets){if(n++&&n%20===0){c.close();c=await connect();}const b=await read(c,root+"/"+name);if(!b)continue;await fs.mkdir(path.dirname(out+"/before/"+name),{recursive:true,mode:0o700});await fs.writeFile(out+"/before/"+name,b,{mode:0o600});manifest.push({path:name,bytes:b.length,sha256:sha(b)});}}finally{c.close();}
 await fs.writeFile(out+"/baseline.json",JSON.stringify(manifest,null,2),{mode:0o600});
 console.log("Captured current live code and explicitly synthetic catalogs:",manifest.length);
}
main().catch(e=>{console.error("Capture failed:",e.code||e.name);process.exitCode=1;});
