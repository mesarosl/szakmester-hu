"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const name="php/hu-approved-copy.php",root="/szakmester.hu/public_html/",out="generated-artifacts/shared-recommendation-release";
 const c=await connect();
 try{
  const before=await read(c,root+name),local=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
  const start="    // Cache-bust only the two older head owners and the existing HU finder renderer.\n";
  const end="    $html=preg_replace('~(src=[\"\\'][^\"\\']*/online-market-identity";
  const text=before.toString(),a=text.indexOf(start),b=text.indexOf(end,a),x=local.indexOf(start),y=local.indexOf(end,x);
  assert(a>=0&&b>a&&x>=0&&y>x);
  const after=Buffer.from(text.slice(0,a)+local.slice(x,y)+text.slice(b));
  execFileSync("php",["-l"],{input:after});
  await fs.writeFile(out+"/approved-copy-before.php",before);await fs.writeFile(out+"/approved-copy-after.php",after);
  const stage=root+name+".recommendation-cache-stage";
  assert.equal(await read(c,stage),null);assert((await read(c,root+name)).equals(before));
  try{
   await c.uploadFrom(Readable.from(after),stage);assert((await read(c,stage)).equals(after));
   await c.rename(stage,root+name);assert((await read(c,root+name)).equals(after));
  }finally{await c.remove(stage).catch(()=>{});}
  const js=await read(c,root+"js/hu-public-repair.js");
  const html=await(await fetch("https://www.szakmester.hu/")).text();
  assert(html.includes('src="/js/hu-public-repair.js?v='+sha(js).slice(0,16)),"Unversioned homepage still serves stale renderer");
  await fs.writeFile(out+"/cache-receipt.json",JSON.stringify({name,before:sha(before),after:sha(after),scriptVersion:sha(js).slice(0,16)},null,2));
  console.log("PASS actual homepage renders current native card script hash");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
