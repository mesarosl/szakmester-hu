"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{copy}=require("./prepare.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-live-launch",local="artifacts/szakmester/public";
async function main(){
 const inventory=JSON.parse(await fs.readFile("generated-artifacts/szakmester-source-inventory/inventory.json"));
 const receipt=JSON.parse(await fs.readFile(out+"/receipt.json"));
 const targets=[...inventory.files.filter(f=>/^[^/]+\.php$/.test(f.path)).map(f=>f.path),"php/map-master-search.php","js/section-review.js","js/hu-public-repair.js","js/hu-public-repair.category-ebf93d095712.js"];
 const plans=[];let c=await connect(),count=0;
 try{
  for(const file of targets){
   if(++count%15===0){c.close();c=await connect();}
   const b=await read(c,root+"/"+file);if(!b)continue;
   let s=copy(b.toString()).replace(/^ if\(!str_contains\(\$html,"data-proba-loader"\)\).*\n/m,"");
   if(file==="php/map-master-search.php")s=s.replace("'submissionsPaused'=>true","'submissionsPaused'=>false");
   if(file==="registration.php"){
    s=s.replace("declare(strict_types=1);","declare(strict_types=1);\n$registrationStyleNonce=base64_encode(random_bytes(18));");
    s=s.replace('style-src \'self\';',"style-src 'self' 'nonce-{$registrationStyleNonce}';");
    s=s.replace('<head><meta charset="UTF-8">','<head><meta charset="UTF-8"><meta name="registration-style-nonce" content="<?= $esc($registrationStyleNonce) ?>">');
    s=s.replace('/js/section-review.js?v=f19d35526ea3','/js/section-review.js?live-csp=1');
   }
   if(file==="js/section-review.js"){
    s=s.replace(/((?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*document\.createElement\(["']style["']\);)/g,(_,line,name)=>line+`\n  { var registrationNonce=document.querySelector('meta[name="registration-style-nonce"]'); if(registrationNonce) ${name}.nonce=registrationNonce.content; }`);
   }
   if(/^js\/hu-public-repair/.test(file)){
    s=s.replace('const label="Találatok a keresésre",heading=group.querySelector(".nmf-title");','const label="Találatok a keresésre";let heading=group.querySelector(".nmf-title");\n        if(heading&&heading.tagName!=="H1"){const mainHeading=document.createElement("h1");for(const attr of heading.attributes)mainHeading.setAttribute(attr.name,attr.value);mainHeading.textContent=heading.textContent;heading.replaceWith(mainHeading);heading=mainHeading;}');
    s=s.replace('text("h2", "Találatok a keresésre", "hu-public-results__title")','text("h1", "Találatok a keresésre", "hu-public-results__title")');
   }
   if(/\.(?:php|html)$/.test(file))s=s.replace(/(\/js\/hu-public-repair(?:\.category-[a-z0-9]+)?\.js)(?:\?[^"'\s<>]*)?/g,"$1?live-heading=1");
   const after=Buffer.from(s);if(b.equals(after))continue;
   const dest=out+"/follow-on/"+file;await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,after,{mode:0o600});
   execFileSync(file.endsWith(".php")?"php":"node",file.endsWith(".php")?["-l",dest]:["--check",dest],{stdio:"pipe"});
   plans.push({file,before:b,after});
  }
  for(const p of plans){
   if(++count%12===0){c.close();c=await connect();}
   const backup=root+"/"+receipt.backup+"/follow-on/"+p.file;
   await c.ensureDir(path.posix.dirname(backup));await c.uploadFrom(Readable.from(p.before),backup);
   if(!(await read(c,backup))?.equals(p.before))throw Error("Follow-on backup failed");
   if(!(await read(c,root+"/"+p.file))?.equals(p.before))throw Error("Concurrent update: "+p.file);
   const stage=root+"/"+p.file+".live-fix-stage";
   await c.uploadFrom(Readable.from(p.after),stage);if(!(await read(c,stage))?.equals(p.after))throw Error("Staged mismatch");
   await c.rename(stage,root+"/"+p.file);if(!(await read(c,root+"/"+p.file))?.equals(p.after))throw Error("Final mismatch");
   await fs.writeFile(local+"/"+p.file,p.after);
   receipt.followOn??=[];receipt.followOn.push({file:p.file,before:sha(p.before),after:sha(p.after)});
   await fs.writeFile(out+"/receipt.json",JSON.stringify(receipt,null,2),{mode:0o600});
   console.log("Verified final live correction:",p.file);
  }
 }finally{c.close();}
 console.log("Follow-on completed:",plans.length);
}
main().catch(e=>{console.error("Follow-on stopped:",e.message);process.exitCode=1;});
