/* Read-only capture of immutable live source; never download private data/config. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {connect,download} = require("./official-country-mirror.cjs");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const stage = "/tmp/romanian-primary-stack";
const excluded = /(?:^|\/)(?:config|bootstrap|test-mail|track|admin-credentials)\.php$|\.ad-stage-|(?:^|\/)(?:uploads|admin-data|_private)(?:\/|$)/;
async function run() {
  const client = await connect();
  const manifest = [];
  try {
    async function walk(relative) {
      for(const entry of await client.list("/szakmester.hu/public_html/"+relative)) {
        const name = relative+"/"+entry.name;
        if(excluded.test(name) && name!=="admin/category-manager/bootstrap.php") continue;
        if(entry.isDirectory) { await walk(name); continue; }
        if(!entry.isFile || !/\.(?:php|js|css)$/.test(name)) continue;
        const bytes = await download(client,"/szakmester.hu/public_html/"+name);
        const local = path.join(stage,name);
        await fs.mkdir(path.dirname(local),{recursive:true,mode:0o700});
        await fs.writeFile(local,bytes,{mode:0o600});
        manifest.push({path:name,sourceSha256:sha(bytes),bytes:bytes.length});
      }
    }
    for(const directory of ["php","api","admin","js","css"]) await walk(directory);
    for(const name of ["admin/field-sales-templates.json","data/home-hero-defaults.json",
      "data/pricing-default.json"]) {
      const bytes=await download(client,"/szakmester.hu/public_html/"+name);
      const local=path.join(stage,name);
      await fs.mkdir(path.dirname(local),{recursive:true,mode:0o700});
      await fs.writeFile(local,bytes,{mode:0o600});
      manifest.push({path:name,sourceSha256:sha(bytes),bytes:bytes.length});
    }
    await fs.writeFile(path.join(stage,"manifest.json"),JSON.stringify(manifest,null,2),{mode:0o600});
    console.log(JSON.stringify({staged:manifest.length,privateDataCopied:false}));
  } finally {client.close();}
}
if(require.main===module)run().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={stage,run};
