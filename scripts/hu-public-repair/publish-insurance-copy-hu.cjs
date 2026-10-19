"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const root="/szakmester.hu/public_html",out="generated-artifacts/insurance-inclusive-copy";
 const source=await fs.readFile("artifacts/szakmester/public/js/section-review.js","utf8");
 const start=source.indexOf("  function extendHomeInsurance(){"),end=source.indexOf("  function removeHomeInformation",start);
 if(start<0||end<0)throw Error("Missing local insurance function");
 const replacement=source.slice(start,end),version="insurance-"+sha(Buffer.from(replacement)).slice(0,12);
 const bootstrap=await fs.readFile("artifacts/szakmester/public/php/live-catalog-bootstrap.php","utf8");
 const versionStart=bootstrap.indexOf("    /* HU_INSURANCE_COPY_VERSION */");
 const versionEnd=bootstrap.indexOf("    $end=",versionStart);
 const versionBlock=bootstrap.slice(versionStart,versionEnd).replace("insurance-inclusive-1",version);
 const entries=[],c=await connect();
 try{
  for(const name of ["js/section-review.js","php/live-catalog-bootstrap.php","index.html","index.php"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Missing live "+name);
   let text=before.toString();
   if(name==="js/section-review.js"){
    const a=text.indexOf("  function extendHomeInsurance(){"),b=text.indexOf("  function removeHomeInformation",a);
    if(a<0||b<a)throw Error("Unknown live insurance function boundary");
    text=text.slice(0,a)+replacement+text.slice(b);
   }else if(name==="php/live-catalog-bootstrap.php"){
    const a=text.indexOf("    /* HU_INSURANCE_COPY_VERSION */"),b=text.indexOf("    $end=");
    if(b<0)throw Error("Unknown live output callback");
    if(a<0)text=text.slice(0,b)+versionBlock+text.slice(b);
    else{
     const owned=/^[ \t]*\/\* HU_INSURANCE_COPY_VERSION \*\/\r?\n[ \t]*\$html=preg_replace\([^\r\n]*\);\r?\n/m;
     if(!owned.test(text))throw Error("Unknown insurance version block; preserve other releases");
     text=text.replace(owned,versionBlock);
    }
   }else text=text.replace(/section-review\.js(?:\?[^"'<> \t\r\n]*)?/g,"section-review.js?v="+version);
   const after=Buffer.from(text);
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after,stdio:["pipe","pipe","pipe"]});
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after,stdio:["pipe","pipe","pipe"]});
   for(const [part,bytes]of [["before",before],["after",after]]){const p=out+"/"+part+"/"+name;await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,bytes);}
   entries.push({name,before,after});
  }
  for(const e of entries)if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
  for(const e of entries){
   if(e.before.equals(e.after))continue;
   if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
   const stage=root+"/"+e.name+".insurance-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch");
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({version,files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
  console.log("Published and readback-verified HU insurance heading/introduction; original form, recipients and all other live logic preserved.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
