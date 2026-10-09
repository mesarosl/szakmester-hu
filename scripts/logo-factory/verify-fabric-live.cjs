// Live existing-auth verification: never log/save passwords, cookies or private HTML.
const fs=require('node:fs/promises'),crypto=require('node:crypto');
const sharp=require('../node_modules/sharp'),{parseHTML}=require('../node_modules/linkedom');
const {connect}=require('./cdp-client.cjs');
const mapping={WHITE:'light',GREEN:'dark',BLUE:'dark',GREY:'dark',BLACK:'dark',YELLOW:'light',ORANGE:'orange'};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 let huCookies;
 for(const [dir,host,key]of [['szakmester','szakmester.hu','SZAKMESTER_ADMIN_NEW_PASSWORD'],['masterbun','masterbun.ro','MASTERBUN_ADMIN_PASSWORD']]){
  const base='https://www.'+host,login=await fetch(base+'/admin/',{method:'POST',redirect:'manual',
   headers:{Origin:base,'Content-Type':'application/x-www-form-urlencoded'},signal:AbortSignal.timeout(20000),
   body:new URLSearchParams({login_role:'admin',login_user:'',login_pw:process.env[key]||''})});
  const cookies=login.headers.getSetCookie().map(h=>h.split(';')[0]);
  if(login.status!==302||!cookies.length)throw Error(host+' existing sign-in not confirmed');
  const page=await fetch(base+'/admin/?tab=brand-logos',{headers:{Cookie:cookies.join('; ')},redirect:'manual',signal:AbortSignal.timeout(30000)});
  const {document}=parseHTML(await page.text());
  const cards=[...document.querySelectorAll('[data-fabric-color]')];
  if(page.status!==200||cards.length!==7)throw Error(host+' must have exactly 7 selectors');
  const manifest=JSON.parse(await fs.readFile('artifacts/'+dir+'/public/assets/logos/manifest.json'));
  const unique=new Map();
  for(const [color,variant]of Object.entries(mapping)){
   const card=cards.find(c=>c.getAttribute('data-fabric-color')===color);
   const asset=manifest.catalog.find(r=>r.host===host&&r.variant===variant&&r.slogan);
   const link=card?.querySelector('a[download]');
   if(!asset||!link||link.getAttribute('download')!==asset.file||card.getAttribute('data-fabric-pack')!==variant
      ||!card.textContent.includes(asset.sloganText))throw Error(host+' wrong selector mapping: '+color);
   unique.set(asset.file,new URL(link.getAttribute('href'),base+'/admin/'));
  }
  for(const [file,url]of unique){
   const r=await fetch(url,{signal:AbortSignal.timeout(20000)}),bytes=Buffer.from(await r.arrayBuffer()),meta=await sharp(bytes).metadata();
   if(!r.ok||hash(bytes)!==manifest.files[file]||!meta.hasAlpha||meta.width!==4200||meta.density!==300)throw Error(host+' graphic mismatch: '+file);
  }
  console.log('PASS: '+host+' signed-in board has exactly 7 correctly mapped native selectors; all three live graphic hashes/alpha/DPI verified.');
  if(dir==='szakmester')huCookies=cookies;
 }
 if(process.argv.includes('--http-only'))return;
 const browser=await connect(),base='https://www.szakmester.hu';
 let directory;
 try{
  await browser.send('Network.clearBrowserCookies');
  await browser.send('Network.setCookies',{cookies:huCookies.map(cookie=>{
   const i=cookie.indexOf('=');return {name:cookie.slice(0,i),value:cookie.slice(i+1),url:base+'/',secure:true,httpOnly:true};
  })});
  await browser.send('Emulation.setDeviceMetricsOverride',{width:1280,height:950,deviceScaleFactor:1,mobile:false});
  await browser.send('Page.navigate',{url:base+'/admin/?tab=brand-logos'});
  await new Promise(r=>setTimeout(r,3500));
  await browser.evaluate(`document.querySelector('[data-fabric-color="ORANGE"]').scrollIntoView({block:'center'})`);
  await new Promise(r=>setTimeout(r,800));
  const ready=await browser.evaluate(`(()=>{const c=document.querySelector('[data-fabric-color="ORANGE"]');const i=c?.querySelector('img');return !!(i?.complete&&i.naturalWidth===4200&&getComputedStyle(c.querySelector('.logo-media-panel__fabric-preview')).backgroundColor==='rgb(249, 115, 22)')})()`);
  if(!ready)throw Error('Orange color card/visible PNG missing');
  directory=await fs.mkdtemp('/tmp/orange-fabric-download-');await fs.chmod(directory,0o700);
  await browser.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:directory});
  await browser.evaluate(`document.querySelector('[data-fabric-color="ORANGE"] a[download]').click()`);
  let bytes;
  for(let attempt=0;attempt<30;attempt++){
   await new Promise(r=>setTimeout(r,300));
   try{bytes=await fs.readFile(directory+'/szakmester_on_orange_fabric.png');break}catch{}
  }
  if(!bytes||hash(bytes)!==hash(await fs.readFile('artifacts/szakmester/public/assets/logos/szakmester_on_orange_fabric.png')))throw Error('Actual orange fabric download failed');
  await browser.send('Emulation.setDeviceMetricsOverride',{width:402,height:874,deviceScaleFactor:1,mobile:true});
  await browser.evaluate(`document.querySelector('[data-fabric-selector-board]').scrollIntoView({block:'start'})`);
  const responsive=await browser.evaluate(`(()=>{const e=document.querySelector('[data-fabric-selector-board]');return e.querySelectorAll('[data-fabric-color]').length===7&&e.getBoundingClientRect().width<=402&&e.scrollWidth<=e.clientWidth+1})()`);
  if(!responsive)throw Error('Mobile selector overflow');
  console.log('PASS: actual orange-fabric browser download, correct visible orange preview and mobile 7-color board without horizontal overflow.');
 }finally{
  await browser.send('Network.clearBrowserCookies').catch(()=>{});
  await browser.send('Browser.setDownloadBehavior',{behavior:'default'}).catch(()=>{});
  browser.close();
  if(directory)await fs.rm(directory,{recursive:true,force:true});
 }
})().catch(e=>{console.error('Fabric verification failed: '+e.message.replace(/password|cookie|token/gi,'private'));process.exitCode=1});
