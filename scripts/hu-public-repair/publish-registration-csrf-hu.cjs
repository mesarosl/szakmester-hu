"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-registration-csrf";
async function save(name,data){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,data);}
(async()=>{
  const after=await fs.readFile("artifacts/szakmester/public/js/email-registration-form.js");
  execFileSync("node",["--check"],{input:after});
  const version="csrf-recovery-"+sha(after).slice(0,12),c=await connect();
  try{
    const before=await read(c,root+"/js/email-registration-form.js");if(!before)throw Error("Missing live form module");
    const old=before.toString(),updated=after.toString();
    const a=old.indexOf("  async function request("),b=old.indexOf("  async function refresh()",a);
    const x=updated.indexOf("  async function request("),y=updated.indexOf("  async function refresh()",x);
    if(a<0||b<a||x<0||y<x||old.slice(0,a)!==updated.slice(0,x)||old.slice(b)!==updated.slice(y))throw Error("Unrelated live form differences; inspect instead of overwriting");
    const pageBefore=await read(c,root+"/registration.php");if(!pageBefore)throw Error("Missing live registration page");
    const page=pageBefore.toString().replace(/email-registration-form\.js(?:\?[^"'<> \t\r\n]*)?/g,"email-registration-form.js?v="+version);
    if(page===pageBefore.toString())throw Error("Missing form script loader");
    execFileSync("php",["-l"],{input:page});
    const entries=[{name:"js/email-registration-form.js",before,after},{name:"registration.php",before:pageBefore,after:Buffer.from(page)}];
    for(const e of entries){
      if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
      await save("before/"+e.name,e.before);await save("after/"+e.name,e.after);
    }
    for(const e of entries){
      if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
      const stage=root+"/"+e.name+".csrf-stage";
      try{await c.uploadFrom(Readable.from(e.after),stage);if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
        await c.rename(stage,root+"/"+e.name);if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch");
      }finally{await c.remove(stage).catch(()=>{});}
    }
    await save("release.json",JSON.stringify({version,files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
    console.log("Published HU registration CSRF recovery and refreshed real PHP loader; backend security, accounts and role flows unchanged.");
  }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
