/* Guarded public crawl release. Never uploads bundles, catalogues or owner data. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto"),{Writable}=require("node:stream");
const ftp=require("../node_modules/basic-ftp"),p=require("./policy.cjs");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const skip=/^(?:\.|admin|moderator|php|api|data|assets|images|flags|icons|js|css|uploads|private|node_modules|review|backup)/i;
const nav=require("./navigation.cjs");
async function run(){
 const args=process.argv.slice(2),publish=args.includes("--publish"),requested=args.filter(a=>!a.startsWith("--"));
 const sites=requested.length?requested:Object.keys(p.markets);
 if(sites.some(s=>!p.markets[s]))throw Error("Unknown site");
 const folder=await fs.mkdtemp("/tmp/public-crawl-release-");await fs.chmod(folder,0o700);
 const client=new ftp.Client(30000),receipts=[];let serial=0;
 async function read(remote){const chunks=[];try{await client.downloadTo(new Writable({write(chunk,_,done){chunks.push(chunk);done();}}),remote);return Buffer.concat(chunks);}catch(e){if(e.code===550)return null;throw e;}}
 async function walk(root,relative="",depth=0){
   if(depth>5)throw Error("Public entry traversal depth exceeded");
   const files=[];
   for(const file of await client.list(root+(relative?"/"+relative:""))){
     const name=relative?relative+"/"+file.name:file.name;
     if(file.isFile&&p.publicEntry(name))files.push(name);
     else if(file.isDirectory&&!skip.test(file.name)&&!p.privatePath.test("/"+name)&&!/^\d+$/.test(file.name))files.push(...await walk(root,name,depth+1));
     if(files.length>1200)throw Error("Public entry count exceeds reviewed release bound");
   }
   return files;
 }
 async function put(root,item){
   const destination=root+"/"+item.file;
   const current=await read(destination);
   if((current?sha(current):null)!==(item.before?sha(item.before):null))throw Error("Concurrent live change: "+item.file);
   const stage=destination+".crawl-stage-"+crypto.randomUUID();
   try{
     await client.uploadFrom(require("node:stream").Readable.from(item.bytes),stage);
     if(sha(await read(stage))!==sha(item.bytes))throw Error("Stage verification failed");
     await client.rename(stage,destination);
     if(sha(await read(destination))!==sha(item.bytes))throw Error("Promotion verification failed");
   }catch(e){await client.remove(stage).catch(()=>{});throw e;}
 }
 try{
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  for(const site of sites){
   const domain=p.markets[site],root="/"+domain+"/public_html",origin="https://www."+domain;
   const entries=await walk(root);
   if(!entries.includes("index.html")){
     console.log(site+": no existing public entry; preserved, no launch");
     receipts.push({site,published:false,reason:"missing-public-entry"});continue;
   }
   const siteDir=path.join(folder,site);await fs.mkdir(siteDir,{recursive:true,mode:0o700});
   const originals=new Map(),get=async file=>{if(!originals.has(file))originals.set(file,await read(root+"/"+file));return originals.get(file);};
   const protectedFiles=[".htaccess","php/admin.php","php/admin-controller.php","php/map-master-search.php","data/categories.json","data/category-catalog.nl.json","data/masters.json"];
   for(const f of protectedFiles)await get(f);
   const oldMap=await get("sitemap.xml"),mapUrls=oldMap?[...oldMap.toString().matchAll(/<loc>(.*?)<\/loc>/gs)].map(m=>m[1].replace(/&amp;/g,"&")):[];
   const links=(nav[site]||[]).map(([route,label])=>({url:origin+route,label}));
   const changes=[];
   async function candidate(file,bytes){
     const before=await get(file);
     if(before&&sha(before)===sha(bytes))return;
     if(before){const target=path.join(siteDir,file);await fs.mkdir(path.dirname(target),{recursive:true,mode:0o700});await fs.writeFile(target,before,{mode:0o600});}
     changes.push({file,before,bytes});
   }
   for(const file of entries)await candidate(file,Buffer.from(p.html((await get(file)).toString("utf8"),site,links,"/"+file.replace(/index\.html$/,""))));
   const config=await get("php/content-protection/config.php");
   if(config)await candidate("php/content-protection/config.php",Buffer.from(p.config(config.toString())));
   if(site==="werkbijons"){
     const f="categorieen/index.php",before=await get(f);
     if(!before)throw Error("Missing Dutch category controller");
     await candidate(f,Buffer.from(p.dutchController(before.toString())));
   }
   if(site==="szakmester"){
     const before=await get("index.php");
     if(!before)throw Error("Missing Hungarian metadata controller");
     await candidate("index.php",Buffer.from(p.hungarianController(before.toString())));
   }
   for(const file of entries)mapUrls.push(origin+"/"+file.replace(/index\.html$/,""));
   mapUrls.push(...links.map(l=>l.url));
   const xml=p.sitemap(site,mapUrls);
   await candidate("robots.txt",Buffer.from(p.robots(site)));
   await candidate("sitemap.xml",Buffer.from(xml));
   // Lint exact PHP candidates, not unrelated local controller versions.
   for(const item of changes.filter(c=>c.file.endsWith(".php"))){
     const temp=path.join(folder,"lint-"+serial+++".php");await fs.writeFile(temp,item.bytes,{mode:0o600});
     require("node:child_process").execFileSync("php",["-l",temp],{stdio:"pipe"});
   }
   console.log(site+": "+entries.length+" public HTML entries, "+changes.length+" guarded changes, "+(xml.match(/<loc>/g)||[]).length+" sitemap URLs"+(publish?"":" (review only)"));
   if(!publish)continue;
   // Disable the real public rate blocker first. No User-Agent impersonation bypass.
   const order=file=>file==="php/content-protection/config.php"?0:file.endsWith(".php")?1:2;
   changes.sort((a,b)=>order(a.file)-order(b.file));
   for(const item of changes)await put(root,item);
   for(const f of protectedFiles){const current=await read(root+"/"+f),before=originals.get(f);if((current?sha(current):null)!==(before?sha(before):null))throw Error("Protected file changed: "+f);}
   let http="verified";
   try{
     for(const route of ["/","/robots.txt","/sitemap.xml"]){
       const response=await fetch(origin+route+"?crawl-release="+crypto.randomUUID(),{cache:"no-store",signal:AbortSignal.timeout(18000)});
       const body=await response.text();
       if(!response.ok)throw Error("HTTP "+response.status+" for "+route);
       if(/noindex/i.test(response.headers.get("x-robots-tag")||""))throw Error("Blocking HTTP robots header: "+route);
       if(route==="/"&&(!body.includes('data-public-launch-notice="true"')||!body.includes('name="robots" content="index, follow')))throw Error("Public crawl marker missing");
       if(route==="/robots.txt"&&!body.includes("Allow: /"))throw Error("Robots policy missing");
       if(route==="/sitemap.xml"&&(!body.includes("<urlset")||/<loc>[^<]*#/.test(body)))throw Error("Noncanonical sitemap");
     }
   }catch(e){if(require("../content-protection/network.cjs").isDnsUnavailable(e))http="blocked-dns";else throw e;}
   receipts.push({site,published:true,htmlEntries:entries.length,changes:changes.map(c=>({file:c.file,sha256:sha(c.bytes)})),http});
   console.log(site+": public crawl release "+http+"; private data and submission gates preserved");
  }
 }finally{client.close();await fs.writeFile(path.join(folder,"receipt.json"),JSON.stringify(receipts,null,2),{mode:0o600});console.log("Private release receipt: "+path.join(folder,"receipt.json"));}
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
