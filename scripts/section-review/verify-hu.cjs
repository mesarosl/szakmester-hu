"use strict";
// Read-only HU browser inspection plus the requested numbering-reference export.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),assert=require("node:assert/strict"),{connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const directory=await fs.mkdtemp("/tmp/hu-section-numbers-"),port=9422;
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+directory,"about:blank"],{stdio:"ignore"});
 let c;try{
  for(let i=0;i<90;i++){try{await fetch("http://127.0.0.1:"+port+"/json");break}catch(e){await wait(100)}}
  c=await connect(port);await c.send("Page.enable");await c.send("Network.enable");
  await c.send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await c.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm","*.jpg","*.jpeg","*.png","*.webp"]});
  async function ready(){
   for(let i=0;i<120;i++){if(await c.evaluate("!!window.SectionReview&&!!document.querySelector('[data-review-section]')")){await wait(1100);return;}await wait(125);}
   throw Error("HU numbering did not initialize");
  }
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/"});await ready();
  const links=await c.evaluate('[...document.querySelectorAll(".site-desktop-navigation a")].map((a,i)=>({url:a.href,page:i+1,label:a.textContent.trim()}))');
  assert.equal(links.length,11,"All 11 main menu pages must be checked");
  let registry={},verified=[];
  for(const link of links){
   await c.send("Page.navigate",{url:link.url});await ready();
   const state=await c.evaluate("window.SectionReview.freeze();window.SectionReview.page()");
   assert.equal(state.page,link.page,link.label+" page number");
   assert(state.sections.length>0,link.label+" sections");
   const check=await c.evaluate(`(()=>{const rows=[...document.querySelectorAll("[data-review-section]")],header=rows.find(n=>n.tagName==="HEADER"),footer=[...rows].reverse().find(n=>n.tagName==="FOOTER");return {header:header?.getAttribute("data-review-section"),footer:footer?.getAttribute("data-review-section"),badges:document.querySelectorAll("#section-review-layer .review-number").length,layer:getComputedStyle(document.getElementById("section-review-layer")).position};})()`);
   if(check.header)assert.equal(check.header,link.page+".1");
   assert(check.badges>0);assert.equal(check.layer,"fixed");
   const coverage=await c.evaluate(`(()=>{const visible=n=>{const r=n.getBoundingClientRect();return r.width>=100&&r.height>=18&&n.getClientRects().length&&!n.closest("[hidden],[aria-hidden=true],dialog:not([open])")&&getComputedStyle(n).visibility!=="hidden"};const required=[...document.querySelectorAll("aside,.managed-banner,.banner-card,.listing-ad,.sza-trial__creative,section,article,form,fieldset,details,figure,video,iframe")].filter(visible).filter(n=>!n.classList.contains("network-map-finder"));return {missing:required.filter(n=>!n.hasAttribute("data-review-section")).map(n=>n.id||n.className||n.tagName),columns:[...document.querySelectorAll("aside")].filter(visible).length,adBlocks:[...document.querySelectorAll(".managed-banner,.banner-card,.sza-trial__creative")].filter(visible).length,mainAd:document.getElementById("hirdetes-1")?.getAttribute("data-review-section")};})()`);
   assert.deepEqual(coverage.missing,[],link.label+" has no unnumbered visible section, ad column or advert block");
   if(link.page===1){assert(coverage.columns>0,"Home advertisement columns inspected");assert(coverage.mainAd,"The reported missing advertisement column has its own number");}
   assert.equal(new Set(state.sections.map(r=>r.id)).size,state.sections.length,"Unique references: "+link.label);
   const snapshot=await c.evaluate("window.SectionReview.snapshot()");
   registry[state.route]=snapshot[state.route];
   for(const name of ["__menu","__pages"])if(snapshot[name])registry[name]={...registry[name],...snapshot[name]};
   verified.push({page:link.page,route:state.route,label:link.label,sections:state.sections.length,header:check.header,footer:check.footer,coverage,url:link.url});
   console.log("PASS "+link.page+" "+link.label+": "+state.sections.length+" parts, "+coverage.columns+" ad columns / "+coverage.adBlocks+" advert blocks; no unnumbered visible sections.");
  }
  for(const page of verified){
   const blocks=Object.values(registry[page.route].blocks);
   if(page.footer)assert(blocks.some(b=>b.tag==="footer"&&page.footer===page.page+"."+b.number),"Stored footer reference matches inspected page");
   if(page.coverage.mainAd)assert(blocks.some(b=>b.identity==="hirdetes-1"&&page.coverage.mainAd===page.page+"."+b.number),"Stored advertisement column matches the actual inspected reference");
  }
  await fs.writeFile("artifacts/szakmester/public/data/section-review.json",JSON.stringify({version:1,routes:registry},null,2));
  await fs.mkdir("generated-artifacts/section-review-hu",{recursive:true});
  await fs.writeFile("generated-artifacts/section-review-hu/verified-pages.json",JSON.stringify(verified,null,2));
  await c.send("Page.navigate",{url:"https://www.szakmester.hu/"});await ready();
  await c.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await wait(450);
  const mobile=await c.evaluate(`(()=>{const s=window.SectionReview.page();return {header:s.sections.find(r=>r.tag==="header")?.id||document.querySelector("header")?.getAttribute("data-review-section"),layerWidth:document.getElementById("section-review-layer").getBoundingClientRect().width,viewport:innerWidth}})()`);
  assert.equal(mobile.header,"1.1");assert(mobile.layerWidth<=mobile.viewport+1);
  console.log("PASS: HU-only mobile numbering; no other country inspected or modified.");
 }finally{c?.close();browser.kill();await wait(250);await fs.rm(directory,{recursive:true,force:true,maxRetries:8,retryDelay:150});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
