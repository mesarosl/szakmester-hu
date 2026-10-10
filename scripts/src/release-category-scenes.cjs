// Targeted public slider release. No builds, data exports, credentials or admin edits.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('./official-country-mirror.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const sites=[['szakmester','szakmester.hu'],['fachmeister','fachmeister.eu'],['mojmajstor','mojmajstor.eu'],
 ['masterbun','masterbun.ro'],['dobrymistrz','dobrymistrz.pl'],['werkbijons','werkbijons.eu'],
 ['mastrolavoro','mastrolavoro.it']];
const sharedFiles=['css/category-scenes-slider.css','js/category-scenes-slider.js'];
let shellVersion;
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
function patchEntry(bytes){
 let html=bytes.toString();
 html=html.replace(/(js\/platform-shell-v1\.js)(?:\?[^"'<> ]*)?/g,'$1?v='+shellVersion);
 if(html.includes('js/category-scenes-slider.js'))return Buffer.from(html.replace(
   /(js\/category-scenes-slider\.js)(?:\?[^"'<> ]*)?/g,'$1?v=category-scenes-8'));
 if(!/<\/head>/i.test(html))throw Error('Cannot safely attach slider to reviewed HTML head');
 const shell=html.match(/(?:src|href)=["']([^"']*?)js\/platform-shell-v1\.js/);
 const prefix=shell?shell[1]:'/';
 return Buffer.from(html.replace(/<\/head>/i,
    `<script defer src="${prefix}js/category-scenes-slider.js?v=category-scenes-8"></script>\n</head>`));
}
(async()=>{
 const live=process.argv.includes('--live');
  shellVersion=(await fs.readFile('artifacts/szakmester/public/js/platform-shell-v1.js','utf8')).match(/platform-shell-v1\.css\?v=([a-zA-Z0-9_-]+)/)?.[1];
  if(!shellVersion)throw Error('Shared public frame version required.');
  const selection=process.argv.find(x=>x.startsWith('--site='));
  if(live&&!selection)throw Error('Explicit --site country list required for live publication.');
  const selected=selection?sites.filter(([,host])=>selection.slice(7).split(',').includes(host)):sites;
  if(!selected.length||selection&&selection.slice(7).split(',').some(host=>!sites.some(([,known])=>host===known)))throw Error('Unknown country selection.');
 for(const [dir]of sites)for(const file of sharedFiles){
  const dest='artifacts/'+dir+'/public/'+file,bytes=await fs.readFile('artifacts/szakmester/public/'+file);
  if(dir!=='szakmester'){await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,bytes)}
 }
 // Vite serves public scripts at the artifact base; keep local previews in sync.
 for(const [dir]of sites){
  const file='artifacts/'+dir+'/index.html',bytes=await fs.readFile(file);
  const patched=patchEntry(bytes).toString().replace(/src="\/js\/category-scenes-slider\.js/g,'src="%BASE_URL%js/category-scenes-slider.js');
  if(patched!==bytes.toString())await fs.writeFile(file,patched);
 }
 if(!live){console.log('Seven preview templates mirrored; no live changes.');return}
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
   const allFiles=await filesFor(dir);
   const releaseFiles=process.argv.includes('--layout-only')?sharedFiles:
    process.argv.includes('--logic-only')?['js/category-scenes-slider.js']:allFiles;
   const root='/'+host+'/public_html/';
   console.log('Preparing existing root: '+host);
    const protectedPaths=(process.argv.includes('--logic-only')||process.argv.includes('--public-only'))?[]:['admin/index.php','moderator/index.php','php/admin-controller.php',
    'admin-data/admin-credentials.php','admin-data/approved-masters.json','data/masters.json','data/categories.json','data/category-pages.json'];
   const protectedHashes=new Map();
   for(const file of protectedPaths){const bytes=await optional(root+file);protectedHashes.set(file,bytes?hash(bytes):null)}
   console.log(host+': protected baseline captured.');
   if(!process.argv.includes('--logic-only')){await c.ensureDir(root+'images/category-scenes');await c.cd('/')}
   for(const file of releaseFiles){phase=host+'/'+file;await deploy(root,file,await fs.readFile('artifacts/'+dir+'/public/'+file))}
   const entries=(await c.list(root)).filter(f=>['index.html','index.php'].includes(f.name));
   for(const entry of entries)await deploy(root,entry.name,patchEntry(await download(c,root+entry.name)));
   // Some native catalogs have a separate static directory entry, bypassing
   // the domain's root HTML. Patch only that existing landing, never details.
   const landing={masterbun:'categorii',dobrymistrz:'kategorie',werkbijons:'categorieen',mojmajstor:'zanati',fachmeister:'berufe'}[dir];
   const nativeEntries=[];
   if(landing)for(const extension of ['html','php']){
    const file=landing+'/index.'+extension,bytes=await optional(root+file);
    if(bytes){await deploy(root,file,patchEntry(bytes));nativeEntries.push(file)}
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
})().catch(e=>{console.error(/password|cookie|token|login/i.test(e.message)?'Release failed; private details suppressed.':e.message);process.exitCode=1});
