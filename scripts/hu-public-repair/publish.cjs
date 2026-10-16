"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {Readable} = require("node:stream");
const {connect,read,sha} = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html";
const local = "artifacts/szakmester/public";
const baseline = "generated-artifacts/hu-public-repair/baseline";
const uiVersion = "luxury-account-20261017-c";
const files = new Map();
function tagAttribute(tag, key) { return tag.match(new RegExp("\\b"+key+"=[\"']([^\"']+)[\"']", "i"))?.[1]; }
async function stageUi() {
  const settlementsSource=await fs.readFile("artifacts/szakmester/src/lib/hu-settlements.ts","utf8");
  const settlements=[...settlementsSource.matchAll(/\{\s*label:\s*"([^"]+)",\s*zip:\s*"(\d{4})",\s*county:\s*"([^"]+)"\s*\}/g)]
    .map(([,label,zip,county])=>({city:label.replace(/\s*\([^)]*\)/g,"").replace(/\s+[IVXLCDM]+\.?\s*ker\.?.*$/i,"").trim(),zip,county}));
  if(settlements.length<100)throw Error("POSTCODE_SOURCE_INVALID");
  const postcodeBytes=Buffer.from(JSON.stringify(settlements));
  await fs.mkdir(local+"/data",{recursive:true});
  await fs.writeFile(local+"/data/hu-public-postcodes.json",postcodeBytes);
  files.set("data/hu-public-postcodes.json",postcodeBytes);
  for (const [source, destination] of [
    ["public.js","js/hu-public-repair.js"],["public.css","css/hu-public-repair.css"],
    ["home-workers.js","js/hu-home-workers.js"],
    ["tips.js","js/hu-tips-repair.js"],["tips.css","css/hu-tips-repair.css"],
    ["admin.js","js/hu-masters-admin.js"],["admin.css","css/hu-masters-admin.css"],
  ]) {
    let bytes=await fs.readFile("scripts/hu-public-repair/"+source);
    if(source==="public.js"||source==="public.css"){
      const extra=await fs.readFile("scripts/hu-public-repair/"+(source==="public.js"?"ad-detail.js":"ad-detail.css"));
      bytes=source==="public.js"?Buffer.concat([extra,Buffer.from("\n"),bytes]):Buffer.concat([bytes,Buffer.from("\n"),extra]);
      const premium=await fs.readFile("scripts/hu-public-repair/"+(source==="public.js"?"premium-detail.js":"premium-detail.css"));
      bytes=Buffer.concat([bytes,Buffer.from("\n"),premium]);
      if(source==="public.js"){
        const favorites=await fs.readFile("scripts/hu-public-repair/master-favorites.js");
        bytes=Buffer.concat([favorites,Buffer.from("\n"),bytes]);
      }else{
        bytes=Buffer.concat([bytes,Buffer.from("\n"),await fs.readFile("scripts/hu-public-repair/luxury-detail.css")]);
      }
    }
    await fs.mkdir(path.dirname(local+"/"+destination),{recursive:true});
    await fs.writeFile(local+"/"+destination,bytes);
    files.set(destination,bytes);
  }
  for (const name of ["php/hu-public-masters.php","php/platform-category-ads-core.php",
    "php/platform-ad-invoices.php","admin/hu-masters-overview.php",
    "php/hu-ad-profile-core.php","php/hu-ad-google.php","php/hu-master-inquiry.php","php/hu-master-media.php",
    "php/public-member-registrations.php","php/master-onboarding-core.php","php/master-registration-core.php",
    "js/master-onboarding-form-v1.js"]) files.set(name,await fs.readFile(local+"/"+name));
  // This live core differs from the workspace only in unrelated review wording. Preserve the live file.
  // Never restore the pre-sheet registration controller from an old FTP baseline.
  files.set("php/master-registration-core.php",await fs.readFile(local+"/php/master-registration-core.php"));
  for(const name of ["php/master-favorites-core.php","php/szakmester_favorit_motor.php","js/master-favorites.js","php/master-suite-dashboard-view.php"])
    files.set(name,await fs.readFile(local+"/"+name));
}
function patchPublic(text) {
  if(!text.includes('data-hu-ad-registration-entry'))text=text.replace("</head>",'<script defer data-hu-ad-registration-entry src="/js/master-onboarding-form-v1.js?v='+uiVersion+'"></script></head>');
  if(!text.includes('data-hu-public-repair-entry')) {
    text=text.replace("</head>",'<link rel="stylesheet" href="/css/hu-public-repair.css?v=hu-repair-2"><link rel="stylesheet" href="/css/hu-tips-repair.css?v=hu-repair-2"></head>');
    text=text.replace("</body>",'<script defer data-hu-public-repair-entry src="/js/hu-public-repair.js?v=hu-repair-2"></script><script defer src="/js/hu-tips-repair.js?v=hu-repair-2"></script></body>');
  }
  if(!text.includes('data-hu-home-workers-entry')) text=text.replace("</body>",'<script defer data-hu-home-workers-entry src="/js/hu-home-workers.js?v='+uiVersion+'"></script></body>');
  return text.replace(/((?:hu-public-repair|hu-tips-repair|hu-home-workers|master-onboarding-form-v1)\.(?:js|css))\?v=hu-repair-\d+/g,"$1?v="+uiVersion);
}
function patchAdmin(text) {
  if(text.includes("hu-masters-overview.php")) return text;
  const marker="<?php if ($tab === 'masters' && isAdmin()) require dirname(__DIR__) . '/services/adriagroup/billing/panel.php'; ?>";
  if(!text.includes(marker))throw Error("EXISTING_NATIVE_MASTER_PANEL_NOT_FOUND");
  return text.replace(marker,
    "<?php if (in_array($tab, ['masters','platform-category-ads'], true) && isAdmin()) require __DIR__.'/hu-masters-overview.php'; ?>\n"+marker);
}
async function main() {
  await stageUi();
  const priorRelease=JSON.parse(await fs.readFile("generated-artifacts/hu-public-repair/release-hashes.json","utf8").catch(()=>"{}"));
  let ftp=await connect();
  try {
    const html=(await fs.readFile(baseline+"/index.html")).toString();
    // The active tips script is immutable. Make a HU-only version retaining its current data/config.
    const scripts=html.match(/<script\b[^>]*>\s*<\/script>/gi)||[];
    const tipsTag=scripts.find(t=>/\/js\/daily-tips-[^/]+\.js/.test(tagAttribute(t,"src")||""));
    if(!tipsTag)throw Error("LIVE_DAILY_TIPS_SCRIPT_NOT_FOUND");
    const tipsPath=tagAttribute(tipsTag,"src").split("?")[0].replace(/^\//,"");
    const currentTips=await read(ftp,root+"/"+tipsPath);
    if(!currentTips)throw Error("LIVE_DAILY_TIPS_ASSET_MISSING");
    const old='dialog.setAttribute("aria-labelledby",title.id);';
    const fresh=old+'\n   if(article.id!=null)dialog.dataset.tipId=String(article.id);';
    let tips=currentTips.toString();
    if(!tips.includes(old))throw Error("TIP_DIALOG_HOOK_NOT_FOUND");
    tips=tips.replace(old,fresh);
    const tipsName="js/daily-tips-hu-shared-"+crypto.createHash("sha256").update(tips).digest("hex").slice(0,12)+".js";
    files.set(tipsName,Buffer.from(tips));
    const oldAdName="services/platform-category-ads/ui/public.js";
    const oldAd=await fs.readFile(baseline+"/"+oldAdName);
    const guard=`
function huRepairBlocksCategory(country){
  if(country!=="hu" || !(/^(www\\.)?szakmester\\.hu$/i.test(location.hostname) || artifactBase==="/szakmester"))return false;
  let path=currentRoute().path;
  if(artifactBase && path.startsWith(artifactBase+"/"))path=path.slice(artifactBase.length);
  return /^\\/(?:szakember-kategoria(?:[-/]|$)|szakmak-leirasa(?:\\/|$)|kategoria(?:[-/]|$)|kategoriak(?:\\/|$)|szakmaleiras(?:\\/|$))/i.test(path);
}
if(/^(www\\.)?szakmester\\.hu$/i.test(location.hostname)){
  if(!document.querySelector("script[data-hu-public-repair-entry]")){
    for(const source of ["/css/hu-public-repair.css?v=hu-repair-2","/css/hu-tips-repair.css?v=hu-repair-2"]){
      const style=document.createElement("link");style.rel="stylesheet";style.href=source;document.head.append(style);
    }
    const repair=document.createElement("script");repair.src="/js/hu-public-repair.js?v=hu-repair-2";repair.dataset.huPublicRepairEntry="1";document.head.append(repair);
    const tips=document.createElement("script");tips.src="/js/hu-tips-repair.js?v=hu-repair-2";document.head.append(tips);
    const workers=document.createElement("script");workers.src="/js/hu-home-workers.js?v=hu-repair-2";workers.dataset.huHomeWorkersEntry="1";document.head.append(workers);
  }
}
`;
    const adText=oldAd.toString();
    const insertion=adText.indexOf('"use strict";');
    if(insertion<0)throw Error("LEGACY_AD_SCOPE_HOOK_NOT_FOUND");
    const renderHook="function render(records, country, key) {";
    if(!adText.includes(renderHook))throw Error("LEGACY_RENDER_HOOK_NOT_FOUND");
    const renderGuard=`
      if(huRepairBlocksCategory(country)){removeOwned();return;}
      if(country==="hu" && /^(www\\.)?szakmester\\.hu$/i.test(location.hostname)){
        const path=currentRoute().path;
        if(isHomeRoute(path)||/^\\/szakmesterek/.test(path)){
          removeOwned();
          document.querySelector("[data-platform-category-browser]")?.remove();
          return;
        }
      }
    `;
    const loadHook="const route = currentRoute();";
    const loadStart=adText.indexOf("async function load(force = false)");
    if(loadStart<0 || adText.indexOf(loadHook,loadStart)<0)throw Error("LEGACY_LOAD_HOOK_NOT_FOUND");
    const loadGuard=`
    if(huRepairBlocksCategory(country)){
      requestController?.abort();requestController=null;removeOwned();return;
    }`;
    let compatibleAd=(adText.slice(0,insertion+13)+guard+adText.slice(insertion+13))
      .replace(renderHook,renderHook+renderGuard).replaceAll("hu-repair-2",uiVersion);
    const routeHookIndex=compatibleAd.indexOf(loadHook,compatibleAd.indexOf("async function load(force = false)"));
    compatibleAd=compatibleAd.slice(0,routeHookIndex+loadHook.length)+loadGuard+compatibleAd.slice(routeHookIndex+loadHook.length);
    await fs.mkdir(path.dirname(local+"/"+oldAdName),{recursive:true});
    await fs.writeFile(local+"/"+oldAdName,compatibleAd);
    files.set(oldAdName,Buffer.from(compatibleAd));
    files.set("admin/index.php",Buffer.from(patchAdmin((await fs.readFile(baseline+"/admin/index.php")).toString())));
    const entries=["index.html"];
    // Independent SEO HTML entries must keep their titles, canonical URLs and all other helpers.
    const queue=[["",0]];
    while(queue.length){
      const [directory,depth]=queue.shift();
      let items;
      try{items=await ftp.list(root+(directory?"/"+directory:""));}catch(e){if(e.code===550)continue;throw e;}
      for(const entry of items){
        const name=directory?directory+"/"+entry.name:entry.name;
        if(entry.isDirectory && depth<1 && /^(?:szakmesterek|szakember-kategoria|tippek|mesters|mesterek)/i.test(name))
          queue.push([name,depth+1]);
        else if(entry.isFile && entry.name==="index.html" && directory)entries.push(name);
      }
    }
    for(const entry of entries){
      const before=entry==="index.html"?Buffer.from(html):await read(ftp,root+"/"+entry);
      if(!before)continue;
      let text=patchPublic(before.toString());
      text=text.replaceAll(tagAttribute(tipsTag,"src"),"/"+tipsName);
      // Cache-bust the HU-only suppression guard without changing sister deployments.
      text=text.replace(/(\/services\/platform-category-ads\/ui\/public\.js)(?:\?[^"']*)?/g,"$1?v=hu-repair-2");
      const out=baseline+"/"+entry;
      await fs.mkdir(path.dirname(out),{recursive:true});
      if(entry!=="index.html")await fs.writeFile(out,before);
      files.set(entry,Buffer.from(text.replaceAll("hu-repair-2",uiVersion)));
    }
    let count=0;
    for(const [name,bytes] of files){
      if(/(?:^|\/)(?:admin-data|private-data|_private)(?:\/|$)|\.env|config\.php/i.test(name))throw Error("PROTECTED_PATH");
      if(count++ && count%12===0){ftp.close();ftp=await connect();}
      if(bytes.length>200000){ftp.close();ftp=await connect();ftp.ftp.timeout=90000;}
      const remote=root+"/"+name,before=await read(ftp,remote);
      const saved=await fs.readFile(baseline+"/"+name).catch(()=>null);
      if(saved && before && sha(saved)!==sha(before) && priorRelease[name]!==sha(before) && sha(before)!==sha(bytes))throw Error("LIVE_CONCURRENT_CHANGE "+name);
      if(before&&sha(before)===sha(bytes))continue;
      if(before&&!saved){await fs.mkdir(path.dirname(baseline+"/"+name),{recursive:true});await fs.writeFile(baseline+"/"+name,before);}
      await ftp.ensureDir(path.posix.dirname(remote));
      await ftp.uploadFrom(Readable.from(bytes),remote+".hu-repair-stage");
      if(sha(await read(ftp,remote+".hu-repair-stage"))!==sha(bytes))throw Error("STAGE_HASH_MISMATCH "+name);
      const current=await read(ftp,remote);
      if((current?sha(current):null)!==(before?sha(before):null))throw Error("LIVE_CONCURRENT_CHANGE "+name);
      await ftp.rename(remote+".hu-repair-stage",remote);
      if(sha(await read(ftp,remote))!==sha(bytes))throw Error("LIVE_READBACK_MISMATCH "+name);
      console.log("HU ONLY RELEASE",name);
    }
    const hashes=Object.fromEntries([...files].map(([name,bytes])=>[name,sha(bytes)]));
    await fs.writeFile("generated-artifacts/hu-public-repair/release-hashes.json",JSON.stringify(hashes,null,2));
  } finally {ftp.close();}
}
main().catch(e=>{console.error("HU_REPAIR_RELEASE_FAILED",e.message);process.exitCode=1});
