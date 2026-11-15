"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises");
const directory="generated-artifacts/ad-profile-layout";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const port=19339;
 const chrome=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--remote-debugging-port="+port,"--user-data-dir=/tmp/szakmester-profile-layout-browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;
  for(let i=0;i<80;i++){try{version=await(await fetch("http://127.0.0.1:"+port+"/json/version")).json();break;}catch{await sleep(150);}}
  if(!version)throw Error("Visual browser did not start");
  socket=new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  let serial=0;const pending=new Map();
  socket.addEventListener("message",event=>{const value=JSON.parse(event.data);if(value.id&&pending.has(value.id)){const item=pending.get(value.id);pending.delete(value.id);if(value.error)item.reject(Error(value.error.message));else item.resolve(value.result);}});
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
  const {targetId}=await call("Target.createTarget",{url:"about:blank"});
  const {sessionId}=await call("Target.attachToTarget",{targetId,flatten:true});
  const c=(method,params)=>call(method,params,sessionId);
  const evaluate=async expression=>(await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true})).result.value;
  await c("Page.enable");await c("Runtime.enable");
  await fs.mkdir(directory,{recursive:true});
  const report=[];
  const cardsOnly=process.argv.includes("--cards-only");
  const targets=[["preview","http://127.0.0.1:80/szakmester/#/szakmesterek"],["live","https://www.szakmester.hu/#/szakmesterek"]]
    .filter(([name])=>!process.argv.includes("--preview-only")||name==="preview")
    .filter(([name])=>!process.argv.includes("--live-only")||name==="live");
  for(const [name,url]of targets){
   await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
   await c("Page.navigate",{url});
   let ready=false;
   for(let i=0;i<100;i++){
    try{if(await evaluate('Boolean(window.HuAdvertiserProfile && document.querySelector(".hu-master-card [data-hu-ad-profile-v2-card-details]"))')){ready=true;break;}}
    catch(error){if(!/navigat|context|closed/i.test(error.message))throw error;}
    await sleep(300);
   }
   if(!ready)throw Error(name+" native cards did not load");
   await evaluate('document.querySelector(".hu-master-card").scrollIntoView({block:"start"})');
   await sleep(300);
   let shot=await c("Page.captureScreenshot",{format:"jpeg",quality:80,captureBeyondViewport:false});
   await fs.writeFile(directory+"/"+name+"-cards.jpg",Buffer.from(shot.data,"base64"));
   const cards=await evaluate('({count:document.querySelectorAll(".hu-master-card").length,formatted:document.querySelectorAll(".hu-master-card [data-hu-ad-profile-v2-card-details]").length,origins:document.querySelectorAll(".hu-master-card[data-ad-origin-country]").length,overflow:document.documentElement.scrollWidth>innerWidth})');
   if(cardsOnly){
    async function checkCardControls(){
     const result=await evaluate(`(()=>{
       const cards=[...document.querySelectorAll(".hu-master-card")],failures=[];
       let hearts=0,messaging=0;
       for(const card of cards){
         const bounds=card.getBoundingClientRect(),heart=card.querySelector(".sm-fav-btn");
         if(heart){hearts++;const r=heart.getBoundingClientRect();if(r.left<bounds.left+2||r.right>bounds.right-2||r.top<bounds.top||r.bottom>bounds.bottom)failures.push({id:card.dataset.masterId,issue:"heart outside card"});}
         for(const anchor of card.querySelectorAll(".hu-ad-profile-v2-contact-icon--viber,.hu-ad-profile-v2-contact-icon--whatsapp")){
           messaging++;const icon=anchor.querySelector("svg")?.getBoundingClientRect(),r=anchor.getBoundingClientRect();
           if(!icon||icon.width<24||icon.height<24||!anchor.querySelector(".hu-ad-profile-v2-app-name")||r.left<bounds.left||r.right>bounds.right)failures.push({id:card.dataset.masterId,issue:"messaging icon too small or clipped"});
         }
       }
       return {width:innerWidth,hearts,messaging,failures};
     })()`);
     console.log(JSON.stringify({name,cardControls:result}));
     if(!result||result.failures.length)throw Error(name+" card icon or favorite geometry failed");
     return result;
    }
    const desktopControls=await checkCardControls();
    const dimensions=await evaluate(`(async()=>{
      const current=[...document.querySelectorAll(".hu-master-card")].slice(0,20);
      const ids=[...new Set(current.map(card=>card.dataset.masterId))];
      const script=document.querySelector("script[data-hu-ad-card-presentation]");
      const endpoint=new URL("php/hu-public-masters.php",new URL("../",script.src));
      endpoint.searchParams.set("view","cards");endpoint.searchParams.set("ids",JSON.stringify(ids));
      const response=await fetch(endpoint,{cache:"no-store"}),body=await response.json();
      if(!response.ok||!body.ok)throw Error("Baseline public records unavailable");
      const parent=current[0].parentElement,style=getComputedStyle(parent);
      const holder=document.createElement("div");holder.className=parent.className;
      holder.style.cssText="position:absolute;left:-10000px;top:0;width:"+parent.getBoundingClientRect().width+"px;display:grid;grid-template-columns:"+style.gridTemplateColumns+";gap:"+style.gap+";align-items:stretch";
      const original=window.HuAdvertiserProfile.decorateCard;
      try{
        window.HuAdvertiserProfile.decorateCard=()=>{};
        window.HuPublicRepair.renderCards(body.records,holder);
        document.body.append(holder);
        return current.map(card=>{
          const before=[...holder.children].find(node=>node.dataset.masterId===card.dataset.masterId);
          if(!before)return {id:card.dataset.masterId,error:"Missing baseline"};
          const a=card.getBoundingClientRect(),b=before.getBoundingClientRect();
          return {id:card.dataset.masterId,width:a.width,baselineWidth:b.width,height:a.height,baselineHeight:b.height,
            iconCount:card.querySelectorAll(".hu-ad-profile-v2-contact-icon").length};
        });
      }finally{holder.remove();window.HuAdvertiserProfile.decorateCard=original;}
    })()`);
    if(!Array.isArray(dimensions))throw Error(name+" baseline measurement failed");
    const grew=dimensions.filter(row=>row.error||row.height>row.baselineHeight+2||Math.abs(row.width-row.baselineWidth)>2);
    console.log(JSON.stringify({name,cards,baselineComparison:dimensions,grew}));
    if(grew.length)throw Error(name+" compact cards exceed original dimensions");
    await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await evaluate('(document.querySelector(".hu-master-card .hu-ad-profile-v2-contact-icon--phone")?.closest(".hu-master-card")||document.querySelector(".hu-master-card")).scrollIntoView({block:"start"})');
    const mobileControls=await checkCardControls();
    shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
    await fs.writeFile(directory+"/"+name+"-cards-mobile.jpg",Buffer.from(shot.data,"base64"));
    report.push({name,cards,dimensions,desktopControls,mobileControls});continue;
   }
   const cardActions=[];
   for(const width of [1440,768,390,320]){
    await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
    const geometry=await evaluate(`(()=>{
      const failures=[],cards=[...document.querySelectorAll(".hu-master-card")];
      for(const card of cards){
        const button=card.querySelector("button.hu-master-card__open"),r=card.getBoundingClientRect(),b=button?.getBoundingClientRect();
        if(!b||b.width<=0||b.left<r.left+8||b.right>r.right-8||b.top<r.top+8||b.bottom>r.bottom-8)
          failures.push({id:card.dataset.masterId,issue:"open action outside inner frame",card:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},button:b?{left:b.left,right:b.right,top:b.top,bottom:b.bottom}:null});
      }
      return {width:innerWidth,count:cards.length,failures};
    })()`);
    console.log(JSON.stringify({name,cardActions:geometry}));
    if(geometry.failures.length)throw Error(name+" orange action escapes card at "+width);
    cardActions.push(geometry);
    if(width===390){
      await evaluate('document.querySelector(".hu-master-card").scrollIntoView({block:"start"})');
      const cardShot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
      await fs.writeFile(directory+"/"+name+"-cards-mobile.jpg",Buffer.from(cardShot.data,"base64"));
    }
   }
   await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
   await evaluate('(document.querySelector(".hu-master-card .hu-ad-profile-v2-contact-icon--phone")?.closest(".hu-master-card") || document.querySelector(".hu-master-card"))?.querySelector("button.hu-master-card__open")?.click()');
   let opened=false;
   for(let i=0;i<80;i++){if(await evaluate('Boolean(document.querySelector("dialog[open] .hu-ad-profile-v2-flow"))')){opened=true;break;}await sleep(250);}
   if(!opened){
    console.log(await evaluate('JSON.stringify({url:location.href,dialog:document.querySelector("dialog")?.textContent?.slice(0,1200),open:document.querySelector("dialog")?.open,layout:typeof window.HuAdvertiserProfile?.decorateDialog,firstButton:document.querySelector(".hu-master-card button")?.className,firstId:document.querySelector(".hu-master-card")?.dataset.masterId,errors:window.__profileCheckErrors})'));
    throw Error(name+" card did not open native modal");
   }
    await evaluate('Promise.race([Promise.all([...document.querySelectorAll("dialog[open] img")].map(image=>image.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,6000))])');
   const modal=await evaluate('({sections:[...document.querySelectorAll("dialog[open] .hu-ad-profile-v2-flow > section h3")].map(x=>x.textContent),hours:!!document.querySelector("dialog[open] .hu-ad-profile-v2-week"),form:!!document.querySelector("dialog[open] .hu-ad-detail__form"),screenshot:!!document.querySelector("dialog[open] .hu-ad-profile-v2-website-shot")})');
   async function checkDocumentLayout(width){
    const layout=await evaluate(`(()=>{
      const dialog=document.querySelector("dialog[open]"),flow=dialog.querySelector(".hu-ad-profile-v2-flow"),bounds=dialog.getBoundingClientRect();
      const outside=[...dialog.querySelectorAll(".hu-ad-profile-v2-section, .hu-ad-profile-v2-week tr, .hu-master-dialog__title")].filter(element=>{
        const r=element.getBoundingClientRect();return r.width>0&&(r.left<bounds.left-1||r.right>bounds.right+1);
      }).map(element=>element.className);
      const fields=[...dialog.querySelectorAll(".hu-ad-detail__form input, .hu-ad-detail__form textarea")].map(field=>({name:field.name,value:field.value}));
      const table=dialog.querySelector(".hu-ad-profile-v2-week"),days=table?[...table.querySelectorAll("tbody tr")]:[];
      const last=dialog.querySelector(".hu-ad-detail__form")||flow.lastElementChild;
      last?.scrollIntoView({block:"end"});
      const lastBounds=last?.getBoundingClientRect();
      const bottomReachable=!!lastBounds&&lastBounds.bottom<=Math.min(innerHeight,bounds.bottom)+2&&lastBounds.bottom>=bounds.top;
      dialog.scrollTop=0;
      const areas=Object.fromEntries([...flow.querySelectorAll("[data-profile-area]")].map(element=>{
        const r=element.getBoundingClientRect();return [element.dataset.profileArea,{x:r.x,y:r.y,width:r.width,bottom:r.bottom}];
      }));
      const headingOverlaps=[...flow.querySelectorAll("section > h3")].filter(heading=>{
        const r=heading.getBoundingClientRect(),next=heading.nextElementSibling?.getBoundingClientRect();
        return next&&next.top<r.bottom-1;
      }).map(heading=>heading.textContent);
      const headingLines=[...flow.querySelectorAll("section > h3")].filter(heading=>
        ["::before","::after"].some(pseudo=>!["none","normal",'""'].includes(getComputedStyle(heading,pseudo).content))
      ).map(heading=>heading.textContent);
      const galleryImage=flow.querySelector(".hu-ad-detail__gallery-main");
      return {width:innerWidth,mode:dialog.dataset.huAdProfileLayout,flowDisplay:getComputedStyle(flow).display,
        areas,headingOverlaps,headingLines,galleryHeight:galleryImage?.getBoundingClientRect().height||0,
        horizontalOverflow:dialog.scrollWidth>dialog.clientWidth+2,outside,days:days.length,
        dayCellMaxHeight:Math.max(0,...days.map(day=>day.getBoundingClientRect().height)),
        sectionRadius:getComputedStyle(flow.querySelector("section")).borderRadius,
        contentBackground:getComputedStyle(dialog.querySelector(".hu-ad-detail__content")).backgroundColor,
        bottomReachable,formFields:fields.length,bodyOverflow:document.documentElement.scrollWidth>innerWidth};
    })()`);
    console.log(JSON.stringify({name,documentLayout:layout}));
    if(!layout||layout.mode!=="document"||layout.flowDisplay!=="grid"||layout.horizontalOverflow||layout.outside.length||!layout.bottomReachable||layout.sectionRadius!=="0px"||layout.contentBackground!=="rgb(255, 255, 255)"||(width<=600&&layout.dayCellMaxHeight>100))
      throw Error(name+" full advertisement clipping at "+width+"px");
    if(layout.headingOverlaps.length||layout.headingLines.length||layout.galleryHeight<(width>800?360:270))
      throw Error(name+" overlapping headings or undersized gallery at "+width+"px");
    const a=layout.areas;
    if(width>800&&!(a.contacts.x<a.gallery.x&&a.hours.x<a.gallery.x&&a.map.x<a.description.x&&Math.abs(a.map.y-a.description.y)<2&&a.map.y>=a.hours.bottom-2))
      throw Error(name+" company/gallery/map/description placement incorrect");
    return layout;
   }
   const desktop=await checkDocumentLayout(1440);
   shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
   await fs.writeFile(directory+"/"+name+"-modal-desktop.jpg",Buffer.from(shot.data,"base64"));
   await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
   await evaluate('document.querySelector("dialog[open] .hu-master-dialog__shell")?.scrollTo(0,0)');
   const mobile=await checkDocumentLayout(390);
   shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
   await fs.writeFile(directory+"/"+name+"-modal-mobile.jpg",Buffer.from(shot.data,"base64"));
    await evaluate('[...document.querySelectorAll("dialog[open] section")].find(section=>/közösségi oldalak/i.test(section.querySelector("h3")?.textContent||""))?.scrollIntoView({block:"start"})');
    shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
    await fs.writeFile(directory+"/"+name+"-modal-socials-mobile.jpg",Buffer.from(shot.data,"base64"));
    await evaluate('document.querySelector("dialog[open] .hu-ad-detail__form")?.scrollIntoView({block:"start"})');
    shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85,captureBeyondViewport:false});
    await fs.writeFile(directory+"/"+name+"-modal-inquiry-mobile.jpg",Buffer.from(shot.data,"base64"));
   await c("Emulation.setDeviceMetricsOverride",{width:320,height:760,deviceScaleFactor:1,mobile:true});
   const narrow=await checkDocumentLayout(320);
   report.push({name,cards,cardActions,modal,desktop,mobile,narrow});console.log(JSON.stringify({name,cards,modal}));
  }
  await fs.writeFile(directory+"/visual-check.json",JSON.stringify(report,null,2));
 }finally{socket?.close();chrome.kill("SIGTERM");}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
