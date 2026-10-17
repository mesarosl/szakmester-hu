"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{connect,read,sha}=require("../daily-tips/remote.cjs");
(async()=>{
 const ftp=await connect(),root="/szakmester.hu/public_html",plans=[];
 try{
  for(const name of ["php/master-suite.php","services/online-market/panel.php"]){
   const before=await read(ftp,root+"/"+name);if(!before)throw Error("Live file missing");
   let after;
   if(name==="php/master-suite.php"){
    const text=before.toString(),old="/^SHOP210_[0-9]{3}$/D";
    if(text.split(old).length!==2)throw Error("Unexpected filter baseline");
    after=Buffer.from(text.replace(old,"/^SHOP(?:210|425)_[0-9]{3}$/D"));
   }else{
    const source=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
    const text=before.toString(),first="$marketSqlStatus = null;",start=source.indexOf(first),end=source.indexOf("\n?>",start);
    const heading='  <h2><?= $marketEsc($marketTitle) ?></h2>';
    const blockStart=source.indexOf("  <?php if ($marketSqlStatus !== null): ?>");
    const blockEnd=source.indexOf("  <?php endif; ?>",blockStart)+"  <?php endif; ?>".length;
    if(start<0||end<0||blockStart<0||blockEnd<blockStart||!text.includes(heading)||text.includes(first))throw Error("Unexpected panel baseline");
    const marker="$marketCatalog = json_decode((string)file_get_contents(__DIR__.'/approved-reference.json'), true, 512, JSON_THROW_ON_ERROR);";
    if(!text.includes(marker))throw Error("Panel data marker missing");
    after=Buffer.from(text.replace(marker,marker+"\n"+source.slice(start,end)).replace(heading,heading+"\n"+source.slice(blockStart,blockEnd)));
   }
   const directory="generated-artifacts/market-sql/ui/"+name.slice(0,name.lastIndexOf("/"));await fs.mkdir(directory,{recursive:true});
   await fs.writeFile("generated-artifacts/market-sql/ui/"+name+".before",before);await fs.writeFile("generated-artifacts/market-sql/ui/"+name,after);
   require("node:child_process").execFileSync("php",["-l","generated-artifacts/market-sql/ui/"+name],{stdio:"ignore"});
   plans.push({name,before,after});
  }
  for(const p of plans)if(sha(await read(ftp,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent live change");
  for(const p of plans){
   const target=root+"/"+p.name,stage=target+".market-sql-stage";
   if(sha(await read(ftp,target))!==sha(p.before))throw Error("Concurrent live change");
   await ftp.uploadFrom(Readable.from(p.after),stage);if(sha(await read(ftp,stage))!==sha(p.after))throw Error("Stage mismatch");
   await ftp.rename(stage,target);if(sha(await read(ftp,target))!==sha(p.after))throw Error("Live mismatch");
   console.log("Verified primary SQL UI",p.name);
  }
  await fs.writeFile("generated-artifacts/market-sql/ui-release.json",JSON.stringify(plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.after)})),null,2));
 }finally{ftp.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
