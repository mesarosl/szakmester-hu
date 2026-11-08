"use strict";
// Public-page navigation only: no authentication, cart changes or order submission.
const {spawn}=require("node:child_process"),fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {connect}=require("../logo-factory/cdp-client.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const profile=await fs.mkdtemp("/tmp/compact-shop-browser-");
 const proc=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9333","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let browser;
 try{
  for(let n=0;n<60;n++){try{browser=await connect(9333);break;}catch{await pause(150);}}
  assert(browser,"Browser startup");
  const origin=process.argv[2]||"http://127.0.0.1:80/szakmester";
  async function ready(expression){for(let n=0;n<80;n++){if(await browser.evaluate(expression))return;await pause(150);}throw Error("Page not ready: "+expression);}
  for(const width of [1366,390]){
   await browser.send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<600});
   for(const selector of [".sm-market-gallery",".sm-card-description",".sm-card-link"]){
    await browser.send("Page.navigate",{url:origin+"/premium-shop/index.php"});
    await ready('document.querySelectorAll(".market-product-card").length===2');
    const sizes=await browser.evaluate(`(()=>{const cards=[...document.querySelectorAll('.market-product-card')],r=cards[0].getBoundingClientRect(),second=cards[1].getBoundingClientRect();return {width:r.width,height:r.height,image:cards[0].querySelector('.sm-market-gallery').getBoundingClientRect().height,sameRow:Math.abs(r.top-second.top)<2,overflow:document.documentElement.scrollWidth>innerWidth}})()`);
    assert(sizes.width<=242&&sizes.height<540,"Oversized product card: "+JSON.stringify(sizes));
    assert(sizes.sameRow&&!sizes.overflow,"Responsive card layout: "+JSON.stringify(sizes));
    const position=await browser.evaluate(`(()=>{const n=document.querySelector('.market-product-card ${selector}');n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    await browser.send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",clickCount:1,...position});
    await browser.send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",clickCount:1,...position});
    await ready('location.pathname.endsWith("/product.php")&&!!document.querySelector("#market-product-detail")');
    assert(await browser.evaluate('!!document.querySelector(".market-product-description")'),"Full product description missing");
    console.log("PASS",origin,width,selector,JSON.stringify(sizes));
   }
  }
 }finally{browser?.close();proc.kill("SIGTERM");await pause(250);await fs.rm(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
