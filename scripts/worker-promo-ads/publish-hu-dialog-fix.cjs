"use strict";
// Repair only HU presentation files. Never write account data or example datasets.
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect}=require("../hu-cleanup/capture-at-copy.cjs"),{read,sha}=require("../daily-tips/remote.cjs");
const marker="/* The dialog lives under body, outside the rail's layout and theme inheritance. */";
function replaceFunction(source,local,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length),la=local.indexOf(start),lb=local.indexOf(end,la+start.length);
 if(a<0||b<a||la<0||lb<la||source.indexOf(start,a+start.length)>=0)throw Error("Ambiguous public worker dialog boundary");
 return source.slice(0,a)+local.slice(la,lb)+source.slice(b);
}
async function main(){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const root="/szakmester.hu/public_html",out="generated-artifacts/worker-dialog-fix",c=await connect(),plans=[];
 try{
  async function add(name,transform,required=true){
   const before=await read(c,root+"/"+name);
   if(!before){if(required)throw Error("Missing HU presentation file "+name);return;}
   const after=Buffer.from(transform(before.toString()));
   if(name.endsWith(".js"))execFileSync("node",["--check"],{input:after});
   if(!before.equals(after))plans.push({name,before,after});
   return after;
  }
  const local=await fs.readFile("artifacts/szakmester/public/js/worker-promo-ads-v1.js","utf8");
  const css=await fs.readFile("artifacts/szakmester/public/css/worker-promo-ads-v1.css","utf8");
  const styles=css.slice(css.indexOf(marker));
  if(!styles.startsWith(marker))throw Error("Missing modal layout rules");
  const styleVersion=sha(Buffer.from(styles)).slice(0,12);
  const js=await add("js/worker-promo-ads-v1.js",source=>{
   let next=replaceFunction(source,local,"  function openPromoDetails(","  function showError(");
   const helpersStart=source.includes("  // Font Awesome brand marks")?"  // Font Awesome brand marks":"  function appendLabeledValue(";
   const a=next.indexOf(helpersStart),b=next.indexOf("  function openPromoDetails(",a);
   const la=local.indexOf("  // Font Awesome brand marks"),lb=local.indexOf("  function openPromoDetails(",la);
   if(a<0||b<a||la<0||lb<la)throw Error("Missing public worker card/icon boundary");
   next=next.slice(0,a)+local.slice(la,lb)+next.slice(b);
   const rx=/worker-promo-ads-v1\.css\?v=[^"'<>\\\s)]+/g;
   if(!rx.test(next))throw Error("Missing promo stylesheet loader");
   return next.replace(rx,"worker-promo-ads-v1.css?v="+styleVersion);
  });
  const version=sha(js).slice(0,12);
  await add("css/worker-promo-ads-v1.css",source=>{
   const a=source.indexOf(marker);
   return (a<0?source+"\n":source.slice(0,a))+styles;
  });
  const native=await add("js/worker-search-live-v1.js",source=>{
   const blockStart='    if(window.HuWorkerAdFields){';
    const blockEnd=source.includes('    addLine("Korábban végzett munkák",')?'    addLine("Korábban végzett munkák",':'    addLine("Tapasztalati szakmák",';
   const localNative=require("node:fs").readFileSync("artifacts/szakmester/public/js/worker-search-live-v1.js","utf8");
    const compatibleNative=localNative.replace('    addLine("Korábban végzett munkák",',blockEnd);
    if(source.includes(blockStart))source=replaceFunction(source,compatibleNative,blockStart,blockEnd);
   else {
     const a=compatibleNative.indexOf(blockStart),b=compatibleNative.indexOf(blockEnd,a);
    if(a<0||b<a||!source.includes(blockEnd))throw Error("Missing native public work/contact boundary");
     source=source.replace(blockEnd,compatibleNative.slice(a,b)+blockEnd);
   }
   const old='    if (typeof dialog.showModal === "function") dialog.showModal();\n    else dialog.setAttribute("open", "");\n    close.focus();';
   const next='    if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();\n    else dialog.setAttribute("open", "");\n    dialog.scrollTop = 0;\n    close.focus({ preventScroll: true });';
   if(source.includes(next))return source;
   if(source.split(old).length!==2)throw Error("Native worker dialog focus boundary changed");
   return source.replace(old,next);
  });
  const nativeVersion=sha(native).slice(0,12);
  const loaders=source=>source
   .replace(/worker-promo-ads-v1\.js(?:\?[^"'<>\\\s]*)?/g,"worker-promo-ads-v1.js?v="+version)
   .replace(/worker-search-live-v1\.js(?:\?[^"'<>\\\s]*)?/g,"worker-search-live-v1.js?v="+nativeVersion);
  for(const name of ["index.html","munkat-keresok/index.html"])await add(name,source=>{
   let next=loaders(source);
   if(!next.includes("worker-promo-ads-v1.js")){
    if(!next.includes("</body>"))throw Error("Missing public HTML boundary");
    next=next.replace("</body>",'<script defer data-worker-promo-ads-loader="1" src="/js/worker-promo-ads-v1.js?v='+version+'"></script></body>');
   }
   return next;
  },name==="index.html");
  await add("js/platform-shell-v1.js",source=>{
   let next=loaders(source);
   // The existing generic loader also owns unrelated modules; change only this name.
   const rx=/script\.src=base\+'\/js\/'\+name\+'-v1\.js\?v=[^']+';/;
   if(rx.test(next))next=next.replace(rx,"script.src=base+'/js/'+name+'-v1.js?v='+(name==='worker-promo-ads'?'"+version+"':'4');");
   next=next.replace(/(name==='worker-promo-ads'\?')[a-f0-9]+(':'4')/g,"$1"+version+"$2");
   return next;
  });
  for(const p of plans){
   if(sha(await read(c,root+"/"+p.name))!==sha(p.before))throw Error("Concurrent HU presentation edit");
   const backup=out+"/before/"+p.name;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,p.before);
   const stage=root+"/"+p.name+".worker-dialog-stage";
   try{
    await c.uploadFrom(Readable.from(p.after),stage);
    if(sha(await read(c,stage))!==sha(p.after))throw Error("Staged dialog file mismatch");
    await c.rename(stage,root+"/"+p.name);
    if(sha(await read(c,root+"/"+p.name))!==sha(p.after))throw Error("Dialog file readback mismatch");
   }finally{await c.remove(stage,true).catch(()=>{});}
   console.log("Verified HU "+p.name);
  }
  await fs.mkdir(out,{recursive:true});await fs.writeFile(out+"/receipt.json",JSON.stringify(plans.map(p=>({name:p.name,after:sha(p.after)})),null,2));
 }finally{c.close();}
}
module.exports={replaceFunction};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
