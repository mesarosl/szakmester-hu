"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-audit-fixes",local="artifacts/szakmester/public";
const manifest=[];
async function stage(name,after){
 const before=await fs.readFile(out+"/baseline/"+name).catch(e=>{if(e.code!=="ENOENT")throw e;return null;});
 const bytes=Buffer.isBuffer(after)?after:Buffer.from(after);
 await fs.mkdir(path.dirname(out+"/staged/"+name),{recursive:true});await fs.writeFile(out+"/staged/"+name,bytes);
 manifest.push({name,before:before?sha(before):null,after:sha(bytes)});
}
function replaceRequired(text,old,replacement,label){
 if(!text.includes(old))throw Error("Expected live source not found: "+label);
 return text.replace(old,replacement);
}
(async()=>{
 let shell=await fs.readFile(out+"/baseline/js/platform-shell-v1.js","utf8");
 const bad=".pathname.split('/js/platform-shell-v1.js?v=20261013-members-4')[0]";
 if(shell.split(bad).length!==3)throw Error("Unexpected shell path repair count");
 shell=shell.split(bad).join(".pathname.split('/js/platform-shell-v1.js')[0]");
 const source=await fs.readFile(local+"/js/platform-shell-v1.js","utf8");
 const marker="/* HU-only audit corrections; sister-site behavior is unchanged. */";
 const loaderStart=source.indexOf(marker),loaderEnd=source.indexOf("})();",loaderStart);
 if(loaderStart<0||loaderEnd<0)throw Error("Missing HU loader source");
 shell+="\n"+source.slice(loaderStart,loaderEnd+"})();".length);
 await stage("js/platform-shell-v1.js",shell);
 let workers=await fs.readFile(out+"/baseline/js/worker-search-live-v1.js","utf8");
 workers=replaceRequired(workers,'new MutationObserver(schedule).observe(document.getElementById("root"), { childList: true, subtree: true });',
  'const searchMount = document.getElementById("root");\n  if (searchMount) new MutationObserver(schedule).observe(searchMount, { childList: true, subtree: true });',"worker root guard");
 await stage("js/worker-search-live-v1.js",workers);
 const view=(await fs.readFile(out+"/baseline/php/master-suite-dashboard-view.php","utf8"));
 await stage("php/master-suite-dashboard-view.php",replaceRequired(view,"Mesteri munkatér / Phase 2","Mesteri munkatér","phase label"));
 const webmanifest=JSON.parse(await fs.readFile(out+"/baseline/site.webmanifest","utf8"));
 if(webmanifest.screenshots[0].src!=="/og-image.jpg")throw Error("Unexpected manifest");
 webmanifest.screenshots[0].src="/opengraph.jpg";
 await stage("site.webmanifest",JSON.stringify(webmanifest,null,2)+"\n");
 let publicUi=await fs.readFile(out+"/baseline/js/hu-public-repair.js","utf8");
 const publicSource=await fs.readFile("scripts/hu-public-repair/public.js","utf8");
 const paginationStart=publicSource.indexOf("    const pageSize = 24;");
 const paginationEnd=publicSource.indexOf("\n  }\n  function sync()",paginationStart);
 if(paginationStart<0||paginationEnd<0)throw Error("Missing pagination source");
 publicUi=replaceRequired(publicUi,"    renderCards(filtered, grid); target.append(grid);",publicSource.slice(paginationStart,paginationEnd),"incremental results");
 await stage("js/hu-public-repair.js",publicUi);
 for(const name of ["js/hu-audit-fixes.js","css/hu-audit-fixes.css","php/public-catalog-summary.php"])await stage(name,await fs.readFile(local+"/"+name));
 manifest.sort((a,b)=>(a.name==="js/platform-shell-v1.js")-(b.name==="js/platform-shell-v1.js"));
 await fs.writeFile(out+"/changes.json",JSON.stringify(manifest,null,2));console.log("Staged",manifest.map(x=>x.name));
})();
