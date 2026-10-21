"use strict";
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
(async()=>{
 const dir=await fs.mkdtemp("/tmp/hu-master-map-check-"),browser=spawn("chromium",["--headless","--no-sandbox","--disable-gpu","--remote-debugging-port=9244","--remote-allow-origins=*","--user-data-dir="+dir+"/browser","about:blank"],{stdio:"ignore"});
 let socket;
 try{
  const expected=(await(await fetch("https://www.szakmester.hu/php/map-activity.php?view=master-stats")).json()).masterStats.new24h.toLocaleString("hu-HU");
  let tabs;for(let i=0;i<50;i++){try{tabs=await(await fetch("http://127.0.0.1:9244/json")).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}
  socket=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl);
  await new Promise((ok,no)=>{socket.addEventListener("open",ok,{once:true});socket.addEventListener("error",no,{once:true});});
  let id=0;const pending=new Map();
  socket.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{ok,no}=pending.get(m.id);pending.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result);}});
  const call=(method,params={})=>new Promise((ok,no)=>{const n=++id;pending.set(n,{ok,no});socket.send(JSON.stringify({id:n,method,params}));});
  const evaluate=async(expression)=>{const r=await call("Runtime.evaluate",{returnByValue:true,expression});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Network.setCacheDisabled",{cacheDisabled:true});
  await call("Emulation.setDeviceMetricsOverride",{width:1920,height:1100,deviceScaleFactor:1,mobile:false});
  const route="/#/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  await call("Page.navigate",{url:"https://www.szakmester.hu"+route});await wait(1500);
  for(let attempt=0;attempt<70;attempt++){
   if(await evaluate(`document.querySelectorAll('.hu-map-activity--masters tbody tr').length===20`))break;
   await wait(250);
  }
  const overview=await evaluate(`(()=>{const r=document.querySelector('.hu-map-activity--masters'),m=r?.querySelector('.nmf-map'),f=document.querySelector('#hu-master-new-advertisers');return{viewport:innerWidth,width:r?.getBoundingClientRect().width,mapWidth:m?.getBoundingClientRect().width,mapHeight:m?.getBoundingClientRect().height,rows:r?.querySelectorAll('tbody tr').length,new24h:f?.querySelector('strong')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+2}})()`);
  if(overview.width<1850||overview.mapWidth<1750||overview.mapHeight<320||overview.rows!==20||overview.new24h!==expected||overview.overflow){
   console.log(await evaluate(`(()=>({status:document.querySelector('.hu-map-activity__status')?.textContent,summary:document.querySelector('.hu-map-activity__summary')?.innerHTML.slice(0,2400),requests:performance.getEntriesByType('resource').filter(x=>x.name.includes('map-activity')).map(x=>({url:x.name,size:x.decodedBodySize}))}))()`));
   throw Error("Wide map failed "+JSON.stringify(overview));
  }
  console.log("PASS 1920px national overview "+JSON.stringify(overview));
  await evaluate(`(()=>{const p=[...document.querySelectorAll('.hu-map-activity--masters [data-region-id]')].find(p=>p.querySelector('title')?.textContent==='Pest');if(!p)throw Error('Pest not found');p.dispatchEvent(new MouseEvent('click',{bubbles:true}));})()`);await wait(1800);
  const selected=await evaluate(`(()=>{const r=document.querySelector('.hu-map-activity--masters');return{rows:r.querySelectorAll('tbody tr').length,text:r.querySelector('tbody').innerText,county:new URLSearchParams(location.hash.split('?')[1]).get('county')}})()`);
  if(selected.rows!==5||!["Érd","Dunakeszi","Szigetszentmiklós","Cegléd","Vác"].every(c=>selected.text.includes(c))||selected.county!=="Pest")throw Error("County population rows failed "+JSON.stringify(selected));
  console.log("PASS Pest five most populous settlements "+JSON.stringify(selected));
  await evaluate(`document.querySelector('.hu-map-activity--masters').scrollIntoView()`);await wait(350);
  const shot=await call("Page.captureScreenshot",{format:"jpeg",quality:70});await fs.writeFile(dir+"/masters-1920.jpg",Buffer.from(shot.data,"base64"));
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:900,deviceScaleFactor:1,mobile:true});await wait(700);
  const mobile=await evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth+2,rows:document.querySelector('.hu-map-activity--masters').querySelectorAll('tbody tr').length})`);
  if(mobile.overflow||mobile.rows!==5)throw Error("Mobile map overflow");
  console.log("PASS mobile responsive county overview");
  if(process.argv.includes("--map-only")){console.log("Screenshot: "+dir+"/masters-1920.jpg");return;}
  for(const path of ["/","/#/szakember-kategoria-mester-kategoriak-mestersegek-leirasai","/premium-shop/","/sos-mentoszolgalat.php","/registration.php?country=hu&role=master"]){
   await call("Page.navigate",{url:"https://www.szakmester.hu"+path});await wait(3800);
   const field=await evaluate(`(()=>{const f=document.querySelectorAll('#hu-master-new-advertisers');return{count:f.length,value:f[0]?.querySelector('strong')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+2}})()`);
   if(field.count!==1||field.value!==expected)throw Error("Global field missing "+path+" "+JSON.stringify(field));
   console.log("PASS new-advertiser field "+path);
  }
  console.log("Screenshot: "+dir+"/masters-1920.jpg");
 }finally{socket?.close();browser.kill();}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
