"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/ibox/footer-address";
async function main(){
 const response=await fetch("https://www.szakmester.hu/api/content.php",{cache:"no-store"});
 assert(response.ok);const canonical=(await response.json()).address;
 assert(typeof canonical==="string"&&canonical.trim()&&!canonical.includes("1111 Budapest"));
 const c=await connect();fs.mkdirSync(out,{recursive:true});
 const receipt=[];
 async function put(name,next,baseline){
  const before=baseline===undefined?await read(c,root+"/"+name):baseline;
  if(before?.equals(next))return;
  if(before){const p=out+"/"+name;fs.mkdirSync(require("node:path").dirname(p),{recursive:true});fs.writeFileSync(p,before);}
  const stage=root+"/"+name+".postal-stage";
  try{
   assert.equal(sha((await read(c,root+"/"+name))||Buffer.alloc(0)),sha(before||Buffer.alloc(0)),"Concurrent change: "+name);
   await c.uploadFrom(Readable.from([next]),stage);assert.equal(sha(await read(c,stage)),sha(next));
   await c.rename(stage,root+"/"+name);assert.equal(sha(await read(c,root+"/"+name)),sha(next));
   receipt.push(name);
  }finally{await c.remove(stage,true).catch(()=>{});}
 }
 try{
  const settingsBefore=await read(c,root+"/data/site-settings.json");
  const settings=JSON.parse(settingsBefore);settings.address=canonical.trim();
  await put("php/hu-public-postal-address.php",fs.readFileSync(local+"/php/hu-public-postal-address.php"));
  await put("js/hu-contact-address.js",fs.readFileSync(local+"/js/hu-contact-address.js"));
  await put("data/site-settings.json",Buffer.from(JSON.stringify(settings,null,2)+"\n"),settingsBefore);
  for(const name of ["php/market-site-shell.php","php/hu-document-contract.php"]){
   const before=await read(c,root+"/"+name);assert(before);let code=before.toString();
   if(name.endsWith("market-site-shell.php")&&!code.includes("huFooterPostalAddress")){
    const marker="            echo $markup;";assert.equal(code.split(marker).length,2);
    code=code.replace(marker,"            if ($name === 'footer') {\n                require_once __DIR__.'/hu-public-postal-address.php';\n                $markup = huFooterPostalAddress($markup);\n            }\n"+marker);
   }
   if(name.endsWith("hu-document-contract.php")&&!code.includes("data-hu-postal-loader")){
    const marker="    if (!str_contains($html, 'data-hu-ibox-loader')) {";assert.equal(code.split(marker).length,2);
    code=code.replace(marker,"    if (!str_contains($html, 'data-hu-postal-loader')) {\n        $html = str_ireplace('</body>', '<script defer data-hu-postal-loader src=\"/js/hu-contact-address.js?v=2\"></script></body>', $html);\n    }\n"+marker);
   }
   const candidate=out+"/lint.php";fs.writeFileSync(candidate,code);require("node:child_process").execFileSync("php",["-l",candidate]);
   await put(name,Buffer.from(code),before);
  }
  const current=await fetch("https://www.szakmester.hu/api/content.php").then(r=>r.json());
  assert.equal(current.address,canonical,"Owner address changed during publication");
  const publicSettings=await fetch("https://www.szakmester.hu/data/site-settings.json").then(r=>r.json());
  assert.equal(publicSettings.address,canonical);
  // All non-address public settings remain byte-value equivalent.
  const original=JSON.parse(settingsBefore);delete original.address;delete publicSettings.address;
  assert.deepEqual(publicSettings,original);
  const home=await fetch("https://www.szakmester.hu/").then(r=>r.text());
  assert.equal((home.match(/data-hu-postal-loader/g)||[]).length,1);
  const shop=await fetch("https://www.szakmester.hu/premium-shop/index.php").then(r=>r.text());
  assert(!shop.includes("1111 Budapest, Szakmester utca 1."));
  assert(shop.includes(canonical));
  fs.writeFileSync(out+"/receipt.json",JSON.stringify({files:receipt,checks:"Canonical address matched; non-address settings preserved; admin data not modified"},null,2));
  console.log("Published and verified postal address sources:",receipt.join(", "));
 }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
