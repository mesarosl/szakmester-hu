"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const c=await connect(),base="artifacts/szakmester/public/",root="/szakmester.hu/public_html";
 const baseline=JSON.parse(await fs.readFile("/tmp/hu-intent-baselines.json","utf8")),plans=[];
 try{
  for(const name of ["services/hu-search-intents.json","services/HuSearchIntent.php","llms.txt","php/listing-seo-core.php","hirdetes.php","services/PremiumShopSeo.php","php/international-seo/render.php","index.php","premium-shop/product.php"]){
   const before=await read(c,root+"/"+name),local=await fs.readFile(base+name);let next=local;
   if(name!=="index.php"&&before?.equals(local))continue;
   if(name==="php/international-seo/render.php"){
    if(!before)throw Error("Missing shared renderer");
    if(before.includes("HU_SEARCH_INTENT_FINAL_AUTHORITY"))continue;
    const saved=await fs.readFile("/tmp/hu-intent-render-before.php");
    if(sha(saved)!==sha(before))throw Error("Shared renderer changed since inspection");
    const text=local.toString(),a=text.indexOf("    /* HU_SEARCH_INTENT_FINAL_AUTHORITY */"),b=text.indexOf("    /* END_HU_SEARCH_INTENT_FINAL_AUTHORITY */",a);
    const anchor="    $result = $head.$tail;";
    if(a<0||b<a||before.toString().split(anchor).length!==2)throw Error("Ambiguous shared render adapter");
    next=Buffer.from(before.toString().replace(anchor,anchor+"\n"+text.slice(a,b+"    /* END_HU_SEARCH_INTENT_FINAL_AUTHORITY */".length)));
   }else if(name==="index.php"){
    if(!before)throw Error("Index missing");
    let output=before.toString();
    for(const marker of ["HU_SEARCH_INTENT_METADATA","HU_SEARCH_INTENT_DOCUMENT"]){
     const a=output.indexOf("/* "+marker+" */"),end="/* END_"+marker+" */";
     if(a<0)continue;
     const b=output.indexOf(end,a);if(b<a)throw Error("Incomplete obsolete adapter: "+marker);
     const tail=b+end.length;output=output.slice(0,a)+output.slice(output[tail]==="\n"?tail+1:tail);
    }
    next=Buffer.from(output);
   }else if(name==="premium-shop/product.php"){
    if(!before)throw Error("Missing canonical product view");
    const marker='<p style="white-space:pre-wrap"><?= $esc($product[\'description\']) ?></p>';
    const extra='\n<?= PremiumShopSeo::contextHtml($product,(string)$_SERVER[\'HTTP_HOST\']) ?>';
    if(before.toString().split(marker).length!==2)throw Error("Ambiguous product view hook");
    next=before.toString().includes(extra)?before:Buffer.from(before.toString().replace(marker,marker+extra));
   }else if(baseline[name]){
    if(!before||sha(before)!==baseline[name].live||baseline[name].live!==baseline[name].local)throw Error("Live source mismatch: "+name);
   }else if(before&&!before.equals(next)&&name!=="services/HuSearchIntent.php")throw Error("Refusing to replace an unrelated source: "+name);
   if(name==="services/HuSearchIntent.php"&&before&&!before.equals(next)){
    if(!before.includes("final class HuSearchIntent")||before.includes("function document("))throw Error("Unexpected live engine revision");
    const removed=next.toString().replace(/\n    \/\*\* The final HTML[\s\S]*?\n    }\n}\s*$/,"\n}\n");
    if(sha(Buffer.from(removed))!==sha(before))throw Error("Live engine contains unrelated changes");
   }
   if(before?.equals(next))continue;
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:next});
   if(name.endsWith(".json"))JSON.parse(next.toString());
   plans.push({name,before,next});
  }
  console.log("Validated "+plans.length+" HU-only search-intent files. No category, account or advertisement data writes.");
  if(!process.argv.includes("--live"))return;
  const backup=await fs.mkdtemp("/tmp/hu-intent-release-");await fs.chmod(backup,0o700);
  for(const p of plans){
   const current=await read(c,root+"/"+p.name);
   if((current?sha(current):null)!==(p.before?sha(p.before):null))throw Error("Concurrent edit: "+p.name);
   if(p.before)await fs.writeFile(backup+"/"+p.name.replaceAll("/","__"),p.before,{mode:0o600});
  }
  for(const p of plans){
   const stage=root+"/"+p.name+".intent-stage";
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    if(sha(await read(c,stage))!==sha(p.next))throw Error("Upload mismatch: "+p.name);
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch: "+p.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified "+p.name);
  }
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
