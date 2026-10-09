// Narrow Loopia release. Never upload the private database, account data, or dev fixtures.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable,Writable}=require('node:stream'),ftp=require('../node_modules/basic-ftp');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const root='/szakmester.hu/public_html/',release='.local/releases/master-suite-'+Date.now();
const allowed=['php/master-suite-footer-view.php','php/master-suite-core.php','php/master-suite.php','php/master-suite-dashboard-view.php',
 'php/master-suite-market-view.php','js/master-suite-dashboard.js','js/master-suite-market.js',
 'css/master-suite.css','js/master-suite-integration.js','css/master-suite-integration.css',
 'master/dashboard.php','premium-shop/index.php','php/sos-view.php','css/sos.css'];
const protectedFiles=['.htaccess','php/admin.php','php/admin-controller.php','php/worker-account-core.php',
 'php/master-account-service.php','data/categories.json','data/masters.json','data/workers.json',
 'admin-data/approved-masters.json','admin-data/master-packages.json'];
async function read(c,p){const chunks=[];await c.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb();}}),root+p);return Buffer.concat(chunks);}
async function optional(c,p){try{return await read(c,p);}catch(e){if(e.code===550)return null;throw e;}}
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit --live required.');
 const requested=process.argv.filter(x=>x.startsWith('--file=')).map(x=>x.slice(7));
 if(requested.some(p=>!allowed.includes(p)))throw Error('Outside release allowlist.');
 const targets=requested.length?allowed.filter(p=>requested.includes(p)):allowed;
 const c=new ftp.Client(45000);
 await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
 await fs.mkdir(release,{recursive:true});const before=new Map(),receipt=[];
 try{
  for(const p of protectedFiles){const b=await optional(c,p);before.set(p,b?hash(b):null);}
  for(const p of targets){
   const b=await optional(c,p),next=await fs.readFile(path.join('artifacts/szakmester/public',p));
   if(b?.equals(next))continue;
   if(b){await fs.mkdir(path.dirname(path.join(release,'baseline',p)),{recursive:true});await fs.writeFile(path.join(release,'baseline',p),b);}
   await c.ensureDir(root+path.posix.dirname(p));await c.cd('/');
   const stage=p.replace(/(\.[^./]+)$/,'.suite-stage$1');
   try{
    await c.uploadFrom(Readable.from(next),root+stage);
    if(hash(await read(c,stage))!==hash(next))throw Error('Stage verification failed: '+p);
    const current=await optional(c,p);
    if((current?hash(current):null)!==(b?hash(b):null))throw Error('Live drift: '+p);
    await c.rename(root+stage,root+p);
    if(hash(await read(c,p))!==hash(next))throw Error('Readback failed: '+p);
    receipt.push({file:p,before:b?hash(b):null,after:hash(next)});
    await fs.writeFile(path.join(release,'receipt.json'),JSON.stringify(receipt,null,2));
   }finally{await c.remove(root+stage).catch(()=>{});}
  }
  if(process.argv.includes('--integrate')){
   // Patch the actual live shell, preserving all existing overlays/bundles and metadata.
   const b=await read(c,'index.html');let html=b.toString();
   if(!html.includes('master-suite-integration.js')){
    html=html.replace('</head>','<link rel="stylesheet" href="/css/master-suite-integration.css?v=20261009">\n</head>');
    html=html.replace('</body>','<script defer src="/js/master-suite-integration.js?v=20261009"></script>\n</body>');
   }
   html=html.replace(/(master-suite-integration\.js)\?v=20261009(?:-links)?(?=["'])/g,'$1?v=20261009-stable');
   const next=Buffer.from(html);
   if(!b.equals(next)){
    await fs.writeFile(path.join(release,'index.html.before'),b);
    await c.uploadFrom(Readable.from(next),root+'index.suite-stage.html');
    if(hash(await read(c,'index.suite-stage.html'))!==hash(next) || hash(await read(c,'index.html'))!==hash(b))throw Error('Shell changed during integration.');
    await c.rename(root+'index.suite-stage.html',root+'index.html');
    if(hash(await read(c,'index.html'))!==hash(next))throw Error('Shell readback failed.');
    receipt.push({file:'index.html',before:hash(b),after:hash(next)});
    await fs.writeFile(path.join(release,'receipt.json'),JSON.stringify(receipt,null,2));
   }
  }
  for(const [p,h] of before){const b=await optional(c,p);if((b?hash(b):null)!==h)throw Error('Protected file changed: '+p);}
  console.log('Verified '+receipt.length+' master-suite code files; account/moderation/category/shop core data unchanged.');
  console.log('Receipt: '+release+'/receipt.json');
 }finally{c.close();}
})().catch(e=>{console.error(/password|credential|login|token/i.test(e.message)?'Release failed; credentials not displayed.':e.message);process.exitCode=1;});
