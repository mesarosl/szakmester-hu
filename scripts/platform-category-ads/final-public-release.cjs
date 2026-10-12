const fs=require('node:fs/promises'),{Readable}=require('node:stream'),crypto=require('node:crypto'),ftp=require('../node_modules/basic-ftp'),{connect,download}=require('../src/official-country-mirror.cjs');
const hosts=['szakmester.hu','masterbun.ro','dobrymistrz.pl','fachmeister.eu','mojmajstor.eu','werkbijons.eu'];
const markets={'szakmester.hu':['hu'],'masterbun.ro':['ro'],'dobrymistrz.pl':['pl'],'fachmeister.eu':['at','de'],'mojmajstor.eu':['hr','rs','si','ba','me','mk'],'werkbijons.eu':['nl']};
(async()=>{
 let index=0;await Promise.all(Array.from({length:2},async()=>{
  while(index<hosts.length){
    const host=hosts[index++];if(process.argv[2]&&process.argv[2]!==host)continue;
    const c=await connect();c.prepareTransfer=ftp.enterPassiveModeIPv4;
   try{
    const root='/'+host+'/public_html';
    async function put(remote,bytes){const tmp=remote+'.ads-final-'+crypto.randomBytes(4).toString('hex');await c.uploadFrom(Readable.from(bytes),tmp);if(!(await download(c,tmp)).equals(bytes))throw Error('Stage mismatch');await c.rename(tmp,remote);if(!(await download(c,remote)).equals(bytes))throw Error('Final mismatch');}
    for(const file of ['public.js','public.css','mobile-navigation.js'])await put(root+'/services/platform-category-ads/ui/'+file,await fs.readFile('scripts/platform-category-ads/ui/'+file));
    await put(root+'/php/platform-ad-page-shell.php',await fs.readFile('artifacts/szakmester/public/php/platform-ad-page-shell.php'));
    const htaccessPath=root+'/.htaccess',htaccess=await download(c,htaccessPath);
    if(!htaccess.toString().includes('platform-ad-page-shell.php')){
      const extension="# Approved own ads on independently served native public HTML pages\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteCond %{REQUEST_FILENAME} -d\nRewriteRule ^(?:(?:hu|ro|pl|nl|at|de|hr|rs|si|ba|me|mk)/)?(?:szakmesterek[^/]*|mesterek[^/]*|mesteri|meseriasi|handwerker[^/]*|fachleute[^/]*|fachowcy[^/]*|mistrzowie[^/]*|vakmensen[^/]*|majstori[^/]*|mojstri[^/]*|maistori[^/]*|mestori[^/]*|kategoria[^/]*|categorie[^/]*|categorii[^/]*|category|categories|kategorie[^/]*|kategorien|categorieen|beroepen|kategorije|struke|zawody|fachbereiche|profesii|szakmak[^/]*)(?:/.*)?/?$ php/platform-ad-page-shell.php [L]\n</IfModule>\n";
      if(!(await download(c,htaccessPath)).equals(htaccess))throw Error('Concurrent routing edit');await put(htaccessPath,Buffer.from(extension+htaccess));
    }
    const shellPath=root+'/js/platform-shell-v1.js',shell=await download(c,shellPath);
    const marker='/* Approved shared mobile navigation repair */';
    const loader=marker+"\n(()=>{if(document.querySelector('script[data-platform-mobile-navigation]'))return;const script=document.createElement('script');const base=new URL(document.currentScript.src).pathname.split('/js/platform-shell-v1.js')[0];script.src=base+'/services/platform-category-ads/ui/mobile-navigation.js?v=3';script.dataset.platformMobileNavigation='1';script.defer=true;document.head.append(script);})();\n";
    if(!shell.toString().includes(marker)){
      if(!(await download(c,shellPath)).equals(shell))throw Error('Concurrent shared shell edit');
      await put(shellPath,Buffer.from(shell.toString()+"\n"+loader));
    }else if(/mobile-navigation\.js\?v=[12]/.test(shell.toString())){
      if(!(await download(c,shellPath)).equals(shell))throw Error('Concurrent shared shell edit');
      await put(shellPath,Buffer.from(shell.toString().replace(/mobile-navigation\.js\?v=[12]/g,'mobile-navigation.js?v=3')));
    }
    for(const path of ['/index.html',...markets[host].map(country=>'/'+country+'/index.html'),'/php/category-manager-public.php','/admin/category-manager/public.php','/php/category-extension/page.php']){
     let before;try{before=await download(c,root+path);}catch(e){if(e.code===550)continue;throw e;}
     let text=before.toString().replace(/platform-category-ads\/ui\/public\.js\?v=\d+/g,'platform-category-ads/ui/public.js?v=8');
     if(path.endsWith('index.html')&&!text.includes('platform-category-ads/ui/public.js'))text=text.replace('</body>','<script src="/services/platform-category-ads/ui/public.js?v=8" defer></script></body>');
     const after=Buffer.from(text);
     if(!before.equals(after)){if(!(await download(c,root+path)).equals(before))throw Error('Concurrent entry edit');await put(root+path,after);}
    }
    console.log(host+': mobile navigation repair, first empty master homepage placement, existing results and cache version 8 published.');
   }finally{c.close();}
  }
 }));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
