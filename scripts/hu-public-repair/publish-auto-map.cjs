"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const hoursStatus=process.argv.includes("--hours-status");
const release=hoursStatus?"hours-status-20261118":"auto-map-20261118";
const root="/szakmester.hu/public_html/",out=hoursStatus?"generated-artifacts/ad-hours-status":"generated-artifacts/ad-auto-map";
const names=["js/hu-public-repair.js","js/hu-public-repair.category-ebf93d095712.js","hirdetes.php"];
function block(source){
 const start=source.indexOf("    const mapQuery = google.consent"),end=source.indexOf("    content.append(details,googleSection);",start);
 assert(start>0&&end>start);return source.slice(start,end);
}
function statusBlocks(source){
 const pairs=[["      const refresh=()=>{","      refresh();const timer="],["  const registerCardStatus = ","  setInterval(() => {"]];
 return pairs.map(([a,b])=>{const start=source.indexOf(a),end=source.indexOf(b,start);assert(start>=0&&end>start);return source.slice(start,end);});
}
(async()=>{
 const client=await connect(),plans=[];
 try{
  for(const name of names){
   const before=await read(client,root+name);assert(before,"Missing live file");
   let old,next;
   let current=before.toString();
   if(name.endsWith(".js")){
    const baseline=(await fs.readFile((hoursStatus?"generated-artifacts/ad-auto-map":"generated-artifacts/ad-office-hours")+"/after/"+name)).toString();
    const local=(await fs.readFile("artifacts/szakmester/public/"+name)).toString();
    const olds=hoursStatus?statusBlocks(baseline):[block(baseline)],nexts=hoursStatus?statusBlocks(local):[block(local)];
    for(let i=0;i<olds.length;i++){
     assert(current.includes(nexts[i])||current.split(olds[i]).length===2,"Live patch boundary changed: "+name);
     if(!current.includes(nexts[i]))current=current.replace(olds[i],nexts[i]);
    }
   }else{
    old=`src="/js/hu-public-repair.js?v=${hoursStatus?"auto-map-20261118":"office-hours-20261118"}"`;
    next=`src="/js/hu-public-repair.js?v=${release}"`;
    assert(current.includes(next)||current.split(old).length===2,"Live entry version changed");
    if(!current.includes(next))current=current.replace(old,next);
   }
   const after=Buffer.from(current);
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   else execFileSync(process.execPath,["--check"],{input:after});
   for(const [dir,bytes]of [["before",before],["after",after]]){
    const file=out+"/"+dir+"/"+name;await fs.mkdir(path.dirname(file),{recursive:true});
    if(dir!=="before"||!await fs.stat(file).catch(()=>null))await fs.writeFile(file,bytes);
   }
   plans.push({name,before,after,target:root+name,stage:root+name+".auto-map-stage"+path.extname(name)});
  }
  for(const p of plans){
   if(p.before.equals(p.after))continue;
   assert.equal(await read(client,p.stage),null);
   try{
    await client.uploadFrom(Readable.from(p.after),p.stage);assert((await read(client,p.stage))?.equals(p.after));
    assert((await read(client,p.target))?.equals(p.before),"Concurrent live change");
    await client.rename(p.stage,p.target);assert((await read(client,p.target))?.equals(p.after));
   }finally{await client.remove(p.stage).catch(()=>{});}
  }
 }finally{client.close();}
 for(const p of plans.filter(p=>p.name.endsWith(".js"))){
  let verified=false;
  for(let i=0;i<3;i++){
   const r=await fetch("https://www.szakmester.hu/"+p.name+"?v="+release);
   verified=r.ok&&sha(Buffer.from(await r.arrayBuffer()))===sha(p.after);
   if(verified)break;await new Promise(resolve=>setTimeout(resolve,1500));
  }
  assert(verified,"Live HTTP asset mismatch: "+p.name);
 }
 const r=await fetch("https://www.szakmester.hu/hirdetes/szakmester-hu-autobonto-budapest-3146635280/");
 assert(r.ok);const html=await r.text();
 const main=plans.find(p=>p.name==="js/hu-public-repair.js");
 assert(html.includes("hu-public-repair.js?v="+sha(main.after).slice(0,16))||html.includes("hu-public-repair.js?v="+release),"Fresh entry script version");
 await fs.writeFile(out+"/receipt.json",JSON.stringify({scope:hoursStatus?"Split-session status and card labels only; working times unchanged":"Automatic own sample map only; other advertisements retain existing click-to-load",files:plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)}))},null,2));
 console.log("PASS scoped live release, stage cleanup, HTTP byte hashes and fresh shared-ad script version");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
