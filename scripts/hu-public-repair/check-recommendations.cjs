"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs/promises");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const chrome=spawn("/repl/tools/bin/chromium",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--remote-debugging-port=19349","--user-data-dir=/tmp/hu-recommendations-browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  let version;
  for(let i=0;i<80;i++){try{version=await(await fetch("http://127.0.0.1:19349/json/version")).json();break;}catch{await sleep(150);}}
  socket=new WebSocket(version.webSocketDebuggerUrl);
  await new Promise(r=>socket.addEventListener("open",r,{once:true}));
  let serial=0;const pending=new Map();
  socket.addEventListener("message",event=>{const v=JSON.parse(event.data),p=pending.get(v.id);if(p){pending.delete(v.id);v.error?p.reject(Error(v.error.message)):p.resolve(v.result);}});
  const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
  const {targetId}=await call("Target.createTarget",{url:"about:blank"});
  const {sessionId}=await call("Target.attachToTarget",{targetId,flatten:true});
  const c=(m,p)=>call(m,p,sessionId);
   const evaluate=async expression=>{const r=await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
  await c("Page.enable");await c("Runtime.enable");
  await c("Network.enable");await c("Network.setCacheDisabled",{cacheDisabled:true});
  await c("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  if(process.argv.includes("--shared-link")){
   const {url}=JSON.parse(await fs.readFile("generated-artifacts/shared-ad-release/receipt.json","utf8"));
   await c("Page.navigate",{url});
   for(let i=0;i<150;i++){try{if(await evaluate('!!document.querySelector("dialog[open] .hu-ad-profile-v2-full-contacts")'))break;}catch{}await sleep(200);}
   const directory="generated-artifacts/shared-ad-release";await fs.mkdir(directory,{recursive:true});
   for(const width of [1440,390,320]){
    await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
    const result=await evaluate(`(()=>{
     const d=document.querySelector("dialog[open]"),r=d?.__huPublicProfileView?.record;
     const share=d?.querySelector('.hu-ad-share-options a[href^="https://wa.me/"]');
     const message=share?new URL(share.href).searchParams.get("text"):"";
     d?.querySelector('[data-profile-area="contacts"]')?.scrollIntoView({block:"start"});
     return {width:innerWidth,id:d?.dataset.masterId,full:!!d?.querySelector(".hu-ad-detail"),phone:d?.querySelector('a[href="tel:+436677855141"]')?.getAttribute("href"),
       sections:d?.querySelectorAll(".hu-ad-profile-v2-section").length,website:!!d?.querySelector(".hu-ad-profile-v2-website-still-link img"),
       social:!!d?.querySelector(".hu-ad-profile-v2-social-still"),message,canonical:document.querySelector('link[rel="canonical"]')?.href,
       current:location.href,overflow:d?d.scrollWidth>d.clientWidth+2:true,publicUrl:r?.publicUrl};
    })()`);
    console.log("SHARED",JSON.stringify(result));
    if(!result.full||result.id!=="platform:PADS-HU-C-116"||!result.phone||result.sections<10||!result.website||!result.social||
     !result.message.includes("+436677855141")||!result.message.includes(url)||result.current!==url||result.canonical!==url||result.publicUrl!==url||result.overflow)
     throw Error("Recipient did not receive the complete advertisement");
    const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85});
    await fs.writeFile(directory+"/recipient-"+width+".jpg",Buffer.from(shot.data,"base64"));
   }
   const fallback=await evaluate(`(()=>{
    document.querySelector("dialog[open] .hu-master-dialog__close").click();
    const contacts=!!document.querySelector('[data-hu-shared-master] a[href^="tel:"]');
    document.querySelector(".hu-shared-master-open").click();
    return {contacts,reopened:!!document.querySelector("dialog[open]")};
   })()`);
   if(!fallback.contacts||!fallback.reopened)throw Error("Shared page fallback or reopen button failed");
   console.log("PASS fresh anonymous recipient, exact advertisement, public contact, readable share payload and reopen fallback");
   return;
  }
  await c("Page.navigate",{url:process.argv.includes("--preview")?"http://127.0.0.1:80/szakmester/#/szakmesterek":"https://www.szakmester.hu/#/szakmesterek"});
  for(let i=0;i<100;i++){try{if(await evaluate('!!document.querySelector(".hu-master-card button.hu-master-card__open")'))break;}catch(e){if(!/navigat|context|closed/i.test(e.message))throw e;}await sleep(300);}
  await evaluate('document.querySelector(".hu-master-card button.hu-master-card__open").click()');
   const readySelector=process.argv.includes("--social-still-only")||process.argv.includes("--social-newtab-only")?'dialog[open] [data-profile-area="socialPreview"]':process.argv.includes("--navigation-only")?"dialog[open] .hu-ad-profile-v2-navigation":process.argv.includes("--contacts-only")?"dialog[open] .hu-ad-profile-v2-full-contact-link":"dialog[open] .sm-recommendation-item [data-hu-ad-profile-v2-card-details]";
  for(let i=0;i<100;i++){if(await evaluate(`!!document.querySelector(${JSON.stringify(readySelector)})`))break;await sleep(300);}
  console.log("SOURCES",JSON.stringify(await evaluate('({url:location.href,scripts:[...document.scripts].map(s=>s.src).filter(s=>/hu-public-repair|ad-card-presentation/.test(s))})')));
  const directory="generated-artifacts/recommendations";
  await fs.mkdir(directory,{recursive:true});
  if(process.argv.includes("--fix-preview")){
   const css=await fs.readFile("artifacts/szakmester/public/css/ad-profile-layout-v2.css","utf8");
   await evaluate(`(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(css)};document.head.append(s)})()`);
  }
  const results=[];
  if(process.argv.includes("--detail-audit")||process.argv.includes("--website-preview")){
   for(const width of [1440,390,320]){
    await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
    const detail=await evaluate(`(()=>{
     const d=document.querySelector("dialog[open]");
     const section=d.querySelector(".hu-ad-profile-v2-website-shot"),a=section?.querySelector("a"),
      seal=d.querySelector(".hu-ad-profile-v2-seal"),trust=d.querySelector(".hu-ad-profile-v2-trust"),
      content=d.querySelector(".hu-ad-detail__content");
     return {width:innerWidth,id:d.dataset.masterId,
      website:a?.href,websiteTarget:a?.target,websiteText:section?.textContent,
      seal:seal?.textContent,approved:d.__huPublicProfileView?.record?.verification?.approved,
      sealBeforeContent:!!(trust.compareDocumentPosition(content)&Node.DOCUMENT_POSITION_FOLLOWING),
      bodyBackground:getComputedStyle(d.querySelector(".hu-ad-detail")).backgroundColor,
      innerFrame:getComputedStyle(d,"::after").content,
      sectionBorders:[...d.querySelectorAll(".hu-ad-profile-v2-section")].map(s=>getComputedStyle(s).borderBottomWidth),
      titles:[...d.querySelectorAll("h3")].map(h=>({text:h.textContent,position:getComputedStyle(h).position,top:getComputedStyle(h).top,transform:getComputedStyle(h).transform})),
      overflow:d.scrollWidth>d.clientWidth+2};
    })()`);
    console.log("DETAIL",JSON.stringify(detail));
    if(detail.website!=="https://www.szakmester.hu/"||detail.websiteTarget!=="_blank"||
      detail.websiteText.includes("nem tett közzé")||!detail.seal?.includes("ELLENŐRZÖTT HIRDETÉS")||
      !detail.approved||!detail.sealBeforeContent||detail.overflow||
      detail.bodyBackground!=="rgb(255, 255, 255)"||detail.innerFrame!=="none"||detail.sectionBorders.some(b=>b!=="0px"))
     throw Error("Advertisement website/approval/separators verification failed");
    if(process.argv.includes("--website-preview")){
     await evaluate('document.querySelector("dialog[open] .hu-ad-profile-v2-website-shot").scrollIntoView({block:"center"})');
     for(let i=0;i<60;i++){
      if(await evaluate('document.querySelector("dialog[open] .hu-ad-profile-v2-website-still-link img")?.naturalWidth>0'))break;
      await sleep(150);
     }
     const image=await evaluate(`(()=>{
      const s=document.querySelector("dialog[open] .hu-ad-profile-v2-website-shot"),a=s.querySelector(".hu-ad-profile-v2-website-still-link"),i=a?.querySelector("img"),r=i?.getBoundingClientRect(),p=s.getBoundingClientRect();
      return {width:innerWidth,images:s.querySelectorAll("img").length,loaded:i?.naturalWidth,src:i?.src,href:a?.href,target:a?.target,rel:a?.rel,
       frames:s.querySelectorAll("iframe").length,inside:r?.left>=p.left-1&&r?.right<=p.right+1};
     })()`);
     if(image.images!==1||!image.loaded||image.href!=="https://www.szakmester.hu/"||image.target!=="_blank"||!image.rel.includes("noopener")||image.frames||!image.inside)
      throw Error("Website homepage picture failed: "+JSON.stringify(image));
     console.log("WEBSITE_IMAGE",JSON.stringify(image));
    }
    for(const [name,selector] of [["top",".hu-ad-profile-v2-trust"],["website",".hu-ad-profile-v2-website-shot"],["bottom",".hu-master-dialog__actions"]]){
     await evaluate(`document.querySelector("dialog[open] ${selector}")?.scrollIntoView({block:"center"})`);
     const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85});
     await fs.writeFile(directory+"/detail-"+name+"-"+width+".jpg",Buffer.from(shot.data,"base64"));
    }
   }
   return;
  }
   if(process.argv.includes("--social-still-only")){
    for(const width of [1440,390,320]){
     await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
     await evaluate('document.querySelector("dialog[open] [data-profile-area=socialPreview]").scrollIntoView({block:"center"})');
     for(let i=0;i<50;i++){if(await evaluate('document.querySelector("dialog[open] .hu-ad-profile-v2-social-still")?.naturalWidth>0'))break;await sleep(100);}
     const result=await evaluate(`(()=>{
      const d=document.querySelector("dialog[open]"),p=d.querySelector("[data-profile-area=socialPreview]"),
       i=p.querySelector("img"),a=p.querySelector("a"),r=p.getBoundingClientRect(),q=i.getBoundingClientRect(),
       s=d.querySelector("[data-profile-area=socials]").getBoundingClientRect();
      return {width:innerWidth,images:p.querySelectorAll("img").length,natural:i.naturalWidth,frames:p.querySelectorAll("iframe").length,
       controls:p.querySelectorAll("button,select").length,text:p.textContent.trim(),href:a.href,target:a.target,
       inside:q.left>=r.left-1&&q.right<=r.right+1,beside:r.left>s.left&&Math.abs(r.top-s.top)<2,overflow:d.scrollWidth>d.clientWidth+2};
     })()`);
     if(result.images!==1||!result.natural||result.frames||result.controls||result.text||result.target!=="_blank"||!result.inside||result.overflow||(width===1440&&!result.beside))throw Error("Owner-selected still or responsive layout failed: "+JSON.stringify(result));
     console.log("SOCIAL_STILL",JSON.stringify(result));
     const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85});
     await fs.writeFile(directory+"/social-still-"+width+".jpg",Buffer.from(shot.data,"base64"));
    }
   }
   if(process.argv.includes("--social-newtab-only")||process.argv.includes("--social-still-only")){
    const before=await evaluate('({url:location.href,id:document.querySelector("dialog[open]").dataset.masterId})');
    const initial=(await call("Target.getTargets")).targetInfos.map(t=>t.targetId);
    const expected=await evaluate(`(()=>{
     const a=document.querySelector('dialog[open] [data-profile-area="socialPreview"] a');
     if(!a||a.target!=="_blank"||!a.rel.includes("noopener"))throw Error("Unsafe social target");
     const href=a.href;a.click();return href;
    })()`);
    let opened;
    for(let i=0;i<50;i++){
     opened=(await call("Target.getTargets")).targetInfos.find(t=>!initial.includes(t.targetId)&&t.type==="page"&&t.url.startsWith("https://www.tiktok.com/"));
     if(opened)break;await sleep(100);
    }
    const after=await evaluate('({url:location.href,id:document.querySelector("dialog[open]")?.dataset.masterId})');
    console.log("SOCIAL_TAB",JSON.stringify({before,after,expected,opened,pages:(await call("Target.getTargets")).targetInfos.filter(t=>t.type==="page").map(t=>({id:t.targetId,url:t.url}))}));
    if(!opened||before.url!==after.url||before.id!==after.id)throw Error("Social link replaced the original advertisement");
    console.log("PASS separate social tab; original advertisement and URL retained",JSON.stringify({expected,opened:opened.url,original:after}));
    await call("Target.closeTarget",{targetId:opened.targetId});
    return;
   }
  if(process.argv.includes("--navigation-only")){
   const waitFor=async id=>{
    for(let i=0;i<100;i++){
     if(await evaluate(`document.querySelector("dialog[open]")?.dataset.masterId===${JSON.stringify(id)}&&!!document.querySelector("dialog[open] .hu-ad-profile-v2-navigation")`))return;
     await sleep(150);
    }
    throw Error("Neighbouring advertisement did not load: "+id);
   };
   for(const width of [1440,390,320]){
    await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
    const before=await evaluate(`(()=>{
     const d=document.querySelector("dialog[open]"),id=d.dataset.masterId,n=window.HuPublicRepair.getMasterNavigation(id);
     d.scrollTop=0;
     const area=name=>d.querySelector('[data-profile-area="'+name+'"]');
     const nav=d.querySelector(".hu-ad-profile-v2-navigation"),r=nav.getBoundingClientRect();
     return {id,next:n.next?.id,previous:n.previous?.id,
      galleryHeading:!!area("gallery").querySelector("h3"),
      socialBeforeHours:!!(area("socials").compareDocumentPosition(area("hours"))&Node.DOCUMENT_POSITION_FOLLOWING),
      navOverflow:[...nav.querySelectorAll("button")].some(b=>{const q=b.getBoundingClientRect();return q.left<r.left||q.right>r.right}),
      publicSocialLinks:area("socials").querySelectorAll("a[href]").length};
    })()`);
    if(!before.next||before.galleryHeading||!before.socialBeforeHours||before.navOverflow)throw Error("Gallery, upper social information or top navigation layout failed");
    const clarity=await evaluate(`(()=>{
     const d=document.querySelector("dialog[open]");
     return {buttons:[...d.querySelectorAll(".hu-ad-profile-v2-navigation button")].map(b=>({opacity:getComputedStyle(b).opacity,filter:getComputedStyle(b).filter,color:getComputedStyle(b).color})),
       onlyStill:!!d.querySelector(".hu-ad-profile-v2-social-still")&&!d.querySelector(".hu-ad-profile-v2-social-preview iframe,.hu-ad-profile-v2-social-preview select")};
    })()`);
     if(clarity.buttons.some(b=>b.opacity!=="1"||b.filter!=="none")||!clarity.onlyStill)throw Error("Navigation is faded or the selected social still is missing");
    console.log("CLARITY",JSON.stringify({width,...clarity}));
    await evaluate('document.querySelector("dialog[open] .hu-ad-profile-v2-navigation-next").click()');
    await waitFor(before.next);
    await evaluate('document.querySelector("dialog[open] .hu-ad-profile-v2-navigation-previous").click()');
    await waitFor(before.id);
    const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85});
    await fs.writeFile(directory+"/navigation-"+width+".jpg",Buffer.from(shot.data,"base64"));
    console.log("NAVIGATION",JSON.stringify({width,...before,nextAndPrevious:true}));
   }
   console.log("PASS full-size previous/next, upper social data and title-free gallery");
   return;
  }
  for(const width of [1440,390,320]){
   await c("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<800});
   if(process.argv.includes("--contacts-only")){
    await evaluate('document.querySelector("dialog[open] .hu-ad-profile-v2-full-contacts").scrollIntoView({block:"center"})');
    const contacts=await evaluate(`(()=>{
      const group=document.querySelector("dialog[open] .hu-ad-profile-v2-full-contacts");
      group.addEventListener("click",e=>e.preventDefault(),{capture:true});
      const anchors=[...group.querySelectorAll("a")];
      const checks=anchors.map(a=>{const r=a.getBoundingClientRect(),svg=a.querySelector("svg"),s=svg?.getBoundingClientRect();
        return {href:a.getAttribute("href"),icon:!!s&&s.width>=24&&s.height>=24,overflow:a.scrollWidth>a.clientWidth+2};
      });
      const phone=group.querySelector('a[href^="tel:"]'),app=group.querySelector(".hu-ad-profile-v2-contact-icon--whatsapp");
      phone?.click();
      const phoneSelected=phone?.classList.contains("hu-contact-selected"),animation=phone?getComputedStyle(phone.querySelector("svg")).animationName:"";
      const recipient=group.querySelector(".hu-ad-profile-v2-contact-recipient")?.textContent;
      app?.click();
      const website=group.querySelector(".hu-ad-profile-v2-contact-icon--website");
      website?.click();
      const websiteHasNoRecipient=!!website&&!website.title.includes("Kit keres?")&&
        group.querySelector(".hu-ad-profile-v2-contact-recipient")?.hidden===true&&
        group.querySelector(".hu-ad-profile-v2-contact-recipient")?.textContent==="";
      app?.click();
      const starts=[...group.querySelectorAll(".hu-ad-profile-v2-contact-values")].map(e=>Math.round(e.getBoundingClientRect().left));
      return {width:innerWidth,checks,phoneSelected,animation,appSelected:app?.classList.contains("hu-contact-selected"),
        recipient,websiteHasNoRecipient,aligned:Math.max(...starts)-Math.min(...starts)<=1,
        singleSelected:group.querySelectorAll(".hu-contact-selected").length===1};
    })()`);
    console.log("CONTACTS",JSON.stringify(contacts));
    if(contacts.checks.some(a=>!a.icon||a.overflow)||!contacts.phoneSelected||!contacts.appSelected||!contacts.singleSelected||contacts.animation!=="hu-contact-tap"||
      !contacts.aligned||!contacts.websiteHasNoRecipient||contacts.recipient!=="Kit keres? Szakmester")throw Error("Large contact alignment, optional recipient or click feedback failed");
    const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:85});
    await fs.writeFile(directory+"/contacts-"+width+".jpg",Buffer.from(shot.data,"base64"));
    continue;
   }
   await evaluate('document.querySelector("dialog[open] .sm-recommendation-section").scrollIntoView({block:"end"})');
   await sleep(400);
   const result=await evaluate(`(()=>{
    const d=document.querySelector("dialog[open]"),t=d.querySelector(".sm-recommendation-track");
    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
    return {width:innerWidth,dialog:rect(d),track:rect(t),scrollWidth:t.scrollWidth,cards:[...t.children].slice(0,4).map(e=>({id:e.dataset.masterId,text:e.textContent,rect:rect(e),image:e.querySelector("img")?{...rect(e.querySelector("img")),natural:e.querySelector("img").naturalWidth,fit:getComputedStyle(e.querySelector("img")).objectFit}:null,style:{display:getComputedStyle(e).display,height:getComputedStyle(e).height,overflow:getComputedStyle(e).overflow},html:e.outerHTML.slice(0,1800)}))};
   })()`);
   console.log(JSON.stringify(result));results.push(result);
   if(result.cards.some(card=>card.image?.fit!=="contain"||card.image?.natural===0))throw Error("Recommendation image cropped or unavailable");
   const failures=await evaluate(`(()=>{
    const cards=[...document.querySelectorAll("dialog[open] .sm-recommendation-item")];
    return cards.filter(card=>{
      const r=card.getBoundingClientRect(),button=card.querySelector(".hu-master-card__open"),b=button?.getBoundingClientRect();
      return !card.querySelector(".sm-card-header")||!card.querySelector("[data-hu-ad-profile-v2-card-details]")||
        !card.querySelector(".sm-card-footer .sm-status-badge")||!b||b.left<r.left||b.right>r.right||b.bottom>r.bottom;
    }).map(card=>card.dataset.masterId);
   })()`);
   if(failures.length)throw Error("Shared recommendation card incomplete or clipped: "+failures.join(","));
   const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:80});
   await fs.writeFile(directory+"/"+(process.argv.includes("--fix-preview")?"fixed":"live")+"-"+width+".jpg",Buffer.from(shot.data,"base64"));
  }
  if(process.argv.includes("--contacts-only")){
   await c("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
   const animation=await evaluate('getComputedStyle(document.querySelector("dialog[open] .hu-contact-tap svg")).animationName');
   if(animation!=="none")throw Error("Reduced motion preference ignored");
   console.log("PASS contact icons, click selection, motion and reduced-motion preference");
   return;
  }
  await evaluate('document.querySelector("dialog[open] .sm-carousel-arrow:last-child").click()');
  await sleep(700);
  if(!(await evaluate('document.querySelector("dialog[open] .sm-recommendation-track").scrollLeft>0')))throw Error("Next recommendations arrow did not scroll");
  console.log("PASS recommendation arrow scroll");
  const before=await evaluate('document.querySelector("dialog[open]").dataset.masterId');
  const next=await evaluate('(()=>{const b=document.querySelector("dialog[open] .sm-recommendation-item");const id=b.dataset.masterId;b.querySelector(".hu-master-card__open").click();return id})()');
  await sleep(1400);
  const actual=await evaluate('({id:document.querySelector("dialog[open]")?.dataset.masterId,title:document.querySelector("dialog[open] .hu-master-dialog__title")?.textContent,scrollTop:document.querySelector("dialog[open]")?.scrollTop})');
  console.log("OPEN",JSON.stringify({before,expected:next,actual}));
  if(actual.id!==next||actual.scrollTop>2)throw Error("Recommended advertisement did not open at its beginning");
  await fs.writeFile(directory+"/report.json",JSON.stringify(results,null,2));
 }finally{socket?.close();chrome.kill("SIGTERM");}
})().catch(e=>{console.error(e);process.exitCode=1;});
