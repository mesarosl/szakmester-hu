// Targeted public slider release. No builds, data exports, credentials or admin edits.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('./official-country-mirror.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const sites=[['szakmester','szakmester.hu'],['fachmeister','fachmeister.eu'],['mojmajstor','mojmajstor.eu'],
 ['masterbun','masterbun.ro'],['dobrymistrz','dobrymistrz.pl'],['werkbijons','werkbijons.eu'],
 ['mastrolavoro','mastrolavoro.it']];
const sharedFiles=['css/category-scenes-slider.css','js/category-scenes-slider.js'];
const version='category-scenes-eight-11';
async function filesFor(dir){
 const folder='images/category-scenes/',manifest=JSON.parse(await fs.readFile('artifacts/'+dir+'/public/'+folder+'assets.json'));
 const images=new Set();
 for(const market of Object.values(manifest)){
  images.add(market.logo);
  for(const scene of market.scenes)for(const key of ['image','small','thumbnail'])images.add(scene[key]);
 }
 for(const file of images)if(!/^[a-z0-9-]+\.webp$/.test(file))throw Error('Unsafe category asset filename');
 return [...images].map(name=>folder+name).concat(folder+'assets.json',sharedFiles);
}
function patchEntry(bytes,manifest){
 let html=bytes.toString();
 // These PHP gates read the real HTML entry; their first head is a quoted error page.
 if(html.includes('<?php')&&/__DIR__\s*\.\s*['"]\/index\.html['"]/.test(html))return bytes;
 if(!/<head(?:\s[^>]*)?>/i.test(html))return bytes;
 if(!manifest||!Object.values(manifest).every(m=>m.scenes?.length===8))throw Error('Eight-scene country manifest required');
 html=html.replace(/<script\b[^>]*src=(["'])[^"']*js\/category-scenes-slider\.js[^"']*\1[^>]*>\s*<\/script>\s*/gi,'');
 html=html.replace(/<link\b[^>]*id=["']category-scenes-slider-style["'][^>]*>\s*/gi,'');
 const data=JSON.stringify(manifest).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;');
 const bootstrap=`\n<link id="category-scenes-slider-style" data-category-scenes-style rel="stylesheet" href="/css/category-scenes-slider.css?v=${version}">\n<script async src="/js/category-scenes-slider.js?v=${version}" data-category-scenes-art="${data}"></script>\n`;
 return Buffer.from(html.replace(/(<head(?:\s[^>]*)?>)\s*/i,(_,head)=>head+bootstrap));
}
async function release(){
 const live=process.argv.includes('--live');
  const selection=process.argv.find(x=>x.startsWith('--site='));
  if(live&&!selection)throw Error('Explicit --site country list required for live publication.');
  const selected=selection?sites.filter(([,host])=>selection.slice(7).split(',').includes(host)):sites.filter(([dir])=>dir!=='mastrolavoro');
  if(!selected.length||selection&&selection.slice(7).split(',').some(host=>!sites.some(([,known])=>host===known)))throw Error('Unknown country selection.');
  const cssOnly=process.argv.includes('--css-only');
  if(selected.some(([dir])=>dir==='mastrolavoro')&&!cssOnly)throw Error('Italy remains prelaunch; only an explicit CSS-only update is allowed.');
 for(const [dir]of sites.filter(([dir])=>dir!=='mastrolavoro'))for(const file of sharedFiles){
  const dest='artifacts/'+dir+'/public/'+file,bytes=await fs.readFile('artifacts/szakmester/public/'+file);
  if(dir!=='szakmester'){await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,bytes)}
 }
 // Vite serves public scripts at the artifact base; keep local previews in sync.
 for(const [dir]of sites.filter(([dir])=>dir!=='mastrolavoro')){
  const file='artifacts/'+dir+'/index.html',bytes=await fs.readFile(file);
  const manifest=JSON.parse(await fs.readFile('artifacts/'+dir+'/public/images/category-scenes/assets.json'));
  const patched=patchEntry(bytes,manifest).toString();
  if(patched!==bytes.toString())await fs.writeFile(file,patched);
 }
 if(!live){console.log('Six preview templates mirrored; no live changes.');return}
 let c=await connect();
 const backup=await fs.mkdtemp('/tmp/category-scenes-release-'),receipt=[];
 let phase='connected';
 await fs.chmod(backup,0o700);
 async function optional(remote){phase=remote;try{return await download(c,remote)}catch(e){if(e.code===550)return null;throw e}}
 async function deploy(root,file,bytes){
  const old=await optional(root+file);if(old?.equals(bytes))return;
  if(old){const out=path.join(backup,root.split('/')[1],file);await fs.mkdir(path.dirname(out),{recursive:true,mode:0o700});await fs.writeFile(out,old,{mode:0o600})}
  if(file.endsWith('.php')){await fs.writeFile(backup+'/lint.php',bytes,{mode:0o600});execFileSync('php',['-l',backup+'/lint.php'],{stdio:'ignore'})}
  const stage=root+file.replace(/(\.[^./]+)$/,'.category-scenes-stage$1');
  try{
   await c.uploadFrom(Readable.from(bytes),stage);
   if(hash(await download(c,stage))!==hash(bytes))throw Error('Staged hash mismatch: '+file);
   const now=await optional(root+file);if((now?hash(now):null)!==(old?hash(old):null))throw Error('Concurrent edit: '+file);
   await c.rename(stage,root+file);
   if(hash(await download(c,root+file))!==hash(bytes))throw Error('Final readback mismatch: '+file);
  }finally{await c.remove(stage).catch(()=>{})}
 }
 try{
   for(const [dir,host]of selected){
   const allFiles=cssOnly?[]:await filesFor(dir);
   const releaseFiles=cssOnly?['css/category-scenes-slider.css']:process.argv.includes('--layout-only')?sharedFiles:
    process.argv.includes('--logic-only')?['js/category-scenes-slider.js']:allFiles;
   const root='/'+host+'/public_html/';
   console.log('Preparing existing root: '+host);
    const protectedPaths=(process.argv.includes('--logic-only')||process.argv.includes('--public-only'))?[]:['admin/index.php','moderator/index.php','php/admin-controller.php',
    'admin-data/admin-credentials.php','admin-data/approved-masters.json','data/masters.json','data/categories.json','data/category-pages.json'];
   const protectedHashes=new Map();
   for(const file of protectedPaths){const bytes=await optional(root+file);protectedHashes.set(file,bytes?hash(bytes):null)}
   console.log(host+': protected baseline captured.');
   if(cssOnly){await c.list(root);await c.ensureDir(root+'css');await c.cd('/')}
   else if(!process.argv.includes('--logic-only')){await c.ensureDir(root+'images/category-scenes');await c.cd('/')}
   for(const file of releaseFiles){phase=host+'/'+file;await deploy(root,file,await fs.readFile('artifacts/'+dir+'/public/'+file))}
   const entries=cssOnly?[]:(await c.list(root)).filter(f=>['index.html','index.php'].includes(f.name));
   const manifest=cssOnly?null:JSON.parse(await fs.readFile('artifacts/'+dir+'/public/images/category-scenes/assets.json'));
   for(const entry of entries)await deploy(root,entry.name,patchEntry(await download(c,root+entry.name),manifest));
   // Some native catalogs have a separate static directory entry, bypassing
   // the domain's root HTML. Patch only that existing landing, never details.
   const landing={masterbun:'categorii',dobrymistrz:'kategorie',werkbijons:'categorieen',mojmajstor:'zanati',fachmeister:'berufe'}[dir];
   const nativeEntries=[];
   if(landing&&!cssOnly)for(const extension of ['html','php']){
    const file=landing+'/index.'+extension,bytes=await optional(root+file);
    if(bytes){await deploy(root,file,patchEntry(bytes,manifest));nativeEntries.push(file)}
   }
   // Direct catalog views may not use root index.html.
   const views=cssOnly?[]:await c.list(root+'php/').catch(error=>{if(error.code===550)return [];throw error});
   for(const view of views.filter(file=>file.isFile&&/(?:category|catalog).*view\.php$/.test(file.name))){
    const file='php/'+view.name,bytes=await optional(root+file);
    if(bytes){await deploy(root,file,patchEntry(bytes,manifest));nativeEntries.push(file)}
   }
   for(const [file,expected]of protectedHashes){const bytes=await optional(root+file);if((bytes?hash(bytes):null)!==expected)throw Error('Protected content changed: '+host+'/'+file)}
   receipt.push({host,files:releaseFiles.length,entries:entries.map(f=>f.name).concat(nativeEntries),
    protectedUnchanged:true,protectedCheck:protectedPaths.length?'before-after-sha256':'public-files-only-allowlist'});
   console.log(host+': '+(entries.length?'category slider assets and loader verified':'assets prepared; no existing public entry created')+'; existing search/data/admin unchanged.');
   c.close();
    if(host!==selected[selected.length-1][1])c=await connect();
  }
  const out='.local/releases/category-scenes-'+Date.now();await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+'/receipt.json',JSON.stringify(receipt,null,2));console.log('Receipt: '+out+'/receipt.json');
 }catch(e){console.error('Transfer stage: '+phase);throw e}finally{c.close()}
}
module.exports={patchEntry,filesFor};
if(require.main===module)release().catch(e=>{console.error(/password|cookie|token|login/i.test(e.message)?'Release failed; private details suppressed.':e.message);process.exitCode=1});
