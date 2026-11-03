"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/hu-retirement/release",ORIGIN="https://www.szakmester.hu";
const MASTER="/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
const JOB="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
const SIGNUP="/registration.php?country=hu&role=";
const oldPages=[
 ["regisztracio/index.html",SIGNUP+"master"],
 ["regisztracio/mester/index.html",SIGNUP+"master"],
 ["regisztracio/munkas/index.html",SIGNUP+"worker"],
 ["regisztracio/megrendelo/index.html",SIGNUP+"megrendelo"],
 ["latvanytervek/mester-megjelenes-20261015/kartya.html",MASTER],
 ["latvanytervek/mester-megjelenes-20261015/adatlap.html",MASTER],
 ["latvanytervek/mester-fiok-attekintes-20261015/fiok.html","/master/dashboard.php"],
 ["latvanytervek/mester-fiok-zene-20261015/fiok.html","/master/dashboard.php"],
 ["latvanytervek/mester-fiok-zene-20261015/fiok-attekintes.html","/master/dashboard.php"],
 ["latvanytervek/mester-felugro-20261016/index.html",MASTER],
 ["latvanytervek/mester-premium-csomag-20261016/index.html","/arjegyzek"]
];
const publicRoutes=["kontakt","tippek-trukkok","rolunk","aszf","adatvedelem","cookie-kezeles","arjegyzek","impresszum","szabalyzat","mesterek-hirdetesei","hirdetes-feladasa","munkat-keresok",MASTER.slice(1),JOB.slice(1),"szakember-kategoria-mester-kategoriak-mestersegek-leirasai"];
const rules=[
 {pattern:"^index[.](?:php|html)/?$",target:"/",explicit:true},
 {pattern:"^index[.](?:htm|static[.]html)/?$",target:"/"},
 ...[["mester","master"],["munkas","worker"],["megrendelo","megrendelo"]].map(([old,role])=>({pattern:"^regisztracio/"+old+"(?:/index[.]html?)?/?$",target:SIGNUP+role})),
 {pattern:"^regisztracio(?:/index[.]html?)?/?$",target:SIGNUP+"master"},
 {pattern:"^latvanytervek/mester-fiok-[^/]+(?:/(?:fiok|fiok-attekintes|index)[.]html?)?/?$",target:"/master/dashboard.php"},
 {pattern:"^latvanytervek/mester-premium-csomag-[^/]+(?:/index[.]html?)?/?$",target:"/arjegyzek"},
 {pattern:"^latvanytervek/(?:mester-megjelenes|mester-felugro)-[^/]+(?:/(?:index|kartya|adatlap)[.]html?)?/?$",target:MASTER},
 {pattern:"^latvanytervek(?:/.*[.]html?)?/?$",target:"/"},
 {pattern:"^latvanytervek/[^.]+/?$",target:"/"},
 {pattern:"^szakmesterek(?:[.]html?|/index[.]html?)?/?$",target:MASTER},
 {pattern:"^munkaborze(?:[.]html?|/index[.]html?)?/?$",target:JOB},
 {pattern:"^webshop(?:[.]html?|/index[.]html?)?/?$",target:"/premium-shop/index.php"},
 {pattern:"^("+publicRoutes.join("|")+")(?:[.]html?|/(?:index[.]html?)?)/?$",target:"/$1"}
];
const BEGIN="# BEGIN HU SINGLE PUBLIC EDITION",END="# END HU SINGLE PUBLIC EDITION";
function block(){
 return [BEGIN,"# Only obsolete public entry points; native services and SEO/detail routes remain intact.","<IfModule mod_rewrite.c>","RewriteEngine On",...rules.flatMap(r=>[
  "RewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$",
  ...(r.explicit?['RewriteCond %{THE_REQUEST} "\\s/+index[.](?:php|html)(?:[/\\s?])" [NC]']:[]),
  "RewriteRule "+r.pattern+" "+ORIGIN+r.target+" [R=301,L,NE]"
 ]),"</IfModule>",END].join("\n");
}
function patchHtaccess(code){
 const start=code.indexOf(BEGIN),finish=code.indexOf(END);
 if(start>=0){assert(finish>start);return code.slice(0,start)+block()+code.slice(finish+END.length);}
 const marker="# END MANAGED SECURITY BASELINE";assert.equal(code.split(marker).length,2);
 return code.replace(marker,marker+"\n"+block());
}
function targetFor(pathname,query="",explicit=true){
 for(const r of rules){if(r.explicit&&!explicit)continue;const regex=new RegExp(r.pattern),input=pathname.replace(/^\//,"");
  if(regex.test(input)){const target=input.replace(regex,r.target);return ORIGIN+target+(query&&!target.includes("?")?"?"+query:"");}}
 return null;
}
async function redirectCheck(old,target){
 const response=await fetch(ORIGIN+"/"+old,{redirect:"manual",signal:AbortSignal.timeout(18000)});
 assert.equal(response.status,301,old+": not retired");
 assert.equal(response.headers.get("location"),ORIGIN+target,old+": wrong destination");
}
async function main(){
 assert(process.argv.includes("--live"),"Explicit --live required");
 fs.mkdirSync(OUT,{recursive:true});fs.chmodSync(OUT,0o700);
 const c=await connect(),receipt={redirected:[],deleted:[],directories:[]};
 const protectedFiles=["index.php","index.html","registration.php","php/hu-document-contract.php","admin-data/site-config.json","data/categories.json"];
 const metadata=async name=>{try{return JSON.stringify([await c.size(ROOT+"/"+name),(await c.lastMod(ROOT+"/"+name)).toISOString()]);}catch(e){if(e.code===550)return null;throw e;}};
 try{
  const protectedBefore=new Map();
  for(const name of protectedFiles)protectedBefore.set(name,await metadata(name));
  const htBefore=await read(c,ROOT+"/.htaccess");assert(htBefore);
  const copies=[];
  for(const[name,target]of oldPages){
   const before=await read(c,ROOT+"/"+name);
   if(!before)continue;
   assert(before.toString("utf8",0,2000).includes("<html")||before.toString("utf8",0,2000).includes("<!DOCTYPE"),"Not an HTML page: "+name);
   const dest=OUT+"/before/"+name;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,before,{mode:0o600});
   assert.equal(sha(fs.readFileSync(dest)),sha(before));copies.push({name,target,hash:sha(before)});
  }
  const htAfter=Buffer.from(patchHtaccess(htBefore.toString()));
  fs.writeFileSync(OUT+"/htaccess.before",htBefore,{mode:0o600});
  fs.writeFileSync(OUT+"/htaccess.after",htAfter,{mode:0o600});
  const stage=ROOT+"/.hu-retirement-"+crypto.randomBytes(8).toString("hex")+".bak";
  try{
   await c.uploadFrom(Readable.from([htAfter]),stage);assert.equal(sha(await read(c,stage)),sha(htAfter));
   assert.equal(sha(await read(c,ROOT+"/.htaccess")),sha(htBefore),"Concurrent routing edit");
   await c.rename(stage,ROOT+"/.htaccess");assert.equal(sha(await read(c,ROOT+"/.htaccess")),sha(htAfter));
  }finally{await c.remove(stage,true).catch(()=>{});}
  // Redirects must be working BEFORE any old public file is removed.
  for(const[name,target]of oldPages){await redirectCheck(name,target);receipt.redirected.push(name);}
  for(const p of ["/","/kontakt","/tippek-trukkok",MASTER,JOB,"/premium-shop/index.php","/registration.php?country=hu&role=master"]){
   const r=await fetch(ORIGIN+p,{signal:AbortSignal.timeout(18000)});
   assert(r.ok,p+": current page affected");
   assert((r.headers.get("content-type")||"").includes("text/html"),p+": not HTML");
  }
  for(const entry of copies){
   assert.equal(sha(await read(c,ROOT+"/"+entry.name)),entry.hash,"Old page changed before removal");
   await c.remove(ROOT+"/"+entry.name);assert.equal(await read(c,ROOT+"/"+entry.name),null);
   receipt.deleted.push(entry.name);fs.writeFileSync(OUT+"/receipt.json",JSON.stringify(receipt,null,2));
   console.log("Removed archived obsolete HTML:",entry.name);
  }
  for(const dir of ["regisztracio/mester","regisztracio/munkas","regisztracio/megrendelo","regisztracio","index.htm"]){
   try{if((await c.list(ROOT+"/"+dir)).length===0){await c.removeEmptyDir(ROOT+"/"+dir);receipt.directories.push(dir);}}
   catch(e){if(e.code!==550)throw e;}
  }
  for(const[name,before]of protectedBefore)assert.equal(await metadata(name),before,"Protected current file changed: "+name);
  for(const[name,target]of oldPages)await redirectCheck(name,target);
  fs.writeFileSync(OUT+"/receipt.json",JSON.stringify({...receipt,protectedCurrentFilesUnchanged:true},null,2));
  console.log("PASS:",receipt.deleted.length,"obsolete pages removed; existing pages and data preserved.");
 }finally{c.close();}
}
module.exports={oldPages,rules,block,patchHtaccess,targetFor,MASTER,JOB};
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
