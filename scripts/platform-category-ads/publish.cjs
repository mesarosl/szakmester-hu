const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto'),{Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('../src/official-country-mirror.cjs'),copy=require('./copy.cjs');
const sites={'szakmester.hu':['hu'],'masterbun.ro':['ro'],'dobrymistrz.pl':['pl'],'fachmeister.eu':['at','de'],'mojmajstor.eu':['hr','rs','si','ba','me','mk'],'werkbijons.eu':['nl']};
const locales={at:'de',de:'de',rs:'rsLat'};
const brand=h=>h.split('.')[0],hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'category';
const folder='generated-artifacts/platform-category-ads';
const once=(s,n,r)=>{if(s.split(n).length!==2)throw Error('Code anchor missing/ambiguous');return s.replace(n,r);};
function patchAdmin(s,label){
 if(s.includes('platform-category-ads-controller.php'))return s;
 if(s.includes('function portal_h(')){
  s=once(s,'ob_start();',"if($tab==='platform-category-ads'&&$user)require __DIR__.'/platform-category-ads-controller.php';\nob_start();");
  s=once(s,"if($tab==='owner-overview'&&isAdmin())","if($tab==='platform-category-ads'&&isAdmin()){require __DIR__.'/../services/platform-category-ads/ui/admin.php';}\n    elseif($tab==='owner-overview'&&isAdmin())");
  s=once(s,"<?php foreach(['banners','articles','pending']","<?php if(isAdmin()):?><a href=\"?tab=platform-category-ads\">"+label+"</a><?php endif;?>\n<?php foreach(['banners','articles','pending']");
 }else{
  s=once(s,"'owner-overview' => 'admin_only',","'owner-overview' => 'admin_only',\n    'platform-category-ads' => 'admin_only',");
  s=once(s,"if ($tab === 'owner-overview')","if ($tab === 'platform-category-ads') { require __DIR__.'/platform-category-ads-controller.php'; }\nif ($tab === 'owner-overview')");
  s=once(s,"elseif ($tab === 'owner-overview' && isAdmin()):","elseif ($tab === 'platform-category-ads' && isAdmin()):\n require __DIR__.'/../services/platform-category-ads/ui/admin.php';\nelseif ($tab === 'owner-overview' && isAdmin()):");
  s=once(s,'<nav class="mt-1">','<nav class="mt-1">\n<?php if(isAdmin()):?><a href="?tab=platform-category-ads">'+label+'</a><?php endif;?>');
 }
 return s;
}
async function main(){
 const active=process.argv.includes('--activate'),client=await connect(),plans=[],seeded=[];
 await fs.mkdir(folder,{recursive:true});
 async function optional(remote){try{return await download(client,remote);}catch(e){if(e.code===550)return null;throw e;}}
 async function add(remote,bytes){const before=await optional(remote);if(before?.equals(bytes))return;plans.push({remote,before,bytes});}
 async function patch(remote,fn){const before=await download(client,remote),bytes=Buffer.from(fn(before.toString()));if(!bytes.equals(before))plans.push({remote,before,bytes});}
 try{
  const response=await fetch('https://www.szakmester.hu/php/category-manager-public.php?feed=1');const catalogue=await response.json();
  if(!response.ok||!Array.isArray(catalogue.nodes)||catalogue.nodes.length<100)throw Error('Central approved catalogue unavailable');
  const categories=catalogue.nodes.filter(n=>n.isActive===true&&['category','subcategory'].includes(n.kind));
  for(const [host,countries]of Object.entries(sites)){
   const root='/'+host+'/public_html',storePath=root+'/admin-data/platform-category-ads.json',prior=await optional(storePath);
   let store=prior?JSON.parse(prior):{version:1,records:[],audit:[]};
   if(store.version!==1||!Array.isArray(store.records)||store.records.some(r=>r.source!=='platform'))throw Error('Unexpected own-ad store');
   for(const country of countries)for(const variant of country==='rs'?['rsLat','rsCyr']:[locales[country]||country]){
    const dictionaries=JSON.parse(await fs.readFile('scripts/category-extension/generated/'+variant+'.json','utf8')).nodes;
    const text=copy[variant==='rsLat'?'rs':variant]||copy[country];if(!text||!dictionaries)throw Error('Missing approved locale dictionary');
    let nativeNames=0,unmapped=0;
    for(const category of categories){
     const kind=category.kind==='category'?'C':'S',id='PADS-'+country.toUpperCase()+'-'+kind+'-'+category.id+(variant==='rsCyr'?'-CYR':'');
     const translated=dictionaries[category.kind+':'+category.slug];
     const nativeName=variant==='hu'?category.name:translated?.name;
     if(nativeName)nativeNames++;else unmapped++;
     // Missing native profession names are not silently filled with Hungarian.
     const name=nativeName||text.category+' #'+category.id;
     const stamp=new Date().toISOString(),file='platform_'+host.replaceAll('.','_')+'_'+slug(name)+'_'+(kind==='S'?'subcategory':'category')+'_europa_'+hash(id).slice(0,10)+'.webp';
     const record={id,source:'platform',country,script:variant==='rsCyr'?'cyr':'lat',categoryId:category.id,categoryKey:category.key,categorySlug:category.slug,categoryName:name,parentSlug:category.parentSlug||'',aliases:[category.slug,translated?.slug,nativeName?slug(nativeName):null,category.name].filter(Boolean),
      title:text.title,body:text.body.replaceAll('szakmester.hu',host),brand:host,brandKey:brand(host),domain:host,email:'info@'+host,phone:'+436677855141',
      imageFile:file,imageUrl:'https://www.'+host+'/php/platform-category-ad-image.php?id='+id,signupUrl:'https://www.'+host+'/registration.php?country='+country+(variant==='rsCyr'?'&script=cyr':''),
      labels:{ownAd:text.ownAd,register:text.register,details:text.details},status:'approved',createdAt:stamp,
      steps:[{step:'category-source',status:'ready',at:stamp,detail:'Existing approved central category '+category.key+'; no category/schema writes.'},
       {step:'copy',status:'ready',at:stamp,detail:'Native '+variant+' platform copy; 600 per country / 6 months; no guaranteed Google ranking.'},
       {step:'category-label',status:nativeName?'ready':'needs_review',at:stamp,detail:nativeName?'Existing approved native category label.':'Native category name missing in approved dictionary; neutral category ID used, no invented translation.'},
       {step:'contact',status:'needs_review',at:stamp,detail:'Functional mailto/tel syntax. Destination mailbox delivery has not been verified.'}]};
     const old=store.records.find(r=>r.id===id);if(!old)store.records.push(record);
     seeded.push({host,country,id,imageUrl:(old||record).imageUrl});
    }
    store.audit.push({country,step:'seed',status:unmapped?'needs_review':'ready',at:new Date().toISOString(),detail:categories.length+' existing category/subcategory records; '+nativeNames+' approved native names, '+unmapped+' missing native names. Variant '+variant+'. Original country feeds contain missing/empty fields; category data left unchanged.'});
   }
   await add(storePath,Buffer.from(JSON.stringify(store)));
   await fs.mkdir(folder+'/'+host,{recursive:true});await fs.writeFile(folder+'/'+host+'/manifest.json',JSON.stringify(store,null,2));
   for(const file of ['platform-category-ads-core.php','platform-category-ads.php','platform-category-ad-image.php'])await add(root+'/php/'+file,await fs.readFile('artifacts/szakmester/public/php/'+file));
   await add(root+'/admin/platform-category-ads-controller.php',await fs.readFile('artifacts/szakmester/public/admin/platform-category-ads-controller.php'));
   for(const file of ['admin.php','admin.js','admin.css','public.js','public.css'])await add(root+'/services/platform-category-ads/ui/'+file,await fs.readFile('scripts/platform-category-ads/ui/'+file));
   const logo=root+'/assets/logos/'+brand(host)+'_light.png';if(!(await optional(logo)))await add(logo,await fs.readFile('artifacts/szakmester/public/assets/logos/'+brand(host)+'_light.png'));
   await patch(root+'/admin/index.php',s=>patchAdmin(s,{'szakmester.hu':'Platformhirdetések – lépésnapló','masterbun.ro':'Anunțurile platformei','dobrymistrz.pl':'Ogłoszenia platformy','fachmeister.eu':'Plattformanzeigen','mojmajstor.eu':'Oglasi platforme','werkbijons.eu':'Platformadvertenties'}[host]));
   await patch(root+'/index.html',s=>s.includes('platform-category-ads/ui/public.js')?s:once(s,'</body>','<script src="/services/platform-category-ads/ui/public.js?v=1"></script></body>'));
   for(const route of ['/php/category-manager-public.php','/admin/category-manager/public.php','/php/category-extension/page.php']){
    const content=await optional(root+route);
    if(content&&content.toString().includes('</body>')&&!content.toString().includes('platform-category-ads/ui/public.js'))await patch(root+route,s=>s.replaceAll('</body>','<script src="/services/platform-category-ads/ui/public.js?v=1"></script></body>'));
   }
   await patch(root+'/services/adriagroup/module/native-source.php',s=>{
    if(s.includes("'platform-state'"))return s;
    return once(s,"        require_once $this->root.'/php/owner-country-overview.php';","        if(in_array($action,['platform-state','platform-save'],true)){require_once $this->root.'/php/platform-category-ads-core.php';return $action==='platform-state'?platformAdState($this->root,$country):platformAdSave($this->root,$country,$payload,'Nexus-főadmin');}\n        require_once $this->root.'/php/owner-country-overview.php';");
   });
   await patch(root+'/services/adriagroup/bridge.php',s=>s.includes("'platform-state'")?s:once(s,"'owner-overview','owner-verify-email','owner-review'=>","'owner-overview','owner-verify-email','owner-review','platform-state','platform-save'=>"));
  }
  const base='/szakmester.hu/public_html/services/adriagroup/module/';
  await patch(base+'file-nexus.php',s=>s.includes("'platform-state'")?s:once(s,"'owner-overview','owner-verify-email','owner-review'=>","'owner-overview','owner-verify-email','owner-review','platform-state','platform-save'=>"));
  const controller=await fs.readFile('scripts/adriagroup/module/file-controller.php','utf8');
  const block=controller.slice(controller.indexOf("        if($auth && ($_GET['view']??'')==='platform-category-ads'){"),controller.indexOf("        if($auth && ($_GET['view']??'')==='owner-overview'){"));
  await patch(base+'file-controller.php',s=>{
   if(!s.includes("($_GET['view']??'')==='platform-category-ads'"))s=once(s,"    if ($method==='GET' && !$json) {\n","    if ($method==='GET' && !$json) {\n"+block);
   if(!s.includes("$action==='platform-state'"))s=once(s,"    if ($action==='staff-state' && $method==='GET') adr_reply(['ok'=>true]+$nexus->source($country));","    if ($action==='staff-state' && $method==='GET') adr_reply(['ok'=>true]+$nexus->source($country));\n    if($action==='platform-state' && $method==='GET'){session_write_close();adr_reply($nexus->source($country,$action));}");
   if(!s.includes("$action==='platform-save'"))s=once(s,"    if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'A módosításhoz POST szükséges.'],405);","    if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'A módosításhoz POST szükséges.'],405);\n    if($action==='platform-save'){session_write_close();adr_reply($nexus->source($country,$action,$input));}");
   return s;
  });
  await patch(base+'ui.php',s=>s.includes('view=platform-category-ads')?s:once(s,'    <nav class="section-nav" aria-label="Vezérlőpult nézetek">','    <nav class="section-nav" aria-label="Vezérlőpult nézetek">\n<a class="nav-tab" href="adriagroup-nexus.php?view=platform-category-ads">Platformhirdetések – országok és lépésnapló</a>'));
  for(let i=0;i<plans.length;i++)if(plans[i].remote.endsWith('.php')){const file='/tmp/platform-ad-lint-'+i+'.php';await fs.writeFile(file,plans[i].bytes);execFileSync('php',['-l',file],{stdio:'ignore'});}
  await fs.writeFile(folder+'/images.json',JSON.stringify(seeded));
  await fs.writeFile(folder+'/release.json',JSON.stringify(plans.map(p=>({remote:p.remote,before:p.before?hash(p.before):null,after:hash(p.bytes)})),null,2));
  console.log('Preflight: '+plans.length+' scoped files; '+seeded.length+' platform records. No master/worker stores, DB configuration or category records modified.');
  if(!active)return;
  for(const p of plans){
   const current=await optional(p.remote);if((current?hash(current):null)!==(p.before?hash(p.before):null))throw Error('Concurrent update: '+p.remote);
   await client.ensureDir(path.posix.dirname(p.remote));
   const temporary=p.remote+'.platform-'+crypto.randomBytes(6).toString('hex');
   if(p.before){const backup=folder+'/baseline'+p.remote;await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,p.before,{mode:0o600});}
   await client.uploadFrom(Readable.from(p.bytes),temporary);if(hash(await download(client,temporary))!==hash(p.bytes))throw Error('Stage verification failed');
   await client.rename(temporary,p.remote);if(hash(await download(client,p.remote))!==hash(p.bytes))throw Error('Final verification failed');
   console.log('Verified '+p.remote);
  }
 }finally{client.close();}
}
main().catch(e=>{console.error('Platform ad release stopped: '+e.message);process.exitCode=1;});
