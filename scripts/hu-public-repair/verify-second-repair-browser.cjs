"use strict";
const fs=require("node:fs/promises"),{connect}=require("../logo-factory/cdp-client.cjs");
const out="generated-artifacts/hu-second-repair",pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await connect(9229),results=[];
 try{
  await c.send("Page.enable");
  await c.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.__auditErrors=[];addEventListener('error',e=>window.__auditErrors.push(String(e.message)));addEventListener('unhandledrejection',e=>window.__auditErrors.push(String(e.reason?.message||e.reason)));`});
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:1000,deviceScaleFactor:1,mobile:true});
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/"});await pause(5000);
  results.push({test:"desktop-and-mobile-entry",...await c.evaluate(`({shop:[...document.querySelectorAll('a')].filter(a=>a.textContent.trim()==='Online piac és bérlés').map(a=>a.getAttribute('href')),width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,errors:window.__auditErrors})`)});
  await c.evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&/Menü/.test(b.textContent+' '+b.getAttribute('aria-label')));b?.click()})()`);
  await pause(600);
  results.push({test:"shadow-mobile-menu",...await c.evaluate(`({links:[...document.getElementById('platform-mobile-navigation')?.shadowRoot?.querySelectorAll('a')||[]].filter(a=>/Online piac és bérlés/.test(a.textContent)).map(a=>({text:a.textContent,href:a.href})),open:document.getElementById('platform-mobile-navigation')?.hidden===false})`)});
  const clicked=await c.evaluate(`(()=>{const a=[...document.getElementById('platform-mobile-navigation')?.shadowRoot?.querySelectorAll('a')||[]].find(a=>/Online piac és bérlés/.test(a.textContent));a?.click();return !!a})()`);
  await pause(3500);
  results.push({test:"mobile-shop-click",clicked,...await c.evaluate(`({url:location.href,title:document.title,categoryButtons:document.querySelectorAll('button[data-category]:not([data-category=""])').length,width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,previewLink:!!document.querySelector('[data-hu-shop-preview]'),errors:window.__auditErrors})`)});
  await fs.writeFile(out+"/market-after.jpg",Buffer.from((await c.send("Page.captureScreenshot",{format:"jpeg",quality:75})).data,"base64"));
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/#/hirdetes-feladasa"});await pause(4200);
  const form=await c.evaluate(`(()=>{const f=[...document.forms].find(f=>f.querySelector('input[placeholder="Kovács János"]'));if(!f)return {found:false};return {found:true,checkboxes:f.querySelectorAll('input[type=checkbox]').length,required:[...f.querySelectorAll('input,select')].filter(i=>i.required).map(i=>i.type),buttonDisabled:f.querySelector('button[type=submit]')?.disabled,validEmpty:f.checkValidity(),oldNotice:document.body.innerText.includes('jelenleg nem menti és nem továbbítja'),status:f.querySelector('[role=status]')?.textContent,errors:window.__auditErrors}})()`);
  results.push({test:"advertising-form-no-submission",...form});
  await c.evaluate(`document.querySelector('input[placeholder="Kovács János"]')?.closest('form')?.scrollIntoView({block:'start'})`);
  await fs.writeFile(out+"/advertising-after.jpg",Buffer.from((await c.send("Page.captureScreenshot",{format:"jpeg",quality:80})).data,"base64"));
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/this-audit-route-does-not-exist-20261017"});await pause(3400);
  results.push({test:"visible-404",...await c.evaluate(`({title:document.title,errorSection:document.querySelector('[data-hu-missing-page]')?.innerText,robots:document.querySelector('meta[name=robots]')?.content,errors:window.__auditErrors})`)});
  await fs.writeFile(out+"/not-found-after.jpg",Buffer.from((await c.send("Page.captureScreenshot",{format:"jpeg",quality:75})).data,"base64"));
  await fs.writeFile(out+"/browser-after.json",JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
