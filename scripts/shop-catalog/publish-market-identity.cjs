// Surgical rename and authenticated reference panel. No SQL import or store change.
const fs=require('node:fs/promises'),crypto=require('node:crypto');
const ftp=require('../node_modules/basic-ftp'),{Readable,Writable}=require('node:stream');
const {execFileSync}=require('node:child_process');
const sites=[['szakmester','szakmester.hu','hu'],['masterbun','masterbun.ro','ro'],['fachmeister','fachmeister.eu','de'],['mojmajstor','mojmajstor.eu','sr'],['dobrymistrz','dobrymistrz.pl','pl'],['werkbijons','werkbijons.eu','nl']];
const names={hu:'Online piac és bérlés',ro:'Piață online și închirieri',de:'Online-Marktplatz und Vermietung',sr:'Online pijaca i iznajmljivanje',pl:'Rynek online i wynajem',nl:'Online marktplaats en verhuur'};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function read(client,path) {const chunks=[];try {await client.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb();}}),path);return Buffer.concat(chunks);} catch(e){if(e.code===550)return null;throw e;}}
function one(text,pattern,replacement) {
  const matches=text.match(pattern); if(!matches||matches.length!==1) throw Error('Ambiguous live anchor');
  return text.replace(pattern,replacement);
}
function patchHtml(text,language) {
 if(text.includes('data-online-market-identity')) return text;
 return one(text,/<\/head>/g,`<script defer src="/js/online-market-identity.js?v=20261011" data-online-market-identity data-market-language="${language}"></script>\n</head>`);
}
function patchAdmin(text,language) {
 if(text.includes('ONLINE_MARKET_REFERENCE_V1')) return text;
 // Do not add another login, override native authorization or guess an admin shell.
 if(!text.includes('function isAdmin(') || !text.includes('$tabPerms = [')) return null;
 text=one(text,/\$tabPerms = \[/g,"$tabPerms = [\n    'online-market' => 'admin_only',");
 const branch=/elseif\s*\(\$tab\s*===\s*'masters'\)\s*:\s*\?>/g;
 const newBranch=`elseif ($tab === 'online-market'): ?>\n<?php // ONLINE_MARKET_REFERENCE_V1\n$onlineMarketCountry='${language}'; require dirname(__DIR__).'/services/online-market/panel.php'; ?>\n<?php `;
 text=one(text,branch,newBranch+'$&');
 text=one(text,/<nav class="(?:mt-1|sidebar-nav)">/g,`$&\n<?php if (isAdmin()): ?><a href="?tab=online-market" class="<?= $tab==='online-market'?'active':'' ?>">${names[language]}</a><?php endif; ?>`);
 return text;
}
async function main() {
 if(!process.argv.includes('--live')) throw Error('Explicit live flag required');
 const out='generated-artifacts/market-identity-release';await fs.mkdir(out,{recursive:true});
 const c=new ftp.Client(45000),plans=[],receipt=[];
 try {
  await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  for(const [site,domain,language] of sites) {
   const root='/'+domain+'/public_html/',targets=[],protectedHashes={};
   for(const p of ['.htaccess','php/worker-account-core.php','php/master-account-service.php','admin-data/approved-masters.json','admin-data/master-packages.json','admin-data/pending-mester.json','data/categories.json','data/masters.json']) {
    const b=await read(c,root+p);protectedHashes[p]=b?hash(b):null;
   }
   const add=async(p,next,before)=>{if(before===undefined)before=await read(c,root+p);if(!before?.equals(next))targets.push({p,next,before});};
   await add('js/online-market-identity.js',await fs.readFile('scripts/shop-catalog/market-names.js'));
   for(const [from,to] of [['market-admin-panel.php','panel.php'],['admin-reference.js','admin-reference.js'],['approved-reference.json','approved-reference.json']]) await add('services/online-market/'+to,await fs.readFile('scripts/shop-catalog/'+from));
   const publicView=(await fs.readFile('scripts/shop-catalog/reference-view.php','utf8')).replace("'__LANG__'",JSON.stringify(language));
   await add('premium-shop/catalogue-reference.php',Buffer.from(publicView));
   // Locate actual live HTML rather than replace or rebuild unrelated app bundles.
   for(const p of ['index.html','index-static.html','index-static-ro.html','index-static-pl.html','index-static-nl.html']) {
    const before=await read(c,root+p);if(before?.toString().includes('</head>'))await add(p,Buffer.from(patchHtml(before.toString(),language)),before);
   }
   const admin=await read(c,root+'admin/index.php');
   let adminReady=false;
   if(admin) {
    const next=patchAdmin(admin.toString(),language);
    if(next!==null) {
      await add('admin/index.php',Buffer.from(next),admin);adminReady=true;
    }
   }
   if(site==='szakmester') for(const p of ['php/master-suite-market-view.php','php/master-suite-dashboard-view.php']) {
    const before=await read(c,root+p);if(!before)throw Error('Missing live marketplace view');
    const renamed=before.toString().replaceAll('Prémium shop',names.hu).replaceAll('Gép- és Eszközbérlet Kezelés',names.hu);
    const next=renamed.includes('data-online-market-identity')?renamed:renamed.replace('</head>', '<script defer src="/js/online-market-identity.js?v=20261011" data-online-market-identity data-market-language="hu"></script>\n</head>');
    await add(p,Buffer.from(next),before);
   }
   for(const t of targets) {
    const file=out+'/'+site+'/'+t.p;await fs.mkdir(file.slice(0,file.lastIndexOf('/')),{recursive:true});
    if(t.before)await fs.writeFile(file+'.before',t.before,{mode:0o600});
    await fs.writeFile(file,t.next);
    if(t.p.endsWith('.php'))execFileSync('php',['-l',file],{stdio:'ignore'});
    if(t.p.endsWith('.js'))execFileSync('node',['--check',file],{stdio:'ignore'});
   }
   plans.push({site,domain,root,targets,protectedHashes,adminReady});
  }
  // All-market preflight before any writes.
  for(const plan of plans) {
   for(const t of plan.targets) {const b=await read(c,plan.root+t.p);if((b?hash(b):null)!==(t.before?hash(t.before):null))throw Error('Concurrent code update');}
   for(const[p,h]of Object.entries(plan.protectedHashes)){const b=await read(c,plan.root+p);if((b?hash(b):null)!==h)throw Error('Protected-data drift');}
  }
  for(const plan of plans) {
   plan.targets.sort((a,b)=>Number(/\.html$|admin\/index\.php$/.test(a.p))-Number(/\.html$|admin\/index\.php$/.test(b.p)));
   for(const t of plan.targets) {
    const stage=t.p.replace(/(\.[^./]+)$/,'.market-stage$1');
    try {
     await c.ensureDir(plan.root+t.p.slice(0,t.p.lastIndexOf('/')));await c.cd('/');
     await c.uploadFrom(Readable.from(t.next),plan.root+stage);
     if(hash(await read(c,plan.root+stage))!==hash(t.next))throw Error('Stage mismatch');
     const b=await read(c,plan.root+t.p);if((b?hash(b):null)!==(t.before?hash(t.before):null))throw Error('Concurrent target update');
     await c.rename(plan.root+stage,plan.root+t.p);
     if(hash(await read(c,plan.root+t.p))!==hash(t.next))throw Error('Readback mismatch');
     receipt.push({site:plan.site,path:t.p,before:t.before?hash(t.before):null,after:hash(t.next)});
     await fs.writeFile(out+'/receipt.json',JSON.stringify(receipt,null,2));
    }finally{await c.remove(plan.root+stage).catch(()=>{});}
   }
   for(const[p,h]of Object.entries(plan.protectedHashes)){const b=await read(c,plan.root+p);if((b?hash(b):null)!==h)throw Error('Protected data changed');}
   console.log(plan.site+': '+plan.targets.length+' guarded code changes; native admin category '+(plan.adminReady?'connected':'not connected: no compatible native shell')+'; no SQL import or account/package changes.');
  }
 }finally{c.close();}
}
if(require.main===module)main().catch(e=>{console.error(/credential|password|login|token/i.test(e.message)?'Release failed; credential details hidden.':e.message);process.exitCode=1;});
module.exports={patchHtml,patchAdmin};
