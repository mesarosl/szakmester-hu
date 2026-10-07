/* Exact primary read controllers plus an ID-checked existing Romanian seed.
 * Never copies Hungarian protected data, credentials, users or listings. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {connect, download} = require("./official-country-mirror.cjs");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const root = "/masterbun.ro/public_html";
async function run(publish = false) {
  const client = await connect();
  const stage = "/tmp/romanian-category-serving";
  try {
    const parents = JSON.parse(await download(client,root+"/data/categories.json"));
    const childrenBytes = await download(client,root+"/data/subcategories.json");
    const children = JSON.parse(childrenBytes);
    const sourceParents = JSON.parse(await download(client,"/szakmester.hu/public_html/data/categories.json"));
    const sourceResponse = await fetch("https://www.szakmester.hu/php/subcategories.php?all=1");
    if (!sourceResponse.ok) throw Error("Primary child inventory unavailable");
    const sourceChildren = await sourceResponse.json();
    const signature = rows => rows.map(row=>String(row.id)).sort().join(",");
    if (signature(parents.filter(r=>r.isActive!==false)) !== signature(sourceParents.filter(r=>r.isActive!==false)) ||
        signature(children.filter(r=>r.isActive!==false)) !== signature(sourceChildren))
      throw Error("Category IDs differ: refusing seed");
    const sourceById = new Map(sourceChildren.map(row=>[String(row.id),row]));
    for (const child of children) {
      if(child.isActive===false) continue;
      if(sourceById.get(String(child.id))?.parentSlug!==child.parentSlug)
        throw Error("Child parent differs: refusing seed");
    }
    const files = [];
    for (const name of ["php/category-pages.php","php/subcategories.php"]) {
      const bytes = await download(client,"/szakmester.hu/public_html/"+name);
      const local = path.join(stage,name);
      await fs.mkdir(path.dirname(local),{recursive:true,mode:0o700});
      await fs.writeFile(local,bytes,{mode:0o600});
      files.push({name,local,bytes,sha256:sha(bytes)});
    }
    // The primary controller reads the protected taxonomy export. Seed only
    // from the target's existing Romanian metadata, never from HU records.
    const targetListing = await client.list(root+"/admin-data");
    const present = targetListing.some(row=>row.name==="subcategories.json");
    if(present) {
      const existing = await download(client,root+"/admin-data/subcategories.json");
      if(sha(existing)!==sha(childrenBytes)) throw Error("Protected taxonomy exists; merge review required");
    } else {
      const local = path.join(stage,"subcategories.json");
      await fs.writeFile(local,childrenBytes,{mode:0o600});
      files.push({name:"admin-data/subcategories.json",local,bytes:childrenBytes,sha256:sha(childrenBytes)});
    }
    const metadata = files.map(({name,sha256})=>({name,sha256}));
    await fs.writeFile(path.join(stage,"manifest.json"),JSON.stringify(metadata,null,2),{mode:0o600});
    if (publish) {
      for (const file of files) {
        const directory = path.posix.dirname(root+"/"+file.name);
        const before = await client.list(directory);
        if (file.name.endsWith(".php") && before.some(row=>row.name===path.posix.basename(file.name)) &&
            sha(await download(client,root+"/"+file.name))!==file.sha256)
          throw Error("Existing country controller changed; refusing overwrite");
        const temporary=root+"/"+file.name+".restore-stage";
        await client.uploadFrom(file.local,temporary);
        if(sha(await download(client,temporary))!==file.sha256) throw Error("Staged code readback failed");
        await client.rename(temporary,root+"/"+file.name);
        if(sha(await download(client,root+"/"+file.name))!==file.sha256) throw Error("Live code readback failed");
      }
    }
    console.log(JSON.stringify({published:publish,parents:parents.length,children:sourceChildren.length,files:metadata,
      scope:"two byte-identical primary GET controllers; existing RO taxonomy seed only"}));
  } finally {client.close();}
}
if(require.main===module)run(process.argv.includes("--publish")).catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={run};
