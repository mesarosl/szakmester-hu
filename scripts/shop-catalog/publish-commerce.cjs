"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const shellMode=process.argv.includes("--shell");
const root="/szakmester.hu/public_html",base="artifacts/szakmester/public/",pointer=shellMode?"/tmp/hu-shop-shell-release-location":"/tmp/hu-commerce-release-location";
const files=shellMode?[
 "php/templates/market-site-header.html","php/templates/market-site-info-strip.html","php/templates/market-site-footer.html",
 "php/market-site-shell.php","css/market-site-shell.css","js/market-site-shell.js","php/master-suite-market-view.php","premium-shop/product.php"
]:["php/market-commerce-core.php","php/master-suite-core.php","php/market-commerce.php","php/master-suite.php",
 "services/online-market/seller-grants.php","services/online-market/panel.php","js/market-commerce.js","css/market-commerce.css",
 "js/master-suite-market.js","js/master-suite-dashboard.js","php/master-suite-market-view.php","premium-shop/product.php","php/master-suite-dashboard-view.php"];
(async()=>{
 const client=await connect();
 try{
  if(!process.argv.includes("--activate")){
   const dir=await fs.mkdtemp("/tmp/hu-commerce-release-");await fs.chmod(dir,0o700);
   const manifest={files:[],protected:[]};
   for(const name of files){
    const before=await read(client,root+"/"+name);let next=await fs.readFile(base+name);const index=manifest.files.length;
    // Preserve live owner review/marked test-listing loaders before the actual view.
    if(["php/master-suite-market-view.php","premium-shop/product.php"].includes(name)){
     const marker=name.includes("market-view")?"$suiteEsc =":"header('Content-Type: text/html";
     const live=before?.toString(),local=next.toString();
     if(!live?.includes(marker)||!local.includes(marker))throw Error("Missing PHP view boundary: "+name);
     const additions=local.slice(0,local.indexOf(marker)).replace(/^<\?php\s*/,"").replace(/^declare\s*\(strict_types\s*=\s*1\);\s*/,"");
     next=Buffer.from(live.slice(0,live.indexOf(marker))+additions+local.slice(local.indexOf(marker)));
    }
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next});
    if(name.endsWith(".js"))execFileSync("node",["--check"],{input:next});
    if(before)await fs.writeFile(dir+"/"+index+"-before",before,{mode:0o600});
    await fs.writeFile(dir+"/"+index+"-next",next,{mode:0o600});
    manifest.files.push({name,index,before:before?sha(before):null,next:sha(next)});
   }
   for(const name of ["admin/index.php","php/worker-account-core.php","php/hu-live-launch.php","services/PremiumShopCatalog.php",
    "data/categories.json","admin-data/approved-masters.json","index.php","index.html","index.static.html",
    ...(shellMode?["php/market-commerce.php","php/market-commerce-core.php","php/master-suite.php","php/master-suite-core.php","js/market-commerce.js","js/master-suite-market.js"]:[])]){
    const bytes=await read(client,root+"/"+name);if(!bytes)throw Error("Missing protected baseline "+name);
    manifest.protected.push({name,hash:sha(bytes)});
   }
   await fs.writeFile(dir+"/manifest.json",JSON.stringify(manifest,null,2),{mode:0o600});
   await fs.writeFile(pointer,dir,{mode:0o600});
   console.log("Prepared guarded HU-only release for diff review: "+dir);return;
  }
  const dir=(await fs.readFile(pointer,"utf8")).trim(),manifest=JSON.parse(await fs.readFile(dir+"/manifest.json","utf8"));
  for(const p of manifest.protected)if(sha(await read(client,root+"/"+p.name))!==p.hash)throw Error("Protected live change: "+p.name);
  if(shellMode)await client.ensureDir(root+"/php/templates");
  for(const f of manifest.files){
   const current=await read(client,root+"/"+f.name),hash=current?sha(current):null;
   if(hash!==f.before&&hash!==f.next)throw Error("Concurrent live edit: "+f.name);
   const next=await fs.readFile(dir+"/"+f.index+"-next");if(sha(next)!==f.next)throw Error("Changed release payload");
   if(hash!==f.next){
    const stage=root+"/"+f.name+".commerce-stage";
    try{
     await client.uploadFrom(Readable.from(next),stage);
     if(sha(await read(client,stage))!==f.next)throw Error("Stage readback failed");
     await client.rename(stage,root+"/"+f.name);
     if(sha(await read(client,root+"/"+f.name))!==f.next)throw Error("Final readback failed");
    }finally{await client.remove(stage,true).catch(()=>{});}
   }
   console.log("Verified "+f.name);
  }
  for(const p of manifest.protected)if(sha(await read(client,root+"/"+p.name))!==p.hash)throw Error("Protected live change: "+p.name);
  for(const [type,count]of[["SALE",535],["RENTAL",100]]){
   const r=await fetch("https://www.szakmester.hu/php/master-suite.php?action=categories&transaction_type="+type,{signal:AbortSignal.timeout(20000)}),d=await r.json();
   if(!r.ok||!d.ok||d.categories.length!==count)throw Error("Live catalog changed: "+type);
  }
  const r=await fetch("https://www.szakmester.hu/php/market-commerce.php",{signal:AbortSignal.timeout(20000)}),d=await r.json();
  if(!r.ok||!d.ok||d.account!==null||d.buyerOrders.length||d.sellerOrders.length)throw Error("Anonymous commerce privacy failed");
  console.log("PASS live: 635 SQL categories preserved, commerce API healthy, anonymous private orders hidden, unrelated entry/admin/account files unchanged.");
 }finally{client.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
