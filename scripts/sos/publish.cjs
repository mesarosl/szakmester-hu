// Existing host only. No full builds, menu edits, SQL migrations or protected-data uploads.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable,Writable}=require('node:stream');
const ftp=require('../node_modules/basic-ftp');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const root='/szakmester.hu/public_html/';
const files=['php/sos-core.php','php/sos-view.php','css/sos.css','js/sos.js','php/sos.php','sos-mentoszolgalat.php',
  'assets/images/sos-telefon-vizkar.webp','assets/images/sos-telefon-vizkar-small.webp',
  'assets/images/szakmester-magyarorszag-sos-csapjavitas-elegedett-csalad.webp','assets/images/szakmester-magyarorszag-sos-csapjavitas-elegedett-csalad-small.webp',
  'assets/images/szakmester-magyarorszag-sos-harom-jelenet-csapjavitas.webp','assets/images/szakmester-magyarorszag-sos-harom-jelenet-csapjavitas-small.webp',
  'assets/fonts/sos-inter-latin.woff2','assets/fonts/sos-inter-latin-ext.woff2'];
const protectedFiles=['.htaccess','php/admin.php','php/admin-controller.php','php/worker-account-core.php','php/master-account-service.php',
  'data/categories.json','data/masters.json','data/workers.json','admin-data/approved-masters.json'];
const release='.local/releases/sos-'+Date.now();
async function read(c,p){const chunks=[];await c.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb();}}),root+p);return Buffer.concat(chunks);}
async function optional(c,p){try{return await read(c,p);}catch(e){if(e.code===550)return null;throw e;}}
(async()=>{
  if(!process.argv.includes('--live'))throw Error('Explicit --live required.');
  const heart=await (await fetch('https://www.szakmester.hu/php/platform-heart.php')).json();
  if(heart.state!=='awaiting-approval')throw Error('Active owner reference: use the protected proposal flow instead of direct publication.');
  const requested=process.argv.filter(x=>x.startsWith('--file=')).map(x=>x.slice(7));
  if(requested.some(p=>!files.includes(p)))throw Error('File is outside the SOS release allowlist.');
  // Explicit releases preserve dependency order supplied by the caller.
  const targets=requested.length ? [...new Set(requested)] : files;
  const c=new ftp.Client(45000);
  await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  c.prepareTransfer=ftp.enterPassiveModeIPv4;
  await fs.mkdir(release,{recursive:true});
  const protectedBefore=new Map(),baseline=new Map(),receipt=[];
  try{
    // Use the existing approved shared frame; never replace its other consumers.
    if(targets.includes('php/sos-view.php')){
      for(const dep of ['php/market-site-shell.php','css/market-site-shell.css','css/platform-shell-v1.css','css/hu-audit-fixes.css','js/market-site-shell.js','assets/index-DZWKaadK.css']){
        if(!await optional(c,dep))throw Error('Missing shared frame dependency: '+dep);
      }
      for(const part of ['header','info-strip','footer']){
        const dep='php/templates/market-site-'+part+'.html',live=await optional(c,dep);
        const local=await fs.readFile(path.join('artifacts/szakmester/public',dep));
        if(!live?.equals(local))throw Error('Approved shared snapshot differs from local reference: '+part);
      }
    }
    for(const p of protectedFiles){const b=await optional(c,p);protectedBefore.set(p,b?hash(b):null);}
    if(!protectedBefore.get('php/worker-account-core.php') || !protectedBefore.get('php/master-account-service.php'))throw Error('Existing professional account service is required.');
    for(const p of targets){
      const before=await optional(c,p),next=await fs.readFile(path.join('artifacts/szakmester/public',p));
      baseline.set(p,before);
      if(before){await fs.mkdir(path.dirname(path.join(release,'baseline',p)),{recursive:true});await fs.writeFile(path.join(release,'baseline',p),before);}
      if(before?.equals(next))continue;
      const fresh=await optional(c,p);
      if((fresh?hash(fresh):null)!==(before?hash(before):null))throw Error('Live target changed before upload: '+p);
      const stage=p.replace(/(\.[^./]+)$/,'.sos-stage$1');
      try{
        await c.ensureDir(path.posix.dirname(root+p));
        await c.uploadFrom(Readable.from(next),root+stage);
        if(hash(await read(c,stage))!==hash(next))throw Error('Stage verification failed: '+p);
        const latest=await optional(c,p);
        if((latest?hash(latest):null)!==(before?hash(before):null))throw Error('Live drift: '+p);
        await c.rename(root+stage,root+p);
        if(hash(await read(c,p))!==hash(next))throw Error('Readback failed: '+p);
        receipt.push({file:p,before:before?hash(before):null,after:hash(next)});
        await fs.writeFile(path.join(release,'receipt.json'),JSON.stringify(receipt,null,2));
      }finally{await c.remove(root+stage).catch(()=>{});}
    }
    for(const [p,expected] of protectedBefore){const b=await optional(c,p);if((b?hash(b):null)!==expected)throw Error('Protected file changed: '+p);}
    console.log('SOS: '+receipt.length+' public code files verified; existing menus, category data, approval data and authentication unchanged.');
    console.log('Receipt: '+release+'/receipt.json');
  }finally{c.close();}
})().catch(e=>{console.error(/password|credential|login|token/i.test(e.message)?'SOS release failed; credentials not displayed.':e.message);process.exitCode=1;});
