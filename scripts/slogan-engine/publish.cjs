// Fresh, hash-checked presentation release. No credentials, data or auth rewrites.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('../src/official-country-mirror.cjs');
const sites=['szakmester.hu','fachmeister.eu','mojmajstor.eu','masterbun.ro','dobrymistrz.pl','werkbijons.eu','mastrolavoro.it'];
const assets={
  'services/platform-slogans.json':'scripts/slogan-engine/config.json',
  'services/SloganEngine.php':'scripts/slogan-engine/SloganEngine.php',
  'php/platform-slogan.php':'scripts/slogan-engine/platform-slogan.php',
  'admin/meghivo.php':'scripts/slogan-engine/meghivo.php',
  'js/platform-slogan.js':'scripts/slogan-engine/platform-slogan.js',
  'js/platform-slogan-typography.js':'scripts/slogan-engine/platform-slogan-typography.js',
  'fonts/DancingScript-Bold.ttf':'scripts/slogan-engine/fonts/DancingScript-Bold.ttf',
  'fonts/DancingScript-OFL.txt':'scripts/slogan-engine/fonts/OFL.txt',
  'js/network-ad-slider.js':'scripts/ad-slider/network-ad-slider.js',
  'js/platform-shell-v1.js':'artifacts/szakmester/public/js/platform-shell-v1.js'
};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const protectedFiles=['.htaccess','php/admin-controller.php','php/worker-account-core.php','php/master-account-service.php',
  'admin-data/approved-masters.json','admin-data/master-packages.json','admin-data/moderators.json',
  'admin/field-sales-templates.json','data/categories.json','data/masters.json','data/workers.json','data/products.json'];
(async()=>{
  if(!process.argv.includes('--live'))throw Error('Explicit --live required');
  const assetsOnly=process.argv.includes('--assets-only');
  const siteOption=process.argv.find(x=>x.startsWith('--site='));
  const selectedSites=siteOption?siteOption.slice(7).split(','):sites;
  const allowedSites=sites.concat(['frisspiac.ro','frischmarkt.eu']);
  if(selectedSites.some(site=>!allowedSites.includes(site)))throw Error('Site outside requested slogan domains');
  const withEntries=process.argv.includes('--with-entries');
  const requested=process.argv.filter(x=>x.startsWith('--file=')).map(x=>x.slice(7));
  if(requested.some(file=>!Object.hasOwn(assets,file)))throw Error('File outside slogan asset allowlist');
  const selectedAssets=Object.entries(assets).filter(([dest])=>!requested.length||requested.includes(dest));
  const snapshot=await Promise.all(selectedAssets.map(async([dest,source])=>[dest,await fs.readFile(source)]));
  const client=await connect(),receipt=[];
  const backup=await fs.mkdtemp('/tmp/slogan-release-');await fs.chmod(backup,0o700);
  async function optional(remote){try{return await download(client,remote)}catch(e){if(e.code===550)return null;throw e;}}
  async function publish(root,file,next,old){
    if(old===undefined)old=await optional(root+file);
    if(old?.equals(next))return;
    if(old){const dest=path.join(backup,root.split('/')[1],file);await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,old,{mode:0o600});}
    if(file.endsWith('.php')){
      const check=path.join(backup,'check.php');await fs.writeFile(check,next,{mode:0o600});
      execFileSync('php',['-l',check],{stdio:'ignore'});
    }
    await client.ensureDir(root+path.posix.dirname(file));await client.cd('/');
    // Keep the PHP extension so guessed staging URLs cannot expose PHP source.
    const stage=root+file.replace(/(\.[^./]+)$/,'.slogan-stage$1');
    try{
      await client.uploadFrom(Readable.from(next),stage);
      if(hash(await download(client,stage))!==hash(next))throw Error('Stage mismatch: '+file);
      const now=await optional(root+file);
      if((now?hash(now):null)!==(old?hash(old):null))throw Error('Concurrent live edit: '+file);
      await client.rename(stage,root+file);
      if(hash(await download(client,root+file))!==hash(next))throw Error('Readback mismatch: '+file);
      receipt.push({domain:root.split('/')[1],file,before:old?hash(old):null,after:hash(next)});
    }finally{await client.remove(stage).catch(()=>{})}
  }
  try{
    for(const site of selectedSites){
      const root='/'+site+'/public_html/';
      const protectedHashes=new Map();
      if(!assetsOnly)for(const file of protectedFiles){const data=await optional(root+file);protectedHashes.set(file,data?hash(data):null);}
      for(const [dest,bytes]of snapshot){
        // Do not create admin functionality in countries without this private app.
        if(dest==='admin/meghivo.php'&&!await optional(root+'admin/field-sales.php'))continue;
        await publish(root,dest,bytes);
      }
      if(assetsOnly&&!withEntries){console.log(site+': selected presentation assets readback verified.');continue;}
      const privateFile='admin/field-sales.php',privateBefore=await optional(root+privateFile);
      if(!assetsOnly&&privateBefore){
        let text=privateBefore.toString();
        if(!text.includes("require __DIR__ . '/meghivo.php'")){
          const anchor='</section>\n<style>';
          if(text.split(anchor).length!==2)throw Error('Field-Sales footer anchor changed: '+site);
          text=text.replace(anchor,"<?php require __DIR__ . '/meghivo.php'; ?>\n"+anchor);
          await publish(root,privateFile,Buffer.from(text),privateBefore);
        }
      }
      // Refresh existing presentation entries only; do not add pages or redirects.
      const rootEntries=await client.list(root);
      const phpEntries=await client.list(root+'php/').catch(e=>{if(e.code===550)return [];throw e;});
      const views=rootEntries.filter(e=>e.isFile&&/^index\.(html|php)$/.test(e.name)).map(e=>e.name)
        .concat(phpEntries.filter(e=>e.isFile&&/view\.php$/.test(e.name)).map(e=>'php/'+e.name));
      for(const file of views){
        const before=await download(client,root+file);
        let text=before.toString();
        if(!text.includes('</head>'))continue;
        text=text.replace(/platform-slogan\.js(?:\?[^"'<> ]*)?/g,'platform-slogan.js?v=logo-sentence-case-2');
        if(!text.includes('js/platform-slogan.js'))text=text.replace('</head>','<script defer src="/js/platform-slogan.js?v=logo-sentence-case-2" data-platform-slogan-engine></script>\n</head>');
        if(!before.equals(Buffer.from(text)))await publish(root,file,Buffer.from(text),before);
      }
      for(const [file,expected]of protectedHashes){
        const actual=await optional(root+file);
        if((actual?hash(actual):null)!==expected)throw Error('Protected file changed: '+site+'/'+file);
      }
      console.log(site+': shared engine, existing public views and private footer readback verified; auth and stored data unchanged.');
    }
    const dir='.local/releases/slogan-engine-'+Date.now();await fs.mkdir(dir,{recursive:true});
    await fs.writeFile(path.join(dir,'receipt.json'),JSON.stringify({files:receipt,protectedUnchanged:true},null,2));
    console.log('Receipt: '+dir+'/receipt.json');
  }finally{client.close()}
})().catch(e=>{console.error(/password|credential|login|token/i.test(e.message)?'Release failed; private details suppressed.':e.message);process.exitCode=1});
