// Read-only browser checks of public category visuals and preserved search.
const {connect}=require('../logo-factory/cdp-client.cjs');
const fs=require('node:fs/promises');
const category='/szakember-kategoria-mester-kategoriak-mestersegek-leirasai';
(async()=>{
 const b=await connect(),live=process.argv.includes('--live'),base=live?'https://www.szakmester.hu':'http://127.0.0.1:80/szakmester';
 try{
  await b.send('Emulation.setDeviceMetricsOverride',{width:1280,height:1080,deviceScaleFactor:1,mobile:false});
  await b.send('Page.navigate',{url:base+category});
  for(let attempt=0;attempt<40;attempt++){
   await new Promise(r=>setTimeout(r,250));
   if(await b.evaluate(`(()=>{const images=[...document.querySelectorAll('.category-scenes__selector > img:not(.category-scenes__selector-logo)')];return images.length===3&&images.every(i=>i.complete&&i.naturalWidth>0)})()`))break;
  }
  const initial=await b.evaluate(`(()=>{const m=document.querySelector('.category-scenes');window.__sceneInput=[...document.querySelectorAll('input')].find(i=>/Keresés szakmára/.test(i.placeholder));window.__sceneInputParent=window.__sceneInput?.parentElement;return {count:document.querySelectorAll('.category-scenes').length,buttons:m?.querySelectorAll('.category-scenes__selector').length,images:[...m?.querySelectorAll('.category-scenes__selector img')||[]].every(i=>i.complete&&i.naturalWidth>0),beforeSearch:!!(m&&window.__sceneInput&&(m.compareDocumentPosition(window.__sceneInput)&Node.DOCUMENT_POSITION_FOLLOWING)),heading:m?.querySelector('h2').textContent}})()`);
  if(initial.count!==1||initial.buttons!==3||!initial.images||!initial.beforeSearch)throw Error('Three visible picture selectors / single mount / search order failed: '+JSON.stringify(initial));
   const visible=await b.evaluate(`(()=>{
     const m=document.querySelector('.category-scenes'),r=m.getBoundingClientRect();
     const pageWidth=document.documentElement.clientWidth;
     const cap=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--platform-public-content-width'))||1360;
     const gutter=Math.min(40,Math.max(16,innerWidth*.024));
     const expected=Math.min(cap,pageWidth-2*gutter);
     const feature=m.querySelector('.category-scenes__feature').getBoundingClientRect();
     return r.height>=500&&Math.abs(r.width-expected)<2&&Math.abs(r.left-(pageWidth-expected)/2)<2
       &&Math.abs(feature.width-feature.height)<1
       &&document.documentElement.scrollWidth<=pageWidth+1
       &&[...m.querySelectorAll('.category-scenes__selector')].every(button=>{
         const img=button.querySelector('img'),caption=button.querySelector('.category-scenes__selector-caption'),style=getComputedStyle(img);
         return Number(style.zIndex)>=0&&Number(style.opacity)>.7
           &&img.getBoundingClientRect().height>150
           &&!!button.querySelector('strong')?.textContent.trim()
           &&!!caption?.textContent.trim()&&caption.getBoundingClientRect().height>0;
       });
   })()`);
   if(!visible)throw Error('Shared public frame / square uncropped image / visible photo layers / category captions failed');
  for(const [index,label]of [[1,'Autó'],[2,'Egyéb'],[0,'Ház és lakás']]){
   await b.evaluate(`document.querySelectorAll('.category-scenes__selector')[${index}].click()`);
   await new Promise(r=>setTimeout(r,150));
   const current=await b.evaluate(`document.querySelector('.category-scenes h2').textContent`);
   if(current!==label)throw Error('Manual scene selection failed');
  }
  await b.evaluate(`(()=>{const i=window.__sceneInput;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'bádogos');i.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await new Promise(r=>setTimeout(r,300));
  await b.evaluate(`document.querySelectorAll('.category-scenes__selector')[1].click()`);
  const preserved=await b.evaluate(`window.__sceneInput===document.querySelector('input[placeholder="Keresés szakmára…"]')&&window.__sceneInput.parentElement===window.__sceneInputParent&&window.__sceneInput.value==='bádogos'`);
  if(!preserved)throw Error('Original search node/parent/value not preserved');
  await b.evaluate(`document.querySelector('.category-scenes__pause').click()`);
  const paused=await b.evaluate(`document.querySelector('.category-scenes__pause').getAttribute('aria-pressed')==='true'||document.querySelector('.category-scenes').classList.contains('is-paused')`);
  if(!paused)throw Error('Pause control failed');
  await b.evaluate(`document.querySelector('.category-scenes__pause').click()`);
  await new Promise(r=>setTimeout(r,6900));
  const auto=await b.evaluate(`document.querySelector('.category-scenes h2').textContent`);
  if(auto==='Autó')throw Error('Automatic cycle did not advance');
  await b.send('Emulation.setDeviceMetricsOverride',{width:402,height:874,deviceScaleFactor:1,mobile:true});
  await b.evaluate(`document.querySelector('.category-scenes').scrollIntoView({block:'center'})`);
  const mobile=await b.evaluate(`(()=>{const m=document.querySelector('.category-scenes');return m.getBoundingClientRect().width<=402&&m.scrollWidth<=m.clientWidth+1&&[...m.querySelectorAll('.category-scenes__selector')].every(b=>b.getBoundingClientRect().width>35)})()`);
  if(!mobile)throw Error('Mobile selector overflow');
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const motionIndex=await b.evaluate(`document.querySelector('.category-scenes h2').textContent`);
  await new Promise(r=>setTimeout(r,6800));
  if((await b.evaluate(`document.querySelector('.category-scenes h2').textContent`))!==motionIndex)throw Error('Reduced motion did not stop cycling');
  await fs.mkdir('generated-artifacts/category-slider',{recursive:true});
  const screenshot=await b.send('Page.captureScreenshot',{format:'jpeg',quality:85});
  await fs.writeFile('generated-artifacts/category-slider/'+(live?'live':'preview')+'-mobile.jpg',Buffer.from(screenshot.data,'base64'));
  await b.send('Emulation.setEmulatedMedia',{features:[]});
  await b.send('Page.navigate',{url:base+'/'});await new Promise(r=>setTimeout(r,1000));
  if(await b.evaluate(`!!document.querySelector('.category-scenes')`))throw Error('Category slider leaked onto home');
  console.log('PASS '+(live?'live':'preview')+': 3 pictures, all manual scenes, automatic cycle, pause, preserved search node/parent/value, mobile width, reduced motion, route cleanup and no home duplicate.');
 }finally{b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
