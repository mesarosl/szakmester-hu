// Targeted owner-authorized Loopia release. Never writes accounts, member data or category taxonomy.
const fs=require('node:fs/promises'),crypto=require('node:crypto'),{Readable}=require('node:stream');
const ftp=require('../node_modules/basic-ftp'),{connect,download}=require('../src/official-country-mirror.cjs');
const {dataset}=require('./locales.cjs');
const markets={
 'szakmester.hu':['hu'],'masterbun.ro':['ro'],'dobrymistrz.pl':['pl'],'werkbijons.eu':['nl'],
 'fachmeister.eu':['at','de'],'mojmajstor.eu':['hr','rs','si','ba','me','mk'],
};
const workerPaths=['munkat-keresok','caut-loc-de-munca','szukam-pracy','werkzoekenden','arbeitssuchende','trazim-posao','iscem-delo','baram-rabota'];
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const marker='/* Localized fictional worker promotion: owner-approved */';
const loader=marker+`
(()=>{const current=document.currentScript;if(!current)return;const base=new URL(current.src).pathname.split('/js/platform-shell-v1.js')[0];
function load(name){if(document.querySelector('script[data-'+name+'-loader]'))return;const script=document.createElement('script');script.src=base+'/js/'+name+'-v1.js?v=2';script.setAttribute('data-'+name+'-loader','1');script.defer=true;document.head.append(script);}
load('worker-promo-ads');load('bosnia-layout-repair');})();
`;
(async()=>{
 const data=dataset();let next=0;
 const target=process.argv.slice(2).find(arg=>!arg.startsWith('--')),codeOnly=process.argv.includes('--code-only');
 const hosts=Object.keys(markets).filter(h=>!target||target===h);
 await Promise.all(Array.from({length:2},async()=>{
  while(next<hosts.length){
   const host=hosts[next++],client=await connect();client.prepareTransfer=ftp.enterPassiveModeIPv4;
   const root='/'+host+'/public_html';
   try{
    async function put(relative,bytes){const path=root+relative,temp=path+'.promo-'+crypto.randomBytes(4).toString('hex');await client.uploadFrom(Readable.from(bytes),temp);if(digest(await download(client,temp))!==digest(bytes))throw Error('Staged file mismatch');await client.rename(temp,path);}
    await client.ensureDir(root+'/assets/worker-promo');await client.ensureDir(root+'/data');await client.ensureDir(root+'/js');await client.ensureDir(root+'/css');
    const scoped=data.records.filter(r=>r.domain===host);
    if(!codeOnly){
     for(const record of scoped)await put('/assets/worker-promo/'+record.imageFile,await fs.readFile('generated-artifacts/worker-promo/images/'+record.imageFile));
     await put('/data/worker-promo-ads.json',Buffer.from(JSON.stringify({version:data.version,locales:data.locales,records:scoped})));
    }
    for(const [local,remote] of [
     ['artifacts/szakmester/public/js/worker-promo-ads-v1.js','/js/worker-promo-ads-v1.js'],
     ['artifacts/szakmester/public/css/worker-promo-ads-v1.css','/css/worker-promo-ads-v1.css'],
     ['artifacts/mojmajstor/public/js/bosnia-layout-repair-v1.js','/js/bosnia-layout-repair-v1.js'],
     ['artifacts/mojmajstor/public/css/bosnia-layout-repair-v1.css','/css/bosnia-layout-repair-v1.css'],
    ])await put(remote,await fs.readFile(local));
    const shellPath=root+'/js/platform-shell-v1.js',before=await download(client,shellPath);
    if(!before.toString().includes(marker)){
     if(!(await download(client,shellPath)).equals(before))throw Error('Concurrent shell change');
     await put('/js/platform-shell-v1.js',Buffer.from(before.toString()+'\n'+loader));
    }else{
     const updated=before.toString().replaceAll("+'-v1.js?v=1'","+'-v1.js?v=2'");
     if(updated!==before.toString()){if(!(await download(client,shellPath)).equals(before))throw Error('Concurrent shell change');await put('/js/platform-shell-v1.js',Buffer.from(updated));}
    }
    const paths=new Set(['/index.html',...markets[host].map(c=>'/'+c+'/index.html'),...workerPaths.map(p=>'/'+p+'/index.html'),...markets[host].flatMap(c=>workerPaths.map(p=>'/'+c+'/'+p+'/index.html'))]);
    for(const relative of paths){
     let original;try{original=await download(client,root+relative);}catch(e){if(e.code===550)continue;throw e;}
     let html=original.toString();
     html=html.replace(/(worker-promo-ads-v1\.js|bosnia-layout-repair-v1\.js)\?v=1/g,'$1?v=2');
     // Own modules directly on native standalone entrypoints as well as via shared shell.
     const insert=[];
     if(!html.includes('worker-promo-ads-v1.js'))insert.push('<script src="/js/worker-promo-ads-v1.js?v=2" data-worker-promo-ads-loader="1" defer></script>');
     if(!html.includes('bosnia-layout-repair-v1.js'))insert.push('<script src="/js/bosnia-layout-repair-v1.js?v=2" data-bosnia-layout-repair-loader="1" defer></script>');
     if(insert.length)html=html.replace('</body>',insert.join('')+'</body>');
     if(html!==original.toString()){if(!(await download(client,root+relative)).equals(original))throw Error('Concurrent entry change');await put(relative,Buffer.from(html));}
    }
    console.log(host+': '+scoped.length+' localized fictional worker ads and optimized branded portraits published; native entrypoints and existing shared shell preserved.');
   }finally{client.close();}
  }
 }));
})().catch(error=>{console.error(error.message);process.exitCode=1;});
