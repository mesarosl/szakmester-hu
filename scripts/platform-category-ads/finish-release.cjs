const fs=require('node:fs/promises'),crypto=require('node:crypto'),{Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const{connect,download}=require('../src/official-country-mirror.cjs');
const sites={'szakmester.hu':['hu'],'masterbun.ro':['ro'],'dobrymistrz.pl':['pl'],'fachmeister.eu':['at','de'],'mojmajstor.eu':['hr','rs','si','ba','me','mk'],'werkbijons.eu':['nl']};
const capitals={hu:['Budapest',47.4979,19.0402],ro:['București',44.4268,26.1025],pl:['Warszawa',52.2297,21.0122],nl:['Amsterdam',52.3676,4.9041],at:['Wien',48.2082,16.3738],de:['Berlin',52.52,13.405],hr:['Zagreb',45.815,15.9819],rs:['Beograd',44.7866,20.4489],si:['Ljubljana',46.0569,14.5058],ba:['Sarajevo',43.8563,18.4131],me:['Podgorica',42.4304,19.2594],mk:['Скопје',41.9981,21.4254]};
const categoryLabels={hu:'Kategóriák és alkategóriák – képes hirdetések',ro:'Categorii și subcategorii – anunțuri cu imagini',pl:'Kategorie i podkategorie – ogłoszenia ze zdjęciami',nl:'Categorieën en subcategorieën – advertenties met afbeeldingen',at:'Kategorien und Unterkategorien – Anzeigen mit Bildern',de:'Kategorien und Unterkategorien – Anzeigen mit Bildern',hr:'Kategorije i potkategorije – oglasi sa slikama',rs:'Kategorije i potkategorije – oglasi sa slikama',si:'Kategorije in podkategorije – oglasi s slikami',ba:'Kategorije i potkategorije – oglasi sa slikama',me:'Kategorije i potkategorije – oglasi sa slikama',mk:'Категории и поткатегории – огласи со слики'};
const dir='generated-artifacts/platform-category-ads',hash=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const c=await connect();c.prepareTransfer=require('../node_modules/basic-ftp').enterPassiveModeIPv4;try{
  async function put(remote,bytes){let before=null;try{before=await download(c,remote);}catch(e){if(e.code!==550)throw e;}if(before?.equals(bytes))return;
   if(before&&!(await download(c,remote)).equals(before))throw Error('Concurrent file edit');const temp=remote+'.finish-stage-'+crypto.randomBytes(4).toString('hex');await c.uploadFrom(Readable.from(bytes),temp);if(hash(await download(c,temp))!==hash(bytes))throw Error('Stage mismatch');await c.rename(temp,remote);if(hash(await download(c,remote))!==hash(bytes))throw Error('Upload mismatch');
  }
  for(const[host,countries]of Object.entries(sites)){
   if(process.argv[2]&&process.argv[2]!==host)continue;
   const codeOnly=process.argv.includes('--code-only');
   const root='/'+host+'/public_html',storePath=root+'/admin-data/platform-category-ads.json',before=codeOnly?null:await download(c,storePath),store=JSON.parse(codeOnly?await fs.readFile(dir+'/'+host+'/manifest.json','utf8'):before);
   let names=0;
   for(const r of store.records){
    if(r.source!=='platform'||!countries.includes(r.country))throw Error('Unexpected ad source/scope');
    const locale=r.country==='rs'&&r.script==='cyr'?'rsCyr':r.country;
    const step=r.steps.find(s=>s.step==='category-label');
    if(step?.status==='needs_review'){
     const labels=JSON.parse(await fs.readFile(dir+'/native-labels/'+locale+'.json','utf8')),name=labels[r.categoryKey];if(!name)throw Error('Missing completed native name '+r.categoryKey);
     r.categoryName=name;r.aliases=[...new Set([...r.aliases,name])];step.status='ready';step.at=new Date().toISOString();step.detail='Native translation of existing approved canonical category, expressly authorized by owner; IDs and taxonomy unchanged.';names++;
    }
    if(!r.city){const cap=capitals[r.country];r.city=r.country==='rs'&&r.script==='cyr'?'Београд':cap[0];r.latitude=cap[1];r.longitude=cap[2];r.locationType='capital-service-reference';}
    r.approvedAt??=r.createdAt;r.masterAcceptanceStatus='approved';r.labels.categoryBrowser=locale==='rsCyr'?'Категорије и поткатегорије – огласи са сликама':categoryLabels[r.country];
   }
   store.audit.push({country:'all',step:'owner-request-completion',status:'ready',at:new Date().toISOString(),detail:names+' existing native names completed; missing cities set to actual national capitals as service references, never invented registered offices. Approved own ads visible in masters admin; real users and gift counters unchanged.'});
   const files=[...['platform-ad-invoices.php','platform-category-ads-core.php','platform-category-ads.php'].map(f=>['artifacts/szakmester/public/php/'+f,root+'/php/'+f]),
    ['artifacts/szakmester/public/admin/platform-approved-panel.php',root+'/admin/platform-approved-panel.php'],['artifacts/szakmester/public/admin/platform-category-ads-controller.php',root+'/admin/platform-category-ads-controller.php'],
    ...['admin.php','admin.js','admin.css','public.js','public.css','invoices.js'].map(f=>['scripts/platform-category-ads/ui/'+f,root+'/services/platform-category-ads/ui/'+f]),
    ['scripts/adriagroup/billing/bootstrap.php',root+'/services/adriagroup/billing/bootstrap.php']];
   for(const[local,remote]of files){if(local.endsWith('.php'))execFileSync('php',['-l',local],{stdio:'ignore'});await put(remote,await fs.readFile(local));}
   let admin=(await download(c,root+'/admin/index.php')).toString();
   if(!admin.includes('platform-approved-panel.php')){
    if(admin.includes("<?php if ($tab === 'masters' && isAdmin()) require"))admin=admin.replace("<?php if ($tab === 'masters' && isAdmin()) require","<?php if ($tab === 'masters' && isAdmin()) require __DIR__.'/platform-approved-panel.php'; ?>\n<?php if ($tab === 'masters' && isAdmin()) require");
    else if(admin.includes("function portal_h(")){
     const anchor="elseif($tab==='owner-overview'&&isAdmin())";if(!admin.includes(anchor))throw Error('Regional admin insertion anchor absent');
     admin=admin.replace(anchor,"elseif($tab==='masters'&&isAdmin()){require __DIR__.'/platform-approved-panel.php';}\n    "+anchor);
     const nav="<?php foreach(['banners','articles','pending']";
     if(!admin.includes(nav))throw Error('Regional master navigation anchor absent');
     admin=admin.replace(nav,"<?php if(isAdmin()):?><a href=\"?tab=masters\">"+(host==='dobrymistrz.pl'?'Zaakceptowane ogłoszenia': 'Goedgekeurde advertenties')+"</a><?php endif;?>\n"+nav);
    }else throw Error('Master admin view anchor absent');
    const lint='/tmp/platform-approved-admin-lint.php';await fs.writeFile(lint,admin);execFileSync('php',['-l',lint],{stdio:'ignore'});await put(root+'/admin/index.php',Buffer.from(admin));
   }
   const bridgeRemote=root+'/services/adriagroup/bridge.php',bridge=(await download(c,bridgeRemote)).toString();
   const patchedBridge=bridge.replace('0,20001)','0,1500001)').replace('strlen($body)>20000','strlen($body)>1500000');await put(bridgeRemote,Buffer.from(patchedBridge));
   let html=(await download(c,root+'/index.html')).toString();html=html.replace(/platform-category-ads\/ui\/public\.js\?v=\d+/g,'platform-category-ads/ui/public.js?v=3');await put(root+'/index.html',Buffer.from(html));
   if(!codeOnly){
    if(!(await download(c,storePath)).equals(before))throw Error('Concurrent own-ad edit; refusing record replacement');
    await put(storePath,Buffer.from(JSON.stringify(store)));await fs.writeFile(dir+'/'+host+'/manifest.json',JSON.stringify(store,null,2));
   }
   console.log(host+': '+(codeOnly?'public/admin code verified; protected metadata update follows.':'native names completed '+names+', cities present on '+store.records.length+' approved own ads.'));
  }
  if(!process.argv[2]||process.argv[2]==='szakmester.hu')for(const[local,remote]of[['scripts/adriagroup/billing/bridge.php','/szakmester.hu/public_html/services/adriagroup/billing/bridge.php'],['scripts/adriagroup/module/file-controller.php','/szakmester.hu/public_html/services/adriagroup/module/file-controller.php'],['scripts/adriagroup/module/file-nexus.php','/szakmester.hu/public_html/services/adriagroup/module/file-nexus.php']]){execFileSync('php',['-l',local],{stdio:'ignore'});await put(remote,await fs.readFile(local));}
 }finally{c.close();}
})().catch(e=>{console.error('Completion release stopped: '+e.message);process.exitCode=1;});
