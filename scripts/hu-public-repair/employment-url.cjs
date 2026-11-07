"use strict";
// Exact HU public route-token migration; account, category and listing stores excluded.
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),ftp=require("../node_modules/basic-ftp");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const OLD="munkat-keresok",NEW="allasborze-allashirdetesek-allas-kereses";
const local="artifacts/szakmester",out="generated-artifacts/hu-employment-url",root="/szakmester.hu/public_html/";
const replace=s=>s.split(OLD).join(NEW);
async function files(dir){const found=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())found.push(...await files(p));else if(/\.(?:js|jsx|ts|tsx|php|json|html|xml|txt)$/.test(e.name))found.push(p);}return found;}
async function save(p,bytes){await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,bytes);}
async function session(){const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;return c;}
async function http(name){const r=await fetch("https://www.szakmester.hu/"+name+"?employment-url="+Date.now(),{signal:AbortSignal.timeout(30000)});assert.equal(r.status,200,"HTTP asset "+name);return Buffer.from(await r.arrayBuffer());}
async function remote(name){
 if(name.startsWith("assets/"))return http(name);
 const c=await session();try{return await read(c,root+name);}finally{c.close();}
}
function tweak(name,text){
 let next=replace(text);
 if(name.endsWith("php/hu-route-integrity.php"))next=next.replace("'/"+NEW+"',","'/"+NEW+"', '/"+OLD+"',");
 if(name.endsWith("js/hu-approved-copy.js")){
  const marker='  const script=document.currentScript;';
  assert(next.includes(marker));
  next=next.replace(marker,`  function normalizeEmploymentHash(){\n    if(!/^#\\/${OLD}(?:[/?]|$)/.test(location.hash))return;\n    const url=new URL(location.href);url.hash=url.hash.replace(/^#\\/${OLD}/,"#/${NEW}");\n    history.replaceState(history.state,"",url.href);window.dispatchEvent(new Event("hashchange"));\n  }\n  normalizeEmploymentHash();window.addEventListener("hashchange",normalizeEmploymentHash);\n`+marker);
 }
 if(name.endsWith("php/hu-approved-copy.php")){
  next=next.replace("function huApprovedCopySelect(array $config, string $uri): ?array {",`function huApprovedCopySelect(array $config, string $uri): ?array {\n    $uri=str_replace('/${OLD}','/${NEW}',$uri);`);
  const marker="    $json=json_encode($config,";
  assert(next.includes(marker));
  next=next.replace(marker,`    $config=json_decode(str_replace('/${OLD}','/${NEW}',json_encode($config,JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)),true,64,JSON_THROW_ON_ERROR);\n`+marker);
  next=next.replace("    return str_ireplace('</head>',$tags.'</head>',$html);",
    `    $html=str_replace('/${OLD}','/${NEW}',$html);\n    $html=preg_replace_callback('~(src=[\"\\\\\\'][^\"\\\\\\']+/js/[^\"\\\\\\']+\\\\.js)(?:\\\\?[^\"\\\\\\']*)?([\"\\\\\\'])~i',static fn($m)=>$m[1].'?employment-url=20261107'.$m[2],$html);\n    return str_ireplace('</head>',$tags.'</head>',$html);`);
 }
 if(name.endsWith("index.html"))next=next.replace(/(\/assets\/index[^"']+\.js)(?:\?[^"']*)?(["'])/g,"$1?employment-url=20261107$2");
 if(name===".htaccess"||name.endsWith("/.htaccess")){
  const marker="# END HU ADVERTISING NAME";assert(next.includes(marker));
  next=next.replace(marker,marker+`\n# BEGIN HU EMPLOYMENT URL\nRewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$\nRewriteRule ^${OLD}(?:[.]html?|/(?:index[.]html?)?)?/?$ https://www.szakmester.hu/${NEW} [R=301,L,NE]\n# END HU EMPLOYMENT URL`);
 }
 return next;
}
async function prepare(){
 const names=(await files(local+"/public")).filter(p=>!p.includes("/admin-data/")&&!p.includes("/platform-heart/")&&!p.endsWith("/data/section-review.json"));
 const selected=[];
 for(const p of names){const text=await fs.readFile(p,"utf8");if(text.includes(OLD))selected.push(p.slice((local+"/public/").length));}
 selected.push(".htaccess","php/hu-approved-copy.php");
 const html=await remote("index.html"),bundle=html.toString().match(/(?:src|href)=["']\/(assets\/index[^"']+\.js)(?:\?[^"']*)?["']/)?.[1];
 assert(bundle);selected.push(bundle);
 const unique=[...new Set(selected)],plans=[];
 for(let i=0;i<unique.length;i+=4)await Promise.all(unique.slice(i,i+4).map(async name=>{
  let before;
  try{before=name==="index.html"?html:await remote(name);}catch(e){if(e.code===550||String(e.message).includes("HTTP asset")){console.log("Not served; unchanged:",name);return;}throw e;}
  if(!before)return;
  const next=Buffer.from(tweak(name,before.toString()));if(before.equals(next))return;
  await save(out+"/baseline/"+name,before);await save(out+"/candidate/"+name,next);
  plans.push({name,before:sha(before),after:sha(next)});
 }));
 plans.sort((a,b)=>{const rank=n=>n===".htaccess"?3:n==="index.html"?2:n==="index.php"?1:0;return rank(a.name)-rank(b.name)||a.name.localeCompare(b.name);});
 await save(out+"/manifest.json",JSON.stringify(plans,null,2));
 console.log("Prepared:",plans.length);
}
async function publish(){
 const plans=JSON.parse(await fs.readFile(out+"/manifest.json")),stamp=new Date().toISOString().replace(/\D/g,"");
 let receipt;try{receipt=JSON.parse(await fs.readFile(out+"/release.json"));}catch{receipt={backup:"/szakmester.hu/private-data/employment-url-backups/"+stamp,files:[]};}
 for(const p of plans){
  if(receipt.files.some(r=>r.name===p.name))continue;
  const before=await fs.readFile(out+"/baseline/"+p.name),next=await fs.readFile(out+"/candidate/"+p.name);
  const current=await remote(p.name);
  if(sha(current)!==p.after){
   assert.equal(sha(current),p.before,"Concurrent change: "+p.name);
   const c=await session(),suffix=p.name.startsWith("assets/")?".employment-url-stage.js":".employment-url-stage",stage=root+p.name+suffix;
   try{
    await c.ensureDir(receipt.backup);
    // Split large private backups to keep FTP readbacks bounded.
    for(let i=0;i<before.length;i+=48*1024){const chunk=before.subarray(i,i+48*1024),saved=receipt.backup+"/"+p.name.replaceAll("/","_")+".part-"+String(i/49152).padStart(3,"0");await c.uploadFrom(Readable.from(chunk),saved);assert.equal(sha(await read(c,saved)),sha(chunk));}
    await c.uploadFrom(Readable.from(next),stage);
    if(p.name.startsWith("assets/"))assert.equal(sha(await http(p.name+suffix)),p.after,"Staged public asset hash");
    else assert.equal(sha(await read(c,stage)),p.after);
    assert.equal(sha(await remote(p.name)),p.before);
    await c.rename(stage,root+p.name);
    assert.equal(sha(await remote(p.name)),p.after);
   }finally{await c.remove(stage).catch(()=>{});c.close();}
  }
  receipt.files.push(p);await save(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified:",p.name);
 }
}
async function localCandidates(){
 const rows=[];
 for(const name of [...await files(local+"/src"),...await files(local+"/public"),local+"/public/.htaccess"]){
  if(name.includes("/admin-data/")||name.includes("/platform-heart/")||name.endsWith("/data/section-review.json"))continue;
  const text=await fs.readFile(name,"utf8");if(!text.includes(OLD))continue;
  const candidate=out+"/local-source/"+name;
  await save(candidate,tweak(name,text));rows.push({path:name,candidate});
 }
 await save(out+"/local-files.json",JSON.stringify(rows));
 console.log("Prepared",rows.length,"local source candidates.");
}
async function refreshUncommitted(){
 const plans=JSON.parse(await fs.readFile(out+"/manifest.json")),done=JSON.parse(await fs.readFile(out+"/release.json")).files;
 for(const p of plans){
  if(done.some(x=>x.name===p.name)||p.name.startsWith("assets/"))continue;
  const current=await remote(p.name);
  if(sha(current)===p.after)continue;
  if(sha(current)===p.before)continue;
  const next=Buffer.from(tweak(p.name,current.toString()));
  await save(out+"/baseline/"+p.name,current);await save(out+"/candidate/"+p.name,next);
  p.before=sha(current);p.after=sha(next);
  console.log("Source-byte baseline reconciled:",p.name);
 }
 await save(out+"/manifest.json",JSON.stringify(plans,null,2));
}
module.exports={OLD,NEW,replace,tweak,files};
if(require.main===module)(process.argv.includes("--live")?publish():process.argv.includes("--refresh-source")?refreshUncommitted():process.argv.includes("--local-candidates")?localCandidates():prepare()).catch(e=>{console.error(e.name,e.code||"",e.message);process.exitCode=1;});
