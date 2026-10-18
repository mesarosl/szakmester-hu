"use strict";
// Prepare the explicitly approved source-only cleanup. This never deletes files.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const{execFileSync}=require("node:child_process");
const out="generated-artifacts/hu-cleanup",manifest=out+"/approved-source-removal.json";
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
(async()=>{
 try{await fs.access(manifest);throw Error("Existing removal manifest: inspect before preparing again");}catch(e){if(e.code!=="ENOENT")throw e;}
 const approved=JSON.parse(await fs.readFile(out+"/source-imports.json","utf8"));
 if(approved.zeroIncomingReferenceCandidates.length!==40)throw Error("Expected exactly the previously approved 40 candidates");
 const fresh=JSON.parse(execFileSync(process.execPath,["scripts/hu-cleanup/source-imports.cjs"],{encoding:"utf8",maxBuffer:1000000}));
 if(fresh.unresolvedHuDynamicImports.length)throw Error("Unresolved dynamic imports require manual review");
 const eligible=new Set(fresh.zeroIncomingReferenceCandidates.map(x=>x.file));
 const records=[];
 for(const item of approved.zeroIncomingReferenceCandidates){
  if(!eligible.has(item.file)||!/^artifacts\/szakmester\/src\/components\/ui\/[a-z-]+\.tsx$/.test(item.file))throw Error("Candidate no longer eligible");
  const status=execFileSync("git",["status","--porcelain","--",item.file],{encoding:"utf8"});
  if(status.trim())throw Error("Preserve an independently modified candidate");
  const stat=await fs.lstat(item.file);if(!stat.isFile()||stat.isSymbolicLink())throw Error("Unexpected candidate type");
  const bytes=await fs.readFile(item.file);
  if(/\bdeclare\s+(?:global|module)\b|\/\/\/\s*<reference/.test(bytes.toString()))throw Error("Ambient declarations require manual review");
  records.push({file:item.file,bytes:bytes.length,sha256:hash(bytes)});
 }
 const backup=out+"/source-helpers-before-removal.tar.gz";
 execFileSync("tar",["-czf",backup,...records.map(x=>x.file)]);
 const archiveEntries=execFileSync("tar",["-tzf",backup],{encoding:"utf8"}).trim().split("\n");
 if(archiveEntries.length!==records.length)throw Error("Incomplete archive");
 for(const record of records){
  const restored=execFileSync("tar",["-xOzf",backup,record.file],{maxBuffer:1000000});
  if(hash(restored)!==record.sha256)throw Error("Archive content mismatch");
  if(hash(await fs.readFile(record.file))!==record.sha256)throw Error("Concurrent source edit");
 }
 const result={at:new Date().toISOString(),ownerApproved:true,scope:"Only the 40 previously listed unused HU source helpers",
  noPublicOrDatabaseChanges:true,backup,backupSha256:hash(await fs.readFile(backup)),files:records,
  freshFilesInspected:fresh.filesInspected,deleted:[],status:"backed_up_and_rechecked"};
 await fs.writeFile(manifest,JSON.stringify(result,null,2));
 console.log(JSON.stringify({status:result.status,files:records.length,bytes:records.reduce((n,x)=>n+x.bytes,0),archiveVerified:true,deleted:0}));
})().catch(e=>{console.error("Cleanup preparation stopped: "+e.message);process.exitCode=1;});
