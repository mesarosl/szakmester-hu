"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{publish,walk}=require("./at-de-publish-selected.cjs");
const dir="artifacts/fachmeister/dist-static";
function tags(html,type){return html.match(type==="script"?/<script\b[^>]*>\s*<\/script>/gi:/<link\b[^>]*>/gi)||[];}
function attr(tag,key){return tag.match(new RegExp("\\b"+key+'=["\\\']([^"\\\']+)["\\\']',"i"))?.[1];}
function scriptAsset(tag){return (attr(tag,"src")||"").replace(/^\.\//,"/").split("?")[0];}
async function main(){
 const status=JSON.parse(await fs.readFile("generated-artifacts/career-country-parity/sites/fachmeister/career-release-status.json","utf8"));
 if(!status.documentsLocalized||!status.questionBanksLocalized)throw Error("NATIVE_DOCUMENT_AND_QUESTION_GATE_NOT_MET");
 const html=await fs.readFile(dir+"/index.static.html","utf8"),files=new Map();
 for(const name of await walk(dir+"/assets")){
  // Vite also copies old public bundles. They are not build outputs and must
  // not overwrite a newer live compatibility bundle during an incremental release.
  if(await fs.access("artifacts/fachmeister/public/assets/"+name).then(()=>true,()=>false))continue;
  files.set("assets/"+name,await fs.readFile(dir+"/assets/"+name));
 }
 const listed=JSON.parse(await fs.readFile("artifacts/fachmeister/public/career-country-parity-static-assets.json","utf8"));
 if(!process.argv.includes("--ui-only"))for(const name of listed)files.set(name,await fs.readFile(dir+"/"+name));
 files.set("css/fach-country-readability.css",await fs.readFile("artifacts/fachmeister/public/css/fach-country-readability.css"));
 files.set("js/fachmeister-service-country.js",await fs.readFile("artifacts/fachmeister/public/js/fachmeister-service-country.js"));
 const sourceHtml=await fs.readFile("artifacts/fachmeister/index.html","utf8");
 const nativeScripts=tags(sourceHtml,"script").filter(t=>attr(t,"type")!=="module"&&attr(t,"src")&&!/^https?:/.test(attr(t,"src")))
    .map(t=>t.replaceAll("%BASE_URL%","/").replace(/(["'])\.\/js\//g,"$1/js/").replace(/(job-seeker-(?:toolkit|layout|tests-ui)-v1\.js)(?:\?[^"']*)?/g,"$1?v=fach-runtime-exclusive-3").replace(/(fachmeister-service-country\.js)(?:\?[^"']*)?/g,"$1?v=country-services-6"));
 for(const tag of nativeScripts){
  const asset=scriptAsset(tag).replace(/^\//,"");
  if(!asset.startsWith("js/"))throw Error("UNEXPECTED_NATIVE_SCRIPT "+asset);
  files.set(asset,await fs.readFile("artifacts/fachmeister/public/"+asset));
 }
 if(process.argv.includes("--activate-only")){
  // A prior guarded release uploaded and verified these immutable assets.
  // Verify the public HTTP bytes before switching HTML; no stale FTP alias is needed.
  const pending=[...files];
  while(pending.length)await Promise.all(pending.splice(0,6).map(async([name,bytes])=>{
   const url="https://www.fachmeister.eu/"+name+"?releaseverify="+Date.now();
   const response=await fetch(url,{signal:AbortSignal.timeout(30000),cache:"no-store"});
   if(!response.ok||sha(Buffer.from(await response.arrayBuffer()))!==sha(bytes))throw Error("PUBLIC_ASSET_PREFLIGHT_MISMATCH "+name);
  }));
  console.log("PUBLIC IMMUTABLE ASSETS HTTP VERIFIED",files.size);
 }else await publish(files);
 const builtScripts=[...tags(html,"script"),...nativeScripts],module=builtScripts.find(t=>attr(t,"type")==="module"&&scriptAsset(t).startsWith("/assets/"));
 const builtCss=tags(html,"link").find(t=>attr(t,"rel")==="stylesheet"&&(attr(t,"href")||"").startsWith("/assets/"));
 if(!module||!builtCss)throw Error("STATIC_MAIN_ASSET_TAGS_MISSING");
 let ftp=await connect();const root="/fachmeister.eu/public_html",out="generated-artifacts/at-de-parity/frontend-baselines";
 await fs.mkdir(out,{recursive:true});
 try{
  // All native SEO leaves share the existing asset entry. Preserve their HTML,
  // titles and canonical URLs while updating that public bundle compatibility alias.
  const existing=await read(ftp,root+"/index.html"),aliases=new Map();
   const original=await fs.readFile(out+"/index.html").catch(()=>null);
   for(const source of [existing,original].filter(Boolean)){
    const oldMain=tags(source.toString(),"script").find(t=>attr(t,"type")==="module"&&scriptAsset(t).startsWith("/assets/"));
    const oldCss=tags(source.toString(),"link").find(t=>attr(t,"rel")==="stylesheet"&&/\/assets\/index[^/]*\.css/.test(attr(t,"href")||""));
   if(oldMain)aliases.set(scriptAsset(oldMain).slice(1),await fs.readFile(dir+"/"+scriptAsset(module).slice(1)));
   if(oldCss)aliases.set(attr(oldCss,"href").replace(/^\//,"").split("?")[0],await fs.readFile(dir+"/"+attr(builtCss,"href").replace(/^\//,"").split("?")[0]));
  }
   if(aliases.size&&!process.argv.includes("--activate-only"))await publish(aliases);
   ftp.close();ftp=await connect();
  const entries=["index.html","at/index.html","de/index.html"];
  for(const country of ["at","de"])for(const route of ["arbeitssuchende","gewerke","fachbetriebssuche","auftraege","meisteranzeigen","webshop","anmelden"])entries.push(country+"/"+route+"/index.html");
  for(const entry of entries){
   const before=await read(ftp,root+"/"+entry);if(!before)continue;let text=before.toString(),replaced=0;
   text=text.replace(/<script\b[^>]*>\s*<\/script>/gi,t=>attr(t,"type")==="module"&&scriptAsset(t).startsWith("/assets/")?(replaced++,module):t);
   if(replaced!==1)throw Error("ENTRY_MAIN_ASSET_COUNT "+entry+" "+replaced);
   text=text.replace(/<link\b[^>]*>/gi,t=>attr(t,"rel")==="stylesheet"&&/\/assets\/index[^/]*\.css/.test(attr(t,"href")||"")?builtCss:t);
   for(const tag of builtScripts){const src=scriptAsset(tag);if(!src||src.startsWith("/assets/")||/^https?:/.test(src))continue;
    const old=tags(text,"script").find(t=>scriptAsset(t)===src);
    if(old)text=text.replace(old,tag);else text=text.replace("</body>",tag+"</body>");
   }
    if(!text.includes("career-country-parity-loader-v1.js"))text=text.replace("</body>",'<script defer src="/js/career-country-parity-loader-v1.js?v=fach-native-20261013-2"></script></body>');
    text=text.replace(/(career-country-parity-loader-v1\.js\?v=)[^"']+/g,"$1fach-native-20261013-3");
   if(!text.includes("fachmeister-service-country.js"))text=text.replace("<head>",'<head><script src="/js/fachmeister-service-country.js?v=country-services-2"></script>');
      text=text.replace(/(fachmeister-service-country\.js\?v=)[^"']+/g,"$1country-services-6");
    if(!text.includes("fach-country-readability.css"))text=text.replace("</head>",'<link rel="stylesheet" href="/css/fach-country-readability.css?v=20261013"></head>');
    const baseline=out+"/"+entry.replaceAll("/","_");
    if(!await fs.access(baseline).then(()=>true,()=>false))await fs.writeFile(baseline,before);
   const bytes=Buffer.from(text),remote=root+"/"+entry;
   await ftp.uploadFrom(Readable.from(bytes),remote+".at-de-ui-stage");
   if(sha(await read(ftp,remote+".at-de-ui-stage"))!==sha(bytes))throw Error("UI_STAGE_MISMATCH");
   if(sha(await read(ftp,remote))!==sha(before))throw Error("CONCURRENT_HTML_CHANGE "+entry);
   await ftp.rename(remote+".at-de-ui-stage",remote);
   console.log("COUNTRY HTML ACTIVATED",entry);
  }
 }finally{ftp.close();}
 console.log("NATIVE AT_DE FRONTEND ACTIVATED",files.size);
}
main().catch(e=>{console.error("NATIVE_FRONTEND_RELEASE_FAILED",e.message);process.exitCode=1;});
