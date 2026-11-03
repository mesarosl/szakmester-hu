"use strict";
const fs=require("node:fs/promises");
(async()=>{
 const entries=JSON.parse(await fs.readFile("generated-artifacts/hu-critical-repair/after-asset-links.json","utf8"));
 const previous=JSON.parse(await fs.readFile("generated-artifacts/hu-critical-repair/asset-checks.json","utf8").catch(()=>"[]"));
 const passed=new Map(previous.filter(row=>row.valid).map(row=>[row.url,row]));
 const rows=[];let cursor=0;
 async function worker(){while(cursor<entries.length){const entry=entries[cursor++],row={...entry};
  if(passed.has(entry.url)){rows.push({...passed.get(entry.url),...entry});continue;}
  try{
   let r;
   try{r=await fetch(entry.url,{method:"HEAD",redirect:"follow",signal:AbortSignal.timeout(20000)});}
   catch(error){r=await fetch(entry.url,{headers:{Range:"bytes=0-255"},signal:AbortSignal.timeout(15000)});await r.body?.cancel();row.headFallback=error.name;}
   if([405,501].includes(r.status)){r=await fetch(entry.url,{headers:{Range:"bytes=0-255"},signal:AbortSignal.timeout(20000)});await r.body?.cancel();}
   row.status=r.status;row.contentType=r.headers.get("content-type");
   const required=entry.kind==="IMG"?"image/":entry.kind==="SCRIPT"?"javascript":"text/css";
   row.valid=r.ok&&Boolean(row.contentType?.includes(required));
  }catch(error){row.valid=false;row.error=error.name;}
  rows.push(row);
 }}
 await Promise.all([worker(),worker(),worker(),worker()]);
 await fs.writeFile("generated-artifacts/hu-critical-repair/asset-checks.json",JSON.stringify(rows,null,2));
 console.log(JSON.stringify({checked:rows.length,failed:rows.filter(x=>!x.valid).map(x=>({url:x.url,status:x.status,type:x.contentType,error:x.error}))}));
})().catch(error=>{console.error("Asset verification:",error.message);process.exitCode=1;});
