"use strict";
const{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const{connect}=require("../logo-factory/cdp-client.cjs");
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const port=9234,p=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--remote-debugging-port="+port,"--user-data-dir=/tmp/hu-fluid-layout-check","about:blank"],{stdio:"ignore"});
  let b;
  try{
    for(let i=0;i<50;i++){try{b=await connect(port);break;}catch{await pause(150);}}
    if(!b)throw Error("Browser unavailable");
    await b.send("Page.enable");
    for(const route of ["/","/registration.php?country=hu&role=master"]){
      await b.send("Page.navigate",{url:"https://www.szakmester.hu"+route});await pause(3000);
      for(const width of [1280,1024,768,390]){
        await b.send("Emulation.setDeviceMetricsOverride",{width,height:850,deviceScaleFactor:1,mobile:width<600});
        await pause(350);
        const m=await b.evaluate(`(()=>{
          const main=document.querySelector("main"),style=document.querySelector("style[data-hu-public-width-style]");
          return{viewport:innerWidth,availableWidth:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,
            mainWidth:main?.getBoundingClientRect().width,fluid:document.documentElement.hasAttribute("data-hu-fluid-public"),
            noBreakpoint:style?!style.textContent.includes("@media"):null,
            maxWidth:main?getComputedStyle(main).maxWidth:null};
        })()`);
        console.log(JSON.stringify({route,width,...m}));
        assert(m.documentWidth<=m.viewport+2,"Horizontal overflow at "+route+" / "+width);
        if(route==="/"){assert(m.fluid&&m.noBreakpoint,"Public fluid rule must apply below desktop breakpoint");}
        else{assert(Math.abs(m.mainWidth-(m.availableWidth-32))<2,"Registration must fill available width");assert.equal(m.maxWidth,"none");}
      }
    }
    console.log("PASS live HU public fluid layout and registration at 1280/1024/768/390px; no account writes.");
  }finally{
    if(b){await b.send("Browser.close").catch(()=>{});b.close();}
    p.kill("SIGTERM");
  }
})().catch(error=>{console.error(error.message);process.exitCode=1;});
