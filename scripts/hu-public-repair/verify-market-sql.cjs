"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {connect}=require("../logo-factory/cdp-client.cjs");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const evidence={at:new Date().toISOString(),checks:[]},origin="https://www.szakmester.hu";
 async function get(path){const r=await fetch(origin+path,{signal:AbortSignal.timeout(20000)});const data=await r.json();assert.equal(r.status,200,path);assert.equal(data.ok,true,path);return data;}
 const sale=await get("/php/master-suite.php?action=categories&transaction_type=SALE");
 const rental=await get("/php/master-suite.php?action=categories&transaction_type=RENTAL");
 const b2b=await get("/php/master-ads.php?action=categories");
 assert.equal(sale.categories.length,535);assert.equal(rental.categories.length,100);assert.equal(b2b.categories.length,60);
 const original=require("../shop-catalog/approved-reference.json").groups.slice(0,49).flatMap(g=>g.categories.map(name=>({name,group:g.name})));
 const byKey=new Map(sale.categories.map(row=>[row.seed_key,row]));
 original.forEach((row,i)=>{const actual=byKey.get("SHOP425_"+String(i+1).padStart(3,"0"));assert(actual);assert.equal(actual.name,row.name);assert.equal(actual.main_block,row.group);});
 for(const category of ["SHOP425_001","SHOP425_425","SHOP210_101"]){
  const d=await get("/php/master-suite.php?action=products&type=sale&category="+category);
  assert(Array.isArray(d.products));evidence.checks.push({test:"sale filter",category,status:200});
 }
 await get("/php/master-suite.php?action=products&type=rental&category=SHOP210_001");
 const invalid=await fetch(origin+"/php/master-suite.php?action=products&category=not-valid");assert.equal(invalid.status,422);
 evidence.checks.push({test:"live SQL dictionaries and exact original names",sale:535,rental:100,b2b:60,originalNamesVerified:425});
 const login=await fetch(origin+"/admin/index.php?tab=online-market",{method:"POST",redirect:"manual",headers:{Origin:origin,"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({login_pw:process.env.SZAKMESTER_ADMIN_NEW_PASSWORD,login_role:"admin"}),signal:AbortSignal.timeout(20000)});
 assert.equal(login.status,302,"native admin login");
 const cookie=login.headers.getSetCookie().map(s=>s.split(";")[0]).join("; ");
 const admin=await fetch(origin+"/admin/index.php?tab=online-market",{headers:{Cookie:cookie},signal:AbortSignal.timeout(20000)});
 const html=await admin.text();assert.equal(admin.status,200);assert(html.includes('data-market-sql-status="connected"'));assert.equal((html.match(/data-market-reference-item/g)||[]).length,635);
 evidence.checks.push({test:"authenticated native admin SQL badge and preserved reference",status:200,referenceRows:635,sql:"connected"});
 const c=await connect(9230);const errors=[];
 try{
  // Finish the explicitly authorized provider inspection; do not leave a login open.
  const signedOut=await c.evaluate(`(()=>{if(location.origin!=='https://customerzone.loopia.rs')return false;const a=[...document.querySelectorAll('a[href]')].find(a=>/logout|odjav/i.test(a.getAttribute('href')+' '+a.textContent)&&new URL(a.getAttribute('href'),location.href).origin===location.origin);if(!a)return false;a.click();return true;})()`);
  if(signedOut)await sleep(2500);
  await c.send("Page.enable");await c.send("Runtime.enable");
  await c.send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await c.send("Page.navigate",{url:origin+"/premium-shop/index.php"});await sleep(7500);
  let data=await c.evaluate(`({categories:document.querySelectorAll('[data-category]:not([data-category=""])').length,error:!!document.querySelector('[data-category-retry]'),notice:document.getElementById('market-count')?.textContent})`);
  assert.equal(data.categories,635);assert.equal(data.error,false);evidence.checks.push({test:"public market category rendering",...data});
  await c.evaluate(`document.querySelector('[data-filter="rental"]').click()`);await sleep(1200);
  data=await c.evaluate(`({type:new URLSearchParams(location.search).get('type'),categories:document.querySelectorAll('[data-category]:not([data-category=""])').length})`);
  assert.equal(data.type,"rental");assert.equal(data.categories,100);evidence.checks.push({test:"rental tab",...data});
  await c.evaluate(`document.querySelector('[data-category="SHOP210_001"]').click()`);await sleep(1200);
  data=await c.evaluate(`({selected:new URLSearchParams(location.search).get('category'),error:document.getElementById('market-results')?.classList.contains('sm-error-view')})`);assert.equal(data.selected,"SHOP210_001");assert.equal(data.error,false);
  evidence.checks.push({test:"rental category click",...data});
  await c.evaluate(`document.querySelector('[data-filter="sale"]').click()`);await sleep(1000);
  await c.evaluate(`document.querySelector('[data-category="SHOP425_001"]').click()`);await sleep(1200);
  data=await c.evaluate(`({selected:new URLSearchParams(location.search).get('category'),error:document.getElementById('market-results')?.classList.contains('sm-error-view'),categories:document.querySelectorAll('[data-category]:not([data-category=""])').length})`);
  assert.equal(data.selected,"SHOP425_001");assert.equal(data.error,false);assert.equal(data.categories,535);
  evidence.checks.push({test:"original category click",...data});
  await c.send("Page.reload");await sleep(6000);
  data=await c.evaluate(`({selected:document.querySelector('button[data-category="SHOP425_001"]')?.getAttribute('aria-pressed'),error:!!document.querySelector('[data-market-retry]')})`);assert.equal(data.selected,"true");assert.equal(data.error,false);evidence.checks.push({test:"selected category survives reload",...data});
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:1000,deviceScaleFactor:1,mobile:true});await sleep(800);
  data=await c.evaluate(`({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,categories:document.querySelectorAll('[data-category]:not([data-category=""])').length})`);assert(data.scrollWidth<=data.width+1);evidence.checks.push({test:"mobile market bounds",...data});
  const image=await c.send("Page.captureScreenshot",{format:"jpeg",quality:75});await fs.writeFile("generated-artifacts/market-sql/mobile-market.jpg",Buffer.from(image.data,"base64"));
 }finally{c.close();}
 await fs.writeFile("generated-artifacts/market-sql/verification.json",JSON.stringify(evidence,null,2));
 console.log(JSON.stringify(evidence,null,2));
})().catch(e=>{console.error(e instanceof assert.AssertionError?e.message:"Market verification failed; sensitive details omitted.");process.exitCode=1;});
