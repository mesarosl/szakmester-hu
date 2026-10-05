/* Narrow byte-guarded Loopia release: never upload an owner store or rebuild the site's main bundle. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const ftp=require("../node_modules/basic-ftp");
const sha=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
const sites={szakmester:"szakmester.hu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu",werkbijons:"werkbijons.eu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl"};
async function run() {
 const layoutOnly=process.argv.includes("--layout-only");
 const subcategoryPublication=process.argv.includes("--subcategories");
  const independent=process.argv.includes("--independent-subcategories");
  const requested=process.argv.slice(2).filter(argument=>!["--layout-only","--subcategories","--independent-subcategories"].includes(argument));
  if(independent&&!layoutOnly)throw Error("Independent subcategory release must preserve live catalogue");
 if(subcategoryPublication&&!layoutOnly)throw Error("Subcategory release must preserve live catalogue");
 if(requested.some(site=>!Object.hasOwn(sites,site)))throw Error("Invalid publication site");
 const root=path.resolve(__dirname,"../.."),backup=await fs.mkdtemp("/tmp/map-finder-release-");
 await fs.chmod(backup,0o700);
 if(!process.env.FTP_HOST||!process.env.FTP_USER||!process.env.FTP_PASSWORD)throw Error("FTP configuration incomplete");
 const client=new ftp.Client(45000);let serial=0;
 const receipt=[];
 async function read(remote) {const p=path.join(backup,"read-"+serial++);await client.downloadTo(p,remote);return fs.readFile(p);}
 async function upload(bytes,remote) {
   const local=path.join(backup,"upload-"+serial++);await fs.writeFile(local,bytes,{mode:0o600});
   const stage=remote+".stage-"+crypto.randomUUID();await client.uploadFrom(local,stage);
   if(sha(await read(stage))!==sha(bytes))throw Error("Staged public asset readback failed");
   await client.rename(stage,remote);
   if(sha(await read(remote))!==sha(bytes))throw Error("Public asset readback failed");
 }
 try {
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  for(const [site,domain] of Object.entries(sites).filter(([site])=>!requested.length||requested.includes(site))) {
   const remote="/"+domain+"/public_html",base=path.join(root,"artifacts",site,"public");
   const original=await read(remote+"/index.html"),html=original.toString("utf8");
   if(!html.includes("</body>"))throw Error(site+": unrecognized entry");
    const routeFile=site==="werkbijons"&&layoutOnly?remote+"/vakmensen/index.html":null;
    const routeBefore=routeFile?await read(routeFile):null;
    if(routeBefore&&(!routeBefore.toString("utf8").includes("</body>")||!/werkbijons/i.test(routeBefore.toString("utf8"))))
      throw Error(site+": unrecognized public master route; no release");
   const publicOrigin=site==="dobrymistrz"?"https://"+domain:"https://www."+domain;
   const current=await fetch(publicOrigin+"/",{cache:"no-store"});
   if(!current.ok || current.headers.get("content-security-policy"))throw Error(site+": public entry/CSP requires review");
   const script=await fs.readFile(path.join(base,"js/map-finder.js"));
   const version=sha(script).slice(0,16);
   const old=html.match(/<script\b[^>]*data-unified-map-search="[^"]+"[^>]*>[\s\S]*?<\/script>\n?/g)||[];
   if(old.length>1)throw Error(site+": duplicate existing map controllers");
   let clean=html;
   for(const tag of old)clean=clean.replace(tag,"");
   // Keep the original primary bundle, menus, canonical routes and older additive bridges byte-for-byte.
   const inline=script.toString("utf8").replace(/<\/script/gi,"<\\/script");
   const next=Buffer.from(clean.replace("</body>",`<script data-unified-map-search="${version}" data-site="${site}" data-base="/">${inline}</script>\n</body>`));
    const routeOld=routeBefore?.toString("utf8").match(/<script\b[^>]*data-unified-map-search="[^"]+"[^>]*>[\s\S]*?<\/script>\n?/g)||[];
    if(routeOld.length>1)throw Error(site+": duplicate master-route helpers");
    const routeClean=routeOld.length?routeBefore.toString("utf8").replace(routeOld[0],""):routeBefore?.toString("utf8");
    const routeNext=routeClean?Buffer.from(routeClean.replace("</body>",`<script data-unified-map-search="${version}" data-site="${site}" data-base="/">${inline}</script>\n</body>`)):null;
   const snapshot={};
   for(const folder of ["data","php","js"]) {
    try {snapshot[folder]=new Set((await client.list(remote+"/"+folder)).map(file=>file.name));}
    catch(error){if(error.code!==550)throw error;snapshot[folder]=new Set();}
   }
    // Layout fixes must consume the authoritative live geography/catalogue and API, not
    // replace them with a regenerated local export or an older PHP controller.
    const updateHuProjection=subcategoryPublication&&site==="szakmester";
     const assets=layoutOnly?(updateHuProjection?["php/map-master-search.php","js/map-finder.js"]:["js/map-finder.js"]):["data/map-finder-config.json","php/map-master-search.php","js/map-finder.js"];
     if(independent&&site==="szakmester"){
       const before=await fs.readFile("/tmp/master-search-review/subcategories-before.php");
       const candidate=await fs.readFile(path.join(base,"php/subcategories.php"));
       const actual=await read(remote+"/php/subcategories.php");
       if(sha(actual)!==sha(before)&&sha(actual)!==sha(candidate))throw Error("Live subcategories PHP differs from reviewed baseline");
       assets.unshift("php/subcategories.php");
     }
    if(updateHuProjection) {
      const candidate=await fs.readFile(path.join(base,"php/map-master-search.php"),"utf8");
      const legacy=candidate.replace(",'subcategory','subcategoryId','subcategory_id'","")
        .replace(/    \/\* BEGIN_SUBCATEGORY_PUBLIC_PROJECTION \*\/[\s\S]*?    \/\* END_SUBCATEGORY_PUBLIC_PROJECTION \*\/\n/,"");
      const actual=await read(remote+"/php/map-master-search.php");
      if(sha(actual)!==sha(Buffer.from(legacy))&&sha(actual)!==sha(Buffer.from(candidate)))
        throw Error(site+": live projection differs from reviewed subcategory baseline");
    }
    const protectedFiles=new Map();
    if(layoutOnly) {
     for(const file of (updateHuProjection?["data/map-finder-config.json"]:["data/map-finder-config.json","php/map-master-search.php"]))
      protectedFiles.set(file,sha(await read(remote+"/"+file)));
     const topLevel=new Set((await client.list(remote)).map(entry=>entry.name));
     for(const file of ["index.php",".htaccess"])if(topLevel.has(file))
      protectedFiles.set(file,sha(await read(remote+"/"+file)));
    }
   const prior=new Map();
   for(const asset of assets) {
    const [folder,file]=asset.split("/");
    prior.set(asset,snapshot[folder].has(file)?sha(await read(remote+"/"+asset)):null);
   }
   for(const asset of assets) {
    const [folder,file]=asset.split("/");
    await client.ensureDir(remote+"/"+folder);
    if(prior.get(asset)!==null && sha(await read(remote+"/"+asset))!==prior.get(asset))throw Error(site+": public helper changed concurrently");
    if(prior.get(asset)===null && (await client.list(remote+"/"+folder)).some(entry=>entry.name===file))throw Error(site+": new helper collision");
    await upload(await fs.readFile(path.join(base,asset)),remote+"/"+asset);
   }
    const config=JSON.parse(layoutOnly?await read(remote+"/data/map-finder-config.json"):await fs.readFile(path.join(base,"data/map-finder-config.json"),"utf8"));
   for(const country of config.codes) {
    const response=await fetch(publicOrigin+"/php/map-master-search.php?country="+country,{cache:"no-store",headers:{Origin:"https://preview.replit.dev"}});
    const data=await response.json();
    if(!response.ok||String(data.country).toLowerCase()!==country||data.type!=="masters"||!Array.isArray(data.items)||data.submissionsPaused!==true)
      throw Error(site+": country approval feed not ready");
    if(response.headers.get("access-control-allow-origin")!=="*")throw Error(site+": public preview origin denied");
   }
   await fs.writeFile(path.join(backup,site+"-index-before.html"),original,{mode:0o600});
    for(const [file,hash] of protectedFiles)if(sha(await read(remote+"/"+file))!==hash)
      throw Error(site+": protected live data/controller changed before entry promotion");
   if(sha(await read(remote+"/index.html"))!==sha(original))throw Error(site+": entry changed concurrently");
   if(sha(next)!==sha(original))await upload(next,remote+"/index.html");
   let confirmed=false;
   for(let attempt=0;attempt<3&&!confirmed;attempt++) {
    if(attempt)await new Promise(resolve=>setTimeout(resolve,1500));
    const readback=await fetch(publicOrigin+"/?map-search="+version+"&verify="+Date.now(),{cache:"no-store"});
    confirmed=(await readback.text()).includes(`data-unified-map-search="${version}"`);
   }
   if(!confirmed)throw Error(site+": HTTPS entry marker missing");
    if(routeFile&&routeBefore&&routeNext){
      if(sha(await read(routeFile))!==sha(routeBefore))throw Error(site+": master route changed concurrently");
      if(sha(routeNext)!==sha(routeBefore))await upload(routeNext,routeFile);
      const routeResponse=await fetch(publicOrigin+"/vakmensen/?search-release="+version,{cache:"no-store"});
      if(!routeResponse.ok||!(await routeResponse.text()).includes(`data-unified-map-search="${version}"`))
        throw Error(site+": HTTPS master route marker missing");
    }
    for(const [file,hash] of protectedFiles)if(sha(await read(remote+"/"+file))!==hash)
      throw Error(site+": protected live data/controller changed after entry promotion");
   receipt.push({site,version,entryBefore:sha(original),entryAfter:sha(next),countries:config.codes,verified:true});
   console.log(site+": guarded additive map search published; "+config.codes.join(", "));
  }
 } finally {client.close();await fs.writeFile(path.join(backup,"receipt.json"),JSON.stringify(receipt,null,2),{mode:0o600});}
 console.log("Public release receipt: "+path.join(backup,"receipt.json"));
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});