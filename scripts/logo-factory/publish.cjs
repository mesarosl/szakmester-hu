// Targeted release: fresh live admin is patched, never replaced with an older copy.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable,Writable}=require('node:stream'),ftp=require('../node_modules/basic-ftp');
const {patchAdmin}=require('./patch-admin.cjs');
const root='/szakmester.hu/public_html/',local='artifacts/szakmester/public';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const brands=['szakmester','mojmajstor','fachmeister','werkbijons','masterbun','dobrymistrz','mastrolavoro','beraber','manitaspro'];
const images=brands.flatMap(b=>['dark','light'].flatMap(v=>[`${b}_${v}.png`,`${b}_slogan_${v}.png`]));
const files=['services/SloganEngine.php','services/platform-slogans.json','services/fonts/Inter-Black.ttf','services/fonts/Inter-LICENSE.txt','services/fonts/Caveat.ttf','services/fonts/Caveat-OFL.txt','services/LogoFactory.php',
 ...images.map(f=>'assets/logos/'+f),'assets/logos/manifest.json',
 'assets/logos/szakmester_footer_approved.png','assets/logos/approved-footer.json','css/logo-media-panel.css',
 'admin/logo-media-panel.php','admin/logo-media-admin.php','moderator/index.php'];
const protectedFiles=['.htaccess','php/admin-controller.php','php/worker-account-core.php','php/master-account-service.php',
 'admin-data/approved-masters.json','admin-data/master-packages.json','admin-data/moderators.json',
 'data/categories.json','data/masters.json','data/workers.json','data/products.json','js/job-seeker-layout-v1.js'];
async function read(c,p){const a=[];await c.downloadTo(new Writable({write(b,e,cb){a.push(b);cb();}}),root+p);return Buffer.concat(a);}
async function optional(c,p){try{return await read(c,p);}catch(e){if(e.code===550)return null;throw e;}}
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit --live flag required.');
 const requested=process.argv.filter(a=>a.startsWith('--file=')).map(a=>a.slice(7));
 if(requested.some(f=>!files.includes(f)))throw Error('File outside logo release allowlist.');
 const targets=(requested.length?files.filter(f=>requested.includes(f)):files).sort((a,b)=>{
  const priority=f=>f==='services/LogoFactory.php'?3:f.startsWith('admin/')?2:0;
  return priority(a)-priority(b);
 });
 const c=new ftp.Client(30000);await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
 const dir=await fs.mkdtemp('/tmp/logo-release-');await fs.chmod(dir,0o700);
 const receipt=[];const protectedHashes=new Map();
 try{
  for(const f of protectedFiles){const b=await optional(c,f);protectedHashes.set(f,b?hash(b):null);}
  // Validate the actual shell before any deployment.
  const adminBefore=await read(c,'admin/index.php');
  const adminAfter=Buffer.from(patchAdmin(adminBefore.toString()));
  await fs.writeFile(path.join(dir,'admin.before.php'),adminBefore,{mode:0o600});
  await fs.writeFile(path.join(dir,'admin.after.php'),adminAfter,{mode:0o600});
  require('node:child_process').execFileSync('php',['-l',path.join(dir,'admin.after.php')],{stdio:'ignore'});
  const oldModerator=await optional(c,'moderator/index.php');
  const moderatorExpected=await fs.readFile(path.join(local,'moderator/index.php'));
  if(targets.includes('moderator/index.php')&&oldModerator&&!oldModerator.equals(moderatorExpected))throw Error('An independent moderator entry now exists; refuse to overwrite it.');
  async function deploy(f,next,baseline){
   const before=baseline===undefined?await optional(c,f):baseline;
   if(before?.equals(next)){console.log('Already current: '+f);return;}
   if(before){const bp=path.join(dir,'baseline',f);await fs.mkdir(path.dirname(bp),{recursive:true});await fs.writeFile(bp,before,{mode:0o600});}
   await c.ensureDir(root+path.posix.dirname(f));await c.cd('/');
   const stage=f.replace(/(\.[^./]+)$/,'.logo-stage$1');
   try{
    await c.uploadFrom(Readable.from(next),root+stage);
    if(hash(await read(c,stage))!==hash(next))throw Error('Stage readback mismatch: '+f);
    const now=await optional(c,f);
    if((now?hash(now):null)!==(before?hash(before):null))throw Error('Concurrent live change: '+f);
    await c.rename(root+stage,root+f);
    if(hash(await read(c,f))!==hash(next))throw Error('Readback mismatch: '+f);
    receipt.push({file:f,before:before?hash(before):null,after:hash(next)});
    console.log('Verified: '+f);
   }finally{await c.remove(root+stage).catch(()=>{});}
  }
  for(const f of targets)await deploy(f,await fs.readFile(path.join(local,f)));
  await deploy('admin/index.php',adminAfter,adminBefore);
  for(const [f,h]of protectedHashes){const b=await optional(c,f);if((b?hash(b):null)!==h)throw Error('Protected file changed: '+f);}
  const out='.local/releases/logo-factory-'+Date.now();await fs.mkdir(out,{recursive:true});
  await fs.writeFile(path.join(out,'receipt.json'),JSON.stringify({files:receipt,protectedUnchanged:true},null,2));
  console.log('Verified '+receipt.length+' logo/panel code files. Authentication, moderator data, slider, categories and shop data unchanged.');
  console.log('Receipt: '+out+'/receipt.json');
 }finally{c.close();}
})().catch(e=>{console.error(/password|credential|login|token/i.test(e.message)?'Release failed; credential details suppressed.':e.message);process.exitCode=1;});
