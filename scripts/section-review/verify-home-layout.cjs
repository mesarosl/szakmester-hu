"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{spawn}=require("node:child_process");
const {connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function run(){
 const profile=await fs.mkdtemp("/tmp/hu-home-layout-"),port=9452;
 const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  for(let i=0;i<90;i++){try{await fetch("http://127.0.0.1:"+port+"/json");break;}catch{await wait(100);}}
  c=await connect(port);await c.send("Page.enable");await c.send("Network.enable");
  await c.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm"]});
  if(process.env.HU_VERIFY_STABILITY)await c.send("Page.addScriptToEvaluateOnNewDocument",{source:`
    window.huMasterMounts={count:0,reparents:0};const seen=new WeakMap();
    for(const [proto,key] of [[Node.prototype,'insertBefore'],[Node.prototype,'appendChild'],[Element.prototype,'append'],[Element.prototype,'before']]){
      const original=proto[key];proto[key]=function(...args){
        const roots=args.filter(n=>n instanceof Element&&n.matches('.proba-test-ads'));
        const result=original.apply(this,args);
        for(const node of roots){if(!node.isConnected)continue;const previous=seen.get(node);if(previous&&previous!==node.parentElement)huMasterMounts.reparents++;if(!previous)huMasterMounts.count++;seen.set(node,node.parentElement);}
        return result;
      };
    }`});
  await c.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"no-preference"}]});
  const resize=width=>c.send("Emulation.setDeviceMetricsOverride",{width,height:1200,deviceScaleFactor:1,mobile:width<600});
  async function until(expression,message){
   for(let i=0;i<160;i++){if(await c.evaluate(expression))return;await wait(100);}
   console.log(await c.evaluate("JSON.stringify({tips:window.__huHomeTipsGalleryInstalled,masters:window.__huHomeMastersStrip,route:location.href,tipSections:[...document.querySelectorAll('[data-daily-tips]')].map(n=>({id:n.getAttribute('data-review-section'),cards:n.querySelectorAll('article').length})),masterSections:[...document.querySelectorAll('[data-proba-test-ads]')].map(n=>({id:n.getAttribute('data-review-section'),c:n.className})),gallery:document.querySelectorAll('[data-hu-home-gallery]').length,strip:document.querySelectorAll('[data-hu-home-masters-strip]').length,body:document.body.innerText.slice(0,120)})"));
   throw Error(message);
  }
  await resize(2560);
  await c.send("Page.navigate",{url:process.argv[2]||"https://www.szakmester.hu/"});
  await until("!!document.querySelector('[data-hu-home-gallery] .hu-home-tips-more')&&!!document.querySelector('[data-hu-home-masters-strip]')","Both home enhancements must initialize");
  await until("!!document.querySelector('[data-hu-home-masters-strip][data-review-section=\"1.227\"]')","Existing test block must retain 1.227");
  await wait(1500);
  const measurements=[];
  if(!process.env.HU_RESUME_LINKS){
  for(const [width,tipColumns,masterColumns] of [[2560,5,6],[1600,4,5],[1024,3,4],[768,3,4],[590,3,3],[390,3,2]]){
   await resize(width);await wait(300);
   const m=await c.evaluate(`(()=>{
    const tips=document.querySelector('[data-hu-home-gallery]'),grid=tips.querySelector('.daily-tips-cards');
    const masters=document.querySelector('[data-hu-home-masters-strip]'),mg=masters.querySelector('.proba-grid');
    const shown=selector=>[...document.querySelectorAll(selector)].filter(n=>n.getClientRects().length);
    const tc=shown('[data-hu-home-gallery] article.daily-tips-card'),mc=shown('[data-hu-home-masters-strip] .proba-card');
    const rows=nodes=>new Set(nodes.map(n=>Math.round(n.getBoundingClientRect().top))).size;
    const wrap=document.querySelector('#home-tips-sticky .sn-wrap'),ad=document.querySelector('[data-review-section="1.22"]'),map=masters.closest('.hu-map-activity,[data-hu-map-react]');
    const gap=ad.getBoundingClientRect().top-masters.getBoundingClientRect().bottom;
    const directlyAbove=!!(masters.compareDocumentPosition(ad)&Node.DOCUMENT_POSITION_FOLLOWING)&&gap>=-1&&gap<=150;
    return {width:innerWidth,available:document.documentElement.clientWidth,tipColumns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,tipShown:tc.length,tipTotal:grid.children.length,tipRows:rows(tc),tipWidth:tips.getBoundingClientRect().width,wrapWidth:wrap.getBoundingClientRect().width,masterColumns:getComputedStyle(mg).gridTemplateColumns.split(' ').length,masterShown:mc.length,masterRows:rows(mc),masterWidth:masters.getBoundingClientRect().width,masterTotal:mg.children.length,masterBeforeAd:directlyAbove,gap,masterNext:masters.nextElementSibling?.className,mapNext:map?.nextElementSibling?.className,adParent:ad.parentElement.className,masterInstances:document.querySelectorAll('[data-proba-test-ads]').length,overflow:document.documentElement.scrollWidth>innerWidth+1,ids:[tips.getAttribute('data-review-section'),masters.getAttribute('data-review-section')],imageFit:getComputedStyle(tc[0].querySelector('img')).objectFit};
   })()`);
   console.log(JSON.stringify(m));
   assert.equal(m.tipColumns,tipColumns);assert.equal(m.masterColumns,masterColumns);
   assert.equal(m.tipShown,Math.min(m.tipTotal,tipColumns*2));assert(m.tipRows<=2);
   assert.equal(m.masterShown,Math.min(m.masterTotal,masterColumns));assert.equal(m.masterRows,1);
   assert(m.masterBeforeAd&&m.masterInstances===1&&!m.overflow);
   assert.deepEqual(m.ids,["1.34","1.227"]);assert.equal(m.imageFit,"contain");
   if(width>=1600){assert(Math.abs(m.wrapWidth-(m.available-32))<2);assert(m.masterWidth>=m.available-33&&m.masterWidth<=m.available+1);}
   measurements.push(m);
  }
  await resize(2560);await wait(300);
  if(process.env.HU_VERIFY_STABILITY){
   await c.evaluate("document.querySelector('[data-hu-home-masters-strip]').scrollIntoView({block:'center'})");
   await wait(800);
   const top=await c.evaluate("document.querySelector('[data-hu-home-masters-strip]').getBoundingClientRect().top");
   for(let i=0;i<10;i++){
    await wait(800);
    const current=await c.evaluate("document.querySelector('[data-hu-home-masters-strip]').getBoundingClientRect().top");
    assert(Math.abs(current-top)<2,"Reading position must remain stable, not jump");
   }
   const mounts=await c.evaluate("huMasterMounts");
   assert.equal(mounts.reparents,0,"The master strip must never move between parents");
   assert.equal(mounts.count,1,"One original strip must mount directly at its final position");
   console.log("PASS: no master-strip reparenting or reading-position jumps over 8 seconds.");
  }
  await c.evaluate("document.querySelector('[data-hu-home-gallery]').scrollIntoView({block:'start'})");
  const firstPage=await c.evaluate("document.querySelector('.hu-home-tips-status').textContent");
  await wait(6400);
  const autoPage=await c.evaluate("document.querySelector('.hu-home-tips-status').textContent");
  assert.notEqual(autoPage,firstPage,"Automatic rotation changes the visible page");
  await c.evaluate("document.querySelector('.hu-home-tips-play').click()");
  assert.equal(await c.evaluate("document.querySelector('.hu-home-tips-play').getAttribute('aria-pressed')"),"true");
  await c.evaluate("document.querySelector('.hu-home-tips-next:not(:disabled)')?.click();document.querySelector('.hu-home-tips-prev:not(:disabled)')?.click()");
  await c.evaluate("const s=document.querySelector('[data-hu-home-gallery] input[type=search]');s.value='a';s.dispatchEvent(new Event('input',{bubbles:true}))");
  await wait(350);
  await c.evaluate("window.SectionReview.snapshot()");
  await wait(350);
  const search=await c.evaluate("(()=>{const s=document.querySelector('[data-hu-home-gallery]');return{matching:[...s.querySelectorAll('article.daily-tips-card')].filter(n=>!n.hidden).length,shown:[...s.querySelectorAll('article.daily-tips-card')].filter(n=>n.getClientRects().length).length,status:s.querySelector('.hu-home-tips-status').textContent}})()");
  assert(search.shown<=10);assert(search.matching>=search.shown);
  if(search.matching>10)assert(search.status.includes("a "+search.matching+" találatból"),"Search retains off-page matches");
  await c.evaluate("document.querySelector('[data-hu-home-gallery] .hu-tip-search__clear').click()");
  await wait(300);
  await c.evaluate("document.querySelector('[data-hu-home-gallery] article.daily-tips-card:not([data-hu-home-offpage]):not([hidden]) .daily-tip-open').click()");
  await until("!!document.querySelector('dialog[open]')","Original full-article modal must open");
  assert((await c.evaluate("document.querySelector('dialog[open]').textContent.length"))>150);
  await c.evaluate("document.querySelector('dialog[open]').querySelector('.daily-tip-close,button').click()");
  await until("!document.querySelector('dialog[open]')","Article modal must close");
  }
  await resize(390);await wait(300);
  await c.evaluate("document.querySelector('[data-hu-home-masters-strip] .hu-home-masters-controls button:last-child').click()");
  assert((await c.evaluate("document.querySelector('[data-hu-home-masters-strip] .hu-home-masters-controls p').textContent")).startsWith("3–4"));
  await c.evaluate("document.querySelector('[data-hu-home-masters-strip] .proba-card:not([data-hu-master-offpage]) [data-proba-open]').click()");
  await until("!!document.querySelector('#proba-test-dialog[open]')","Original test-card modal must open");
  await c.evaluate("document.querySelector('#proba-test-dialog .proba-close').click()");
  await resize(2560);await wait(300);
  await fs.mkdir("generated-artifacts/section-review-hu",{recursive:true});
  async function picture(selector,name){
   await c.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start'})`);await wait(500);
   const image=await c.send("Page.captureScreenshot",{format:"jpeg",quality:80,captureBeyondViewport:false});
   await fs.writeFile("generated-artifacts/section-review-hu/"+name+".jpg",Buffer.from(image.data,"base64"));
  }
  await picture("[data-hu-home-masters-strip]","masters-227-wide");
  await picture("[data-hu-home-gallery]","tips-134-wide");
  const total=await c.evaluate("document.querySelector('[data-hu-home-gallery] .daily-tips-cards').children.length");
  await c.evaluate("document.querySelector('.hu-home-tips-more').click()");
  await until("(location.hash.includes('tippek-trukkok')||location.pathname.includes('tippek-trukkok'))&&!document.querySelector('[data-hu-home-gallery]')","CTA must navigate in the same tab to Tips and remove homepage-only layout");
  await until("document.querySelector('#daily-tips .daily-tips-cards')?.children.length>0","Complete archive must load");
  assert.equal(await c.evaluate("document.querySelector('#daily-tips .daily-tips-cards').children.length"),total);
  assert.equal(await c.evaluate("document.querySelectorAll('[data-hu-home-offpage],.hu-home-tips-more').length"),0);
  await c.evaluate("[...document.querySelectorAll('nav a')].find(a=>a.textContent.trim()==='Főoldal').click()");
  await until("!!document.querySelector('[data-hu-home-gallery]')&&!!document.querySelector('[data-hu-home-masters-strip][data-review-section=\"1.227\"]')","Both layouts must recover after return navigation");
  console.log("PASS: responsive counts, exactly one master row, at most two tip rows, stable IDs, search, rotation, original dialogs, archive CTA and navigation.");
 }finally{
  c?.close();browser.kill();await wait(200);await fs.rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
 }
}
run().catch(error=>{console.error(error.stack);process.exitCode=1;});
