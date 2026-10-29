"use strict";
// HU-only presentation release; reads current public templates before patching.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
function injectHtml(source,tag){
  const existing=/<script\b[^>]*data-hu-ad-card-presentation(?:\s|=|>)[^>]*>[\s\S]*?<\/script>/g;
  if(existing.test(source))return source.replace(existing,tag);
  if(!/<\/body>/i.test(source))throw Error("Public HTML body boundary missing");
  return source.replace(/<\/body>/i,tag+"\n</body>");
}
function injectPhp(source,tag){
  if(source.includes("HU_AD_CARD_PRESENTATION_LOADER")){
    return source.replace(/ad-card-presentation\.js\?v=[a-z0-9]+/g,tag.match(/ad-card-presentation\.js\?v=[a-z0-9]+/)[0]);
  }
  const start=source.match(/^<\?php\s*(?:declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;\s*)?/);
  if(!start)throw Error("Unrecognized PHP public template");
  const code="\n/* HU_AD_CARD_PRESENTATION_LOADER */\nob_start(static function(string $html):string {\n if(stripos($html,'</body>')===false||str_contains($html,'data-hu-ad-card-presentation'))return $html;\n return str_ireplace('</body>',"+JSON.stringify(tag+"</body>")+",$html);\n});\n";
  return source.slice(0,start[0].length)+code+source.slice(start[0].length);
}
async function main(){
  const root="/szakmester.hu/public_html",out="generated-artifacts/ad-card-presentation/release";
  const assets=[];
  for(const name of [
    ...["fachmeister","masterbun","dobrymistrz","werkbijons","mastrolavoro","mojmajstor"].map(brand=>"images/ad-origin/"+brand+"-kis-logo.webp"),
    "js/ad-card-presentation.js","css/ad-card-presentation.css"
  ]){
    const after=await fs.readFile("artifacts/szakmester/public/"+name);
    if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
    assets.push({name,after});
  }
  const version=sha(Buffer.concat(assets.map(f=>f.after))).slice(0,12);
  const tag='<script defer data-hu-ad-card-presentation src="/js/ad-card-presentation.js?v='+version+'"></script>';
  const c=await connect(),files=[];
  try{
    await c.ensureDir(root+"/images/ad-origin");
    await c.cd(root);
    for(const asset of assets)files.push({...asset,before:await read(c,root+"/"+asset.name)});
    const nativeName="js/hu-public-repair.js",nativeBefore=await read(c,root+"/"+nativeName);
    if(!nativeBefore)throw Error("Missing native public card renderer");
    let nativeText=nativeBefore.toString();
    if(!nativeText.includes("// Keep origin metadata on cards rendered through lexical")){
      const anchor="    article.append(publicLink);\n    return article;";
      const local=await fs.readFile("artifacts/szakmester/public/"+nativeName,"utf8");
      const a=local.indexOf("    article.append(publicLink);\n    // Keep origin metadata");
      const b=local.indexOf("    return article;",a);
      if(!nativeText.includes(anchor)||a<0||b<a)throw Error("Native card origin metadata boundary changed");
      nativeText=nativeText.replace(anchor,local.slice(a,b)+"    return article;");
    }
    execFileSync("node",["--check"],{input:nativeText});
    files.push({name:nativeName,before:nativeBefore,after:Buffer.from(nativeText)});
    for(const name of ["index.html","index.php","php/platform-ad-page-shell.php","hirdetes.php"]){
      const before=await read(c,root+"/"+name);if(!before)throw Error("Missing HU public template "+name);
      let source=before.toString();
      if(name==="hirdetes.php"){
        const old='<main class="listing-document market-site-main"><article>';
        const metadata='<main class="listing-document market-site-main"><article data-ad-type="<?= $e($type) ?>" data-ad-origin-country="<?= $e($type===\'job\'?\'\':($record[\'originCountryName\']??$record[\'originCountry\']??\'\')) ?>">';
        if(source.includes(old))source=source.replace(old,metadata);
        else if(!source.includes("data-ad-origin-country"))throw Error("Native public ad template changed");
        if(!source.includes("data-ad-worker-age")){
          const heading='<h1><?= $e($meta[\'name\']) ?></h1>';
          if(!source.includes(heading))throw Error("Native public ad heading changed");
          source=source.replace(heading,heading+'\n<?php if($type===\'worker\' && is_int($record[\'age\']??null) && $record[\'age\']>0 && $record[\'age\']<130): ?><p data-ad-worker-age><?= $e($record[\'age\']) ?> év</p><?php endif ?>');
        }
      }
      source=source.replace(/hu-public-repair\.js\?v=[a-zA-Z0-9_-]+/g,"hu-public-repair.js?v="+version);
      const next=name.endsWith(".php")?injectPhp(source,tag):injectHtml(source,tag);
      const after=Buffer.from(next);
      if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
      files.push({name,before,after});
    }
    const workerName="js/hu-home-workers.js",workerBefore=await read(c,root+"/"+workerName);
    if(!workerBefore)throw Error("Missing public worker renderer");
    let workerText=workerBefore.toString();
    if(!workerText.includes("age:Number.isInteger(worker.age)")){
      const anchor='      imageUrl:worker.avatarUrl || "",subcategories:worker.subcategories || [],';
      if(!workerText.includes(anchor))throw Error("Public worker metadata anchor changed");
      workerText=workerText.replace(anchor,anchor+'\n      displayName:worker.displayName || "Munkát kereső",\n      age:Number.isInteger(worker.age) ? worker.age : undefined,\n      originCountry:worker.originCountry || "",\n      originCountryName:worker.originCountryName || "",');
    }
    execFileSync("node",["--check"],{input:workerText});
    files.push({name:workerName,before:workerBefore,after:Buffer.from(workerText)});
    const jobName="js/hu-job-board-ui.js",jobBefore=await read(c,root+"/"+jobName);
    if(!jobBefore)throw Error("Missing public job renderer");
    let jobText=jobBefore.toString();
    if(!jobText.includes("job.posterAvatarUrl || job.posterPhotoUrl")){
      const anchor='      card.querySelector("[data-hj-open]").addEventListener("click", () => openDetail(job.id));';
      if(!jobText.includes(anchor))throw Error("Public job identity anchor changed");
      jobText=jobText.replace(anchor,anchor+'\n      window.HuAdCardPresentation?.decorate(card, {publicName:job.posterName || "",avatarUrl:job.posterAvatarUrl || job.posterPhotoUrl || ""}, "job");');
    }
    execFileSync("node",["--check"],{input:jobText});
    files.push({name:jobName,before:jobBefore,after:Buffer.from(jobText)});
    const shellName="js/platform-shell-v1.js",shell=await read(c,root+"/"+shellName);
    if(!shell)throw Error("Missing public platform shell");
    const start="/* HU_AD_CARD_PRESENTATION_SHELL */",end="/* END_HU_AD_CARD_PRESENTATION_SHELL */";
    const code=start+'\n(()=>{if(window.__HU_COPY_LOCATION__||document.querySelector("[data-hu-ad-card-presentation]"))return;const s=document.createElement("script");s.src="/js/ad-card-presentation.js?v='+version+'";s.setAttribute("data-hu-ad-card-presentation","");document.head.append(s);})();\n'+end;
    let text=shell.toString();const a=text.indexOf(start),b=text.indexOf(end);
    if(a>=0){if(b<a)throw Error("Invalid prior ad shell marker");text=text.slice(0,a)+code+text.slice(b+end.length);}else text+="\n"+code+"\n";
    execFileSync("node",["--check"],{input:text});files.push({name:shellName,before:shell,after:Buffer.from(text)});
    const receipt=[];
    for(const file of files){
      if(file.before?.equals(file.after))continue;
      const prior=await read(c,root+"/"+file.name);
      if((prior?sha(prior):null)!==(file.before?sha(file.before):null))throw Error("Concurrent public template change");
      await fs.mkdir(out+"/before/"+path.dirname(file.name),{recursive:true});
      if(file.before)await fs.writeFile(out+"/before/"+file.name,file.before);
      const temp=root+"/"+file.name+".ad-card-next";
      try{
        await c.uploadFrom(Readable.from(file.after),temp);
        if(sha(await read(c,temp))!==sha(file.after))throw Error("Ad presentation upload verification failed");
        await c.rename(temp,root+"/"+file.name);
        if(sha(await read(c,root+"/"+file.name))!==sha(file.after))throw Error("Ad presentation readback failed");
      }finally{await c.remove(temp).catch(()=>{});}
      receipt.push({name:file.name,before:file.before?sha(file.before):null,after:sha(file.after)});
    }
    await fs.mkdir(out,{recursive:true});await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:"HU public advertisement presentation only",version,files:receipt},null,2));
    console.log("HU presentation verified: "+receipt.length+" files; no account stores or other domains modified.");
  }finally{c.close();}
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={injectHtml,injectPhp};
