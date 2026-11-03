"use strict";
// Add only the HU helper modules and four exact menu/controller hooks to the current live admin.
const fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/ibox/ai-release";
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const c=await connect(),receipt=[];
 async function put(name,bytes){
  const before=await read(c,root+"/"+name);if(before?.equals(bytes))return;
  if(before){const dest=out+"/before/"+name;fs.mkdirSync(path.dirname(dest),{recursive:true});if(!fs.existsSync(dest))fs.writeFileSync(dest,before);}
  const stage=root+"/"+name+".ibox-"+crypto.randomBytes(8).toString("hex")+".php";
  try{
   await c.uploadFrom(Readable.from([bytes]),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
   assert.equal(sha((await read(c,root+"/"+name))||Buffer.alloc(0)),sha(before||Buffer.alloc(0)),"Concurrent update: "+name);
   await c.rename(stage,root+"/"+name);assert.equal(sha(await read(c,root+"/"+name)),sha(bytes));receipt.push({file:name,sha:sha(bytes)});
  }finally{await c.remove(stage,true).catch(()=>{});}
 }
 try{
  await c.ensureDir(root+"/admin-data/ibox-private");
  const deny=Buffer.from("Require all denied\n"),old=await read(c,root+"/admin-data/ibox-private/.htaccess");
  assert(!old||old.equals(deny),"Unknown private directory rules; do not overwrite.");
  await put("admin-data/ibox-private/.htaccess",deny);
  const protectedResult=await fetch("https://www.szakmester.hu/admin-data/ibox-private/provider.json");
  assert.equal(protectedResult.status,403,"AI private directory must deny HTTP before any secret is provisioned");
  for(const name of ["php/ibox-store.php","php/ibox-seed.json","php/ibox-knowledge.php","php/ibox-chat.php","admin/ai-controller.php","admin/ai-panel.php"]){
   if(name.endsWith(".php"))execFileSync("php",["-l",local+"/"+name]);
   await put(name,fs.readFileSync(local+"/"+name));
  }
  const original=await read(c,root+"/admin/index.php");assert(original);
  let code=original.toString();
  const patches=[
   ["    'ai' => 'admin_only',","$tabPerms = [","$tabPerms = [\n    'ai' => 'admin_only',"],
   ["if ($tab === 'ai' && isAdmin()) require __DIR__.'/ai-controller.php';","if ($tab === 'owner-overview') {","if ($tab === 'ai' && isAdmin()) require __DIR__.'/ai-controller.php';\nif ($tab === 'owner-overview') {"],
   ['href="?tab=ai"','    <div class="nav-sep">Adminisztráció</div>','    <div class="nav-sep">Adminisztráció</div>\n    <a href="?tab=ai" class="<?= $tab===\'ai\'?\'active\':\'\' ?>">AI</a>'],
   ["require __DIR__.'/ai-panel.php';","if ($tab === 'brand-logos' && canDo('brand-logos'))","if ($tab === 'ai' && isAdmin()) { require __DIR__.'/ai-panel.php'; }\nif ($tab === 'brand-logos' && canDo('brand-logos'))"]
  ];
  for(const [marker,anchor,replacement] of patches)if(!code.includes(marker)){
   assert.equal(code.split(anchor).length,2,"Live admin anchor is ambiguous: "+anchor);code=code.replace(anchor,replacement);
  }
  const candidate=out+"/checked-admin.php";fs.writeFileSync(candidate,code);execFileSync("php",["-l",candidate]);
  await put("admin/index.php",Buffer.from(code));
  const response=await fetch("https://www.szakmester.hu/php/ibox-knowledge.php");
  assert.equal(response.status,200);const data=await response.json();assert(Array.isArray(data.rules));assert(!JSON.stringify(data).includes('"key":'));
  assert.equal((await fetch("https://www.szakmester.hu/admin/ai-controller.php")).status,403);
  fs.writeFileSync(out+"/receipt.json",JSON.stringify({at:new Date().toISOString(),files:receipt,rules:data.rules.length},null,2));
  console.log("HU AI modules/menu published; public rules:",data.rules.length,"external AI active:",data.aiEnabled);
 }finally{c.close();}
}
main().catch(e=>{console.error("HU AI release:",e.message);process.exitCode=1;});
