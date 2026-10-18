"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process"),{Readable}=require("node:stream");
const {connect}=require("../logo-factory/cdp-client.cjs"),remote=require("../daily-tips/remote.cjs");
const sites=[["szakmester","www.szakmester.hu"],["fachmeister","www.fachmeister.eu"],["mojmajstor","www.mojmajstor.eu"],["werkbijons","www.werkbijons.eu"],["masterbun","www.masterbun.ro"],["dobrymistrz","dobrymistrz.pl"]];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let cursor=0;
 await Promise.all([0,1].map(async worker=>{
  const directory=await fs.mkdtemp("/tmp/section-review-browser-"),port=9410+worker;
  const process=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+directory,"about:blank"],{stdio:"ignore"});
  let c,ftp;
  try{
   for(let i=0;i<70;i++){try{await fetch("http://127.0.0.1:"+port+"/json");break;}catch(e){await wait(100);}}
   c=await connect(port);await c.send("Page.enable");await c.send("Network.enable");await c.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm","*.jpg","*.jpeg","*.png","*.webp"]});
   ftp=await remote.connect();
   while(cursor<sites.length){
    const [site,host]=sites[cursor++],origin="https://"+host;
    await c.send("Page.navigate",{url:origin+"/"});
    async function ready(){
     for(let i=0;i<90;i++){if(await c.evaluate("!!window.SectionReview&&!!document.querySelector('[data-review-section]')")){await wait(650);return;}await wait(150);}
     throw Error("Numbering unavailable: "+site);
    }
    await ready();
    const links=await c.evaluate(`(()=>{const out=new Map([["/",location.origin+"/"]]);for(const a of document.querySelectorAll("header a[href],nav a[href]")){try{const u=new URL(a.href);if(u.origin!==location.origin||u.protocol!=="https:")continue;const p=(u.hash.startsWith("#/")?u.hash.slice(1):u.pathname).split("?")[0];if(window.SectionReview.classify(p)<=11)out.set(p,u.href);}catch(e){}}return [...out.values()];})()`);
    let routes={},pages=0;const failures=[];
    for(const url of links.slice(0,28)){
     if(url!==origin+"/"){await c.send("Page.navigate",{url});await ready();}
     const snapshot=await c.evaluate("window.SectionReview.freeze()");
     Object.assign(routes,snapshot);pages++;
     const state=await c.evaluate("window.SectionReview.page()");
     const marks=await c.evaluate("document.querySelectorAll('#section-review-layer .review-number').length");
     if(!marks||!state.sections.length)failures.push(state.route);
    }
    if(failures.length)throw Error("Missing section references on "+site+": "+failures.join(","));
    const bytes=Buffer.from(JSON.stringify({version:1,routes},null,2)),name="/"+host.replace(/^www\./,"")+"/public_html/data/section-review.json";
    const before=await remote.read(ftp,name),stage=name+".capture-stage";
    await fs.writeFile("artifacts/"+site+"/public/data/section-review.json",bytes);
    if(remote.sha(await remote.read(ftp,name))!==remote.sha(before))throw Error("Concurrent registry change");
    try{await ftp.uploadFrom(Readable.from(bytes),stage);if(remote.sha(await remote.read(ftp,stage))!==remote.sha(bytes))throw Error("Snapshot mismatch");await ftp.rename(stage,name);}finally{await ftp.remove(stage).catch(()=>{});}
    await fs.mkdir("generated-artifacts/section-review",{recursive:true});
    await fs.writeFile("generated-artifacts/section-review/"+site+"-verification.json",JSON.stringify({site,pages,routeCount:Object.keys(routes).length,at:new Date().toISOString(),failures},null,2));
    console.log("PASS "+host+": "+pages+" menu pages, stable header-to-footer references captured/published.");
   }
  }finally{c?.close();ftp?.close();process.kill();await wait(250);await fs.rm(directory,{recursive:true,force:true,maxRetries:8,retryDelay:150});}
 }));
})().catch(error=>{console.error(error.message);process.exitCode=1;});
