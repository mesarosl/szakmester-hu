"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
async function main(){
 const live=process.argv.includes("--live"),origin=live?"https://www.szakmester.hu/":"https://"+process.env.REPLIT_DEV_DOMAIN+"/szakmester/";
 const targets=await(await fetch("http://localhost:9238/json/list")).json(),page=targets.find(t=>t.type==="page");
 assert(page,"Capture browser must be running");
 const ws=new WebSocket(page.webSocketDebuggerUrl),pending=new Map();let id=0;
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 ws.onmessage=event=>{const data=JSON.parse(event.data);if(data.id&&pending.has(data.id)){const p=pending.get(data.id);pending.delete(data.id);data.error?p.reject(Error(data.error.message)):p.resolve(data.result);}};
 const call=(method,params={})=>new Promise((resolve,reject)=>{const request=++id;pending.set(request,{resolve,reject});ws.send(JSON.stringify({id:request,method,params}));});
 const evaluate=async expression=>{const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text+": "+r.exceptionDetails.exception?.description);return r.result.value;};
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const expected=JSON.parse(await fs.readFile("artifacts/szakmester/public/data/home-platform-promo.json"));
 const out="generated-artifacts/hu-home-ad-promo";await fs.mkdir(out,{recursive:true});const results=[];
 try{
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
  await call("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await call("Page.navigate",{url:origin+"?adpreview=1&adslide=1"});
  let ready=false;for(let i=0;i<90;i++){await delay(350);if(await evaluate(`Boolean(document.querySelector('#hirdetes-1[data-promo-mounted="true"]'))`)){ready=true;break;}}
  assert(ready,"Promo must successfully mount");
  const identity=await evaluate(`(()=>{const r=document.querySelector("#hirdetes-1");return{slots:document.querySelectorAll("#hirdetes-1").length,slides:r.querySelectorAll(".sza-trial__slide").length,promos:r.querySelectorAll(".sza-trial__slide--platform").length,old:document.querySelectorAll('[data-hu-approved-copy="home"]').length,title:document.title,description:document.head.querySelector('meta[name="description"]')?.content,h1:document.querySelectorAll("h1").length,paragraphs:[...r.querySelectorAll(".sza-trial__body--platform p")].map(n=>n.textContent),links:[...r.querySelector(".sza-trial__promo-links").querySelectorAll("a")].map(n=>({label:n.textContent,href:n.href})),metadata:[...r.querySelectorAll("meta[itemprop]")].map(n=>({key:n.getAttribute("itemprop"),value:n.content})),video:!!r.querySelector(".sza-trial__video")}})()`);
  assert.equal(identity.slots,1);assert.equal(identity.slides,6);assert.equal(identity.promos,6);assert.equal(identity.old,0);assert.equal(identity.h1,1);assert.equal(identity.video,false);
  assert.deepEqual(identity.paragraphs,expected.slides.flatMap(s=>s.paragraphs));assert.equal(identity.links.length,7);assert.equal(identity.metadata.length,4);
  await evaluate(`document.querySelector("#hirdetes-1 .sza-trial__button--pause").click()`);
  for(const width of [1280,390,320]){
   await call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<600});
   await delay(800);const slides=[];
   for(let index=0;index<6;index++){
    await evaluate(`(()=>{const r=document.querySelector("#hirdetes-1");r.querySelectorAll(".sza-trial__dot")[${index}].click();r.scrollIntoView({block:"start",behavior:"instant"});})()`);
    await delay(180);
    const photograph=await evaluate(`(async()=>{const s=document.querySelector("#hirdetes-1 .sza-trial__slide:not([hidden])"),img=s.querySelector(".sza-trial__image");if(!img.complete)await Promise.race([new Promise(resolve=>{img.addEventListener("load",resolve,{once:true});img.addEventListener("error",resolve,{once:true})}),new Promise(resolve=>setTimeout(resolve,6000))]);const image=img.getBoundingClientRect(),copyNode=s.querySelector(".sza-trial__copy"),copy=copyNode.getBoundingClientRect(),scrim=s.querySelector(".sza-trial__scrim"),rgb=getComputedStyle(copyNode).backgroundColor.match(/[\\d.]+/g)?.map(Number)||[];return{loaded:img.complete&&img.naturalWidth>0,visible:!img.hidden&&image.width>100&&image.height>100,noOverlay:Math.min(image.right,copy.right)-Math.max(image.left,copy.left)<1||Math.min(image.bottom,copy.bottom)-Math.max(image.top,copy.top)<1,noScrim:!scrim||getComputedStyle(scrim).display==="none",side:image.right<=copy.left+1?"left":image.left>=copy.right-1?"right":"stacked",dark:rgb.length>=3&&rgb[0]<65&&rgb[1]<85&&rgb[2]<130}})()`);
    assert(photograph.loaded&&photograph.visible&&photograph.noOverlay&&photograph.noScrim,`Photograph visible separately from text at ${width}/${index}`);
    const insideCreative=await evaluate(`(()=>{const s=document.querySelector("#hirdetes-1 .sza-trial__slide:not([hidden])"),box=s.querySelector(".sza-trial__creative").getBoundingClientRect();return [...s.querySelectorAll(".sza-trial__copy h2,.sza-trial__body--platform p")].every(node=>{const b=node.getBoundingClientRect();return b.top>=box.top-1&&b.bottom<=box.bottom+1&&b.left>=box.left-1&&b.right<=box.right+1})})()`);
    assert(insideCreative,`Full heading and paragraphs inside actual creative at ${width}/${index}`);
    assert(photograph.dark,`Site's dark palette at ${width}/${index}`);
    if(width>=850)assert.equal(photograph.side,index%2===0?"left":"right",`Alternating photograph side at ${width}/${index}`);
    const row=await evaluate(`(()=>{const r=document.querySelector("#hirdetes-1"),s=r.querySelector(".sza-trial__slide:not([hidden])"),c=s.querySelector(".sza-trial__copy"),b=c?.getBoundingClientRect(),frame=r.querySelector(".sza-trial__frame").getBoundingClientRect(),links=s.querySelector(".sza-trial__promo-links"),p=[...s.querySelectorAll(".sza-trial__body--platform p")],bad=p.filter(n=>{const x=n.getBoundingClientRect();return x.bottom>b.bottom+1||x.right>b.right+1||x.left<b.left-1||x.top<b.top-1});return{index:${index},frameHeight:frame.height,width:r.getBoundingClientRect().width,bodyClipped:bad.length,copyOverflow:c?c.scrollHeight-c.clientHeight:0,linkOverflow:links?links.scrollHeight-links.clientHeight:0,horizontal:document.documentElement.scrollWidth>innerWidth+1,image:s.querySelector(".sza-trial__image")?.getAttribute("src"),heading:s.querySelector("h2")?.textContent}})()`);
    assert(!row.horizontal,`No horizontal overflow at ${width}/${index}`);assert.equal(row.bodyClipped,0,`No cut-off text at ${width}/${index}`);assert(row.linkOverflow<=1,`No cut-off links at ${width}/${index}`);
    slides.push(row);
   }
   const previousHeight=width===1280?472.39:width===390?845.31:823.15;
   assert(Math.max(...slides.map(s=>s.frameHeight))<previousHeight*.95,"Every slide must be smaller than the preceding design at "+width);
   results.push({width,slides});await evaluate(`document.querySelectorAll("#hirdetes-1 .sza-trial__dot")[5].click()`);await delay(650);
   const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:82,captureBeyondViewport:false});
   await fs.writeFile(`${out}/${live?"live":"preview"}-${width}.jpg`,Buffer.from(capture.data,"base64"));
  }
  const report={environment:live?"Loopia":"preview",identity,results};
  await fs.writeFile(`${out}/${live?"live":"preview"}-audit.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({environment:report.environment,...identity,paragraphs:identity.paragraphs.length,measurements:results.map(r=>({width:r.width,slides:r.slides.length,height:r.slides[0].frameHeight}))},null,2));
 }finally{ws.close();}
}
main().catch(e=>{console.error("Ad promo audit:",e.message);process.exitCode=1;});
