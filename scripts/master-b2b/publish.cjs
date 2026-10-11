// Targeted FTPS code release. Never uploads schemas, seed runners or private data.
const fs=require('node:fs/promises'),crypto=require('node:crypto'),ftp=require('../node_modules/basic-ftp');
const {Readable,Writable}=require('node:stream'),{execFileSync}=require('node:child_process');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const countries=[['szakmester','szakmester.hu'],['fachmeister','fachmeister.eu'],['mojmajstor','mojmajstor.eu'],['masterbun','masterbun.ro'],['dobrymistrz','dobrymistrz.pl'],['werkbijons','werkbijons.eu'],['mastrolavoro','mastrolavoro.it']];
const out='generated-artifacts/b2b-release';
async function read(c,root,p){const chunks=[];try{await c.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb();}}),root+p);return Buffer.concat(chunks);}catch(e){if(e.code===550)return null;throw e;}}
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit live flag required');
 await fs.mkdir(out,{recursive:true});
 const c=new ftp.Client(35000),plans=[];
 let receipt=[];try{receipt=JSON.parse(await fs.readFile(out+'/receipt.json','utf8'));}catch{}
 try{
  await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  for(const [site,domain]of countries){
   const root='/'+domain+'/public_html/',local='artifacts/'+site+'/public/',targets=[];
   const protectedPaths=['.htaccess','php/worker-account-core.php','php/master-account-service.php','php/admin-controller.php','admin/index.php','admin-data/master-ads.json','admin-data/master-packages.json','data/masters.json'];
   if(site!=='szakmester')protectedPaths.push('index.html');
   const protectedHashes={};for(const p of protectedPaths){const b=await read(c,root,p);protectedHashes[p]=b?hash(b):null;}
   const liveEndpoint=await read(c,root,'php/master-ads.php');
   // Only update existing foreign endpoints; do not start an overseas account feature.
   const paths=['services/MasterB2BCatalog.php','php/master-ads-eligibility.php'];
   if(site==='szakmester'||liveEndpoint)paths.push('php/master-b2b-account-actions.php','php/master-ads.php');
   const panel=await read(c,root,'admin/master-ads-panel.php');
   if(site==='szakmester')paths.push('admin/master-ads-panel.php','js/master-b2b.js');
   for(const p of paths){
    const before=p==='php/master-ads.php'?liveEndpoint:p==='admin/master-ads-panel.php'?panel:await read(c,root,p);
    const next=await fs.readFile(local+p);
    if(before?.equals(next))continue;
    if(site==='szakmester'&&['php/master-ads.php','php/master-ads-eligibility.php','admin/master-ads-panel.php'].includes(p)){
     let original;try{original=execFileSync('git',['show','HEAD:'+local+p],{stdio:['ignore','pipe','ignore']});}catch{throw Error('Original source unavailable: '+p);}
     const released=[...receipt].reverse().find(r=>r.domain===domain&&r.path===p);
     if(!before||(!before.equals(original)&&released?.after!==hash(before)))throw Error('Independent live backend changes: '+p);
    }
    targets.push({p,before,next});
   }
   if(site!=='szakmester'&&panel){
    // Surgical method replacement preserves all country-specific admin HTML.
    const primary=await fs.readFile('artifacts/szakmester/public/admin/master-ads-panel.php','utf8');
    const method=(text,name)=>{const start=text.indexOf('function '+name+'(');if(start<0)throw Error('Unrecognized live admin method');const end=text.indexOf('\nfunction ',start+10);return text.slice(start,end<0?text.length:end);};
    let after=panel.toString();
    for(const name of ['masterAdsPanelMutate','masterAdsPanelSave','masterAdsPanelSavePackage'])after=after.replace(method(after,name),method(primary,name));
    after=after.replace("['team', 'accommodation', 'events', 'tools']","['team', 'accommodation', 'events', 'tools', 'premises', 'business']");
    if(!after.includes("require_once __DIR__ . '/../services/MasterB2BCatalog.php';"))after=after.replace("require_once __DIR__ . '/../php/master-ads-eligibility.php';","require_once __DIR__ . '/../php/master-ads-eligibility.php';\nrequire_once __DIR__ . '/../services/MasterB2BCatalog.php';");
    if(after!==panel.toString())targets.push({p:'admin/master-ads-panel.php',before:panel,next:Buffer.from(after)});
   }
   if(site==='szakmester'){
    const before=await read(c,root,'index.html');if(!before)throw Error('Missing primary entry');
    if(!before.toString().includes('data-master-b2b=')){
     const text=before.toString(),at=text.toLowerCase().lastIndexOf('</head>');if(at<0)throw Error('Unrecognized primary head');
     targets.push({p:'index.html',before,next:Buffer.from(text.slice(0,at)+'<script defer data-master-b2b=\"true\" data-base=\"\" src=\"/js/master-b2b.js?v=b2b60-20261011\"></script>\n'+text.slice(at))});
    }
   }
   for(const t of targets){
    const dir=out+'/'+site+'/'+t.p.split('/').slice(0,-1).join('/');await fs.mkdir(dir,{recursive:true});
    if(t.before)await fs.writeFile(out+'/'+site+'/'+t.p+'.before',t.before,{mode:0o600});
    const file=out+'/'+site+'/'+t.p+'.next';await fs.writeFile(file,t.next,{mode:0o600});
    if(t.p.endsWith('.php'))execFileSync('php',['-l',file],{stdio:'ignore'});
    if(t.p.endsWith('.js')){const js=file+'.js';await fs.writeFile(js,t.next);execFileSync('node',['--check',js],{stdio:'ignore'});await fs.unlink(js);}
   }
   plans.push({site,domain,root,targets,protectedHashes});
  }
  // All plans and baselines are verified before uploading the first file.
  for(const plan of plans){
   const {site,root,domain,targets,protectedHashes}=plan;
   for(const t of targets){const now=await read(c,root,t.p);if((now?hash(now):null)!==(t.before?hash(t.before):null))throw Error('Concurrent target change');}
   for(const [p,h]of Object.entries(protectedHashes)){const b=await read(c,root,p);if((b?hash(b):null)!==h)throw Error('Concurrent protected change');}
   // Dependencies first, endpoint/admin next, HTML last.
   targets.sort((a,b)=>{const rank=p=>p.startsWith('services/')||p.includes('eligibility')?0:p.includes('account-actions')?1:p==='index.html'?4:p.startsWith('admin/')?3:2;return rank(a.p)-rank(b.p);});
   for(const {p,before,next}of targets){
    const stage=p.replace(/(\.[^./]+)$/,'.b2b-stage$1');
    try{
     await c.ensureDir(root+p.split('/').slice(0,-1).join('/'));await c.cd('/');
     await c.uploadFrom(Readable.from(next),root+stage);
     if(hash(await read(c,root,stage))!==hash(next))throw Error('Stage mismatch');
     const now=await read(c,root,p);if((now?hash(now):null)!==(before?hash(before):null))throw Error('Concurrent live target');
     await c.rename(root+stage,root+p);
     if(hash(await read(c,root,p))!==hash(next))throw Error('Readback mismatch');
     receipt.push({domain,path:p,before:before?hash(before):null,after:hash(next)});
     await fs.writeFile(out+'/receipt.json',JSON.stringify(receipt,null,2));
    }finally{await c.remove(root+stage).catch(()=>{});}
   }
   for(const [p,h]of Object.entries(protectedHashes)){const b=await read(c,root,p);if((b?hash(b):null)!==h)throw Error('Protected data/authentication changed');}
   console.log(domain+': guarded code release/readback verified; registration, data and country homepage preserved.');
  }
 }finally{c.close();}
})().catch(e=>{console.error(/credential|password|login|token/i.test(e.message)?'Release failed; credential details hidden.':e.message);process.exitCode=1;});
