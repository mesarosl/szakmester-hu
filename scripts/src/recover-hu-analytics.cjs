"use strict";
// Only reviewed HU analytics modules and an authentic historical snapshot.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/",base="/tmp/hu-analytics-repair",local="artifacts/szakmester/public/";
function once(text,from,to){if(text.split(from).length!==2)throw Error("Ambiguous patch boundary");return text.replace(from,to);}
async function main(){
 const beforeAdmin=await fs.readFile(base+"/admin--index.php");
 const beforeTrack=await fs.readFile(base+"/php--track.php");
 let admin=once(beforeAdmin.toString(),
  "$events = file_exists($analyticsFile) ? (json_decode(file_get_contents($analyticsFile), true) ?: []) : [];",
  "require_once __DIR__ . '/../php/analytics-storage.php';\n$analyticsHistory = szAnalyticsReadHistory(ADM_DIR);\n$events = $analyticsHistory['events'];");
 const top='  <span class="text-muted small">Utolsó 30 nap — <?= count($events) ?> esemény</span>\n</div>';
 admin=once(admin,top,top+"\n<?php require __DIR__ . '/../php/analytics-history-panel.php'; ?>");
 const localTrack=await fs.readFile(local+"php/track.php","utf8");
 const begin=beforeTrack.toString().indexOf("// ── Írás fájlba");
 const end=beforeTrack.toString().indexOf("echo json_encode(['ok' => true]);",begin);
 const newBegin=localTrack.indexOf("// The bounded compatibility cache");
 const newEnd=localTrack.indexOf("echo json_encode(['ok' => true]);",newBegin);
 if([begin,end,newBegin,newEnd].some(n=>n<0))throw Error("Tracker boundary changed");
 const track=beforeTrack.toString().slice(0,begin)+localTrack.slice(newBegin,newEnd)+beforeTrack.toString().slice(end);
 const old=await fs.readFile("generated-artifacts/hu-critical-repair/full-backup/files/public_html/admin-data/analytics.json");
 const history=JSON.parse(old);if(!Array.isArray(history)||!history.some(e=>e.date==="2026-11-01")||!history.some(e=>e.date.startsWith("2026-10")))throw Error("Unverified recovery snapshot");
 const recovered="private-data/analytics-history/recovered-"+sha(old)+".json";
 const updates=[
  {name:"public_html/php/analytics-storage.php",before:null,after:await fs.readFile(local+"php/analytics-storage.php")},
  {name:"public_html/php/analytics-history-panel.php",before:null,after:await fs.readFile(local+"php/analytics-history-panel.php")},
  {name:recovered,before:null,after:old},
  {name:"public_html/php/track.php",before:beforeTrack,after:Buffer.from(track)},
  {name:"public_html/admin/index.php",before:beforeAdmin,after:Buffer.from(admin)},
 ];
 for(const u of updates)if(u.name.endsWith(".php"))execFileSync("php",["-l"],{input:u.after});
 let c;
 const fresh=async()=>{c?.close();c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;};
 const readFresh=async name=>{await fresh();return read(c,name);};
 await fresh();
 const backupRoot=root+"private-data/analytics-repair-backups/"+new Date().toISOString().replace(/[^0-9]/g,"")+"/";
 try{
  for(const u of updates){
   const current=await readFresh(root+u.name);
   if(current?.equals(u.after))continue;
   if(u.before?!current?.equals(u.before):current!==null)throw Error("Live baseline changed: "+u.name);
  }
  await c.ensureDir(backupRoot);
  for(const [name,data] of [["admin-index.php",beforeAdmin],["track.php",beforeTrack],["analytics.json",await fs.readFile(base+"/admin-data--analytics.json")]]){
   await fresh();await c.uploadFrom(Readable.from(data),backupRoot+name);
   if(!(await readFresh(backupRoot+name))?.equals(data))throw Error("Private backup mismatch");
  }
  for(const u of updates){
   const target=root+u.name,stage=target+".history-stage";
   if((await readFresh(target))?.equals(u.after)){console.log("Already verified",u.name);continue;}
   await c.ensureDir(path.posix.dirname(target));
   try{
    await c.uploadFrom(Readable.from(u.after),stage);
    if(!(await readFresh(stage))?.equals(u.after))throw Error("Stage verification failed");
    const now=await readFresh(target);
    if(u.before?!now?.equals(u.before):now!==null)throw Error("Concurrent modification");
    await c.rename(stage,target);
    if(!(await readFresh(target))?.equals(u.after))throw Error("Release readback failed");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified",u.name);
  }
  const out="generated-artifacts/hu-analytics-recovery";await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+"/release.json",JSON.stringify({backupRoot,restoredEvents:history.length,recovered,
   files:updates.map(u=>({name:u.name,before:u.before?sha(u.before):null,after:sha(u.after)}))},null,2));
 }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
