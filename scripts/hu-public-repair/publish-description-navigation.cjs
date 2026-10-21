"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html";
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 const stagePlan=async(name,next,before)=>{if(before===undefined)before=await read(c,root+"/"+name);if(!before||!before.equals(next))plans.push({name,before,next});};
 try{
  const beforeIndex=await read(c,root+"/index.html");if(!beforeIndex)throw Error("Missing live entry");
  let html=beforeIndex.toString();
  const entries=[...html.matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*>/g)];
  if(entries.length!==1)throw Error("Ambiguous live application");
  const entry=new URL(entries[0][1],"https://www.szakmester.hu/");
  if(!/^\/assets\/[a-zA-Z0-9._-]+\.js$/.test(entry.pathname))throw Error("Unexpected bundle path");
  const bundleBefore=await read(c,root+entry.pathname);if(!bundleBefore)throw Error("Missing live bundle");
  let bundle=bundleBefore.toString();
  const navItem='  { href: CATEGORY_BASE_PATH, label: "Kategóriák" },\n';
  if(bundle.split(navItem).length!==2)throw Error("Expected one description navigation item");
  bundle=bundle.replace(navItem,"");
  if(!bundle.includes('children: "Mesterségek leírása"'))throw Error("Description footer link missing");
  const bytes=Buffer.from(bundle),nextName=entry.pathname.replace(/\.js$/,'.description-nav-'+sha(bytes).slice(0,12)+'.js');
  execFileSync("node",["--check"],{input:bytes});
  await stagePlan(nextName.slice(1),bytes);
  html=html.replaceAll(entry.pathname,nextName);
  const mapBefore=await read(c,root+"/js/map-finder.js");if(!mapBefore)throw Error("Missing existing map controller");
  let map=mapBefore.toString();
  const support=map.match(/var supported = home \|\| \[[^\n]+\]\.includes\(path\);/g);
  if(support?.length!==1||!support[0].includes('categoryPath')||!support[0].includes('"/mesterségek"'))throw Error("Unexpected live map routes");
  map=map.replace(support[0],support[0].replace("categoryPath,","").replace('"/mesterségek",',""));
  execFileSync("node",["--check"],{input:map});
  const mapBytes=Buffer.from(map);await stagePlan("js/map-finder.js",mapBytes,mapBefore);
  const mapLoaders=html.match(/<script\b[^>]*data-unified-map-search=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/g)||[];
  if(mapLoaders.length!==1)throw Error("Missing live map loader");
  const version=sha(mapBytes).slice(0,16);
  html=html.replace(mapLoaders[0],'<script defer data-unified-map-search="'+version+'" data-site="szakmester" data-base="/" src="/js/map-finder.js?v='+version+'"></script>');
  const shell=await fs.readFile("artifacts/szakmester/public/php/market-site-shell.php");
  execFileSync("php",["-l"],{input:shell});
  await stagePlan("php/market-site-shell.php",shell);
  await stagePlan("index.html",Buffer.from(html),beforeIndex);
  const protectedNames=["php/master-suite-core.php","php/worker-account-core.php","php/market-commerce-core.php","php/master-suite.php","services/PremiumShopCatalog.php","data/categories.json"];
  const protectedFiles=[];
  for(const name of protectedNames){const b=await read(c,root+"/"+name);if(!b)throw Error("Missing protected file");protectedFiles.push({name,hash:sha(b)});}
  const dir=await fs.mkdtemp("/tmp/hu-description-navigation-");await fs.chmod(dir,0o700);
  for(let i=0;i<plans.length;i++){
   const p=plans[i];if(p.before)await fs.writeFile(dir+"/"+i+"-before",p.before,{mode:0o600});
   await fs.writeFile(dir+"/"+i+"-next",p.next,{mode:0o600});
   const current=await read(c,root+"/"+p.name);
   if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent live edit");
  }
  for(const p of plans){
   const stage=root+"/"+p.name+".description-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage verification failed");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback failed");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+p.name);
  }
  for(const p of protectedFiles)if(sha(await read(c,root+"/"+p.name))!==p.hash)throw Error("Protected data changed");
  // Retire only the superseded entry if no other retained live entry references it.
  let referenced=false;
  for(const name of ["index.html","index.php","index.static.html"]){const b=await read(c,root+"/"+name);if(b?.toString().includes(entry.pathname))referenced=true;}
  if(!referenced)await c.remove(root+entry.pathname,true);
  console.log("PASS: HU descriptions removed from top navigation, footer retained; description map disabled, other map routes and all account/catalog APIs preserved.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
