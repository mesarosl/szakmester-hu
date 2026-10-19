"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-owner-trials";
const changed=["php/master-registration-core.php","php/master-onboarding.php","js/master-onboarding-form-v1.js","php/hu-public-jobs.php","php/public-workers.php","admin/master-registration-controller.php","admin/master-registration-panel.php"];
const added=["php/hu-owner-rules.php","php/hu-ad-lifecycle.php","admin/owner-invitations-panel.php","js/hu-ad-controls.js","css/hu-ad-controls.css"];
const entrypoints=["index.html","registration.php","mester-adatlap-feladas.php","munkakereso-jelentkezes.php","munka-feladas.php"];
async function baseline(name){return fs.readFile(out+"/before/"+name).catch(e=>{if(e.code==="ENOENT")return null;throw e;});}
(async()=>{
 const entries=[];
 for(const name of changed){
  const before=await baseline(name);
  const head=execFileSync("git",["show","HEAD:"+local+"/"+name],{maxBuffer:8e6});
  if(!before||!head.equals(before))throw Error("Inspected live baseline differs from original source: "+name);
  entries.push({name,before,after:await fs.readFile(local+"/"+name)});
 }
 for(const name of added)entries.push({name,before:null,after:await fs.readFile(local+"/"+name)});
 const version="owner-"+sha(await fs.readFile(local+"/js/hu-ad-controls.js")).slice(0,12);
 // This quote-free loader is safe both in raw HTML and legacy PHP HTML strings.
 const loader="<script defer data-hu-ad-controls src=/js/hu-ad-controls.js?"+version+"></script>\n";
 for(const name of entrypoints){
  const before=await baseline(name);
  if(!before)throw Error("Entry baseline missing: "+name);
  const text=before.toString(),end=text.lastIndexOf("</body>");
  if(end<0||text.includes("data-hu-ad-controls"))throw Error("Unexpected HTML output boundary: "+name);
  const html=text.slice(0,end)+loader+text.slice(end);
  const refreshed=html.replace(/(js\/master-onboarding-form-v1\.js)(?:\?[^"'<> ]*)?/g,"$1?"+version);
  entries.push({name,before,after:Buffer.from(refreshed)});
 }
 for(const e of entries){
  if(e.name.endsWith(".php"))execFileSync("php",["-l"],{input:e.after});
  if(e.name.endsWith(".js"))execFileSync("node",["--check"],{input:e.after});
  const target=out+"/after/"+e.name;await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,e.after);
 }
 if(process.argv.includes("--prepare-only")){console.log("Prepared "+entries.length+" linted HU files; no live writes.");return;}
 if(process.argv.length>2)throw Error("Unknown option");
 const c=await connect();try{
  for(const e of entries){
   const current=await read(c,root+"/"+e.name);
   if(current===null?e.before!==null:!e.before||!current.equals(e.before))throw Error("Concurrent/uninspected live change: "+e.name);
  }
  // New dependencies first, then callers, then entry loaders.
  const ordered=[...entries.filter(e=>added.includes(e.name)),...entries.filter(e=>changed.includes(e.name)),...entries.filter(e=>entrypoints.includes(e.name))];
  const receipt=[];
  for(const e of ordered){
   const current=await read(c,root+"/"+e.name);
   if(current===null?e.before!==null:!e.before||!current.equals(e.before))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".owner-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({scope:"HU owner invitations and owner-controlled ad lifecycle",version,files:receipt},null,2));
  console.log("Published and readback-verified "+receipt.length+" HU files. Private data and other sites untouched.");
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
