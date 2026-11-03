"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{connect}=require("../logo-factory/cdp-client.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const browser=await connect(),out="generated-artifacts/ibox/click-verification";fs.mkdirSync(out,{recursive:true});
 const evaluate=code=>browser.evaluate("(()=>{const s=document.querySelector('#szakmester-ibox')?.shadowRoot;"+code+"})()");
 async function wait(code){for(let i=0;i<80;i++){try{if(await evaluate(code))return;}catch(e){if(!e.message.includes("Browser evaluation failed"))throw e;}await pause(200);}throw Error("Timed out: "+code);}
 async function shot(name){const r=await browser.send("Page.captureScreenshot",{format:"jpeg",quality:85});fs.writeFileSync(out+"/"+name+".jpg",Buffer.from(r.data,"base64"));}
 try{
  await browser.send("Network.setCacheDisabled",{cacheDisabled:true});
  await browser.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await browser.send("Page.navigate",{url:"https://www.szakmester.hu/#/tippek-trukkok"});
  await wait("return s&&s.querySelector('.launcher')&&!document.querySelector('#szakmester-ibox').hidden");
  await pause(3500);
  assert(await evaluate("return s.querySelector('#i-box').hidden"),"Panel auto-opened");
  await shot("closed-mobile");
  await evaluate("s.querySelector('.launcher').click()");
  await wait("return !s.querySelector('#i-box').hidden&&s.querySelector('.character-image').complete");
  await evaluate("s.querySelector('button[data-style=\"modern\"]').click()");
  await wait("return s.querySelector('.character-image').complete&&s.querySelector('.character-image').naturalWidth>0");
  assert(await evaluate("return s.querySelector('#ibox-title').textContent==='Max és Lea'&&s.querySelector('.character-image').src.includes('max-lea-piheno')"),"Young photographic pair must be named Max and Lea");
  assert(await evaluate("return [...s.querySelectorAll('.style-choices button')].every(b=>b.getBoundingClientRect().height>=40&&parseFloat(getComputedStyle(b).fontSize)>=12)"),"Pair choice must be legible and easy to tap");
  assert(await evaluate("return s.querySelector('#chat-messages').textContent.includes('Jó napot kívánok!')"),"Missing normal greeting");
  assert(await evaluate("const r=s.querySelector('#i-box').getBoundingClientRect();return r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight"),"Panel does not fit phone");
  await shot("modern-mobile");
  await evaluate("s.querySelector('#user-input').value='Budapest';s.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))");
  await wait("return s.querySelector('#chat-messages').textContent.includes('Budapest belterület')");
  assert(await evaluate("return s.querySelector('#chat-messages').textContent.includes('Győző')"),"Live Hungarian name day missing");
  await shot("weather-mobile");
  await evaluate("s.querySelector('button[data-style=\"folk\"]').click()");
  assert(await evaluate("return s.querySelector('#ibox-title').textContent==='Illés és Anna'&&s.querySelector('button[data-style=\"folk\"]').getAttribute('aria-pressed')==='true'"),"Older choice must update name and selection");
  await pause(400);
  await evaluate("s.querySelector('#user-input').value='Figyeljen';s.querySelector('#user-input').dispatchEvent(new Event('input',{bubbles:true}))");
  await pause(250);
  assert(await evaluate("return s.querySelector('.character-image').src.includes('illes-anna-figyel')"),"Folk listening gesture missing");
  await shot("folk-listening-mobile");
  await evaluate("s.querySelector('.motion-toggle').click();s.querySelector('#user-input').dispatchEvent(new Event('input',{bubbles:true}))");
  assert(await evaluate("return s.querySelector('.character-image').src.includes('piheno')"),"Motion off must stay idle");
  await evaluate("s.querySelector('.close-btn').click()");
  assert(await evaluate("return s.querySelector('#i-box').hidden"),"Close failed");
  await browser.send("Page.reload",{ignoreCache:true});
  await wait("return s&&s.querySelector('.launcher')&&!document.querySelector('#szakmester-ibox').hidden");
  assert(await evaluate("return s.querySelector('button[data-style=\"folk\"]')&&s.querySelector('button[data-style=\"modern\"]')"),"Both choices must stay visible");
  await pause(3200);
  assert(await evaluate("return s.querySelector('#i-box').hidden"),"Returning visitor auto-opened");
  await evaluate("s.querySelector('.launcher').click()");
  assert(await evaluate("return s.querySelector('.character-image').src.includes('illes-anna')"),"Character preference lost");
  await browser.send("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await shot("folk-desktop");
  fs.writeFileSync(out+"/result.json",JSON.stringify({passed:true,checks:["first load closed","click opens","normal greeting","mobile fit","live Budapest station","Hungarian name day","folk gesture","motion off","close","return load closed","style persisted"]},null,2));
  console.log("PASS: click-only opening, both styles, real HU weather/name day, gestures, motion control, mobile fit and return-visit privacy.");
 }finally{browser.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
