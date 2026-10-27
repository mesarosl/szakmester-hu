"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs");
const {read,sha}=require("../daily-tips/remote.cjs");
const {patch}=require("./sections-only.cjs");
async function main(){
  const root="/szakmester.hu/public_html",out="generated-artifacts/section-review-sections-only";
  await fs.mkdir(out,{recursive:true});
  for(const local of ["scripts/section-review/public.js","artifacts/szakmester/public/js/section-review.js"]){
    const next=patch(await fs.readFile(local,"utf8"));
    execFileSync("node",["--check"],{input:next});await fs.writeFile(local,next);
  }
  const c=await connect();
  try{
    const name="js/section-review.js",before=await read(c,root+"/"+name);
    if(!before)throw Error("Missing live numbering runtime");
    const after=Buffer.from(patch(before.toString()));
    execFileSync("node",["--check"],{input:after});
    const files=[{name,before,after}],version=sha(after).slice(0,12);
    for(const loader of ["index.html","index.php","js/platform-shell-v1.js","php/platform-ad-page-shell.php","php/master-suite-market-view.php","sos-mentoszolgalat.php","munka-feladas.php","mester-adatlap-feladas.php"]){
      const bytes=await read(c,root+"/"+loader);if(!bytes)continue;
      const updated=Buffer.from(bytes.toString().replace(/section-review\.js\?v=[a-zA-Z0-9_-]+/g,"section-review.js?v="+version));
      if(bytes.equals(updated))continue;
      if(loader.endsWith(".php"))execFileSync("php",["-l"],{input:updated});
      if(loader.endsWith(".js"))execFileSync("node",["--check"],{input:updated});
      files.push({name:loader,before:bytes,after:updated});
    }
    await fs.writeFile(out+"/section-review.before.js",before);
    await fs.writeFile(out+"/section-review.after.js",after);
    for(const file of files){
      if(file.before.equals(file.after))continue;
      await fs.mkdir(out+"/before/"+require("node:path").dirname(file.name),{recursive:true});
      await fs.writeFile(out+"/before/"+file.name,file.before);
      const temp=root+"/"+file.name+".sections-only-next";
      try{
        await c.uploadFrom(Readable.from(file.after),temp);
        if(sha(await read(c,temp))!==sha(file.after))throw Error("Upload verification failed");
        if(sha(await read(c,root+"/"+file.name))!==sha(file.before))throw Error("Live numbering loader changed");
        await c.rename(temp,root+"/"+file.name);
        if(sha(await read(c,root+"/"+file.name))!==sha(file.after))throw Error("Published numbering verification failed");
      }finally{await c.remove(temp).catch(()=>{});}
    }
    console.log("Published and verified HU numbering runtime only; no content, accounts or other domains modified.");
  }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
