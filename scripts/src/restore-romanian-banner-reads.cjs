/* Original read endpoint and its original helper, no banner/private data copy. */
const fs=require("node:fs/promises");
const path=require("node:path");
const crypto=require("node:crypto");
const {connect,download}=require("./official-country-mirror.cjs");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
async function run(publish=false){
  const client=await connect();
  const files=[];
  try{
    for(const name of ["php/article-media.php","api/banners.php"]){
      const bytes=await download(client,"/szakmester.hu/public_html/"+name);
      if(name==="api/banners.php"&&/file_put_contents|unlink\s*\(|\$_POST/.test(bytes.toString()))
        throw Error("Read controller acquired mutating code: review required");
      const local=path.resolve("artifacts/masterbun/public",name);
      await fs.mkdir(path.dirname(local),{recursive:true});
      await fs.writeFile(local,bytes);
      const directory="/masterbun.ro/public_html/"+path.posix.dirname(name);
      const entries=await client.list(directory).catch(error=>{
        if(error.code===550)return [];
        throw error;
      });
      const exists=entries.some(row=>row.name===path.posix.basename(name));
      if(exists&&sha(await download(client,"/masterbun.ro/public_html/"+name))!==sha(bytes))
        throw Error("Existing country controller: review required");
      files.push({name,local,sha256:sha(bytes),exists});
    }
    if(publish)for(const file of files){
      if(file.exists)continue;
      const remote="/masterbun.ro/public_html/"+file.name;
      const temporary=remote+".restore-stage";
      await client.ensureDir(path.posix.dirname(remote));
      await client.uploadFrom(file.local,temporary);
      if(sha(await download(client,temporary))!==file.sha256)throw Error("Staged readback failed");
      if((await client.list(path.posix.dirname(remote))).some(row=>row.name===path.posix.basename(remote)))
        throw Error("Concurrent target appeared");
      await client.rename(temporary,remote);
      if(sha(await download(client,remote))!==file.sha256)throw Error("Live readback failed");
    }
    console.log(JSON.stringify({published:publish,files:files.map(({name,sha256})=>({name,sha256})),
      scope:"exact original public banner read controller/helper; no country banner records or auth changes"}));
  }finally{client.close();}
}
if(require.main===module)run(process.argv.includes("--publish")).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={run};
