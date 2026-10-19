"use strict";
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html";
const files=[
 ["artifacts/szakmester/public/php/insurance-routing.php","php/insurance-routing.php"],
 ["scripts/adriagroup/module/insurance-admin.php","services/adriagroup/module/insurance-admin.php"],
 ["scripts/adriagroup/module/file-controller.php","services/adriagroup/module/file-controller.php"],
 ["scripts/adriagroup/module/ui.php","services/adriagroup/module/ui.php"],
 ["scripts/adriagroup/overview-ui/panel.php","services/adriagroup/overview-ui/panel.php"],
 ["artifacts/szakmester/public/php/submit.php","php/submit.php"],
];
function once(text,from,to){if(text.split(from).length!==2)throw Error("Live anchor changed");return text.replace(from,to);}
async function main(){
 const client=await connect(),backup=await fs.mkdtemp("/tmp/hu-insurance-release-"),plans=[],temporary=[];
 await fs.chmod(backup,0o700);
 try{
  for(const[local,remote]of files){
   const before=await read(client,root+"/"+remote);let data=await fs.readFile(local);
   if(before&&!before.equals(data)){
    const base=execFileSync("git",["show","HEAD:"+local],{maxBuffer:2000000,stdio:["ignore","pipe","ignore"]});
    if(!before.equals(base)){
     if(remote.endsWith("/ui.php")){
      const links=before.toString().match(/<a\b[^>]*href="adriagroup-nexus\.php\?view=owner-overview"[^>]*>[^<]*<\/a>/g);
      if(links?.length!==1)throw Error("Live owner-overview navigation changed");
      const anchor=links[0];
      const line=data.toString().split("\n").find(s=>s.includes('href="adriagroup-nexus.php?view=insurance"'));
      data=Buffer.from(once(before.toString(),anchor,anchor+"\n"+line));
     }else if(remote==="php/submit.php"){
      const previous=base.toString(),next=data.toString(),start="$insuranceEmail  =",end="if ($type === 'insurance' && !filter_var";
      const a=previous.indexOf(start),b=previous.indexOf(end,a),c=next.indexOf("$insuranceEmail = '';"),d=next.indexOf(end,c);
      if(a<0||b<a||c<0||d<c)throw Error("Recipient anchors changed");
      data=Buffer.from(once(before.toString(),previous.slice(a,b),next.slice(c,d)));
     }else throw Error("Concurrent live change: "+remote);
    }
   }
   const name=remote.replaceAll("/","_"),stage=backup+"/"+name;
   await fs.writeFile(stage,data,{mode:0o600});if(before)await fs.writeFile(stage+".before",before,{mode:0o600});
   execFileSync("php",["-l",stage],{stdio:"pipe"});plans.push({remote,before,data});
  }
  console.log("Prepared six HU-only files; live customizations preserved. Private backup: "+backup);
  if(!process.argv.includes("--activate"))return;
  for(const p of plans){
   if(p.before?.equals(p.data))continue;
   const current=await read(client,root+"/"+p.remote);
   if((current===null)!==(p.before===null)||(current&&!current.equals(p.before)))throw Error("Concurrent change: "+p.remote);
   const temp=root+"/"+p.remote+".insurance-stage-"+sha(p.data).slice(0,10);temporary.push(temp);
   await client.uploadFrom(Readable.from(p.data),temp);
   if(!(await read(client,temp))?.equals(p.data))throw Error("Stage mismatch");
   await client.rename(temp,root+"/"+p.remote);
   if(!(await read(client,root+"/"+p.remote))?.equals(p.data))throw Error("Readback mismatch");
   console.log("Verified live: "+p.remote);
  }
  console.log("Insurance owner editor active. No recipient, private settings, mail or other country changed by release.");
 }finally{for(const temp of temporary)await client.remove(temp,true).catch(()=>{});client.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
