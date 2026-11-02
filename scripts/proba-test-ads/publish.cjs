"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),catalog=require("./catalog.cjs"),patch=require("./release-tools.cjs");
const out="generated-artifacts/proba-test-ads";
const prefix=/^(at|de|hrvatska|slovenija|srbija|bosna|crna-gora|makedonija)$/;
const relevant=/szakmester|mesterek|mesteri|meseriasi|handwerker|fachleute|fachowcy|mistrzowie|vakmensen|majstori|mojstri|maistori|mestori|artigiani|munkat-keres|caut-loc|caut-de-lucru|szukam-pracy|werkzoek|arbeitssuch|trazim-posao|iscem-delo|baram-rabota|hirdet|anzeigen|advertenties|anunturi|ogloszenia|oglas|annunci|webshop|magazin|online-piac|market|winkel|piata|sklep|trznica|trziste|trgov|prodavn|pazar|shop|mercato/;
(async()=>{
 const js=await fs.readFile(__dirname+"/public.js"),css=await fs.readFile(__dirname+"/public.css"),data=Buffer.from(JSON.stringify(catalog)),version=sha(js).slice(0,12);
 const receipts=[];await fs.mkdir(out,{recursive:true});
 if(process.argv[2]==="szakmester.hu")throw Error("A magyar próbakampányt a tulajdonos lezárta. Éles oldalra teszthirdetés nem tölthető vissza.");
 const targets=Object.keys(catalog.hosts).filter(host=>host!=="szakmester.hu"&&(!process.argv[2]||host===process.argv[2]));
 if(!targets.length)throw Error("Unknown country site");
 let cursor=0;
 await Promise.all(Array.from({length:Math.min(2,targets.length)},async()=>{
 const c=await connect();
 try{
  while(cursor<targets.length){
   const host=targets[cursor++];
   const root="/"+host+"/public_html",files=[],htmlFiles=new Set(["index.html"]);
   const listing=await c.list(root);
   for(const directory of listing.filter(item=>item.isDirectory)){
    if(relevant.test(directory.name)||prefix.test(directory.name))htmlFiles.add(directory.name+"/index.html");
    if(prefix.test(directory.name))for(const child of await c.list(root+"/"+directory.name)){
     if(child.isDirectory&&relevant.test(child.name))htmlFiles.add(directory.name+"/"+child.name+"/index.html");
    }
   }
   for(const name of htmlFiles){
    const before=await read(c,root+"/"+name);if(!before)continue;
    files.push({name,before,after:Buffer.from(patch.html(before.toString(),version))});
   }
   for(const name of ["php/platform-ad-page-shell.php","php/master-suite-market-view.php"]){
    const before=await read(c,root+"/"+name);if(!before)continue;
    const after=Buffer.from(patch.php(before.toString(),version));
    execFileSync("php",["-l"],{input:after});files.push({name,before,after});
   }
   const shellName="js/platform-shell-v1.js",shell=await read(c,root+"/"+shellName);
   if(shell){const after=Buffer.from(patch.shell(shell.toString(),version));execFileSync("node",["--check"],{input:after});files.push({name:shellName,before:shell,after});}
   for(const [name,after]of [["js/proba-test-ads.js",js],["css/proba-test-ads.css",css],["data/proba-test-ads.json",data]]){
    files.unshift({name,before:await read(c,root+"/"+name),after});
   }
   const receipt={host,at:new Date().toISOString(),version,files:[]};
   for(const file of files){
    if(file.before?.equals(file.after)){receipt.files.push({name:file.name,sha256:sha(file.after),unchanged:true});continue;}
    const baseline=out+"/baseline/"+host+"/"+file.name;await fs.mkdir(path.dirname(baseline),{recursive:true});
    if(file.before)await fs.writeFile(baseline,file.before);
    const current=await read(c,root+"/"+file.name);
    if((current?sha(current):null)!==(file.before?sha(file.before):null))throw Error("Concurrent live change: "+host+"/"+file.name);
    await c.ensureDir(path.posix.dirname(root+"/"+file.name));
    const stage=root+"/"+file.name+".proba-stage";
    await c.uploadFrom(Readable.from(file.after),stage);
    if(sha(await read(c,stage))!==sha(file.after))throw Error("Stage verification failed");
    await c.rename(stage,root+"/"+file.name);
    if(sha(await read(c,root+"/"+file.name))!==sha(file.after))throw Error("Live verification failed");
    receipt.files.push({name:file.name,before:file.before?sha(file.before):null,sha256:sha(file.after)});
    await fs.writeFile(out+"/"+host+".json",JSON.stringify(receipt,null,2));
   }
   receipts.push(receipt);console.log(host+": six test ads, "+receipt.files.length+" verified public files; no real stores changed");
  }
 }finally{c.close();}
 }));
 await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),receipts},null,2));
})().catch(error=>{console.error(error.message);process.exitCode=1});
