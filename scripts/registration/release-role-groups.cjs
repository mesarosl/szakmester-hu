"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {parseHTML}=require("../node_modules/linkedom"),{connect,read,sha}=require("../daily-tips/remote.cjs");
const local="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/",out="generated-artifacts/registration-roles";
(async()=>{
 const baseline=JSON.parse(await fs.readFile(out+"/baseline/manifest.json","utf8"));
 const old=await fs.readFile(out+"/baseline/registration-hu.php","utf8"),next=await fs.readFile(local+"registration-hu.php","utf8");
 const marker='<div id="registration-status"';
 assert.equal(next.slice(next.indexOf(marker)),old.slice(old.indexOf(marker)),"Registration forms and behavior must remain unchanged");
 execFileSync("php",["-l",local+"registration-hu.php"],{stdio:"ignore"});
 const roles=["master","megrendelo","worker"],titles=["Szakember / Cég regisztráció","Megbízás / Feladat hirdetése","Álláskeresői profil / Hirdetés"];
 for(const role of roles){
  const html=execFileSync("php",["-r",`$context=['country'=>'hu','brand'=>'Szakmester.hu'];$role='${role}';$_GET=['view'=>'form'];require '${local}registration-hu.php';`],{encoding:"utf8"});
  const {document}=parseHTML(html),cards=[...document.querySelectorAll("[data-role-choice]")];
  assert.deepEqual(cards.map(c=>c.dataset.roleChoice),roles);
  assert.deepEqual(cards.map(c=>c.querySelector("strong").textContent),titles);
  assert(cards.every(c=>c.querySelector(".registration-role-description").textContent.length>30));
  assert.equal(document.querySelector('[data-role-choice][aria-current="page"]').dataset.roleChoice,role);
  assert(cards.every(c=>c.getAttribute("href").includes("view=form")));
 }
 console.log("PASS all three role titles, descriptions, order, current selection, preview links and unchanged forms");
 const c=await connect(),stamp=Date.now(),receipt={backup:"/szakmester.hu/private-data/registration-role-backups/"+stamp,files:[]};
 try{
  for(const p of baseline){assert.equal(sha(await read(c,remote+p.name)),p.sha,"Live drift: "+p.name);}
  await c.ensureDir(receipt.backup);
  for(const name of ["css/common-registration-hu.css","registration-hu.php"]){
   const bytes=await fs.readFile(local+name),before=await read(c,remote+name),expected=baseline.find(p=>p.name===name).sha;
   assert.equal(sha(before),expected);
   const backup=receipt.backup+"/"+name.replaceAll("/","_");
   await c.uploadFrom(Readable.from(before),backup);assert.equal(sha(await read(c,backup)),expected);
   const stage=remote+name+".stage-"+stamp+(name.endsWith(".css")?".css":".php");
   try{
    await c.uploadFrom(Readable.from(bytes),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
    assert.equal(sha(await read(c,remote+name)),expected);
    await c.rename(stage,remote+name);assert.equal(sha(await read(c,remote+name)),sha(bytes));
    receipt.files.push({name,before:expected,after:sha(bytes)});
    await fs.writeFile(out+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live: "+name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
 }finally{c.close();}
 for(const role of roles){
  const response=await fetch("https://www.szakmester.hu/registration.php?view=form&role="+role+"&verify="+stamp);
  assert.equal(response.status,200);const {document}=parseHTML(await response.text());
  assert.deepEqual([...document.querySelectorAll(".registration-role-title")].map(e=>e.textContent),titles);
  assert.equal(document.querySelector('[data-role-choice][aria-current="page"]').dataset.roleChoice,role);
 }
 const css=await fetch("https://www.szakmester.hu/css/common-registration-hu.css?v=role-groups-1");
 assert.equal(css.status,200);assert.equal(sha(Buffer.from(await css.arrayBuffer())),sha(await fs.readFile(local+"css/common-registration-hu.css")));
 console.log("Live HTTP role pages and CSS verified.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
