"use strict";
// Publish only the HU visitor widget and its additive public-document loader.
const fs=require("fs"),path=require("path"),crypto=require("crypto"),assert=require("assert/strict"),{Readable}=require("stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const version="hu-helper-native-hu-quiet-20261104";
const greetingOnly=process.argv.includes("--greeting-only");
const local="artifacts/szakmester/public",root="/szakmester.hu/public_html",out="generated-artifacts/ibox/"+version;
async function main(){
 fs.mkdirSync(out,{recursive:true});const c=await connect(),receipt=[];
 async function put(name,after){
  const before=await read(c,root+"/"+name);
  if(before?.equals(after))return;
  if(before){const dest=out+"/before/"+name;fs.mkdirSync(path.dirname(dest),{recursive:true});if(!fs.existsSync(dest))fs.writeFileSync(dest,before);}
  const stage=root+"/"+name+".ibox-"+crypto.randomBytes(8).toString("hex")+".bak";
  try {
   await c.uploadFrom(Readable.from([after]),stage);assert.equal(sha(await read(c,stage)),sha(after));
   const current=await read(c,root+"/"+name);
   assert.equal(current?sha(current):null,before?sha(before):null,"Concurrent change: "+name);
   await c.rename(stage,root+"/"+name);assert.equal(sha(await read(c,root+"/"+name)),sha(after));
   receipt.push({file:name,before:before?sha(before):null,after:sha(after)});
  }finally{await c.remove(stage,true).catch(()=>{});}
 }
 try {
  const drawings=fs.readdirSync(local+"/media/ibox")
   .filter(n=>/^szakmester-magyarorszag-(?:illes-anna|max-lea)-(?:piheno|beszel|figyel)-arcok[.]webp$/.test(n))
   .map(n=>"media/ibox/"+n);
  assert.equal(drawings.length,6,"Both complete character gesture sets are required");
  drawings.push("media/ibox/szakmester-magyarorszag-ai-fenygyuru.webp");
  const sounds=fs.readdirSync(local+"/media/ibox")
   .filter(n=>/^szakmester-magyarorszag-(?:mai|regi)-[a-z-]+[.]mp3$/.test(n)).map(n=>"media/ibox/"+n);
  assert.equal(sounds.length,26,"Both complete style-specific sound sets and retained traditional sounds are required");
   const greetings=fs.readdirSync(local+"/media/ibox").filter(n=>/^szakmester-magyarorszag-koszones-(?:reggel|napelo|nap|este)[.]mp3$/.test(n));
   assert.equal(greetings.length,4,"Every daypart must have a complete gentle greeting");
   sounds.push(...greetings.map(n=>"media/ibox/"+n));
  const socialFiles=["data/ibox-places.json.gz","data/ibox-namedays.json","data/ibox-social-data-LICENSE.txt",
     "php/ibox-hu-data.php","php/ibox-weather-lib.php","php/ibox-weather.php","js/hu-ibox-greeting.js","js/hu-ibox-viewport.js","js/hu-ibox-sounds.js","js/hu-ibox-social.js"];
  for(const name of socialFiles.filter(n=>!greetingOnly&&n.endsWith(".php")))
    require("child_process").execFileSync("php",["-l",local+"/"+name]);
  await c.ensureDir(root+"/media/ibox");
  const assets=greetingOnly
   ? [...greetings.map(n=>"media/ibox/"+n),"js/hu-ibox-greeting.js","js/hu-ibox-sounds.js","js/hu-ibox-social.js","js/hu-ibox.js"]
   : [...sounds,...socialFiles,...drawings,"css/hu-ibox.css","js/hu-ibox.js"];
  for(const name of assets)await put(name,fs.readFileSync(local+"/"+name));
  const before=await read(c,root+"/php/hu-document-contract.php");assert(before);
  let code=before.toString();
  if(!code.includes("data-hu-ibox-loader")){
   const marker="    return preg_replace_callback('~(\\b(?:href|src|action)";
    const block=`    if (!str_contains($html, 'data-hu-ibox-loader')) {\n        $html = str_ireplace('</body>', '<script defer data-hu-ibox-loader src="/js/hu-ibox.js?v=12"></script></body>', $html);\n    }\n`;
   assert.equal(code.split(marker).length,2,"Unknown public wrapper");
   code=code.replace(marker,block+marker);
  }
   code=code.replace(/(data-hu-ibox-loader src="\/js\/hu-ibox\.js\?v=)[^"]+/g,(_,prefix)=>prefix+version);
   assert(code.includes('data-hu-ibox-loader src="/js/hu-ibox.js?v='+version+'"'),"Widget version not updated");
  const candidate=out+"/checked-wrapper.php";fs.writeFileSync(candidate,code);
  require("child_process").execFileSync("php",["-l",candidate]);
  await put("php/hu-document-contract.php",Buffer.from(code));
  for(const p of ["/","/tippek-trukkok","/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"]){
   const r=await fetch("https://www.szakmester.hu"+p),html=await r.text();
    assert.equal(r.status,200);assert.equal((html.match(/data-hu-ibox-loader/g)||[]).length,1);
    assert(html.includes('/js/hu-ibox.js?v='+version),"Stale widget loader: "+p);
   assert(!html.includes('id="admin-panel"'));console.log("Live loader verified",p);
  }
   for(const name of assets.filter(n=>!n.endsWith(".php"))){
   const r=await fetch("https://www.szakmester.hu/"+name);assert.equal(r.status,200);
   assert(Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(local+"/"+name)));
  }
  fs.writeFileSync(out+"/release.json",JSON.stringify({at:new Date().toISOString(),files:receipt,scope:"HU public widget only; no editorial/account/admin data modified"},null,2));
 }finally{c.close();}
}
main().catch(e=>{console.error("I-Box release:",e.message);process.exitCode=1;});
