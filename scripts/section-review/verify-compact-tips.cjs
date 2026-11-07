"use strict";
// Read-only layout and archive verification; does not create or edit articles.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const {connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const out="generated-artifacts/hu-compact-tips";await fs.mkdir(out,{recursive:true});
 const profile=await fs.mkdtemp("/tmp/hu-compact-tips-");
 const browser=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=19858","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let c;
 try{
  for(let i=0;i<80&&!c;i++){try{c=await connect(19858)}catch{await wait(150)}}
  assert(c,"Browser unavailable");await c.send("Page.enable");await c.send("Network.enable");
  await c.send("Network.setCacheDisabled",{cacheDisabled:true});
  const results=[];
  for(const [label,url]of [["live","https://www.szakmester.hu/"],["preview","http://localhost:80/szakmester/"]]){
   if(process.argv.includes("--archive-only")&&label==="live")continue;
   await c.send("Emulation.setDeviceMetricsOverride",{width:1365,height:1000,deviceScaleFactor:1,mobile:false});
   await c.send("Page.navigate",{url});await wait(12000);
   for(const width of process.argv.includes("--archive-only")?[]:[320,390,768,1365,2560]){
    await c.send("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<600});await wait(500);
    const data=await c.evaluate(`(()=>{const section=document.querySelector('#daily-tips'),grid=section?.querySelector('.daily-tips-cards');const cards=[...section?.querySelectorAll('article.daily-tips-card')||[]];const visible=cards.filter(c=>c.getClientRects().length&&getComputedStyle(c).display!=='none');return{width:innerWidth,compact:document.documentElement.hasAttribute('data-hu-home-tips-two-rows'),all:cards.length,visible:visible.length,rows:new Set(visible.map(c=>Math.round(c.getBoundingClientRect().top))).size,columns:grid?getComputedStyle(grid).gridTemplateColumns.split(' ').length:0,duplicateVisible:!!document.querySelector('.sn-grid')?.getClientRects().length,first:visible[0]?.querySelector('h3')?.textContent,more:document.querySelector('.hu-home-tips-more')?.href,overflow:document.documentElement.scrollWidth>innerWidth+2}})()`);
    const geometry=await c.evaluate(`(()=>{const cards=[...document.querySelectorAll('#daily-tips .daily-tips-card')].filter(n=>n.getClientRects().length);return cards.map(n=>{const r=n.getBoundingClientRect(),a=n.querySelector('.hu-tip-permalink')?.getBoundingClientRect();return{width:r.width,height:r.height,linkInside:!a||a.bottom<=r.bottom+1}})})()`);
    results.push({label,width,...data,geometry});
    assert(geometry.every(r=>Math.abs(r.width-r.height)<1),label+" cards must be square at "+width);
    assert(Math.max(...geometry.map(r=>r.height))-Math.min(...geometry.map(r=>r.height))<1,label+" cards must match in size");
    assert(geometry.every(r=>r.linkInside),label+" article links must fit inside cards");
    assert(data.compact,label+" missing compact state");assert.equal(data.rows,2,label+" expected two actual card rows at "+width);
    assert.equal(data.visible,data.columns*2);assert.equal(data.duplicateVisible,false);assert(data.more?.includes("tippek-trukkok"));
    if([390,1365].includes(width)){
     await c.evaluate(`document.querySelector('#daily-tips').scrollIntoView({block:'start'})`);await wait(250);
     const shot=await c.send("Page.captureScreenshot",{format:"jpeg",quality:75});
     await fs.writeFile(out+"/"+label+"-"+width+".jpg",Buffer.from(shot.data,"base64"));
    }
    console.log(JSON.stringify(results.at(-1)));
   }
   // The existing link must restore all articles on the actual destination.
   await c.evaluate(`document.querySelector('.hu-home-tips-more').click()`);await wait(6000);
   for(let i=0;i<24;i++){
    if(await c.evaluate(`!!document.querySelector('#daily-tips article.daily-tips-card')`))break;
    await wait(500);
   }
   const archive=await c.evaluate(`(()=>{const cards=[...document.querySelectorAll('#daily-tips article.daily-tips-card')];return{url:location.href,all:cards.length,visible:cards.filter(c=>c.getClientRects().length&&getComputedStyle(c).display!=='none').length,compact:document.documentElement.hasAttribute('data-hu-home-tips-two-rows')}})()`);
   console.log(JSON.stringify({label,archive}));
   if(!archive.all)console.log(JSON.stringify(await c.evaluate(`({headings:[...document.querySelectorAll('h1,h2')].map(n=>n.textContent),body:document.body.innerText.slice(0,600),failed:performance.getEntriesByType('resource').filter(r=>r.responseStatus>=400).map(r=>({url:r.name,status:r.responseStatus}))})`)));
   assert(archive.url.includes("tippek-trukkok"));assert.equal(archive.compact,false);assert(archive.all>=26);assert.equal(archive.visible,archive.all);
   results.push({label,archive});console.log(JSON.stringify({label,archive}));
  }
  await fs.writeFile(out+(process.argv.includes("--archive-only")?"/archive-verification.json":"/verification.json"),JSON.stringify(results,null,2));
 }finally{c?.close();browser.kill("SIGTERM");await wait(600);await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
