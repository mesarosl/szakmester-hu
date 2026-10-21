"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",base="artifacts/szakmester/public/";
function replace(code,before,after,name){
 if(code.includes(after))return code;
 if(code.split(before).length!==2)throw Error("Unexpected live anchor: "+name);
 return code.replace(before,after);
}
(async()=>{
 const client=await connect(),plans=[];
 try{
  async function add(name,next,before){
   if(before===undefined)before=await read(client,root+"/"+name);
   next=Buffer.from(next);
   if(!before||!before.equals(next))plans.push({name,before,next});
  }
  async function transform(name,fn){
   const before=await read(client,root+"/"+name);if(!before)throw Error("Missing live source: "+name);
   await add(name,await fn(before.toString()),before);
  }
  for(const name of ["php/listing-seo-core.php","hirdetes.php","hirdetes-sitemap.php"]){
   const bytes=await fs.readFile(base+name),before=await read(client,root+"/"+name);
   if(before&&!before.equals(bytes)){
    const verified=process.argv.includes("--update-verified")?JSON.parse(await fs.readFile("/tmp/hu-listing-seo-new-file-baselines.json","utf8")):{};
    if(verified[name]!==sha(before))throw Error("Refusing to replace an existing unrelated document: "+name);
   }
   await add(name,bytes,before);
  }
  const imageClass=await read(client,root+"/services/ImageOptimizer.php");
  if(!imageClass)await add("services/ImageOptimizer.php",await fs.readFile("services/ImageOptimizer.php"),null);
  else if(!imageClass.includes("function slug(")||!imageClass.includes("function encode(")||!imageClass.includes("imagewebp"))throw Error("Unsupported live image codec");
  const shim="<?php\ndeclare(strict_types=1);\nrequire_once dirname(__DIR__,2).'/services/ImageOptimizer.php';\n";
  await transform("php/services/ImageOptimizer.php",code=>{
   if(code.includes("dirname(__DIR__,2)")||code.includes("dirname(__DIR__, 2)"))return code;
   if(!code.includes("ImageOptimizer.php"))throw Error("Unknown image shim");return shim;
  });
  const mediaSource=await fs.readFile(base+"services/PremiumShopMedia.php","utf8");
  await transform("services/PremiumShopMedia.php",code=>{
   if(!code.includes("$site=SloganEngine::forHost(")){
    const start=mediaSource.indexOf("        require_once is_file"),end=mediaSource.indexOf("\n    }",start);
    const old=code.split("\n").find(line=>line.includes("return ($type==='RENTAL'?'berles_':'webshop_elado_')")&&(line.includes(".$category")||line.includes("szakmester_magyarorszag")));
    if(!old)throw Error("Unknown image naming policy");
    code=replace(code,old,mediaSource.slice(start,end),"active-domain image brand");
   }
   code=replace(code,"in_array($mime,['image/jpeg','image/png'],true)","in_array($mime,['image/jpeg','image/png','image/webp'],true)","image types");
   code=replace(code,"Érvényes JPG vagy PNG képet válasszon.","Érvényes JPG, PNG vagy WebP képet válasszon.","image validation");
   return replace(code,"$image=$mime==='image/jpeg'?@imagecreatefromjpeg($source):@imagecreatefrompng($source);","$image=@imagecreatefromstring((string)file_get_contents($source));","real WebP decode");
  });
  const seoSource=await fs.readFile(base+"services/PremiumShopSeo.php","utf8");
  await transform("services/PremiumShopSeo.php",code=>{
   code=replace(code,"$imageUrl=$origin.'/premium-shop/image.php?id='.$id.'&n=0';","$imageUrl=$origin.'/premium-shop/image.php?id='.$id.'&n=0&name='.rawurlencode((string)($image['name']??''));","OG filenames");
   const a=seoSource.indexOf("        $html.='<meta name=\"twitter:title\""),b=seoSource.indexOf("        return $html;",a);
   if(a<0||b<a)throw Error("SEO schema source missing");
   return code.includes("huListingMetadata(")?code:replace(code,"        return $html;",seoSource.slice(a,b)+"        return $html;","product metadata");
  });
  await transform("premium-shop/image.php",code=>{
   const source=fs.readFile(base+"premium-shop/image.php","utf8");return source.then(local=>{
    const a=local.indexOf("    // An owner may preview"),b=local.indexOf("    header('Content-Type: image/webp');",a);
    return code.includes("$publicImage=suiteWithStore")?code:replace(code,"    header('Content-Type: image/webp');",local.slice(a,b)+"    header('Content-Type: image/webp');","public product image robots");
   });
  });
  await transform("php/master-suite-core.php",code=>replace(code,"'url'=>$base.'/premium-shop/image.php?id='.$product['id'].'&n='.$index,","'url'=>$base.'/premium-shop/image.php?id='.$product['id'].'&n='.$index.'&name='.rawurlencode($image['name']),","public image names"));
  await transform("php/hu-public-masters.php",code=>replace(code,"'publicUrl' => 'https://www.szakmester.hu/?master='.rawurlencode($id),","'publicUrl' => 'https://www.szakmester.hu/hirdetes.php?type=master&id='.rawurlencode($id),","master canonical URL"));
  await transform("php/hu-master-media.php",code=>replace(code,"    header('Content-Type: '.$mime);header('Content-Length: '.filesize($file));readfile($file);","    header('X-Robots-Tag: index, follow, max-image-preview:large');\n    header('Content-Disposition: inline; filename=\"'.basename($file).'\"');\n    header('Content-Type: '.$mime);header('Content-Length: '.filesize($file));readfile($file);","master image indexing"));
  await transform("php/worker-photo.php",code=>replace(code,"    header('Content-Disposition: inline; filename=\"' . basename($row['file']) . '\"');","    header('X-Robots-Tag: '.($preview?'noindex, nofollow':'index, follow, max-image-preview:large'));\n    header('Content-Disposition: inline; filename=\"' . basename($row['file']) . '\"');","worker public image indexing"));
  const jobSource=await fs.readFile(base+"php/hu-job-board-core.php","utf8");
  await transform("php/hu-job-board-core.php",code=>{
   if(code.includes("$staleMedia=[];"))return code;
   const a=code.indexOf("    $data['images']=huJobState("),b=code.indexOf("    $data['locationArea']=$place;",a);
   if(a<0||b<a||!code.slice(a,b).includes("Only the owner")&&!code.slice(a,b).includes("Csak a saját, sikeresen feltöltött"))throw Error("Unknown job media ownership gate");
   const x=jobSource.indexOf("    if($urls)require_once"),y=jobSource.indexOf("    $data['locationArea']=$place;",x);
   return code.slice(0,a)+jobSource.slice(x,y)+code.slice(b);
  });
  await transform("php/hu-job-media.php",code=>{
   code=replace(code,"    $allow=$account&&($row['ownerId']??'')===$account['id'];","    $allow=$account&&($row['ownerId']??'')===$account['id'];\n    require_once __DIR__.'/hu-public-jobs.php';\n    $publicImage=false;\n    foreach(huPublicJobProjection(huJobRows(),time(),false,null) as $job)\n        if(empty($job['isCompleted'])&&in_array('/php/hu-job-media.php?token='.$token,$job['images']??[],true)){$publicImage=true;break;}\n    $allow=$allow||$publicImage;","job anonymous publication");
   return replace(code,"    header('Content-Type: image/webp');header('Content-Disposition: inline; filename=\"'.basename($path).'\"');","    header('X-Robots-Tag: '.($publicImage?'index, follow, max-image-preview:large':'noindex, nofollow'));\n    header('Content-Type: image/webp');header('Content-Disposition: inline; filename=\"'.basename($path).'\"');","job image robots");
  });
  for(const name of ["hu-public-repair","worker-search-live-v1","hu-job-board-ui"]){
   const local=await fs.readFile(base+"js/"+name+".js","utf8");
   await transform("js/"+name+".js",code=>{
    if(name==="hu-public-repair"){
     const a=local.indexOf('    const publicLink = text('),b=local.indexOf('    const header = text(',a);
     if(!code.includes('const publicLink = text('))code=replace(code,'    trigger.textContent = "Adatlap megnyitása";','    trigger.textContent = "Adatlap megnyitása";\n'+local.slice(a,b).trimEnd(),"master public link");
     return replace(code,"    return article;\n  }\n  function renderCards","    article.append(publicLink);\n    return article;\n  }\n  function renderCards","master crawler link");
    }
    if(name==="worker-search-live-v1"){
     code=replace(code,'    const open = document.createElement("button");','    const open = document.createElement(worker.id != null ? "a" : "button");\n    if(worker.id != null)open.href="https://www.szakmester.hu/hirdetes.php?type=worker&id="+encodeURIComponent(worker.id);',"worker canonical link");
     return replace(code,'    open.addEventListener("click", () => openWorkerDialog(worker));','    open.addEventListener("click", (event) => {if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();openWorkerDialog(worker);});',"preserve worker dialog");
    }
    const old='        <h3>${esc(safeText(job.title) || "Munkafeladat")}</h3>';
    const next=local.split("\n").find(line=>line.includes("<h3>${job.restricted||job.isCompleted?"));
    code=replace(code,'  const jobShareUrl = (id) => `${location.origin}${siteBase}#${route}?job=${encodeURIComponent(id)}`;','  const jobShareUrl = (id) => `https://www.szakmester.hu/hirdetes.php?type=job&id=${encodeURIComponent(id)}`;',"job share metadata");
    return replace(code,old,next,"job crawler link");
   });
  }
  await transform("js/master-suite-dashboard.js",code=>{
   code=replace(code,'accept=".jpg,.jpeg,.png,image/jpeg,image/png"','accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"',"WebP upload selector");
   return replace(code,"Legalább 1, legfeljebb 3 JPG/JPEG/PNG kép, legfeljebb 8 MiB fájlonként.","Legalább 1, legfeljebb 3 JPG/JPEG/PNG/WebP kép, legfeljebb 8 MiB fájlonként. A képek optimalizált WebP-formátumban kerülnek mentésre.","WebP upload help");
  });
  await transform("robots.txt",code=>{
   for(const line of ["Allow: /php/hu-master-media.php","Allow: /php/worker-photo.php?id=","Allow: /php/hu-job-media.php?token=","Sitemap: https://www.szakmester.hu/hirdetes-sitemap.php"])
    if(!code.includes(line))code=code.trimEnd()+"\n"+line+"\n";
   return code;
  });
  for(const name of ["index.html","index.php","php/hu-live-launch.php","php/master-suite-dashboard-view.php"]){
   const before=await read(client,root+"/"+name);if(!before)continue;
   let code=before.toString();
   for(const plan of plans.filter(p=>p.name.startsWith("js/"))){
    const script=plan.name.split("/").pop();
    code=code.replace(new RegExp(script.replaceAll(".","\\.")+"(?:\\?v=[A-Za-z0-9._-]+)?","g"),script+"?v="+sha(plan.next).slice(0,16));
   }
   await add(name,code,before);
  }
  for(const p of plans)if(p.name.endsWith(".php"))execFileSync("php",["-l"],{input:p.next});else if(p.name.endsWith(".js"))execFileSync("node",["--check"],{input:p.next});
  console.log("Validated "+plans.length+" HU-only release files; no data/category/account records included.");
  if(!process.argv.includes("--live")){console.log("Dry run; no remote changes.");return;}
  const backup=await fs.mkdtemp("/tmp/hu-listing-seo-release-");await fs.chmod(backup,0o700);
  for(const p of plans){
   const current=await read(client,root+"/"+p.name);
   if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent modification: "+p.name);
   if(p.before)await fs.writeFile(backup+"/"+p.name.replaceAll("/","__"),p.before,{mode:0o600});
  }
  // Dependencies precede all public links; robots discovery is last.
  plans.sort((a,b)=>Number(a.name==="robots.txt")-Number(b.name==="robots.txt"));
  for(const p of plans){
   const stage=root+"/"+p.name+".listing-seo-stage";
   try {
    await client.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(client,stage))!==sha(p.next))throw Error("Stage mismatch: "+p.name);
    await client.rename(stage,root+"/"+p.name);
    if(sha(await read(client,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch: "+p.name);
   } finally {await client.remove(stage,true).catch(()=>{});}
   console.log("Verified "+p.name);
  }
 } finally {client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
