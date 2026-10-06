"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {markets}=require("./markets.cjs"),{connect,read,sha}=require("./remote.cjs");
(async()=>{
 const client=await connect(),out="/tmp/daily-tips-storage-release",manifest=[],domains={};
 await fs.mkdir(out,{recursive:true,mode:0o700});
 try{
  for(const m of [...new Map(markets.map(m=>[m.site,m])).values()]){
   domains[m.site]={domain:m.domain};
   for(const [remote,bytes]of[
    ["admin-data/daily-tips-private/.htaccess",Buffer.from("Deny from all\n")],
    ["php/daily-tips-store.php",await fs.readFile(__dirname+"/store.php")]
   ]){
    const old=await read(client,"/"+m.domain+"/public_html/"+remote);
    const local=path.join(out,m.site+"-"+remote.replaceAll("/","__"));
    if(old)await fs.writeFile(local+".original",old,{mode:0o600});
    await fs.writeFile(local,bytes,{mode:0o600});
    manifest.push({site:m.site,remote,local,expected:old?sha(old):null,sha:sha(bytes)});
    if(remote.endsWith(".php"))await fs.writeFile(path.resolve(__dirname,"../../artifacts",m.site,"public",remote),bytes);
   }
  }
  await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
  await fs.writeFile(out+"/domains.json",JSON.stringify(domains),{mode:0o600});
 }finally{client.close();}
})().catch(()=>{console.error("STORAGE_PATCH_PREPARATION_FAILED");process.exitCode=1;});
