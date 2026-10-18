"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),catalog=require("../proba-test-ads/catalog.cjs");
const targets={szakmester:"szakmester.hu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu",werkbijons:"werkbijons.eu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl"};
const prefix=/^(at|de|hrvatska|slovenija|srbija|bosna|crna-gora|makedonija)$/;
const skip=/^(assets|images|img|fonts|css|js|data|admin|admin-data|uploads|media|php|\.|generated)/;
function tags(version,proba){
 return '<script defer data-section-review-loader src="/js/section-review.js?v='+version+'"></script>'+(proba?'':'<script defer data-proba-loader="1" src="/js/proba-test-ads.js?v=1"></script>');
}
function html(source,version){
 source=source.replace(/<script\b[^>]*data-section-review-loader[^>]*>[\s\S]*?<\/script>/g,"");
 if(!/<\/body>/i.test(source))return source;
 return source.replace(/<\/body>/i,tags(version,source.includes("data-proba-loader"))+"</body>");
}
function php(source,version){
 if(source.includes("OWNER_SECTION_REVIEW"))return source.replace(/section-review\.js\?v=[a-zA-Z0-9_-]+/g,"section-review.js?v="+version);
 const start=source.match(/^<\?php\s*(?:declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;\s*)?/);if(!start)return source;
 const code='\n/* OWNER_SECTION_REVIEW */\nob_start(static function(string $html):string {\n if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;\n $tag=\'<script defer data-section-review-loader src="/js/section-review.js?v='+version+'"></script>\';\n if(!str_contains($html,"data-proba-loader"))$tag.=\'<script defer data-proba-loader="1" src="/js/proba-test-ads.js?v=1"></script>\';\n return str_ireplace("</body>",$tag."</body>",$html);\n});\n';
 return source.slice(0,start[0].length)+code+source.slice(start[0].length);
}
async function run(){
 const selected=process.argv.slice(2);if(selected.some(s=>!Object.hasOwn(targets,s)))throw Error("Unknown or inactive country");
 const runtime=await fs.readFile(__dirname+"/public.js"),version=sha(runtime).slice(0,12),out="generated-artifacts/section-review";
 execFileSync("node",["--check"],{input:runtime});
 await fs.mkdir(out,{recursive:true});
 let cursor=0;const all=Object.entries(targets).filter(([s])=>!selected.length||selected.includes(s));
 await Promise.all(Array.from({length:Math.min(2,all.length)},async()=>{
  const c=await connect();try{while(cursor<all.length){
   const [site,host]=all[cursor++],root="/"+host+"/public_html",files=[];
   const assets=[["js/section-review.js",runtime],["data/section-review.json",await fs.readFile("artifacts/"+site+"/public/data/section-review.json")],
    ["js/proba-test-ads.js",await fs.readFile("scripts/proba-test-ads/public.js")],["css/proba-test-ads.css",await fs.readFile("scripts/proba-test-ads/public.css")],["data/proba-test-ads.json",Buffer.from(JSON.stringify(catalog))]];
   for(const[name,after]of assets)files.push({name,before:await read(c,root+"/"+name),after});
   async function visit(folder,depth){
    for(const item of await c.list(root+(folder?"/"+folder:""))){
     const name=(folder?folder+"/":"")+item.name;
     if(item.isDirectory&&!skip.test(item.name)&&depth<2&&
       (prefix.test(item.name)||folder&&prefix.test(folder)||["index.htm","career","regisztracio","premium-shop"].includes(item.name)))await visit(name,depth+1);
     else if(item.isFile&&
       (/^(?:index|(?:munka|job|worker|mester|master|sos|contact|kontakt|regisztracio|registration|register|career)[a-zA-Z0-9_-]*)\.html?$/i.test(item.name)||
        /\.php$/i.test(item.name)&&/^(?:munka|job|worker|mester|master|sos|contact|kontakt|regisztracio|registration|register|career|email)/i.test(item.name))){
      const before=await read(c,root+"/"+name);if(!before)continue;
      const text=before.toString();if(!/<\/body>/i.test(text))continue;
      const next=item.name.endsWith(".php")?php(text,version):html(text,version);
      if(next!==text){const after=Buffer.from(next);if(name.endsWith(".php"))execFileSync("php",["-l"],{input:after});files.push({name,before,after});}
     }
    }
   }
   await visit("",0);
   for(const name of ["php/platform-ad-page-shell.php","php/master-suite-market-view.php"]){
    const before=await read(c,root+"/"+name);if(!before)continue;const after=Buffer.from(php(before.toString(),version));
    if(!after.equals(before)){execFileSync("php",["-l"],{input:after});files.push({name,before,after});}
   }
   const shellName="js/platform-shell-v1.js",shell=await read(c,root+"/"+shellName);
   if(shell){
    let text=shell.toString();
    if(!text.includes("OWNER_SECTION_REVIEW"))text+='\n/* OWNER_SECTION_REVIEW */\n(()=>{const s=document.currentScript;if(!s||document.querySelector("[data-section-review-loader]"))return;const n=document.createElement("script");n.src=new URL("section-review.js?v='+version+'",s.src).href;n.dataset.sectionReviewLoader="";document.head.appendChild(n);})();\n';
    else text=text.replace(/section-review\.js\?v=[a-zA-Z0-9_-]+/g,"section-review.js?v="+version);
    const after=Buffer.from(text);execFileSync("node",["--check"],{input:after});if(!after.equals(shell))files.push({name:shellName,before:shell,after});
   }
   console.log(host+": public page inventory prepared ("+files.length+" files).");
   const receipt={site,host,at:new Date().toISOString(),files:[]};
   for(const f of files){
    if(f.before?.equals(f.after))continue;
    if((await read(c,root+"/"+f.name))?.toString("base64")!==(f.before?.toString("base64")))throw Error("Concurrent change: "+host+"/"+f.name);
    const backup=out+"/baseline/"+host+"/"+f.name;await fs.mkdir(path.dirname(backup),{recursive:true});if(f.before)await fs.writeFile(backup,f.before);
    const stage=root+"/"+f.name+".review-stage";
    try{await c.uploadFrom(Readable.from(f.after),stage);if(sha(await read(c,stage))!==sha(f.after))throw Error("Stage mismatch");await c.rename(stage,root+"/"+f.name);if(sha(await read(c,root+"/"+f.name))!==sha(f.after))throw Error("Readback mismatch");}finally{await c.remove(stage).catch(()=>{});}
    receipt.files.push({name:f.name,before:f.before?sha(f.before):null,after:sha(f.after)});
   }
   await fs.writeFile(out+"/"+site+".json",JSON.stringify(receipt,null,2));console.log(host+": "+receipt.files.length+" public files verified; existing content retained.");
  }}finally{c.close();}
 }));
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={html,php};
