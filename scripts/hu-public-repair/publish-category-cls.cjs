"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {rewrite}=require("../hu-cleanup/compile-at-copy.cjs");
const ROOT="/szakmester.hu/public_html/",OUT="generated-artifacts/szakmester-cls-repair/release";
function once(s,old,next){if(s.split(old).length!==2)throw Error("Non-unique CLS patch anchor: "+old.slice(0,90));return s.replace(old,next);}
function patchBundle(s){
  const helper=`const huCategoryBoot = (()=>{try{const x=JSON.parse(document.getElementById("hu-category-public-data")?.textContent||"{}").initial;return x&&Array.isArray(x.categories)&&Array.isArray(x.children)?x:null}catch{return null}})();
function huInitialCategory(){return huCategoryBoot?.path===window.location.pathname.replace(/\\/+$/,"")?huCategoryBoot:null;}
`;
  s=once(s,"let state = { groups: [], loading: true, error: null };",helper+
    "let state = huInitialCategory() ? {groups:buildLiveCategoryGroups(huInitialCategory().categories),loading:false,error:null} : { groups: [], loading: true, error: null };");
  let start=s.indexOf("function KategoriaLeiras() {"),end=s.indexOf("\nfunction ",start+10);
  let part=s.slice(start,end);
  part=once(part,'const [page, setPage] = reactExports.useState(null);',
    'const initial=huInitialCategory()?.page;const boot=initial?.slug===slug&&!initial?.parentSlug?initial:null;\n  const [page, setPage] = reactExports.useState(boot);');
  part=once(part,'const [loading, setLoading] = reactExports.useState(true);','const [loading, setLoading] = reactExports.useState(!boot);');
  part=once(part,'setLoading(true);','setLoading(!boot);');
  part=once(part,'setPage(null);','if(!boot)setPage(null);');
  s=s.slice(0,start)+part+s.slice(end);
  start=s.indexOf("function SubcategoryList(");end=s.indexOf("\nfunction ",start+10);part=s.slice(start,end);
  part=once(part,'const [items, setItems] = reactExports.useState([]);','const boot=(huInitialCategory()?.children||[]).filter(x=>x.parentSlug===parentSlug);\n  const [items, setItems] = reactExports.useState(boot);');
  part=once(part,'setItems([]);','if(!boot.length)setItems([]);');
  s=s.slice(0,start)+part+s.slice(end);
  start=s.indexOf("function SubcategoryDetail() {");end=s.indexOf("\nfunction ",start+10);part=s.slice(start,end);
  part=once(part,'const [item, setItem] = reactExports.useState(null);','const initial=huInitialCategory()?.page;const boot=initial?.parentSlug===slug&&initial?.slug===subslug?initial:null;\n  const [item, setItem] = reactExports.useState(boot);');
  part=once(part,'const [status, setStatus] = reactExports.useState("loading");','const [status, setStatus] = reactExports.useState(boot?"ready":"loading");');
  part=once(part,'setItem(null);','if(!boot)setItem(null);');
  part=once(part,'setStatus("loading");','setStatus(boot?"ready":"loading");');
  part=once(part,'className: "mx-auto max-w-4xl px-4 py-20 text-slate-600"','className: "min-h-screen mx-auto max-w-4xl px-4 py-20 text-slate-600"');
  return s.slice(0,start)+part+s.slice(end);
}
async function main(){
  await fs.mkdir(OUT,{recursive:true});const c=await connect();
  try{
    if(process.argv.includes("--publish")){
      const plan=JSON.parse(await fs.readFile(OUT+"/plan.json","utf8"));
      for(const e of plan.entries){
        const target=ROOT+e.name,old=await read(c,target);
        if((old?sha(old):null)===e.afterHash)continue;
        if((old?sha(old):null)!==e.beforeHash)throw Error("Concurrent edit: "+e.name);
        const bytes=await fs.readFile(e.file);if(sha(bytes)!==e.afterHash)throw Error("Stage changed");
        const temp=target+".cls-stage";
        try{
          await c.uploadFrom(Readable.from(bytes),temp);
          if(sha(await read(c,temp))!==e.afterHash)throw Error("Stage readback failed");
          const immediate=await read(c,target);if((immediate?sha(immediate):null)!==e.beforeHash)throw Error("Concurrent write");
          await c.rename(temp,target);if(sha(await read(c,target))!==e.afterHash)throw Error("Live readback failed");
        }finally{await c.remove(temp,true).catch(()=>{});}
        console.log("LIVE verified",e.name);
      }return;
    }
    const html=await read(c,ROOT+"index.html"),mapping=await read(c,ROOT+"php/master-category-route-assets.json");
    const module=[...html.toString().matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["']/gi)];
    if(module.length!==1)throw Error("Ambiguous application entry");
    const original=new URL(module[0][1],"https://www.szakmester.hu").pathname;
    const beforeMain=await read(c,ROOT+original.slice(1));
    const approved=await fs.readFile("generated-artifacts/szakmester-category-full-audit/fast-data-release/after-index.category-fast-data-04ec87e2f8e2.js");
    if(!beforeMain.equals(approved))throw Error("Main differs from reviewed release");
    const main=Buffer.from(patchBundle(beforeMain.toString())),variantBytes=Buffer.from(rewrite(main.toString()));
    execFileSync("node",["--check","--input-type=module"],{input:main});
    execFileSync("node",["--check","--input-type=module"],{input:variantBytes});
    const next="/assets/index.category-cls-"+sha(main).slice(0,12)+".js",variant="/assets/master-category-route-"+sha(variantBytes).slice(0,16)+".js";
    const config=JSON.parse(mapping.toString()),oldVariant=config.variant;
    config.original=next;config.variant=variant;config.scripts[next]=variant;
    delete config.scripts[original];
    const beforePhp=await read(c,ROOT+"php/hu-category-public.php");
    let php=once(beforePhp.toString(),"require_once __DIR__.'/hu-route-integrity.php';","require_once __DIR__.'/hu-route-integrity.php';\nrequire_once __DIR__.'/hu-category-initial.php';");
    php=once(php,"            $publicChildren=[];","            if (!empty($metadata['categorySlug'])) {\n                $config['initial'] = huCategoryInitial($path, $metadata, dirname(__DIR__));\n                if ($config['initial']['bannerPending']) $html = preg_replace('~<html\\\\b~i', '<html data-hu-category-banner-pending', $html, 1);\n            }\n            $publicChildren=[];");
    const earlyStyles='<link rel="stylesheet" data-platform-shell-style href="/css/platform-shell-v1.css?v=public-frame-1360-1"><link rel="stylesheet" data-public-member-parity-css href="/css/public-member-parity.css?v=20261013-members-4"><link rel="stylesheet" href="/css/category-first-layout.css?v=1">';
    php=once(php,"        if($structured)$tags.=","        if (isset($config['initial'])) $tags .= "+JSON.stringify(earlyStyles)+";\n        if($structured)$tags.=");
    const entries=[];
    async function entry(name,bytes,before){
      if(before===undefined)before=await read(c,ROOT+name);
      const file=OUT+"/after-"+path.basename(name);await fs.writeFile(file,bytes);
      if(before)await fs.writeFile(OUT+"/before-"+path.basename(name),before);
      if(name.endsWith(".php"))execFileSync("php",["-l"],{input:bytes});
      entries.push({name,file,beforeHash:before?sha(before):null,afterHash:sha(bytes)});
    }
    await entry("php/hu-category-initial.php",await fs.readFile("artifacts/szakmester/public/php/hu-category-initial.php"));
    await entry("css/category-first-layout.css",await fs.readFile("artifacts/szakmester/public/css/category-first-layout.css"));
    await entry("js/hu-category-public.js",await fs.readFile("artifacts/szakmester/public/js/hu-category-public.js"));
    await entry(next.slice(1),main);await entry(variant.slice(1),variantBytes);
    await entry("php/hu-category-public.php",Buffer.from(php),beforePhp);
    await entry("php/master-category-route-assets.json",Buffer.from(JSON.stringify(config)),mapping);
    await entry("index.html",Buffer.from(once(html.toString(),original,next)),html);
    await fs.writeFile(OUT+"/plan.json",JSON.stringify({original,next,oldVariant,variant,entries},null,2));
    // Browser-only candidates use live public data, not local catalogue snapshots.
    const base="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
    const routes=[base+"/belsoepitesz",base+"/belsoepitesz/3d-latvanytervezes-es-fotorealisztikus-kepek"];
    const manifest={[original]:OUT+"/after-"+path.basename(next),"/css/category-first-layout.css":OUT+"/after-category-first-layout.css","/js/hu-category-public.js":OUT+"/after-hu-category-public.js"};
    const fullCatalogue=await fetch("https://www.szakmester.hu/data/categories.json").then(r=>r.json());
    const categories=fullCatalogue.map(row=>Object.fromEntries(Object.entries(row).filter(([key])=>['id','slug','name','group','icon','isActive','sortOrder'].includes(key))));
    const children=await fetch("https://www.szakmester.hu/php/subcategories.php?parent=belsoepitesz").then(r=>r.json());
    for(let i=0;i<routes.length;i++){
      const document=await fetch("https://www.szakmester.hu"+routes[i]).then(r=>r.text());
      const page=await fetch("https://www.szakmester.hu/php/"+(i?"subcategories.php?parent=belsoepitesz&slug=3d-latvanytervezes-es-fotorealisztikus-kepek":"category-pages.php?slug=belsoepitesz")).then(r=>r.json());
      const rendered=document.replace(/<html\b/,'<html data-hu-category-banner-pending').replace("</head>",earlyStyles+"</head>").replace(/(<script[^>]*id="hu-category-public-data"[^>]*>)([\s\S]*?)(<\/script>)/,(_,a,b,c)=>{
        const conf=JSON.parse(b);conf.initial={path:routes[i],categories,page,children,bannerPending:true};
        return a+JSON.stringify(conf).replace(/</g,"\\u003c")+c;
      });
      const file=OUT+"/candidate-"+i+".html";await fs.writeFile(file,rendered);manifest[routes[i]]=file;
    }
    await fs.writeFile(OUT+"/manifest.json",JSON.stringify(manifest,null,2));
    console.log("Prepared CLS release; no live changes",next);
  }finally{c.close();}
}
module.exports={patchBundle};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
