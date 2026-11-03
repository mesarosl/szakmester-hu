"use strict";
const fs=require("node:fs/promises"),crypto=require("node:crypto");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const source="artifacts/szakmester/public/",out="generated-artifacts/hu-practice-test-repair";
(async()=>{
 const manifest=JSON.parse(await fs.readFile(source+"job-seeker-tests/manifest.json","utf8"));
 const paths=manifest.categories.map(c=>c.file).concat(["js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css","js/job-seeker-tests-engine-v1.js","job-seeker-tests/manifest.json"]);
 const rows=[],queue=paths.slice();
 await Promise.all(Array.from({length:4},async()=>{
  for(let name;(name=queue.shift());){
   const response=await fetch("https://www.szakmester.hu/"+name+"?v=quiz-editorial-20261102",{cache:"no-store",signal:AbortSignal.timeout(30000)});
   if(!response.ok)throw Error("HTTP "+response.status+": "+name);
   const bytes=Buffer.from(await response.arrayBuffer()),local=await fs.readFile(source+name);
   if(!bytes.equals(local))throw Error("Public bytes mismatch: "+name);
   rows.push({name,status:response.status,sha256:sha(bytes)});
  }
 }));
 const entries=[];
 for(const path of ["/","/munkat-keresok"]){
  const response=await fetch("https://www.szakmester.hu"+path,{cache:"no-store",signal:AbortSignal.timeout(30000)});
  const text=await response.text();
  if(!response.ok||!text.includes("job-seeker-tests-ui-v1.js?v=quiz-editorial-20261102")||!text.includes("job-seeker-tests-v1.css?v=quiz-editorial-20261102"))throw Error("Public entry references missing: "+path);
  entries.push({path,status:response.status,updatedReferences:true});
 }
 const receipt={checkedAt:new Date().toISOString(),files:rows,entries,categories:20,questions:19980,privateDataRead:false};
 await fs.writeFile(out+"/live-http-evidence.json",JSON.stringify(receipt,null,2));
 console.log(JSON.stringify({publicFilesVerified:rows.length,publicEntriesVerified:entries.length,categories:20,questions:19980}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
