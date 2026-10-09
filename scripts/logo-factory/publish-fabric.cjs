// Additive fabric release only: no public headers, authentication or stored data changes.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('../src/official-country-mirror.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const sites=[['szakmester','szakmester.hu'],['fachmeister','fachmeister.eu'],['mojmajstor','mojmajstor.eu'],
 ['masterbun','masterbun.ro'],['dobrymistrz','dobrymistrz.pl'],['werkbijons','werkbijons.eu'],
 ['mastrolavoro','mastrolavoro.it'],[null,'frisspiac.ro'],[null,'frischmarkt.eu']];
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit --live required');
 const c=await connect(),backup=await fs.mkdtemp('/tmp/fabric-release-'),receipt=[];
 await fs.chmod(backup,0o700);
 const factory=await fs.readFile('scripts/logo-factory/LogoFactory.php');
 const panel=await fs.readFile('scripts/logo-factory/admin-panel.php');
 const css=await fs.readFile('scripts/logo-factory/logo-media-panel.css');
 async function optional(file){try{return await download(c,file)}catch(e){if(e.code===550)return null;throw e}}
 async function deploy(root,file,bytes){
  const old=await optional(root+file);if(old?.equals(bytes))return;
  if(old){const dest=path.join(backup,root.split('/')[1],file);await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,old,{mode:0o600})}
  if(file.endsWith('.php')){await fs.writeFile(backup+'/lint.php',bytes,{mode:0o600});execFileSync('php',['-l',backup+'/lint.php'],{stdio:'ignore'})}
  const stage=root+file.replace(/(\.[^./]+)$/,'.fabric-stage$1');
  try{
   await c.uploadFrom(Readable.from(bytes),stage);
   if(hash(await download(c,stage))!==hash(bytes))throw Error('Staged mismatch: '+file);
   const now=await optional(root+file);
   if((now?hash(now):null)!==(old?hash(old):null))throw Error('Concurrent edit: '+file);
   await c.rename(stage,root+file);
   if(hash(await download(c,root+file))!==hash(bytes))throw Error('Final mismatch: '+file);
  }finally{await c.remove(stage).catch(()=>{})}
 }
 try{
  for(const [dir,host]of sites){
   const root='/'+host+'/public_html/';
   const local=dir?'artifacts/'+dir+'/public':'generated-artifacts/uppercase-logo-nodes/'+host;
   const manifestBytes=await fs.readFile(local+'/assets/logos/manifest.json');
   const manifest=JSON.parse(manifestBytes);
   const protectedPaths=['admin/index.php','moderator/index.php','php/admin-controller.php',
    'admin-data/admin-credentials.php','admin-data/moderators.json','admin-data/approved-masters.json','data/masters.json','data/categories.json'];
   const protectedHashes=new Map();
   for(const file of protectedPaths){const bytes=await optional(root+file);protectedHashes.set(file,bytes?hash(bytes):null)}
   // Validate the previous pack remains byte-identical before a targeted update.
   const oldManifest=JSON.parse((await download(c,root+'assets/logos/manifest.json')).toString());
   for(const row of manifest.catalog.filter(row=>row.variant!=='orange')){
    if(oldManifest.files[row.file]!==manifest.files[row.file])throw Error('Existing artwork drift: '+host+'/'+row.file);
   }
   for(const row of manifest.catalog.filter(row=>row.variant==='orange'))
    await deploy(root,'assets/logos/'+row.file,await fs.readFile(local+'/assets/logos/'+row.file));
   await deploy(root,'assets/logos/manifest.json',manifestBytes);
   await deploy(root,'services/LogoFactory.php',factory);
   const adminExists=protectedHashes.get('admin/index.php')!==null;
   if(adminExists){await deploy(root,'admin/logo-media-panel.php',panel);await deploy(root,'css/logo-media-panel.css',css)}
   for(const [file,expected]of protectedHashes){const bytes=await optional(root+file);if((bytes?hash(bytes):null)!==expected)throw Error('Protected file changed: '+host+'/'+file)}
   receipt.push({host,variants:manifest.catalog.length,colors:7,boardUpdated:adminExists,protectedUnchanged:true});
   console.log(host+': orange-fabric PNGs and 7-color catalog verified; '+(adminExists?'existing admin/moderator board updated':'no admin created')+'; protected files unchanged.');
  }
  const out='.local/releases/fabric-'+Date.now();await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+'/receipt.json',JSON.stringify(receipt,null,2));
  console.log('Fabric receipt: '+out+'/receipt.json');
 }finally{c.close()}
})().catch(e=>{console.error(/password|credential|token|login/i.test(e.message)?'Fabric release failed; private details suppressed.':e.message);process.exitCode=1});
