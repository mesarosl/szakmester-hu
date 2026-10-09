// Presentation-only release across EVERY requested root, without creating countries.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('../src/official-country-mirror.cjs');
const {patchAdmin}=require('./patch-admin.cjs');
const cfg=require('../slogan-engine/config.json');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const artifactHosts=Object.fromEntries(Object.entries(cfg.preview_domains).map(([dir,host])=>[host,dir]));
const protectedFiles=['.htaccess','php/admin-controller.php','php/worker-account-core.php','php/master-account-service.php',
 'admin-data/approved-masters.json','admin-data/master-packages.json','admin-data/moderators.json',
 'admin/field-sales-templates.json','data/categories.json','data/masters.json','data/workers.json','data/products.json'];
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit --live required');
 const c=await connect(),receipt=[],audit=[];
 const commonSources=[
  ['services/platform-slogans.json','scripts/slogan-engine/config.json'],
  ['services/SloganEngine.php','scripts/slogan-engine/SloganEngine.php'],
  ['services/LogoFactory.php','scripts/logo-factory/LogoFactory.php'],
  ...['Inter-Black.ttf','Inter-LICENSE.txt','Caveat.ttf','Caveat-OFL.txt'].map(f=>['services/fonts/'+f,'scripts/logo-factory/fonts/'+f])
 ];
 const common=await Promise.all(commonSources.map(async([file,source])=>[file,await fs.readFile(source)]));
 const backup=await fs.mkdtemp('/tmp/uppercase-logo-release-');await fs.chmod(backup,0o700);
 async function optional(file){try{return await download(c,file)}catch(e){if(e.code===550)return null;throw e}}
 async function deploy(root,file,next){
  const old=await optional(root+file);if(old?.equals(next))return;
  if(old){const dest=path.join(backup,root.split('/')[1],file);await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,old,{mode:0o600})}
  if(file.endsWith('.php')){const lint=path.join(backup,'lint.php');await fs.writeFile(lint,next,{mode:0o600});execFileSync('php',['-l',lint],{stdio:'ignore'})}
  await c.ensureDir(root+path.posix.dirname(file));await c.cd('/');
  const stage=root+file.replace(/(\.[^./]+)$/,'.uppercase-stage$1');
  try{
   await c.uploadFrom(Readable.from(next),stage);
   if(hash(await download(c,stage))!==hash(next))throw Error('Staged readback mismatch: '+file);
   const now=await optional(root+file);
   if((now?hash(now):null)!==(old?hash(old):null))throw Error('Concurrent edit: '+file);
   await c.rename(stage,root+file);
   if(hash(await download(c,root+file))!==hash(next))throw Error('Final readback mismatch: '+file);
   receipt.push({host:root.split('/')[1],file,before:old?hash(old):null,after:hash(next)});
  }finally{await c.remove(stage).catch(()=>{})}
 }
 try{
  // HU first; this preserves the central all-country library for both roles.
  const hosts=[...new Set(['szakmester.hu',...Object.keys(cfg.domains),...Object.keys(cfg.aliases),...cfg.austrian_hosts])];
  for(const host of hosts){
   const root='/'+host+'/public_html/';
   try{await c.list(root)}catch(e){if(e.code===550){audit.push({host,status:'no-existing-root',configurationReady:true});console.log(host+': no existing root; exact native configuration prepared, no country created.');continue}throw e}
   const local=artifactHosts[host]?'artifacts/'+artifactHosts[host]+'/public':'generated-artifacts/uppercase-logo-nodes/'+host;
   const manifest=JSON.parse(await fs.readFile(path.join(local,'assets/logos/manifest.json')));
   const protectedHashes=new Map();
   for(const f of protectedFiles){const b=await optional(root+f);protectedHashes.set(f,b?hash(b):null)}
   const adminBefore=await optional(root+'admin/index.php');
   const adminAfter=adminBefore?Buffer.from(patchAdmin(adminBefore.toString())):null;
   // Install the matching authority before the generator to avoid stale brands.
   for(const [file,bytes]of common){await deploy(root,file,bytes);console.log(host+': checked '+file)}
   for(const file of Object.keys(manifest.files))await deploy(root,'assets/logos/'+file,await fs.readFile(path.join(local,'assets/logos',file)));
   await deploy(root,'assets/logos/manifest.json',await fs.readFile(path.join(local,'assets/logos/manifest.json')));
   if(adminBefore){
    for(const [file,source]of [
     ['admin/logo-media-admin.php','scripts/logo-factory/admin-bootstrap.php'],
     ['admin/logo-media-panel.php','scripts/logo-factory/admin-panel.php'],
     ['css/logo-media-panel.css','scripts/logo-factory/logo-media-panel.css']])
      await deploy(root,file,await fs.readFile(source));
    // Fresh private shell: navigation/render hook only, existing login intact.
    await deploy(root,'admin/index.php',adminAfter);
    const moderator=await optional(root+'moderator/index.php');
    if(!moderator)await deploy(root,'moderator/index.php',await fs.readFile('scripts/logo-factory/moderator-index.php'));
    else if(!/Location:.*admin\/index\.php\?tab=brand-logos/.test(moderator.toString()))
      throw Error('Independent moderator app needs explicit presentation integration: '+host);
   }
   for(const [f,expected]of protectedHashes){const b=await optional(root+f);if((b?hash(b):null)!==expected)throw Error('Protected auth/data changed: '+host+'/'+f)}
   audit.push({host,status:'uploaded-readback-verified',variants:manifest.catalog.length,
    adminIntegrated:!!adminBefore,moderatorUsesExistingAuth:!!adminBefore,protectedUnchanged:true});
   console.log(host+': '+manifest.catalog.length+' uppercase native PNGs verified; '+(adminBefore?'existing admin/moderator integrated':'no admin app created')+'; auth/data unchanged.');
  }
  const out='.local/releases/uppercase-network-'+Date.now();await fs.mkdir(out,{recursive:true});
  await fs.writeFile(path.join(out,'receipt.json'),JSON.stringify({audit,files:receipt,protectedUnchanged:true},null,2));
  console.log('Network receipt: '+out+'/receipt.json');
 }finally{c.close()}
})().catch(e=>{console.error(/password|credential|token|login/i.test(e.message)?'Release failed; private details suppressed.':e.message);process.exitCode=1});
