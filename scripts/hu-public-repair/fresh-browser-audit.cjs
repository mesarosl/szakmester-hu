"use strict";
const fs=require("node:fs/promises"),{connect}=require("../logo-factory/cdp-client.cjs");
const origin="https://www.szakmester.hu",out="generated-artifacts/hu-fresh-audit";
const pages=[
 ["home","/"],
 ["category-detail","/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/asztalos-beepitett-butor"],
 ["masters","/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"],
 ["jobs","/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"],
 ["seekers","/#/munkat-keresok"],["tips","/#/tippek-trukkok"],["ads","/#/mesterek-hirdetesei"],
 ["shop-entry","/#/webshop"],["rental","/premium-shop/index.php?type=rental"],["sale","/premium-shop/index.php?type=sale"],
 ["sos","/sos-mentoszolgalat.php"],["login","/registration.php?country=hu&role=master&mode=login"],
 ["registration","/registration.php?country=hu&role=master"],["contact","/#/kontakt"],
 ["terms","/#/aszf"],["privacy","/#/adatvedelem"],["cookies","/#/cookie-kezeles"],
 ["pricing","/#/arjegyzek"],["imprint","/#/impresszum"],["rules","/#/szabalyzat"],
 ["about","/#/rolunk"],["ad-create","/#/hirdetes-feladasa"],
 ["unknown","/this-audit-route-does-not-exist-20261017"]
];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const snapshot=`(()=>{
const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden';
const main=document.querySelector('main')||document.querySelector('#master-market')||document.body;
const text=main.innerText;
return {url:location.href,title:document.title,width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,
 headings:[...document.querySelectorAll('h1,h2,h3')].filter(visible).map(n=>n.innerText.trim()).filter(Boolean).slice(0,28),
 text:text.slice(0,19000),
 fields:[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(visible).map(n=>({tag:n.tagName,type:n.type,name:n.name,placeholder:n.getAttribute('placeholder'),required:n.required,disabled:n.disabled,options:n.tagName==='SELECT'?n.options.length:undefined})),
 buttons:[...document.querySelectorAll('button')].filter(visible).map(n=>({text:n.innerText.trim().slice(0,100),aria:n.getAttribute('aria-label'),disabled:n.disabled})).filter(x=>x.text||x.aria).slice(0,45),
 mainLinks:[...main.querySelectorAll('a[href]')].filter(visible).map(n=>({text:n.innerText.trim().slice(0,90),href:n.getAttribute('href')})).filter(x=>x.text).slice(0,45),
 categoryButtons:document.querySelectorAll('button[data-category]:not([data-category=""])').length,
 errors:(window.__HU_READONLY_AUDIT_ERRORS||[]).slice(0,15),
 failedOwnResources:performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)&&r.responseStatus>=400).map(r=>({url:r.name,status:r.responseStatus})).slice(0,20),
 footer:{present:!!document.querySelector('footer'),last:document.querySelector('footer')?.getBoundingClientRect().bottom+scrollY,documentHeight:document.documentElement.scrollHeight}
};})()`;
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const c=await connect(9229),data={at:new Date().toISOString(),scope:"Live browser, public pages only, no submissions.",pages:[],interactions:[]};
 try{
  await c.send("Page.enable");
  await c.send("Page.addScriptToEvaluateOnNewDocument",{source:`window.__HU_READONLY_AUDIT_ERRORS=[];addEventListener('error',e=>window.__HU_READONLY_AUDIT_ERRORS.push({message:String(e.message||'').slice(0,300),file:e.filename||''}));addEventListener('unhandledrejection',e=>window.__HU_READONLY_AUDIT_ERRORS.push({message:String(e.reason?.message||e.reason||'').slice(0,300)}));`});
  await c.send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  for(const [name,path]of pages){
   await c.send("Page.navigate",{url:origin+path});await pause(name==="home"?5000:2600);
   const result=await c.evaluate(snapshot);result.name=name;
   data.pages.push(result);
   if(["category-detail","jobs","contact","sos","pricing","imprint","sale"].includes(name)){
    const capture=await c.send("Page.captureScreenshot",{format:"jpeg",quality:70});
    await fs.writeFile(out+"/"+name+".jpg",Buffer.from(capture.data,"base64"));
   }
   if(name==="sale"){
    await c.evaluate(`document.querySelector('button[data-category="SHOP425_001"]')?.click()`);await pause(600);
    const selected=await c.evaluate(`({category:new URLSearchParams(location.search).get('category'),active:document.querySelector('button[data-category="SHOP425_001"]')?.getAttribute('aria-pressed'),result:document.getElementById('market-count')?.innerText})`);
    data.interactions.push({name:"original-sale-category",...selected});
    await c.send("Page.reload");await pause(2300);
    data.interactions.push({name:"category-reload",...await c.evaluate(`({category:new URLSearchParams(location.search).get('category'),active:document.querySelector('button[data-category="SHOP425_001"]')?.getAttribute('aria-pressed')})`)});
   }
   await fs.writeFile(out+"/browser.json",JSON.stringify(data,null,2));
   console.log(JSON.stringify({name,url:result.url,headings:result.headings.slice(0,5),fields:result.fields.length,categoryButtons:result.categoryButtons,errors:result.errors.length,ownFailed:result.failedOwnResources.length}));
  }
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:1000,deviceScaleFactor:1,mobile:true});
  for(const [name,path]of [["mobile-home","/"],["mobile-contact","/#/kontakt"],["mobile-rental","/premium-shop/index.php?type=rental"]]){
   await c.send("Page.navigate",{url:origin+path});await pause(3200);
   let result=await c.evaluate(snapshot);result.name=name;data.pages.push(result);
   if(name==="mobile-home"){
    const menu=await c.evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&/Menü/.test((b.getAttribute('aria-label')||'')+' '+b.textContent));if(!b)return {found:false};b.click();return {found:true,label:b.getAttribute('aria-label'),expanded:b.getAttribute('aria-expanded')};})()`);await pause(300);
    const links=await c.evaluate(`[...document.querySelectorAll('header a,nav a')].filter(a=>{const r=a.getBoundingClientRect();return r.width&&r.height&&r.top>=0&&r.top<innerHeight;}).map(a=>a.innerText.trim()).filter(Boolean)`);
    data.interactions.push({name:"mobile-menu",...menu,visibleLinks:links});
   }
   const capture=await c.send("Page.captureScreenshot",{format:"jpeg",quality:75});await fs.writeFile(out+"/"+name+".jpg",Buffer.from(capture.data,"base64"));
   console.log(JSON.stringify({name,width:result.width,scrollWidth:result.scrollWidth,fields:result.fields.length,categories:result.categoryButtons}));
  }
  await fs.writeFile(out+"/browser.json",JSON.stringify(data,null,2));
 }finally{c.close();}
})().catch(e=>{console.error("Read-only browser audit interrupted:",e.message);process.exitCode=1;});
