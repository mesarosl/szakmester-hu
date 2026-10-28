"use strict";
// Read-only public presentation check: opens fictional examples, never accounts.
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{spawn}=require("node:child_process");
const {connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const dir=await fs.mkdtemp("/tmp/hu-worker-dialog-"),port=9492;
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  for(let i=0;i<60;i++){try{c=await connect(port);break;}catch{await wait(100);}}
  if(!c)throw Error("Capture browser did not start");
  await c.send("Page.enable");
  await c.send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/munkat-keresok"});
  for(let i=0;i<80;i++){
   if(await c.evaluate('!!document.querySelector(".worker-promo__card:not(.worker-promo__card--anonymous) .worker-promo__details-toggle")'))break;
   await wait(250);
  }
  await c.evaluate(`(()=>{const b=document.querySelector('.worker-promo__card:not(.worker-promo__card--anonymous) .worker-promo__details-toggle');b.scrollIntoView({block:'center'});window.__workerDialogScroll=scrollY;b.click();})()`);
  await wait(250);
  const metrics=await c.evaluate(`(()=>{const d=document.querySelector('[data-promo-details-dialog]'),p=d.querySelector('.worker-promo__portrait'),content=d.querySelector('.worker-promo__content'),badge=d.querySelector('.worker-promo__badge');const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};return {open:d.open,dialog:rect(d),portrait:rect(p),content:rect(content),badge:rect(badge),horizontalOverflow:d.scrollWidth>d.clientWidth+1,origin:!!d.querySelector('.worker-promo__origin'),age:!!d.querySelector('.worker-promo__age'),photo:!!d.querySelector('img'),categories:d.querySelectorAll('.worker-promo__category-summary p').length,languages:d.querySelectorAll('.worker-promo__language-list li').length,availability:d.querySelectorAll('.worker-promo__availability li').length,contacts:d.querySelectorAll('.worker-promo__detail-row').length,pageMoved:Math.abs(scrollY-window.__workerDialogScroll)>2};})()`);
  console.log("Desktop",metrics);
  const fields=await c.evaluate(`(()=>{const d=document.querySelector('[data-promo-details-dialog]');return {channels:[...d.querySelectorAll('.worker-contact-links [data-worker-contact]')].map(n=>({kind:n.dataset.workerContact,icon:!!n.querySelector('svg path'),disabled:n.getAttribute('aria-disabled')==='true',href:n.getAttribute('href'),text:n.textContent.trim(),prefix:getComputedStyle(n,'::before').content})),work:!!d.querySelector('.worker-desired-work > p')?.textContent.trim()};})()`);
  console.log("Public contact icons and desired work",fields);
  assert.deepEqual(fields.channels.map(c=>c.kind),["whatsapp","viber","email"]);
  assert(fields.channels.every(c=>c.icon)&&fields.work);
  assert(fields.channels.every(c=>c.prefix==="none"||c.prefix==="normal"),"legacy contact label duplicated the icon");
  assert(fields.channels.every(c=>!c.disabled||!c.href),"empty contact must not create an action");
  assert(metrics.open&&!metrics.horizontalOverflow&&!metrics.pageMoved);
  assert(metrics.dialog.x>=0&&metrics.dialog.y>=0&&metrics.dialog.right<=1441&&metrics.dialog.bottom<=1001);
  assert(metrics.portrait.right<=metrics.content.x+1,"photo overlaps the public data");
  assert(metrics.badge.bottom<=metrics.portrait.bottom+1&&metrics.badge.right<=metrics.portrait.right+1,"example badge escaped its photo");
  assert(metrics.origin&&metrics.age&&metrics.photo&&metrics.categories===2&&metrics.languages>0&&metrics.availability>0&&metrics.contacts>0);
  const out="generated-artifacts/worker-dialog-fix";await fs.mkdir(out,{recursive:true});
  let shot=await c.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  await fs.writeFile(out+"/desktop.png",Buffer.from(shot.data,"base64"));
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await c.evaluate(`(()=>{const d=document.querySelector('[data-promo-details-dialog]');d.scrollTop=300;d.close();document.querySelector('.worker-promo__card--anonymous .worker-promo__details-toggle').click();})()`);
  await wait(100);
  const phone=await c.evaluate(`(()=>{const d=document.querySelector('[data-promo-details-dialog]'),r=d.getBoundingClientRect(),b=d.querySelector('.worker-promo__dialog-close').getBoundingClientRect();return {open:d.open,x:r.x,y:r.y,right:r.right,bottom:r.bottom,scrollTop:d.scrollTop,horizontalOverflow:d.scrollWidth>d.clientWidth+1,closeVisible:b.top>=0&&b.bottom<=innerHeight,anonymousPhotoCount:d.querySelectorAll('.worker-promo__portrait img').length};})()`);
  console.log("Mobile",phone);
  assert(phone.open&&phone.x>=0&&phone.y>=0&&phone.right<=391&&phone.bottom<=845&&phone.scrollTop===0&&!phone.horizontalOverflow&&phone.closeVisible);
  assert.equal(phone.anonymousPhotoCount,0);
  shot=await c.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  await fs.writeFile(out+"/mobile.png",Buffer.from(shot.data,"base64"));
 }finally{c?.close();browser.kill();await wait(150);await fs.rm(dir,{recursive:true,force:true,maxRetries:4,retryDelay:100});}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
