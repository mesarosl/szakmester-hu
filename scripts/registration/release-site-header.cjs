"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const base="generated-artifacts/registration-header",manifest=JSON.parse(await fs.readFile(base+"/baseline/manifest.json","utf8"));
 const local="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/",stamp=Date.now();
 const before=await fs.readFile(base+"/baseline/registration-hu.php","utf8"),after=await fs.readFile(local+"registration-hu.php","utf8");
 assert.equal(after.slice(after.indexOf('<main class="page-shell">')),before.slice(before.indexOf('<main class="page-shell">')),"The form/account/footer must remain unchanged");
 execFileSync("php",["-l",local+"registration-hu.php"],{stdio:"ignore"});
 const c=await connect(),receipt={backup:"/szakmester.hu/private-data/registration-header-backups/"+stamp,files:[]};
 try{
  // Existing shared header, logo styling and menu behavior must be reviewed matches.
  for(const p of manifest){const bytes=await read(c,remote+p.name);assert.equal(bytes?sha(bytes):null,p.sha,"Live drift: "+p.name);}
  await c.ensureDir(receipt.backup);
  for(const name of ["css/registration-site-header.css","registration-hu.php"]){
   const next=await fs.readFile(local+name),old=await read(c,remote+name),expected=manifest.find(p=>p.name===name).sha;
   assert.equal(old?sha(old):null,expected);
   if(old){const target=receipt.backup+"/"+name.replaceAll("/","_");await c.uploadFrom(Readable.from(old),target);assert.equal(sha(await read(c,target)),sha(old));}
   const stage=remote+name+".stage-"+stamp+(name.endsWith(".css")?".css":".php");
   try{
    await c.uploadFrom(Readable.from(next),stage);assert.equal(sha(await read(c,stage)),sha(next));
    const current=await read(c,remote+name);assert.equal(current?sha(current):null,expected);
    await c.rename(stage,remote+name);assert.equal(sha(await read(c,remote+name)),sha(next));
    receipt.files.push({name,before:expected,after:sha(next)});
    await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live: "+name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
 }finally{c.close();}
 const html=await(await fetch("https://www.szakmester.hu/registration.php?view=form&header="+stamp)).text();
 assert(html.includes('class="registration-site-header"'));assert(html.includes("data-platform-wordmark"));assert(html.includes("Dolgozzunk együtt!"));assert(html.includes("Állásbörze"));assert(!html.includes('class="wordmark-mark"'));
 console.log("Live registration uses official native wordmark, slogan and navigation. Form content unchanged.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
