// Narrow Loopia release: code only, no accounts, approved data, taxonomy or unrelated build.
const fs=require("node:fs/promises"),crypto=require("node:crypto"),{Readable}=require("node:stream"),cp=require("node:child_process");
const ftp=require("../node_modules/basic-ftp"),{connect,download}=require("../src/official-country-mirror.cjs");
const sites=["szakmester.hu","fachmeister.eu","mojmajstor.eu","masterbun.ro","dobrymistrz.pl","werkbijons.eu"];
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const marker="/* Approved public member parity loader */";
const revision="20261013-members-4";
const loader=marker+`
(()=>{if(window.__publicMemberParityLoader)return;window.__publicMemberParityLoader=true;
const current=document.currentScript;if(!current)return;const root=new URL("../",current.src);
const link=document.createElement("link");link.rel="stylesheet";link.href=new URL("css/public-member-parity.css?v=${revision}",root);link.dataset.publicMemberParityCss="";document.head.append(link);
const script=document.createElement("script");script.src=new URL("js/public-member-parity.js?v=${revision}",root);script.defer=true;document.head.append(script);
if(location.hostname.replace(/^www\\./,"")==="szakmester.hu"&&!document.querySelector('script[src*="worker-search-live-v1.js"]')){const worker=document.createElement("script");worker.src=new URL("js/worker-search-live-v1.js?v=${revision}",root);worker.defer=true;document.head.append(worker);}
})();`;
async function maybe(client,path){try{return await download(client,path);}catch(e){if(e.code===550)return null;throw e;}}
async function knownBaseline(local,bytes){
  if(bytes===null)return true;
  try {
    for(const commit of cp.execFileSync("git",["log","-40","--format=%H","--",local],{encoding:"utf8"}).trim().split("\n").filter(Boolean)){
      const old=cp.execFileSync("git",["show",`${commit}:${local}`],{maxBuffer:8*1024*1024,stdio:["ignore","pipe","ignore"]});
      if(sha(old)===sha(bytes))return true;
    }
  }catch{}
  return false;
}
(async()=>{
 const baselineDir="generated-artifacts/public-member-parity/baselines";
 await fs.mkdir(baselineDir,{recursive:true});
 const receipt=[];
 let reviewed={};
 try{reviewed=JSON.parse(await fs.readFile("generated-artifacts/public-member-parity/reviewed-baselines.json","utf8"));}catch{}
 let previous=[];
 try{previous=JSON.parse(await fs.readFile("generated-artifacts/public-member-parity/release.json","utf8"));}catch{}
 for(const host of sites){
  const root=`/${host}/public_html`,client=await connect();client.prepareTransfer=ftp.enterPassiveModeIPv4;
  try{
   const files=[
    ["scripts/public-member-parity/public-member-parity.js","/js/public-member-parity.js",true],
    ["scripts/public-member-parity/public-member-parity.css","/css/public-member-parity.css",true],
    ["artifacts/fachmeister/public/php/public-member-registrations.php","/php/public-member-registrations.php",true],
    ["artifacts/szakmester/public/js/worker-promo-ads-v1.js","/js/worker-promo-ads-v1.js",false],
   ];
   if(host==="szakmester.hu")files.push(
    ["artifacts/szakmester/public/php/public-workers.php","/php/public-workers.php",false],
    ["artifacts/szakmester/public/php/worker-profile-text-core.php","/php/worker-profile-text-core.php",false],
    ["artifacts/szakmester/public/php/map-master-search.php","/php/map-master-search.php",false],
    ["artifacts/szakmester/public/js/worker-search-live-v1.js","/js/worker-search-live-v1.js",false]);
   if(host==="szakmester.hu")files.push(["artifacts/szakmester/public/css/worker-search-live-v1.css","/css/worker-search-live-v1.css",false]);
   else files.push(
    ["artifacts/fachmeister/public/php/public-member-fields.php","/php/public-member-fields.php",true],
    ["artifacts/fachmeister/public/php/public-member-listings.php","/php/public-member-listings.php",true],
    [`artifacts/${host==="mojmajstor.eu"?"mojmajstor":"fachmeister"}/public/php/country-public-listings.php`,"/php/country-public-listings.php",!["fachmeister.eu","mojmajstor.eu"].includes(host)]);
   const staged=[];
   for(const [local,remote,newFile]of files){
    const bytes=await fs.readFile(local),before=await maybe(client,root+remote);
    if(before&&sha(before)===sha(bytes))continue;
    if(newFile&&before&&!previous.some(entry=>entry.host===host&&entry.path===remote&&entry.sha256===sha(before))
        &&reviewed[host+remote]!==sha(before)&&!(await knownBaseline(local,before)))throw Error(`${host}${remote}: existing unexpected module; no overwrite`);
    if(!newFile&&!(await knownBaseline(local,before))&&reviewed[host+remote]!==sha(before||Buffer.alloc(0)))throw Error(`${host}${remote}: live code differs from known baseline; no overwrite`);
    staged.push({remote,bytes,before});
   }
   for(const remote of ["/js/platform-shell-v1.js","/index.html"]){
    const before=await download(client,root+remote);let text=before.toString();
    text=text.replace(/20261013-members-\d+/g,revision);
    text=text.replace(/(worker-(?:promo-ads|search-live)-v1\.js)(?:\?v=[^"'<>;\s]+)?/g,`$1?v=${revision}`);
    text=text.replace(/(platform-shell-v1\.js)(?:\?v=[^"'<>;\s]+)?/g,`$1?v=${revision}`);
    // Existing generic promo loader builds its filename dynamically.
    if(remote.endsWith("platform-shell-v1.js")){
     text=text.replace(/('-v1\.js\?v=)[^']+(')/g,`$1${revision}$2`);
     if(!text.includes(marker))text+="\n"+loader+"\n";
    }
    if(text!==before.toString())staged.push({remote,bytes:Buffer.from(text),before});
   }
   for(const entry of staged){
    if(entry.before)await fs.writeFile(`${baselineDir}/${host}${entry.remote.replaceAll("/","_")}`,entry.before);
    const target=root+entry.remote,temp=target+".members-"+crypto.randomBytes(5).toString("hex");
    const now=await maybe(client,target);
    if(sha(now||Buffer.alloc(0))!==sha(entry.before||Buffer.alloc(0)))throw Error(`${host}${entry.remote}: concurrent edit`);
    await client.uploadFrom(Readable.from(entry.bytes),temp);
    if(sha(await download(client,temp))!==sha(entry.bytes))throw Error("Staging hash mismatch");
    await client.rename(temp,target);
    if(sha(await download(client,target))!==sha(entry.bytes))throw Error("Publication hash mismatch");
    receipt.push({host,path:entry.remote,sha256:sha(entry.bytes)});
   }
   console.log(host,"targeted member modules published",staged.length);
  }finally{client.close();}
 }
 const combined=new Map([...previous,...receipt].map(entry=>[entry.host+entry.path,entry]));
 await fs.writeFile("generated-artifacts/public-member-parity/release.json",JSON.stringify([...combined.values()],null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
