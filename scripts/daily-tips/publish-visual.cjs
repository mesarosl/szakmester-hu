"use strict";
/* Only the daily-tips presentation. Article records, keys, PHP and admin are untouched. */
const fs=require("node:fs/promises");
const path=require("node:path");
const {Readable}=require("node:stream");
const {markets}=require("./markets.cjs");
const {connect,read,sha}=require("./remote.cjs");
const dir="/tmp/daily-tips-release";
async function publish(){
  const manifest=JSON.parse(await fs.readFile(dir+"/manifest.json","utf8"));
  const domains=JSON.parse(await fs.readFile(dir+"/domains.json","utf8"));
  const sites=new Map(markets.map(m=>[m.site,m.domain]));
  const allowedEntries=new Set(["index.html","index.static.html","tipps-tricks/index.html","savjeti/index.html",
    ...markets.map(m=>m.route.split("/")[0]+"/index.html")]);
  if(!manifest.length)throw Error("EMPTY_RELEASE");
  for(const entry of manifest){
    if(sites.get(entry.site)!==domains[entry.site]?.domain)throw Error("INVALID_DOMAIN");
    if(!allowedEntries.has(entry.remote)&&!/^js\/daily-tips-(?:loader\.js|[a-f0-9]{12}\.js)$/.test(entry.remote)
      && !/^css\/daily-tips-[a-f0-9]{12}\.css$/.test(entry.remote))throw Error("OUT_OF_SCOPE");
    if(!path.resolve(entry.local).startsWith(dir+"/"))throw Error("INVALID_SOURCE");
    if(sha(await fs.readFile(entry.local))!==entry.sha)throw Error("CHANGED_CANDIDATE");
  }
  // Only publish the latest immutable asset, then the shared loader, then HTML.
  manifest.sort((a,b)=>{
    const rank=x=>/^(?:js\/daily-tips-[a-f0-9]|css\/daily-tips-)/.test(x.remote)?0:x.remote==="js/daily-tips-loader.js"?1:2;
    return rank(a)-rank(b);
  });
  const client=await connect(),done=[],temporary=new Set();
  const remote=entry=>"/"+sites.get(entry.site)+"/public_html/"+entry.remote;
  async function stageReplace(target,bytes){
    const staged=target+".tips-stage-"+Date.now();
    temporary.add(staged);
    await client.uploadFrom(Readable.from(bytes),staged);
    if(sha(await read(client,staged))!==sha(bytes))throw Error("STAGING_MISMATCH");
    await client.rename(staged,target);
    temporary.delete(staged);
    if(sha(await read(client,target))!==sha(bytes))throw Error("READBACK_MISMATCH");
  }
  try{
    for(const item of manifest){
      const old=await read(client,remote(item));
      if((old?sha(old):null)!==item.expected)throw Error("LIVE_CHANGED: "+item.site+"/"+item.remote);
    }
    for(const item of manifest){
      const target=remote(item),old=await read(client,target);
      if((old?sha(old):null)!==item.expected)throw Error("CONCURRENT_CHANGE: "+item.site+"/"+item.remote);
      const bytes=await fs.readFile(item.local);
      await stageReplace(target,bytes);
      done.push({item,old});
    }
    console.log("Daily tips visible presentation published on",sites.size,"sites;",done.length,
      "guarded files; existing articles and admin untouched.");
  }catch(error){
    for(const {item,old} of done.reverse()){
      try{
        if(old)await stageReplace(remote(item),old);
        else await client.remove(remote(item));
      }catch{
        console.error("MANUAL_RESTORE_REQUIRED:",item.site,item.remote);
      }
    }
    throw error;
  }finally{
    for(const target of temporary)await client.remove(target).catch(()=>{});
    client.close();
  }
}
if(require.main===module)publish().catch(e=>{console.error("DAILY_TIPS_VISUAL_RELEASE_FAILED:",e.message);process.exitCode=1});
module.exports={publish};
