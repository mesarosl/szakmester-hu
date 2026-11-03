"use strict";
// Public navigation inspection only. Never submits registration/account forms.
const assert=require("node:assert/strict"),fs=require("node:fs");
const {connect}=require("../logo-factory/cdp-client.cjs");
const origin="https://www.szakmester.hu";
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const cases=[
 ["Regisztráció","Regisztráció","regisztracio",/regisztráció/i],
 ["Gépbérlés","Online piac és bérlés","webshop",/piac|bérlés/i],
 ["Munkát keresek","Állásbörze","munkat-keresok",/állás|munka/i],
 ["Javítási feladat","Munkabörze","munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",/munka/i],
 ["Szakembert keresek","Szakmesterek","szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",/szak|mester/i],
 ["Tippek és trükkök","Tippek és trükkök","tippek-trukkok",/tipp|hír/i],
 ["Kapcsolat","Kapcsolat","kontakt",/kapcsolat/i]
];
async function main(){
 const browser=await connect(),results=[];
 async function waitFor(expression,timeout=18000){
  const end=Date.now()+timeout;
  do{if(await browser.evaluate(expression))return;await pause(250);}while(Date.now()<end);
  throw Error("Timed out: "+expression);
 }
 try{
  await browser.send("Network.setCacheDisabled",{cacheDisabled:true});
  const from=Number(process.argv.find(arg=>arg.startsWith("--from="))?.slice(7)||0);
  for(const [index,[question,label,path,heading]]of cases.entries()){
   if(index<from)continue;
   const mobile=index===cases.length-1;
   await browser.send("Emulation.setDeviceMetricsOverride",{width:mobile?390:1280,height:900,deviceScaleFactor:1,mobile});
   await browser.send("Page.navigate",{url:origin+"/"});
   await waitFor(`!!document.querySelector('#szakmester-ibox')?.shadowRoot?.querySelector('#user-input')`);
   await pause(3000);
   await browser.evaluate(`(()=>{
     sessionStorage.removeItem('ibox-nav-forward');
     const root=document.querySelector('#szakmester-ibox').shadowRoot;
     root.querySelector('#user-input').value=${JSON.stringify(question)};
     root.querySelector('form').requestSubmit();
   })()`);
   await waitFor(`!!document.querySelector('#szakmester-ibox')?.shadowRoot.querySelector('.msg.bot a')`);
   const link=await browser.evaluate(`document.querySelector('#szakmester-ibox').shadowRoot.querySelector('.msg.bot a').href`);
   assert.equal(new URL(link).origin,origin);
   await browser.evaluate(`(()=>{
     // Existing capture handlers may stop propagation, so observe the exact
     // menu activation rather than adding a later document click listener.
     for(const anchor of document.querySelectorAll('header a[href],footer a[href]')){
       const original=anchor.click;
       anchor.click=function(){
         sessionStorage.setItem('ibox-nav-forward',JSON.stringify({href:this.href,label:this.innerText||this.textContent}));
         return original.call(this);
       };
     }
     document.querySelector('#szakmester-ibox').shadowRoot.querySelector('.msg.bot a').click();
   })()`);
   await pause(3500);
   const state=await browser.evaluate(`({
     url:location.href,forwarded:JSON.parse(sessionStorage.getItem('ibox-nav-forward')||'null'),
     headings:[...document.querySelectorAll('h1,h2')].map(x=>x.innerText),
     footerCount:document.querySelectorAll('footer').length,
     horizontalOverflow:document.documentElement.scrollWidth>innerWidth+2
   })`);
   assert(state.forwarded,label+": navigation did not reach the real site menu");
   assert.equal(state.forwarded.href,link,label+": menu target differs");
   assert(heading.test(state.headings.join(" ")),label+": wrong page heading");
   assert.equal(state.footerCount,1,label+": missing/duplicate footer");
   assert(!state.horizontalOverflow,label+": horizontal overflow");
   results.push({question,label,path,viewport:mobile?"mobile":"desktop",...state});
   console.log("PASS",label,state.url,"via existing menu; one footer; no overflow");
  }
  fs.mkdirSync("generated-artifacts/ibox",{recursive:true});
  fs.writeFileSync("generated-artifacts/ibox/navigation-live.json",JSON.stringify(results,null,2));
 }finally{browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
