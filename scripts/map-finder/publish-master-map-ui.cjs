"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const c=await connect(),root="/szakmester.hu/public_html";
 try{
  const name="js/map-finder.js",before=await read(c,root+"/"+name),source=await fs.readFile("artifacts/szakmester/public/"+name,"utf8"),text=before.toString();
  const marker="/* HU-only county overview. Existing role-specific searches remain available. */";
  const block=s=>{const a=s.indexOf(marker),b=s.indexOf("})(window);",a);if(a<0||b<a)throw Error("HU runtime missing");return{a,b:b+11,text:s.slice(a,b+11)};};
  const old=block(text),next=Buffer.from(text.slice(0,old.a)+block(source).text+text.slice(old.b));execFileSync("node",["--check"],{input:next});
  const indexBefore=await read(c,root+"/index.html"),html=indexBefore.toString(),loaders=html.match(/<script\b[^>]*data-unified-map-search=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/g);
  if(loaders?.length!==1)throw Error("Map loader missing");
  const version=sha(next).slice(0,16),index=Buffer.from(html.replace(loaders[0],'<script defer data-unified-map-search="'+version+'" data-site="szakmester" data-base="/" src="/js/map-finder.js?v='+version+'"></script>'));
  const counterBefore=await read(c,root+"/js/master-new-advertisers.js"),counter=await fs.readFile("artifacts/szakmester/public/js/master-new-advertisers.js");
  const counterVersion=sha(counter).slice(0,12),plans=[{name:"js/master-new-advertisers.js",before:counterBefore,next:counter},{name,before,next}];
  for(const file of ["js/platform-shell-v1.js","php/market-site-shell.php","registration.php","munka-feladas.php","mester-adatlap-feladas.php","munkakereso-jelentkezes.php","premium-shop/catalogue-reference.php","php/sos-view.php","php/category-manager-public.php"]){
   const original=await read(c,root+"/"+file);if(!original)continue;
   const revised=Buffer.from(original.toString().replace(/master-new-advertisers\.js\?v=[a-zA-Z0-9._-]+/g,"master-new-advertisers.js?v="+counterVersion));
   if(!revised.equals(original))plans.push({name:file,before:original,next:revised});
  }
  const bootstrap=plans.find(p=>p.name==="js/platform-shell-v1.js");
  let revisedIndex=index.toString().replace(/master-new-advertisers\.js\?v=[a-zA-Z0-9._-]+/g,"master-new-advertisers.js?v="+counterVersion);
  if(bootstrap)revisedIndex=revisedIndex.replace(/platform-shell-v1\.js\?v=[a-zA-Z0-9._-]+/g,"platform-shell-v1.js?v="+sha(bootstrap.next).slice(0,12));
  plans.push({name:"index.html",before:indexBefore,next:Buffer.from(revisedIndex)});
  for(const p of plans){
   if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent edit");
   const stage=root+"/"+p.name+".map-ui-stage";
   try{await c.uploadFrom(Readable.from(p.next),stage);if(sha(await read(c,stage))!==sha(p.next))throw Error("Stage mismatch");await c.rename(stage,root+"/"+p.name);if(sha(await read(c,root+"/"+p.name))!==sha(p.next))throw Error("Readback mismatch");}
   finally{await c.remove(stage,true).catch(()=>{});}
  }
  console.log("PASS: viewport-wide HU master map and Budapest single-settlement validation released.");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
