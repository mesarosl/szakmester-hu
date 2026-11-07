"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const ftp=require("../node_modules/basic-ftp"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/",local="artifacts/szakmester/public/",out="generated-artifacts/hu-copy-seo";
function once(text,from,to){if(text.split(from).length!==2)throw Error("Ambiguous live patch: "+from.slice(0,55));return text.replace(from,to);}
async function main(){
 let c;const fresh=async()=>{c?.close();c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;};
 const get=async name=>{await fresh();return read(c,root+"public_html/"+name);};
 const updates=[];
 const newFiles=["data/approved-site-copy.json","css/hu-approved-copy.css","js/hu-approved-copy.js","php/hu-approved-copy.php"];
 const modules=["js/owner-requested-seo.js","js/international-seo-6f12ed2316e6.js","js/hu-public-repair.js","js/hu-public-repair.category-ebf93d095712.js","php/hu-document-contract.php"];
 try{
  await fs.mkdir(out+"/before",{recursive:true});
  for(const name of [...newFiles,...modules]){
   const before=await get(name);let after;
   if(newFiles.includes(name)){
    after=await fs.readFile(local+name);
    if(before&&!before.equals(after))throw Error("Unexpected existing approved-copy module");
   }else{
    if(!before)throw Error("Missing current live module "+name);
    let code=before.toString();
    if(name==="js/owner-requested-seo.js")code=once(code,"  function update(){","  function update(){\n    if(window.HuApprovedCopyHead?.())return;");
    else if(name==="js/international-seo-6f12ed2316e6.js")code=once(code,'pending=false;const c=context()', 'pending=false;if(window.HuApprovedCopyHead?.())return;const c=context()');
    else if(name.includes("hu-public-repair")){
     code=once(code,'if(heading&&heading.tagName!=="H1"){const mainHeading=document.createElement("h1");',
      'const headingTag=window.HuApprovedCopyHead?.()?.path?.startsWith("/szakmesterek_")?"H2":"H1";\n        if(heading&&heading.tagName!==headingTag){const mainHeading=document.createElement(headingTag.toLowerCase());');
     code=once(code,'const heading=text("h1", "Találatok a keresésre", "hu-public-results__title");',
      'const heading=text(window.HuApprovedCopyHead?.()?.path?.startsWith("/szakmesterek_")?"h2":"h1", "Találatok a keresésre", "hu-public-results__title");');
    }else{
     code=once(code,"function huDocumentContract(string $html): string\n{","function huDocumentContract(string $html): string\n{\n    require_once __DIR__.'/hu-approved-copy.php';");
     code=once(code,"    return preg_replace_callback('~(\\b(?:href|src|action)","    $html=huApprovedCopyDocument($html);\n    return preg_replace_callback('~(\\b(?:href|src|action)");
    }
    after=Buffer.from(code);
   }
   if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
   if(before)await fs.writeFile(out+"/before/"+name.replaceAll("/","--"),before,{mode:0o600});
   updates.push({name,before,after});
  }
  const backup=root+"private-data/approved-copy-backups/"+new Date().toISOString().replace(/[^0-9]/g,"")+"/";
  await c.ensureDir(backup);
  for(const item of updates)if(item.before){
   await fresh();const dest=backup+item.name.replaceAll("/","--");
   await c.uploadFrom(Readable.from(item.before),dest);
   await fresh();if(!(await read(c,dest))?.equals(item.before))throw Error("Private backup mismatch");
  }
  for(const item of updates){
   const target=root+"public_html/"+item.name,stage=target+".approved-stage";
   const current=await get(item.name);
   if(current?.equals(item.after))continue;
   if(item.before?!current?.equals(item.before):current!==null)throw Error("Concurrent live edit "+item.name);
   try{
    await c.uploadFrom(Readable.from(item.after),stage);
    await fresh();if(!(await read(c,stage))?.equals(item.after))throw Error("Staged bytes mismatch");
    await c.rename(stage,target);
    if(!(await get(item.name))?.equals(item.after))throw Error("Live bytes mismatch");
    console.log("Verified",item.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({backup,files:updates.map(u=>({name:u.name,before:u.before?sha(u.before):null,after:sha(u.after)})),scope:"HU approved copy only; no account, ad, category, database, registration, or admin data replaced"},null,2));
 }finally{c?.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
