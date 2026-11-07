"use strict";
// HU-only exact feature-name/URL replacement; no catalogue or account data writes.
const fs=require("node:fs/promises"),path=require("node:path");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const assert=require("node:assert/strict"),ftp=require("../node_modules/basic-ftp");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html/",out="generated-artifacts/hu-ads-name";
const edits=[
 ["/mesterek-hirdetesei","/szakember-hirdetesek"],
 ["A mesterek hirdetései","Szakember hirdetések"],
 ["Mesterek hirdetései","Szakember hirdetések"],
 ["Mesterhirdetések","Szakember hirdetések"],
 ["Mester hirdetések","Szakember hirdetések"],
 ["Szakemberek hirdetései","Szakember hirdetések"],
 ["mesterek hirdetései","szakember hirdetések"],
 ["mesterhirdetések","szakember hirdetések"],
];
const replace=text=>edits.reduce((value,[old,next])=>value.split(old).join(next),text);
async function session(){const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;return c;}
async function main(){
 await fs.mkdir(out,{recursive:true});
 const prior=JSON.parse(await fs.readFile("generated-artifacts/hu-slider/placement-release.json"));
 let c=await session();
 const plans=[],stamp=new Date().toISOString().replace(/\D/g,"");
 const backup="/szakmester.hu/private-data/advertising-name-backups/"+stamp;
 try{
  const html=await read(c,root+"index.html");
  assert(html,"Live entry missing");
  const bundle=html.toString().match(/(?:src|href)=["'](\/assets\/index[^"']+\.js)(?:\?[^"']*)?["']/)?.[1]?.slice(1);
  assert(bundle,"Live bundle missing");
  const names=["js/master-b2b.js","js/platform-shell-v1.js","js/hu-function-repairs-v2.js",
   "js/hu-content-completion.js","js/hu-approved-package-prices.js","js/hu-masters-admin.js",
   "js/admin-network.js","js/admin-i18n/hu.json","admin/master-ads-panel.php","admin/index.php",
   "services/HuSliderSeo.php","php/international-seo/site.json","data/approved-site-copy.json",
   "php/hu-route-integrity.php","sitemap.php","js/hu-approved-copy.js","php/hu-approved-copy.php",
   bundle,"index.html",".htaccess"];
  for(const [i,name] of names.entries()){
   if(i>0&&i%4===0){c.close();c=await session();}
   const before=name==="index.html"?html:await read(c,root+name);
   assert(before,"Required file missing: "+name);
   let text=replace(before.toString());
   if(["js/hu-approved-copy.js","php/hu-approved-copy.php"].includes(name)){
    assert.equal(sha(before),prior.files.find(p=>p.name===name)?.after,"Changed approved-copy baseline");
    text=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
   }
   if(name==="sitemap.php"){
    // Preserve the current sitemap implementation and normalize only public URLs.
    const marker="declare(strict_types=1);";
    assert(before.toString().includes(marker));
    text=before.toString().replace(marker,marker+"\nob_start(static fn(string $xml):string=>str_replace('/mesterek-hirdetesei','/szakember-hirdetesek',$xml));");
   }
   if(name===".htaccess"){
    const marker="# END HU CANONICAL WWW";
    assert(before.toString().includes(marker));
    text=before.toString().replace(marker,marker+"\n# BEGIN HU ADVERTISING NAME\nRewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$\nRewriteRule ^mesterek-hirdetesei(?:[.]html?|/(?:index[.]html?)?)?/?$ https://www.szakmester.hu/szakember-hirdetesek [R=301,L,NE]\n# END HU ADVERTISING NAME");
   }
   if(name==="index.html"){
    text=text.split("/"+bundle).join("/"+bundle+"?ads-name=20261107");
   }
   const next=Buffer.from(text);
   if(before.equals(next))continue;
   const baseline=out+"/baseline/"+name,candidate=out+"/candidate/"+name;
   await fs.mkdir(path.dirname(baseline),{recursive:true});
   await fs.mkdir(path.dirname(candidate),{recursive:true});
   await fs.writeFile(baseline,before,{mode:0o600});
   await fs.writeFile(candidate,next,{mode:0o600});
   if(name.endsWith(".php"))execFileSync("php",["-l",candidate],{stdio:"pipe"});
   if(name.endsWith(".js"))execFileSync("node",["--check",candidate],{stdio:"pipe"});
   if(name.endsWith(".json"))JSON.parse(text);
   plans.push({name,before,next});
  }
  await fs.writeFile(out+"/manifest.json",JSON.stringify(plans.map(p=>({name:p.name,before:sha(p.before),after:sha(p.next)})),null,2));
  console.log("Prepared and syntax-checked "+plans.length+" exact HU name/route changes.");
  if(!process.argv.includes("--live"))return;
  const receipt=[];
  for(const p of plans){
   c.close();c=await session();
   const saved=backup+"/"+p.name.replaceAll("/","_"),stage=root+p.name+".ads-name-stage";
   assert.equal(sha(await read(c,root+p.name)),sha(p.before),"Concurrent live change: "+p.name);
   await c.ensureDir(backup);
   await c.uploadFrom(Readable.from(p.before),saved);
   assert.equal(sha(await read(c,saved)),sha(p.before),"Backup readback");
   try{
    await c.uploadFrom(Readable.from(p.next),stage);
    assert.equal(sha(await read(c,stage)),sha(p.next));
    assert.equal(sha(await read(c,root+p.name)),sha(p.before));
    await c.rename(stage,root+p.name);
    assert.equal(sha(await read(c,root+p.name)),sha(p.next));
    receipt.push({name:p.name,before:sha(p.before),after:sha(p.next)});
    await fs.writeFile(out+"/release.json",JSON.stringify({backup,files:receipt,scope:"HU advertising feature name and URL only; no stored account, ad or category data changed"},null,2));
   }finally{await c.remove(stage).catch(()=>{});}
  }
  console.log("PASS: targeted live rename completed with verified private backups/readback.");
 }finally{c.close();}
}
main().catch(e=>{console.error("Advertising rename stopped:",e.name,e.code||"",e.message?.startsWith("Changed approved-copy")?"Baseline changed":"");process.exitCode=1;});
