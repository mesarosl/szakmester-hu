"use strict";
// Update only the existing HU homepage gallery and its cache references.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-square-tips";
function bounds(text){
 const marker="/* HU homepage daily-tips gallery enhancement.",start=text.indexOf(marker);
 if(start<0||text.indexOf(marker,start+1)>=0)throw Error("Unknown gallery boundary");
 const end=text.indexOf("\n})();",start);if(end<0)throw Error("Unknown gallery end");
 return [start,end+6];
}
async function main(){
 const state=await fetch("https://www.szakmester.hu/php/platform-heart.php").then(r=>r.json());
 if(state.state!=="awaiting-approval")throw Error("Active owner reference: use existing approval flow");
 const beforeModule=(await fs.readFile(out+"/home-tips-before.js","utf8")).trimEnd();
 const afterModule=(await fs.readFile(__dirname+"/home-tips.js","utf8")).trimEnd(),version=sha(Buffer.from(afterModule)).slice(0,12);
 const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const original=await read(c,root+"js/section-review.js");if(!original)throw Error("Missing runtime");
  const text=original.toString(),[start,end]=bounds(text);
  if(text.slice(start,end).trimEnd()!==beforeModule)throw Error("Live gallery differs from reviewed original");
  const after=Buffer.from(text.slice(0,start)+afterModule+text.slice(end));execFileSync(process.execPath,["--check"],{input:after});
  const updates=[{name:"js/section-review.js",before:original,after}];
  const refresh=text=>text.replace(/(section-review\.js)\?v=[a-zA-Z0-9_-]+/g,"$1?v="+version);
  for(const name of ["index.html","index.static.html","php/live-catalog-bootstrap.php","php/platform-ad-page-shell.php","php/master-suite-market-view.php","php/daily-tips-store.php"]){
   const before=await read(c,root+name);if(!before)continue;
   const after=Buffer.from(refresh(before.toString()));if(!before.equals(after))updates.push({name,before,after});
  }
  for(const u of updates){
   const backup=out+"/before/"+u.name;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,u.before);
   if(u.name.endsWith(".php"))execFileSync("php",["-l"],{input:u.after});
   if(!(await read(c,root+u.name))?.equals(u.before))throw Error("Concurrent modification: "+u.name);
   const stage=root+u.name+".square-tips-stage";
   try{
    await c.uploadFrom(Readable.from(u.after),stage);
    if(!(await read(c,stage))?.equals(u.after))throw Error("Stage mismatch");
    if(!(await read(c,root+u.name))?.equals(u.before))throw Error("Concurrent promotion");
    await c.rename(stage,root+u.name);
    if(!(await read(c,root+u.name))?.equals(u.after))throw Error("Live readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified",u.name);
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({version,files:updates.map(u=>({name:u.name,before:sha(u.before),after:sha(u.after)}))},null,2));
  console.log("Gallery version",version);
 }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
