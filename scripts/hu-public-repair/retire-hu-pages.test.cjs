"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const {oldPages,patchHtaccess,targetFor,MASTER,JOB}=require("./retire-hu-pages.cjs");
let checks=0;
for(const[name,target]of oldPages){assert.equal(targetFor("/"+name),"https://www.szakmester.hu"+target);checks++;}
for(const path of ["/index.html","/index.php","/index.htm/","/index.static.html"]){assert.equal(targetFor(path),"https://www.szakmester.hu/");checks++;}
assert.equal(targetFor("/index.php","",false),null);checks++;
for(const path of ["/kontakt.html","/kontakt/index.html","/kontakt/"]){assert.equal(targetFor(path,"source=menu"),"https://www.szakmester.hu/kontakt?source=menu");checks++;}
assert.equal(targetFor("/szakmesterek"),"https://www.szakmester.hu"+MASTER);checks++;
assert.equal(targetFor("/munkaborze"),"https://www.szakmester.hu"+JOB);checks++;
assert.equal(targetFor("/webshop","type=rental"),"https://www.szakmester.hu/premium-shop/index.php?type=rental");checks++;
for(const path of ["/",MASTER,JOB,"/kontakt","/tippek-trukkok","/tippek-trukkok/cikk","/szakmesterek/villanyszerelo","/admin/","/api/content.php","/php/ibox-chat.php","/master/dashboard.php","/registration.php","/latvanytervek/mester-megjelenes-20261015/munka-minta.webp"]){
 assert.equal(targetFor(path),null,path+" must remain usable");checks++;
}
const source=fs.readFileSync("artifacts/szakmester/public/.htaccess","utf8");
const patched=patchHtaccess(source);
assert.equal(patchHtaccess(patched),patched);checks++;
assert(patched.includes("DirectoryIndex index.php index.html"));checks++;
assert(patched.includes("# BEGIN SITE CONTENT PROTECTION"));checks++;
console.log("Single Hungarian edition:",checks,"redirect and preservation checks passed.");
