"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-fluid-widths";
function replaceOnce(source,from,to){
  if(source.includes(to)&&!source.includes(from))return source;
  if(source.split(from).length!==2)throw Error("Expected exactly one layout boundary");
  return source.replace(from,to);
}
(async()=>{
  const widths=await fs.readFile("scripts/section-review/public-widths.js","utf8");
  const oldWidths=widths.replace('style.textContent="@layer theme{"+','style.textContent="@layer theme{@media(min-width:1200px){"+')
    .replace('    "}";','    "}}";')
    .replace('var enabled=/(?:^|\\/)regisztracio(?:\\/|$)/i.test(path)||!','var enabled=!');
  const version="fluid-layout-"+sha(Buffer.from(widths)).slice(0,12),c=await connect(),entries=[];
  async function edit(name,mutate){
    const before=await read(c,root+"/"+name);if(!before)throw Error("Missing live file "+name);
    const after=Buffer.from(mutate(before.toString()));if(before.equals(after))return;
    if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
    if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
    entries.push({name,before,after});
  }
  function cssLoader(source,name){
    const pattern=new RegExp(name.replaceAll(".","\\.")+"(?:\\?[^\"'<>\\s]*)?","g");
    if(!pattern.test(source))throw Error("Missing CSS loader "+name);
    return source.replace(pattern,name+"?v="+version);
  }
  try{
    await edit("js/section-review.js",source=>replaceOnce(source,oldWidths,widths));
    await edit("css/email-registration.css",source=>replaceOnce(replaceOnce(source,
      "padding:20px max(20px,calc((100% - 1000px)/2))","padding:20px 16px"),
      "width:min(100% - 32px,760px);margin:36px auto;flex:1","width:calc(100% - 32px);max-width:none;min-width:0;margin:36px auto;flex:1"));
    await edit("css/master-onboarding-form-v1.css",source=>replaceOnce(source,
      ".sm-wrap { width:min(100%,940px);margin:0 auto; }",".sm-wrap { width:100%;max-width:none;margin:0 auto; }"));
    await edit("registration.php",source=>cssLoader(source,"email-registration.css"));
    await edit("mester-adatlap-feladas.php",source=>cssLoader(cssLoader(
      replaceOnce(source,"max-width:1280px;margin:24px auto","max-width:none;margin:24px auto"),"email-registration.css"),"master-onboarding-form-v1.css"));
    for(const name of ["index.html","index.php"]){
      const bytes=await read(c,root+"/"+name);if(!bytes)continue;
      if(!bytes.toString().includes("section-review.js"))continue;
      await edit(name,source=>source.replace(/section-review\.js(?:\?v=[a-zA-Z0-9_-]+)?/g,"section-review.js?v="+version));
    }
    if(!entries.some(e=>e.name==="index.html"||e.name==="index.php"))throw Error("No live public layout loader updated");
    for(const e of entries){
      const dir=path.join(out,"before",path.dirname(e.name));await fs.mkdir(dir,{recursive:true});
      await fs.writeFile(path.join(out,"before",e.name),e.before);
      if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
    }
    for(const e of entries){
      if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change "+e.name);
      const stage=root+"/"+e.name+".fluid-stage";
      try{
        await c.uploadFrom(Readable.from(e.after),stage);
        if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch "+e.name);
        await c.rename(stage,root+"/"+e.name);
        if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch "+e.name);
      }finally{await c.remove(stage).catch(()=>{});}
    }
    await fs.writeFile(path.join(out,"release.json"),JSON.stringify({version,files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
    console.log("HU fluid layout published: "+entries.map(e=>e.name).join(", ")+". No content or account logic changed.");
  }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
