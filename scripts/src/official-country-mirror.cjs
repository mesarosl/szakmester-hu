/* Owner-authorized PL/RO full public mirrors. Never deploy backend/data/admin stores. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const sites = {
  szakmester: ["szakmester.hu", "hu"], fachmeister: ["fachmeister.eu", "de"],
  mojmajstor: ["mojmajstor.eu", "hr"], werkbijons: ["werkbijons.eu", "nl"],
  dobrymistrz: ["dobrymistrz.pl", "pl"], masterbun: ["masterbun.ro", "ro"],
  mastrolavoro: ["mastrolavoro.it", "it"],
};
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const baselineDir = "/tmp/official-country-mirror-baseline";
async function download(client, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({ write(chunk, _encoding, cb) { chunks.push(Buffer.from(chunk)); cb(); } }), remote);
  return Buffer.concat(chunks);
}
async function connect() {
  if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) throw Error("Existing FTPS configuration required");
  const client = new ftp.Client(60000);
  await client.access({ host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,
    secure:true,secureOptions:{rejectUnauthorized:true} });
  return client;
}
async function capture(onlySite) {
  const client = await connect();
  try {
    const records = {};
    for (const [site,[domain,language]] of Object.entries(sites)) {
      if (onlySite && site !== onlySite) continue;
      const root = `/${domain}/public_html`;
      const listing = await client.list(root);
      const files = {};
      for (const name of ["index.html", "index.php", ".htaccess", ...(site==="werkbijons" ? ["data/category-catalog.nl.json"] : [])]) {
        if (name.includes("/")) {
          const bytes=await download(client,`${root}/${name}`);
          await fs.mkdir(path.dirname(path.join(baselineDir,site,name)),{recursive:true,mode:0o700});
          await fs.writeFile(path.join(baselineDir,site,name),bytes,{mode:0o600});
          files[name]={sha256:sha(bytes),bytes:bytes.length};
          continue;
        }
        if (!listing.some(entry=>entry.name===name)) continue;
        const bytes = await download(client,`${root}/${name}`);
        await fs.mkdir(path.join(baselineDir,site),{recursive:true,mode:0o700});
        await fs.writeFile(path.join(baselineDir,site,name),bytes,{mode:0o600});
        files[name]={sha256:sha(bytes),bytes:bytes.length};
      }
      records[site]={domain,language,root,files};
      console.log(JSON.stringify({site,files:Object.keys(files),htmlBytes:files["index.html"]?.bytes}));
    }
    await fs.writeFile(path.join(baselineDir,"manifest.json"),JSON.stringify(records,null,2),{mode:0o600});
    return records;
  } finally { client.close(); }
}
function allowed(remote,site) {
  if (site==="masterbun" && /^icons\/categories\/\d+\.svg$/.test(remote)) return true;
  if (site==="werkbijons" && remote==="data/category-catalog.nl.json") return true;
  if (site==="masterbun" && ["php/insurance-mirror.php","mirror/insurance-public-config.json"].includes(remote)) return true;
  if (/(?:^|\/)(?:php|admin|data|admin-data|_private|uploads|banners|paid-uploads)(?:\/|$)/i.test(remote)) return false;
  return remote==="index.html" ||
    (site==="masterbun" && /^(?:mirror\/)?(?:js|css)\/[a-zA-Z0-9_./@+-]+\.(?:js|css)$/.test(remote)) ||
    /^[a-z0-9-]+(?:\/[a-z0-9-]+)*\/index\.html$/.test(remote) ||
    /^(?:assets|images|fonts|flags)\/[a-zA-Z0-9_./@+-]+\.(?:js|mjs|css|png|jpe?g|webp|svg|gif|avif|ico|woff2?|ttf|otf)$/i.test(remote) ||
    /^(?:favicon(?:-\d+)?\.(?:svg|png|ico)|apple-touch-icon\.png|opengraph\.jpg|site\.webmanifest)$/.test(remote);
}
async function publish(site, approvedHash, homeOnly=false) {
  if (!["dobrymistrz","masterbun","werkbijons"].includes(site)) throw Error("Only reviewed national public mirrors may use this release");
  const records=JSON.parse(await fs.readFile(path.join(baselineDir,"manifest.json"),"utf8"));
  const record=records[site], dist=path.resolve(__dirname,`../../artifacts/${site}/dist/public`);
  const html=await fs.readFile(path.join(dist,"index.html"));
  if (sha(html)!==approvedHash || !html.toString().includes(`lang="${record.language}"`)) throw Error("Reviewed native entry hash/language required");
  const inventory=[];
  async function walk(dir,prefix="") {
    for (const entry of await fs.readdir(dir,{withFileTypes:true})) {
      const remote=prefix+entry.name, local=path.join(dir,entry.name);
      if (entry.isDirectory()) {
        const blocked=["php","admin","data","_private","uploads"].includes(entry.name);
        const rootLegacyEffects=site!=="masterbun" && prefix==="" && ["js","css"].includes(entry.name);
        const specificPublicException=(site==="werkbijons" && remote==="data") ||
          (site==="masterbun" && remote==="php");
        if ((!blocked && !rootLegacyEffects) || specificPublicException) await walk(local,remote+"/");
      } else if (entry.isFile() && allowed(remote,site)) inventory.push({remote,local});
    }
  }
  await walk(dist);
  if(homeOnly || site==="werkbijons") {
    const reviewed=inventory.filter(file=>file.remote==="index.html"||file.remote==="data/category-catalog.nl.json"||file.remote.startsWith("assets/")||
      (site==="masterbun" && (/^(?:(?:mirror\/)?(?:js|css)|images|icons\/categories|fonts|flags)\//.test(file.remote)||
        ["php/insurance-mirror.php","mirror/insurance-public-config.json"].includes(file.remote))));
    inventory.splice(0,inventory.length,...reviewed);
  }
  if (inventory.some(file=>/(?:^|\/)(?:banners|uploads|_private|paid-uploads)(?:\/|$)/i.test(file.remote))) throw Error("Mutable image directories must not enter a public mirror release");
  // Explicit file allowlist: never copy PHP handlers, credentials or mutable datasets.
  const client=await connect();
  try {
    for (const [name,baseline] of Object.entries(record.files)) {
      if (sha(await download(client,`${record.root}/${name}`))!==baseline.sha256) throw Error("Live entry/controller changed since read-only capture");
    }
    // Native pages must never activate before their referenced bundles and
    // presentation dependencies are available. The root entry activates last.
    const pending=inventory.filter(item=>item.remote!=="index.html").sort((a,b)=>
      Number(a.remote.endsWith("/index.html"))-Number(b.remote.endsWith("/index.html")));
    const progressFile=path.resolve(__dirname,`../../.local/country-mirror-progress/${site}-${approvedHash}.jsonl`);
    await fs.mkdir(path.dirname(progressFile),{recursive:true});
    const completed=new Set();
    try { for(const line of (await fs.readFile(progressFile,"utf8")).trim().split("\n")) if(line)completed.add(JSON.parse(line).remote); }
    catch(error) {if(error.code!=="ENOENT")throw error;}
    let cursor=0,uploaded=0;
    const workers=await Promise.all([connect(),connect()]);
    try {
      await Promise.all(workers.map(async worker=>{
        while(cursor<pending.length) {
          const file=pending[cursor++],bytes=await fs.readFile(file.local);
          if(completed.has(file.remote)) {uploaded++;continue;}
          await worker.ensureDir(path.posix.dirname(`${record.root}/${file.remote}`));
          await worker.uploadFrom(file.local,`${record.root}/${file.remote}`);
          if (sha(await download(worker,`${record.root}/${file.remote}`))!==sha(bytes)) throw Error("Public file readback failed: "+file.remote);
          await fs.appendFile(progressFile,JSON.stringify({remote:file.remote,sha256:sha(bytes)})+"\n");
          uploaded++; if(uploaded%100===0)console.log(JSON.stringify({site,verifiedPublicFiles:uploaded,total:pending.length}));
        }
      }));
    } finally {workers.forEach(worker=>worker.close());}
    const staged=`${record.root}/index.mirror-staged.html`;
    await client.uploadFrom(path.join(dist,"index.html"),staged);
    if (sha(await download(client,staged))!==approvedHash) throw Error("Staged entry readback failed");
    if (record.files["index.html"] && sha(await download(client,`${record.root}/index.html`))!==record.files["index.html"].sha256) throw Error("Live entry changed during release");
    await client.rename(staged,`${record.root}/index.html`);
    if (sha(await download(client,`${record.root}/index.html`))!==approvedHash) throw Error("Published entry readback failed");
    for (const name of ["index.php",".htaccess"]) if (record.files[name] && sha(await download(client,`${record.root}/${name}`))!==record.files[name].sha256) throw Error("Protected dispatcher changed");
    const receipt={site,publishedAt:new Date().toISOString(),entrySha256:approvedHash,publicFiles:inventory.length,
      scope:site==="werkbijons" ? "Approved primary child translations only; PHP/admin/auth and primary taxonomy untouched" : "Native public mirror only; existing PHP/admin/data/auth untouched"};
    await fs.mkdir(path.resolve(__dirname,`../../artifacts/${site}/review`),{recursive:true});
    await fs.writeFile(path.resolve(__dirname,`../../artifacts/${site}/review/full-mirror-release.json`),JSON.stringify(receipt,null,2));
    console.log(JSON.stringify(receipt));
  } finally {client.close();}
}
module.exports={capture,publish,allowed,sites,connect,download};
if (require.main===module) {
  const [command,site,hash]=process.argv.slice(2);
  (command==="capture" ? capture(site) : command==="publish" ? publish(site,hash) : command==="publish-home-assets" ? publish(site,hash,true) : Promise.reject(Error("Use capture or publish SITE REVIEWED_SHA256")))
    .catch(error=>{console.error("Public mirror operation failed: "+error.message);process.exitCode=1;});
}
