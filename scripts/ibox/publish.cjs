"use strict";
// Publish only the HU visitor widget and its additive public-document loader.
const fs=require("fs"),path=require("path"),crypto=require("crypto"),assert=require("assert/strict"),{Readable}=require("stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const local="artifacts/szakmester/public",root="/szakmester.hu/public_html",out="generated-artifacts/ibox";
async function main(){
 fs.mkdirSync(out,{recursive:true});const c=await connect(),receipt=[];
 async function put(name,after){
  const before=await read(c,root+"/"+name);
  if(before?.equals(after))return;
  if(before){const dest=out+"/before/"+name;fs.mkdirSync(path.dirname(dest),{recursive:true});if(!fs.existsSync(dest))fs.writeFileSync(dest,before);}
  const stage=root+"/"+name+".ibox-"+crypto.randomBytes(8).toString("hex")+".php";
  try {
   await c.uploadFrom(Readable.from([after]),stage);assert.equal(sha(await read(c,stage)),sha(after));
   const current=await read(c,root+"/"+name);
   assert.equal(current?sha(current):null,before?sha(before):null,"Concurrent change: "+name);
   await c.rename(stage,root+"/"+name);assert.equal(sha(await read(c,root+"/"+name)),sha(after));
   receipt.push({file:name,before:before?sha(before):null,after:sha(after)});
  }finally{await c.remove(stage,true).catch(()=>{});}
 }
 try {
  const drawings=["media/ibox/illes-batyja-szakmester-segito.svg","media/ibox/anna-nene-szakmester-segito.svg"];
  await c.ensureDir(root+"/media/ibox");
  for(const name of drawings)await put(name,fs.readFileSync(local+"/"+name));
  await put("css/hu-ibox.css",fs.readFileSync(local+"/css/hu-ibox.css"));
  await put("js/hu-ibox.js",fs.readFileSync(local+"/js/hu-ibox.js"));
  const before=await read(c,root+"/php/hu-document-contract.php");assert(before);
  let code=before.toString();
  if(!code.includes("data-hu-ibox-loader")){
   const marker="    return preg_replace_callback('~(\\b(?:href|src|action)";
   const block=`    if (!str_contains($html, 'data-hu-ibox-loader')) {\n        $html = str_ireplace('</body>', '<script defer data-hu-ibox-loader src="/js/hu-ibox.js?v=4"></script></body>', $html);\n    }\n`;
   assert.equal(code.split(marker).length,2,"Unknown public wrapper");
   code=code.replace(marker,block+marker);
  }
  code=code.replace(/(data-hu-ibox-loader src="\/js\/hu-ibox\.js\?v=)\d+/g,(_,prefix)=>prefix+"4");
  assert(code.includes('data-hu-ibox-loader src="/js/hu-ibox.js?v=4"'),"Widget version not updated");
  const candidate=out+"/checked-wrapper.php";fs.writeFileSync(candidate,code);
  require("child_process").execFileSync("php",["-l",candidate]);
  await put("php/hu-document-contract.php",Buffer.from(code));
  for(const p of ["/","/tippek-trukkok","/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"]){
   const r=await fetch("https://www.szakmester.hu"+p),html=await r.text();
   assert.equal(r.status,200);assert.equal((html.match(/data-hu-ibox-loader/g)||[]).length,1);
   assert(!html.includes('id="admin-panel"'));console.log("Live loader verified",p);
  }
  for(const name of ["css/hu-ibox.css","js/hu-ibox.js",...drawings]){
   const r=await fetch("https://www.szakmester.hu/"+name);assert.equal(r.status,200);
   assert(Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(local+"/"+name)));
  }
  fs.writeFileSync(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU public widget only; no editorial/account/admin data modified"},null,2));
 }finally{c.close();}
}
main().catch(e=>{console.error("I-Box release:",e.message);process.exitCode=1;});
