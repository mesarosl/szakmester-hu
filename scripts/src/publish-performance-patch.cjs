/* Narrow FTPS release from verified live assets, preserving data, auth and XML. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {connect,download}=require("./official-country-mirror.cjs");
const sites={szakmester:"szakmester.hu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu",
 werkbijons:"werkbijons.eu",dobrymistrz:"dobrymistrz.pl",masterbun:"masterbun.ro",mastrolavoro:"mastrolavoro.it"};
const base="/tmp/performance-release",hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const controllers=["CategoryStore.php","CategoryUpdateController.php"];
function videoPatch(code){
 let next=code.replace(/preload\s*:\s*["'](?:metadata|auto)["']/g,'preload:"none"');
 const at=next.indexOf('"direction-hero__video"');
 if(at!==-1){
  const head=next.slice(0,at),tail=next.slice(at),limit=tail.indexOf('preload:"none"');
  if(limit<0||limit>900)throw Error("Unexpected hero-video props");
  const block=tail.slice(0,limit);
  if(!/autoPlay\s*:\s*!?\s*[A-Za-z_$][\w$]*/.test(block))throw Error("Unexpected autoplay expression");
  next=head+block.replace(/autoPlay\s*:\s*!?\s*[A-Za-z_$][\w$]*/,'autoPlay: false')
   .replace(/controls\s*:\s*!?\s*[A-Za-z_$][\w$]*/,'controls: true')+tail.slice(limit);
 }
 return next;
}
function method(code,name){const start=code.indexOf("    "+(name==="snapshot"?"public":"private")+" function "+name+"(");if(start<0)throw Error("Missing method "+name);const end=code.indexOf("\n    }",start);return code.slice(start,end+6);}
function controllerPatch(before,oldReference,nextReference){
 let after=before;
 const oldMethod=method(oldReference,"snapshot"),nextMethod=method(nextReference,"snapshot");
 if(!after.includes(oldMethod))throw Error("Snapshot method drift");
 after=after.replace(oldMethod,nextMethod);
 const oldPrefix=method(oldReference,"snapshotFrom").split("        $nodes = [];")[0];
 const nextPrefix=method(nextReference,"snapshotFrom").split("        $nodes = [];")[0];
 if(!after.includes(oldPrefix))throw Error("Snapshot prefix drift");
 after=after.replace(oldPrefix,nextPrefix);
 const oldLoop=method(oldReference,"snapshotFrom").match(/                foreach \(\$files\[\$pages\] as \$p\) \{[\s\S]*?                \$parent = [^\n]+;/)?.[0];
 const newLoop=method(nextReference,"snapshotFrom").match(/                \$p = \$pageMap[^\n]+;\n[^\n]+\n                \$parent = [^\n]+;/)?.[0];
 if(!oldLoop||!newLoop||!after.includes(oldLoop))throw Error("Lookup loop drift");
 return after.replace(oldLoop,newLoop);
}
async function get(c,root,name){try{return await download(c,root+"/"+name);}catch(e){if(e.code===550)return null;throw e;}}
async function capture(site){
 const domain=sites[site];if(!domain)throw Error("Unknown site");
 const root="/"+domain+"/public_html",c=await connect(),folder=path.join(base,site);
 try{
  await fs.mkdir(folder,{recursive:true,mode:0o700});
  const records={},entries={},assets={},controllerSources={};
  const referenceController=await fs.readFile("scripts/category-manager/CategoryUpdateController.php","utf8");
  async function record(name,bytes){if(bytes===undefined)bytes=await get(c,root,name);records[name]=bytes?hash(bytes):null;return bytes;}
  for(const file of controllers){
   const name="admin/category-manager/"+file,bytes=await record(name);
   if(bytes)controllerSources[file]=bytes.toString();
   if(bytes&&!bytes.equals(await fs.readFile("scripts/category-manager/"+file))){
    if(site!=="masterbun"||file!=="CategoryUpdateController.php")throw Error("Unreviewed live controller: "+site+"/"+file);
    // Preserve the reviewed live Romanian field names/routes. Only identical performance regions may change.
    controllerPatch(bytes.toString(),referenceController,await fs.readFile("artifacts/szakmester/public/admin/category-manager/"+file,"utf8"));
   }
  }
  const directories=(await c.list(root)).filter(x=>x.isDirectory&&!/^(admin|admin-data.*|data.*|assets|php|api|images|media|flags|icons|js|css|fonts|job-seeker.*|latvanytervek)$/.test(x.name));
  for(const name of ["index.html",...directories.map(x=>x.name+"/index.html")]){
   const bytes=await get(c,root,name);if(bytes){await record(name,bytes);entries[name]=bytes.toString();}
  }
  for(const html of Object.values(entries))for(const m of html.matchAll(/src=["'](\/assets\/[^"'?]+\.js)(?:\?[^"']*)?["']/g)){
   const name=m[1].slice(1);if(!assets[name])assets[name]=(await record(name)).toString();
  }
  // Home is occasionally a split chunk; do not rewrite unrelated bundles.
  for(const [name,code]of Object.entries({...assets}))for(const m of code.matchAll(/["']\.\/(Home-[^"']+\.js)["']/g)){
   const next=path.posix.join(path.posix.dirname(name),m[1]);assets[next]=(await record(next)).toString();
  }
  const protectedNames=["index.php",".htaccess","sitemap.xml","php/worker-account-core.php","admin-data/approved-workers.json"];
  for(const name of protectedNames)await record(name);
  if(site==="szakmester")for(const name of ["js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css"])await record(name);
  await fs.writeFile(path.join(folder,"capture.json"),JSON.stringify({site,domain,records,entries,assets,protectedNames,controllerSources,referenceController}),{mode:0o600});
  console.log(JSON.stringify({captured:site,entries:Object.keys(entries).length,bundles:Object.keys(assets).length,
   videoPreloads:Object.values(assets).reduce((n,x)=>n+(x.match(/preload\s*:\s*["'](?:metadata|auto)["']/g)||[]).length,0)}));
 }finally{c.close();}
}
async function publish(site){
 const data=JSON.parse(await fs.readFile(path.join(base,site,"capture.json"))),root="/"+data.domain+"/public_html",c=await connect();
 c.ftp.timeout=120000;
 try{
  const updates=new Map(),renames={};
  for(const file of controllers)if(data.records["admin/category-manager/"+file]){
   let bytes=await fs.readFile(`artifacts/${site}/public/admin/category-manager/${file}`);
   if(file==="CategoryUpdateController.php"&&data.controllerSources){
    bytes=Buffer.from(controllerPatch(data.controllerSources[file],data.referenceController,
     await fs.readFile("artifacts/szakmester/public/admin/category-manager/"+file,"utf8")));
    await fs.writeFile(`artifacts/${site}/public/admin/category-manager/${file}`,bytes);
   }
   updates.set("admin/category-manager/"+file,bytes);
  }
  for(const [name,code]of Object.entries(data.assets)){
   const next=videoPatch(code);
   if(next!==code){const newName=name.replace(/\.js$/,`.perf-${hash(next).slice(0,12)}.js`);renames[name]=newName;updates.set(newName,Buffer.from(next));}
  }
  // Repoint imports in parent bundles if Home was a split chunk.
  for(const [name,code]of Object.entries(data.assets)){
   let next=(updates.get(renames[name])||Buffer.from(code)).toString();
   for(const [oldName,newName]of Object.entries(renames))next=next.replaceAll("./"+path.posix.basename(oldName),"./"+path.posix.basename(newName));
   if(next!==code){if(!renames[name])renames[name]=name.replace(/\.js$/,`.perf-${hash(next).slice(0,12)}.js`);updates.set(renames[name],Buffer.from(next));}
  }
  if(site==="szakmester")for(const name of ["js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css"])updates.set(name,await fs.readFile(`artifacts/${site}/public/${name}`));
  for(const [name,html]of Object.entries(data.entries)){
   let next=html;
   for(const [oldName,newName]of Object.entries(renames))next=next.replaceAll("/"+oldName,"/"+newName);
   if(site==="szakmester")for(const asset of ["js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css"])
    next=next.replace(new RegExp("/"+asset.replaceAll(".","\\.")+"(?:\\?[^\"'\\s<>]*)?","g"),"/"+asset+"?v=performance-1s-1");
   if(next!==html)updates.set(name,Buffer.from(next));
  }
  for(const [name,digest]of Object.entries(data.records)){
   const bytes=await get(c,root,name);
   if((bytes?hash(bytes):null)!==digest&&(!updates.has(name)||!bytes||hash(bytes)!==hash(updates.get(name))))throw Error("Live drift: "+site+"/"+name);
  }
  for(const [name,bytes]of updates){
   const tmp=path.join(base,site,name.replaceAll("/","_")+".stage"),remote=root+"/"+name+".perf-stage";
   const existing=await get(c,root,name);
   if(existing&&hash(existing)===hash(bytes))continue;
   if(!data.records[name]&&existing)throw Error("New asset already exists: "+name);
   await fs.writeFile(tmp,bytes);await c.uploadFrom(tmp,remote);
   if(hash(await download(c,remote))!==hash(bytes))throw Error("Stage mismatch");
  }
  for(const [name,bytes]of updates){
   const current=await get(c,root,name);
   if(current&&hash(current)===hash(bytes))continue;
   if((current?hash(current):null)!==(data.records[name]??null))throw Error("Activation drift: "+name);
   await c.rename(root+"/"+name+".perf-stage",root+"/"+name);
   if(hash(await download(c,root+"/"+name))!==hash(bytes))throw Error("Readback mismatch");
  }
  for(const name of data.protectedNames){const b=await get(c,root,name);if((b?hash(b):null)!==data.records[name])throw Error("Protected file changed");}
  const report={site,files:[...updates.keys()],videoBundles:Object.keys(renames).length,protectedUnchanged:true,privateDataWrites:false};
  await fs.writeFile(`artifacts/${site}/notes/performance-release.json`,JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report));
 }finally{c.close();}
}
if(require.main===module)(process.argv[2]==="capture"?capture(process.argv[3]):publish(process.argv[3])).catch(e=>{console.error(e.message);process.exitCode=1;});
