"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const {connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const routes=["/","/szakember-kategoria-mester-kategoriak-mestersegek-leirasai","/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester","/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","/munkat-keresok","/tippek-trukkok","/rolunk","/kontakt","/mesterek-hirdetesei","/premium-shop/index.php","/sos-mentoszolgalat.php"];
routes.push("/aszf","/adatvedelem","/cookie-kezeles","/arjegyzek","/impresszum","/szabalyzat","/regisztracio/","/munka-feladas.php","/mester-adatlap-feladas.php","/munkakereso-jelentkezes.php");
const inspect=String.raw`(()=>{
 const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=="hidden"&&!n.closest('[hidden],[aria-hidden=true],dialog:not([open])');
 const box=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return{tag:n.tagName,id:n.id,cls:typeof n.className==="string"?n.className:"",review:n.getAttribute("data-review-section"),w:Math.round(r.width),max:s.maxWidth,x:Math.round(r.left),display:s.display,title:(n.querySelector("h1,h2,h3")?.textContent||n.textContent||"").trim().replace(/\s+/g," ").slice(0,95),parents:[n.parentElement,n.parentElement?.parentElement].filter(Boolean).map(p=>({tag:p.tagName,cls:typeof p.className==="string"?p.className:"",w:Math.round(p.getBoundingClientRect().width)}))}};
 const nodes=[...document.querySelectorAll('main,header,footer,section,[class*="wrap"],[class*="container"],[class*="shell"],[class*="__header"],[class*="__body"],[class*="__free"],[class*="__story"]')].filter(visible);
 const narrow=nodes.filter(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect(),max=parseFloat(s.maxWidth),centered=Math.abs(r.left-(document.documentElement.clientWidth-r.width)/2)<3;return r.width>400&&r.width<document.documentElement.clientWidth-80&&((Number.isFinite(max)&&max>=600&&r.width>=max-50)||(centered&&/(?:shell|wrap|container|banner-region|search__body|search__form|search__results)/.test(n.className)))}).map(box);
 const ads=[...document.querySelectorAll(".managed-banner-slot,.managed-banner,.sza-trial-slot,.banner-region,.banner-card,[data-ad-slot],[data-slot-number]")].filter(visible).map(box);
 const exact=document.querySelector('[data-review-section="1.269"]');
 return{url:location.href,title:document.title,fluid:document.documentElement.hasAttribute("data-hu-fluid-public"),widthVersion:window.HuPublicFluidWidths?.version||null,viewport:innerWidth,body:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,sections:document.querySelectorAll("section").length,forms:document.querySelectorAll("form").length,links:document.querySelectorAll("a[href]").length,narrow,ads,exact269:exact?box(exact):null,errors:[...document.querySelectorAll('[role="alert"]')].filter(visible).map(n=>n.textContent.trim().slice(0,100))};
})()`;
(async()=>{
 const mode=process.argv[2]||"audit",out="generated-artifacts/section-review-hu/widths-"+mode+".json";
 const requested=process.argv[3]?new Set(process.argv[3].split(",")):null;
 if(requested)routes.splice(0,routes.length,...routes.filter(route=>requested.has(route)));
 const staged=mode==="staged"?await fs.readFile(__dirname+"/public-widths.js","utf8"):null;
 let cursor=0;const results=[];
 await fs.mkdir("generated-artifacts/section-review-hu",{recursive:true});
 await Promise.all([0].map(async worker=>{
  const dir=await fs.mkdtemp("/tmp/hu-width-audit-"),port=Number(process.env.HU_WIDTH_AUDIT_CDP_PORT||9470)+worker;
  const browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
  let c;
  try{
   for(let i=0;i<90;i++){try{await fetch("http://127.0.0.1:"+port+"/json");break;}catch{await wait(100);}}
   c=await connect(port);await c.send("Page.enable");await c.send("Network.enable");await c.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm"]});
   while(cursor<routes.length){
    const route=routes[cursor++],url="https://www.szakmester.hu"+(route.endsWith(".php")||route==="/regisztracio/"?route:"/#"+route);
    // A route-by-route layout audit must not retain another page's React/legacy DOM.
    await c.send("Page.navigate",{url:"about:blank"});await wait(100);
    await c.send("Emulation.setDeviceMetricsOverride",{width:1920,height:1100,deviceScaleFactor:1,mobile:false});
    await c.send("Page.navigate",{url});await wait(route==="/"?9500:6500);
    await c.evaluate("scrollTo(0,document.documentElement.scrollHeight)");await wait(1000);
    if(staged)await c.evaluate(`(()=>{const nodes=[...document.querySelectorAll("section,article,form,input,button,a")],ids=nodes.map(n=>n.getAttribute("data-review-section")),hrefs=nodes.map(n=>n.getAttribute("href")),text=document.body.textContent;(0,eval)(${JSON.stringify(staged)});if(text!==document.body.textContent||nodes.some((n,i)=>n!==document.querySelectorAll("section,article,form,input,button,a")[i]||n.getAttribute("data-review-section")!==ids[i]||n.getAttribute("href")!==hrefs[i]))throw Error("Width update changed original content, order, links or IDs");return true})()`);
    const normal=await c.evaluate(inspect);
    await c.send("Emulation.setDeviceMetricsOverride",{width:3440,height:1440,deviceScaleFactor:1,mobile:false});await wait(250);
    const large=await c.evaluate(inspect);
    const responsive=[];
    if(mode==="after")for(const width of [2560,1920,1366,1024,768,390]){
     await c.send("Emulation.setDeviceMetricsOverride",{width,height:1100,deviceScaleFactor:1,mobile:width<600});await wait(250);
     const s=await c.evaluate(`({body:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,fluid:document.documentElement.hasAttribute("data-hu-fluid-public"),widthVersion:window.HuPublicFluidWidths?.version||null})`);
     responsive.push({viewport:width,body:s.body,scroll:s.scroll,fluid:s.fluid,widthVersion:s.widthVersion});
    }
    results.push({route,normal,large,responsive});
    await fs.writeFile(out,JSON.stringify(results,null,2));
    console.log(route+" narrow="+large.narrow.length+" ads="+large.ads.length+" overflow="+(large.scroll>3440+1)+" title="+large.title.slice(0,45));
    if(route==="/")console.log("HOME ADS",JSON.stringify(large.ads.map(n=>({id:n.review,cls:n.cls,width:n.w}))));
    if(mode==="after"&&route==="/"){
     await c.send("Emulation.setDeviceMetricsOverride",{width:1920,height:1100,deviceScaleFactor:1,mobile:false});
     await c.evaluate('document.querySelector(".banner-region--bottom").scrollIntoView({block:"center"})');await wait(250);
     const shot=await c.send("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
     await fs.writeFile("generated-artifacts/section-review-hu/advert-wide-1920.jpg",Buffer.from(shot.data,"base64"));
    }
   }
  }finally{c?.close();browser.kill();await wait(150);await fs.rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100});}
 }));
 await fs.writeFile(out,JSON.stringify(results,null,2));
 if(mode==="after"){
  const failed=results.filter(p=>!p.normal.fluid||!p.large.fluid||[p.normal,p.large,...p.responsive].some(s=>s.scroll>s.viewport+1||s.widthVersion!=="hu-public-responsive-widths-20261019-3"));
  if(failed.length)throw Error("Width/overflow verification failed: "+failed.map(p=>p.route).join(", "));
 }
 console.log("Saved "+out);
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
