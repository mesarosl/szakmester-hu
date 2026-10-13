"use strict";
// Guarded metadata-only release; no application bundles, records or admin files.
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{build}=require("./model.cjs");
const out="generated-artifacts/international-seo";
function patchGuard(source){
 if(source.includes("\\Szakmester\\InternationalSeo\\render($html)"))return source;
 const needle="function protectHtml(string $html): string\n{";
 if(!source.includes(needle))throw Error("UNREVIEWED_PUBLIC_GUARD");
 return source.replace(needle,needle+"\n    require_once dirname(__DIR__) . '/international-seo/render.php';\n    $html = \\Szakmester\\InternationalSeo\\render($html);");
}
function patchDocumentGuard(source){
 if(source.includes("$internationalSeoBuffer"))return source;
 const pattern=/function guardPublicDocument\(\): ([A-Za-z\\]+)\r?\n\{/;
 if(!pattern.test(source))throw Error("UNREVIEWED_DOCUMENT_GUARD");
 return source.replace(pattern,m=>m+"\n    static $internationalSeoBuffer = false;\n    if (!$internationalSeoBuffer) {\n        require_once dirname(__DIR__) . '/international-seo/render.php';\n        ob_start(static fn(string $html): string => \\Szakmester\\InternationalSeo\\render($html));\n        $internationalSeoBuffer = true;\n    }");
}
function renderStatic(html,config,uri){
 return execFileSync("php",["-r",'require $argv[1]; $config=json_decode(file_get_contents($argv[2]),true); echo \\Szakmester\\InternationalSeo\\render(stream_get_contents(STDIN),$config,$argv[3]);',__dirname+"/render.php",config,uri],{input:html,encoding:"utf8",maxBuffer:5*1024*1024});
}
async function main(){
 const baseline=JSON.parse(await fs.readFile(out+"/baseline.json")),model=build(baseline);
 const js=await fs.readFile(__dirname+"/client.js"),php=await fs.readFile(__dirname+"/render.php");
 const script="/js/international-seo-"+sha(js).slice(0,12)+".js";
 const ftp=await connect(),receipt=[];
 try{
  for(const site of baseline){
   const root="/"+site.domain+"/public_html",local="artifacts/"+site.site+"/public",config={...model,site:site.site,domain:site.domain,script};
   await fs.writeFile(out+"/"+site.site+"-config.json",JSON.stringify(config));
   const guardPath="php/content-protection/guard.php",oldGuard=await read(ftp,root+"/"+guardPath);
   if(!oldGuard)throw Error("PUBLIC_GUARD_MISSING");
   const guard=Buffer.from(patchDocumentGuard(patchGuard(oldGuard.toString())));
   execFileSync("php",["-l"],{input:guard,encoding:"utf8"});
   async function put(file,bytes,before){
    const old=await read(ftp,root+"/"+file);
    if(before!==undefined&&sha(old||Buffer.alloc(0))!==sha(before||Buffer.alloc(0)))throw Error("CONCURRENT_SEO_CHANGE "+site.site+" "+file);
    if(old&&sha(old)===sha(bytes))return;
    if(old)await fs.writeFile(out+"/"+site.site+"-"+file.replaceAll("/","_")+".baseline",old,{mode:0o600});
    await ftp.ensureDir(path.posix.dirname(root+"/"+file));
    const stage=root+"/"+file+".seo-stage";await ftp.uploadFrom(Readable.from(bytes),stage);
    if(sha(await read(ftp,stage))!==sha(bytes))throw Error("SEO_STAGE_MISMATCH");
    await ftp.rename(stage,root+"/"+file);
    if(sha(await read(ftp,root+"/"+file))!==sha(bytes))throw Error("SEO_READBACK_MISMATCH");
    receipt.push({site:site.site,file,sha256:sha(bytes)});
   }
   // Dependencies first. Activating the common guard is the last PHP step.
   await put(script.slice(1),js);
   await put("php/international-seo/render.php",php);
   await put("php/international-seo/site.json",Buffer.from(JSON.stringify(config)));
   for(const [name,file] of Object.entries(site.files)){
    if(!name.endsWith(".html")||/^moderator|^premium-shop/.test(name))continue;
    const uri=name==="index.html"?"/":"/"+name.replace(/index\.html$/,"");
    const html=renderStatic(file.content,out+"/"+site.site+"-config.json",uri);
    await put(name,Buffer.from(html),Buffer.from(file.content));
   }
   await put(guardPath,guard,oldGuard);
   // Only the six reviewed country-home hash redirects are removed; their
   // existing PHP dispatcher can already serve localized home documents.
   if(site.site==="mojmajstor"){
    const old=site.files[".htaccess"].content;
    const updated=old.replace(/^RewriteRule \^\(hrvatska\|slovenija\|srbija\|bosna\|crna-gora\|makedonija\)\/\?\$ https:\/\/www\.mojmajstor\.eu\/#\/\$1 \[R=302,L,NE\]\r?\n/m,"");
    if(updated===old&&!process.argv.includes("--already-native-homes"))throw Error("UNREVIEWED_COUNTRY_HOME_REDIRECT");
    if(updated!==old)await put(".htaccess",Buffer.from(updated),Buffer.from(old));
    await fs.writeFile(local+"/.htaccess",updated);
   }
   await fs.mkdir(local+"/php/international-seo",{recursive:true});
   await fs.writeFile(local+script,js);await fs.writeFile(local+"/php/international-seo/render.php",php);
   await fs.writeFile(local+"/php/international-seo/site.json",JSON.stringify(config));
   await fs.writeFile(local+"/"+guardPath,guard);
   const indexPath="artifacts/"+site.site+"/index.html",index=await fs.readFile(indexPath,"utf8");
   const preview=renderStatic(index,out+"/"+site.site+"-config.json","/").replace('src="'+script+'"','src="'+script+'"');
   await fs.writeFile(indexPath,preview);
   await fs.appendFile("artifacts/"+site.site+"/INTERNATIONAL-SEO.md",
    "\nCanonical/hreflang: common metadata-only renderer for current operating country sites. Canonical hosts are allowlisted; localized main-page counterparts are reciprocal; Serbian scripts separate; unknown records never linked to guessed foreign pages. Existing content, access rules and administrative data preserved. Source: scripts/international-seo/.\n");
   console.log("SEO PUBLISHED",site.site);
  }
 }finally{ftp.close();await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));}
}
module.exports={patchGuard,patchDocumentGuard,renderStatic};
if(require.main===module)main().catch(e=>{console.error("SEO_RELEASE_FAILED",e.message);process.exitCode=1});
