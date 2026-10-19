"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const root="/szakmester.hu/public_html",out="generated-artifacts/hu-ad-network-fix";
 const source=await fs.readFile("artifacts/szakmester/public/js/network-ad-slider.js","utf8");
 const api=source.slice(source.indexOf("  var api ="),source.indexOf("  var mounted ="));
 const start=source.indexOf("    } catch (error) {",source.indexOf("  async function refresh()"));
 const failure=source.slice(start,source.indexOf("    finally",start));
 const version="network-"+sha(Buffer.from(source)).slice(0,12),c=await connect();
 try{
  const entries=[];
  for(const name of ["js/network-ad-slider.js","index.html"]){
   const before=await read(c,root+"/"+name);if(!before)throw Error("Missing live "+name);
   let text=before.toString();
   if(name.endsWith(".js")){
    const oldApi='  var api = ownScript && ownScript.dataset.api || "/php/ad-slider.php";\n';
    const oldFailure='    } catch (error) { retryAt = Date.now() + 30000; console.error("Advertisement could not be loaded:", error.message); }\n';
    if(text.split(oldApi).length!==2||text.split(oldFailure).length!==2)throw Error("Live failure boundary changed; refusing broad overwrite.");
    text=text.replace(oldApi,api).replace(oldFailure,failure);
   }else{
    if(!text.includes("js/network-ad-slider.js"))throw Error("Missing homepage advertising loader");
    text=text.replace(/(js\/network-ad-slider\.js)(?:\?[^"'<> ]*)?/g,"$1?v="+version);
   }
   const after=Buffer.from(text);entries.push({name,before,after});
   for(const [part,bytes]of [["before",before],["after",after]]){const p=out+"/"+part+"/"+name;await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,bytes);}
  }
  for(const e of entries)if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change: "+e.name);
  for(const e of entries){
   if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".network-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch");
   }finally{await c.remove(stage).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({version,files:entries.map(e=>({name:e.name,sha:sha(e.after)}))},null,2));
  console.log("Published and readback-verified HU advertising fix and refreshed homepage loader; all live content preserved.");
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
