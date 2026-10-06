"use strict";
const fs=require("node:fs/promises"),{connect,read,sha}=require("../daily-tips/remote.cjs");
async function run(){
  const root="/tmp/worker-professions-baseline",manifest=JSON.parse(await fs.readFile(root+"/manifest.json"));
  const client=await connect();
  try{
    for(const site of ["fachmeister","mojmajstor"]){
      const base=manifest[site],dir=root+"/"+site;
      await fs.mkdir(dir,{recursive:true,mode:0o700});
      for(const remote of ["index.html","index.php"]){
        const bytes=await read(client,"/"+base.domain+"/public_html/"+remote);
        base.files[remote]={sha:bytes?sha(bytes):null};
        if(bytes)await fs.writeFile(dir+"/"+remote,bytes,{mode:0o600});
      }
      const html=await fs.readFile(dir+"/index.html","utf8");
      const scripts=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+\/assets\/[^"']+\.js|\/assets\/[^"']+\.js)["']/g)].map(m=>m[1].replace(/^\//,""));
      if(scripts.length!==1)throw new Error("MAIN_BUNDLE_NOT_UNIQUE");
      const remote=scripts[0],bytes=await read(client,"/"+base.domain+"/public_html/"+remote);
      if(!bytes)throw new Error("MAIN_BUNDLE_MISSING");
      await fs.mkdir(dir+"/assets",{recursive:true,mode:0o700});
      await fs.writeFile(dir+"/"+remote,bytes,{mode:0o600});
      base.files[remote]={sha:sha(bytes)};base.workerBundle=remote;
      console.log("Captured worker bundle baseline:",site,bytes.length);
    }
    await fs.writeFile(root+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
  }finally{client.close();}
}
run().catch(e=>{console.error("Worker bundle capture failed:",/^[A-Z_]+$/.test(e.message)?e.message:"IO_OR_TRANSPORT_FAILURE");process.exitCode=1;});
