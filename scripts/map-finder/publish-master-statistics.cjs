"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",base="artifacts/szakmester/public/";
const loader='<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=master-stats-20261021"></script>';
const leaves=["registration.php","munka-feladas.php","mester-adatlap-feladas.php","munkakereso-jelentkezes.php","account-jelentkezes.php","premium-shop/catalogue-reference.php","php/sos-view.php","php/category-manager-public.php"];
(async()=>{
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect(),plans=[];
 const counterVersion=sha(await fs.readFile(base+"js/master-new-advertisers.js")).slice(0,12);
 const add=async(name,next,before)=>{
  if(name!=="js/master-new-advertisers.js")next=Buffer.from(next.toString().replace(/master-new-advertisers\.js\?v=[a-zA-Z0-9._-]+/g,"master-new-advertisers.js?v="+counterVersion));
  if(before===undefined)before=await read(c,root+"/"+name);
  if(!before||!before.equals(next))plans.push({name,before,next});
 };
 try{
  for(const name of ["data/hu-largest-settlements.json","php/master-map-statistics.php","js/master-new-advertisers.js"])await add(name,await fs.readFile(base+name));
  const beforeMasters=await read(c,root+"/php/hu-public-masters.php");if(!beforeMasters)throw Error("Missing public master mapper");
  let masters=beforeMasters.toString();
   if(masters.includes("'firstPublishedAt' =>"))throw Error("Initial statistics release already installed; use publish-master-map-ui.cjs for UI updates.");
  const oldLine="                'approvedAt' => $text($row['approvedAt'] ?? $row['publishedAt'] ?? ''),";
  if(masters.split(oldLine).length!==2)throw Error("Unexpected public master date mapper");
  masters=masters.replace(oldLine,oldLine+"\n                'firstPublishedAt' => $text($row['firstPublishedAt'] ?? $row['publishedAt'] ?? $row['approvedAt'] ?? ''),");
  await add("php/hu-public-masters.php",Buffer.from(masters),beforeMasters);
  const activityBefore=await read(c,root+"/php/map-activity.php");if(!activityBefore)throw Error("Missing map endpoint");
  let activity=activityBefore.toString();
  const requireMarker="    require_once __DIR__.'/map-activity-demos.php';",masterMarker="    $masters = huPublicPublishedRecords();";
  if(activity.split(requireMarker).length!==2||activity.split(masterMarker).length!==2||!activity.includes("$summary = huMapActivitySummary("))throw Error("Unknown map endpoint");
  activity=activity.replace(requireMarker,requireMarker+"\n    require_once __DIR__.'/master-map-statistics.php';");
  const source=await fs.readFile(base+"php/map-activity.php","utf8");
  const a=source.indexOf(masterMarker),b=source.indexOf("    $countries =",a);
  activity=activity.replace(masterMarker,source.slice(a,b).trimEnd());
  activity=activity.replace("    http_response_code(200);","    $summary['masterStats'] = $masterStats;\n    http_response_code(200);");
  await add("php/map-activity.php",Buffer.from(activity),activityBefore);
  const mapBefore=await read(c,root+"/js/map-finder.js"),mapSource=await fs.readFile(base+"js/map-finder.js","utf8");
  const marker="/* HU-only county overview. Existing role-specific searches remain available. */";
  const block=s=>{const a=s.indexOf(marker),b=s.indexOf("})(window);",a);if(a<0||b<a)throw Error("Missing HU map boundary");return{a,b:b+11,text:s.slice(a,b+11)};};
  const oldMap=mapBefore?.toString();if(!oldMap)throw Error("Missing map runtime");
  const m=block(oldMap),nextMap=Buffer.from(oldMap.slice(0,m.a)+block(mapSource).text+oldMap.slice(m.b));
  await add("js/map-finder.js",nextMap,mapBefore);
  const shellBefore=await read(c,root+"/js/platform-shell-v1.js");if(!shellBefore)throw Error("Missing public bootstrap");
  const shellSource=await fs.readFile(base+"js/platform-shell-v1.js","utf8");
  const counter=shellSource.slice(0,shellSource.indexOf("/* HU active navigation:"));
  if(!counter.includes("master-new-advertisers"))throw Error("Missing global counter loader");
  await add("js/platform-shell-v1.js",Buffer.from(counter+shellBefore.toString()),shellBefore);
  const phpShellBefore=await read(c,root+"/php/market-site-shell.php");if(!phpShellBefore?.toString().includes("marketSiteRenderHeader"))throw Error("Missing market shell");
  let phpShell=phpShellBefore.toString();
  const headerCall="        marketSiteRenderSnapshot('header');";
  if(phpShell.split(headerCall).length!==2)throw Error("Ambiguous market header");
  phpShell=phpShell.replace(headerCall,headerCall+"\n        echo '"+loader.replaceAll('src="/js/','src="../js/')+"';");
  await add("php/market-site-shell.php",Buffer.from(phpShell),phpShellBefore);
  for(const name of leaves){
   const before=await read(c,root+"/"+name);
   if(!before){console.log("Not live; left inactive: "+name);continue;}
   let text=before.toString();
   if(text.split("</head>").length!==2)throw Error("Ambiguous public HTML head "+name);
   if(!text.includes("data-master-new-advertisers"))text=text.replace("</head>",loader+"</head>");
   await add(name,Buffer.from(text),before);
  }
  const indexBefore=await read(c,root+"/index.html");if(!indexBefore)throw Error("Missing public entry");
  let html=indexBefore.toString();
  const mapLoaders=html.match(/<script\b[^>]*data-unified-map-search=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/g)||[];
  if(mapLoaders.length!==1)throw Error("Missing map loader");
  const version=sha(nextMap).slice(0,16);
  html=html.replace(mapLoaders[0],'<script defer data-unified-map-search="'+version+'" data-site="szakmester" data-base="/" src="/js/map-finder.js?v='+version+'"></script>');
  html=html.replace(/platform-shell-v1\.js\?v=[a-zA-Z0-9._-]+/g,"platform-shell-v1.js?v=master-stats-20261021");
  if(!html.includes("data-master-new-advertisers"))html=html.replace("</head>",loader+"</head>");
  await add("index.html",Buffer.from(html),indexBefore);
  const protectedFiles=[];
  for(const name of ["admin/index.php","php/worker-account-core.php","php/master-suite-core.php","php/market-commerce.php","data/categories.json","services/PremiumShopCatalog.php"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Missing protected baseline");protectedFiles.push({name,hash:sha(before)});
  }
  const dir=await fs.mkdtemp("/tmp/hu-master-statistics-release-");await fs.chmod(dir,0o700);
  for(let i=0;i<plans.length;i++){
   const p=plans[i];if(p.name.endsWith(".php"))execFileSync("php",["-l"],{input:p.next});
   if(p.name.endsWith(".js"))execFileSync("node",["--check"],{input:p.next});
   if(p.before)await fs.writeFile(dir+"/"+i+"-before",p.before,{mode:0o600});
   await fs.writeFile(dir+"/"+i+"-next",p.next,{mode:0o600});
   const current=await read(c,root+"/"+p.name);
   if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent live edit "+p.name);
  }
  for(const p of plans){
   const stage=root+"/"+p.name+".master-statistics-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+p.name);
  }
  for(const p of protectedFiles)if(sha(await read(c,root+"/"+p.name))!==p.hash)throw Error("Protected file changed");
  const r=await fetch("https://www.szakmester.hu/php/map-activity.php?view=master-stats",{signal:AbortSignal.timeout(20000)}),data=await r.json();
  if(!r.ok||!Number.isSafeInteger(data.masterStats?.new24h)||data.masterStats.counties.length!==20)throw Error("Live master statistics failed");
  console.log("PASS: HU public master stats, KSH population rankings and global 24h field released; account/admin/catalog/commerce preserved. Baseline "+dir);
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
