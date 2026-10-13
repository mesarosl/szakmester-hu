"use strict";
// Additive, guarded tips-only release. Never uploads article stores, private keys, admins or htaccess.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {markets}=require("./markets.cjs"),{connect,read,sha}=require("./remote.cjs");
async function main(){
 const labels=JSON.parse(await fs.readFile(__dirname+"/labels.json"));
 const js=Buffer.from((await fs.readFile(__dirname+"/client.js","utf8")).replace("/*__MARKETS__*/[]",JSON.stringify(markets)).replace("/*__LABELS__*/{}",JSON.stringify(labels)));
 const css=await fs.readFile(__dirname+"/client.css");
 const j="js/daily-tips-"+sha(js).slice(0,12)+".js",c="css/daily-tips-"+sha(css).slice(0,12)+".css";
 const loader=Buffer.from(`(()=>{const r=new URL("../",document.currentScript.src);const l=document.createElement("link");l.rel="stylesheet";l.href=new URL("${c}",r);document.head.append(l);const s=document.createElement("script");s.src=new URL("${j}",r);document.body.append(s)})();`);
 const out="generated-artifacts/daily-tips-requested";await fs.mkdir(out,{recursive:true});
 // Keep the Vite previews on the identical immutable assets used by the live sites.
 for(const site of new Set(markets.map(m=>m.site))){
   const local=path.join("artifacts",site,"public");
   await fs.mkdir(local+"/js",{recursive:true});await fs.mkdir(local+"/css",{recursive:true});
   await fs.writeFile(local+"/"+j,js);await fs.writeFile(local+"/"+c,css);
   await fs.writeFile(local+"/js/daily-tips-loader.js",loader);
 }
 if(process.argv.includes("--preview-only")){console.log("Tips previews synchronized");return;}
 const receipt=[],client=await connect();
 try{for(const [site,domain] of new Map(markets.map(m=>[m.site,m.domain]))){
   const root="/"+domain+"/public_html";
   async function put(file,bytes,before){
     const old=await read(client,root+"/"+file);
     if(before!==undefined&&sha(old||Buffer.alloc(0))!==sha(before||Buffer.alloc(0)))throw Error("CONCURRENT_TIPS_CHANGE");
     if(old&&sha(old)===sha(bytes))return;
     if(old)await fs.writeFile(out+"/"+site+"-"+file.replaceAll("/","_")+".baseline",old,{mode:0o600});
     const temp=root+"/"+file+".tips-stage";await client.uploadFrom(Readable.from(bytes),temp);
     if(sha(await read(client,temp))!==sha(bytes))throw Error("TIPS_STAGE_MISMATCH");
     await client.rename(temp,root+"/"+file);
     if(sha(await read(client,root+"/"+file))!==sha(bytes))throw Error("TIPS_READBACK_MISMATCH");
     receipt.push({site,file,sha256:sha(bytes)});
   }
   const phpPath="php/daily-tips-store.php",old=await read(client,root+"/"+phpPath);
   if(!old)throw Error("TIPS_STORE_MISSING");
   let source=old.toString();
   for(const [from,to] of [
     ["/^\\d{4}-\\d{2}-\\d{2}-[1-3]$/D","/^\\d{4}-\\d{2}-\\d{2}-(?:[1-3]|extra-[1-4])$/D"],
     ["~^media/daily-tips/[a-f0-9]{32}\\.webp$~D","~^media/daily-tips/(?:[a-z0-9-]{3,120}-)?[a-f0-9]{32}\\.webp$~D"],
     ["if ((int)substr($id, -1) > $quota)","if (strpos($id, '-extra-') === false && (int)substr($id, -1) > $quota)"]
   ]){
     if(!source.includes(from)&&!source.includes(to))throw Error("UNREVIEWED_STORE_STRUCTURE");
     source=source.replaceAll(from,to);
   }
   await put(phpPath,Buffer.from(source),old);
   await put(j,js);await put(c,css);await put("js/daily-tips-loader.js",loader);
   const entries=new Set(["index.html","index.static.html",...markets.filter(m=>m.site===site).flatMap(m=>[m.route.replace(/\/$/,"")+"/index.html",m.route.split("/")[0]+"/index.html"])]);
   for(const file of entries){
     const old=await read(client,root+"/"+file);if(!old)continue;
     let html=old.toString();
     html=html.replace(/(?:js\/daily-tips-(?:[a-f0-9]{12}|loader)\.js)(?:\?v=[^"'\s<>]+)?/g,j)
       .replace(/css\/daily-tips-[a-f0-9]{12}\.css/g,c);
     if(!html.includes(j))html=html.replace("</head>",`<link rel="stylesheet" href="/${c}"><script defer src="/${j}"></script></head>`);
     if(!html.includes(j))throw Error("TIPS_ENTRY_MISSING_HEAD");
     await put(file,Buffer.from(html),old);
   }
   const local=path.join("artifacts",site,"public");await fs.mkdir(local+"/js",{recursive:true});await fs.mkdir(local+"/css",{recursive:true});
   await fs.writeFile(local+"/"+j,js);await fs.writeFile(local+"/"+c,css);
   await fs.writeFile(local+"/"+phpPath,source);
   await fs.appendFile(path.join("artifacts",site,"DAILY-TIPS.md"),"\n2026-10-13: Orange readable tips titles; country-specific requested microwave, garden watering, houseplant watering and sofa articles. Existing content/admin edits preserved. Daily quota remains separate from requested additions.\n");
   console.log("TIPS CODE PUBLISHED",site);
 }}
 finally{client.close();await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));}
}
main().catch(e=>{console.error("REQUESTED_TIPS_RELEASE_FAILED",e.message);process.exitCode=1});
