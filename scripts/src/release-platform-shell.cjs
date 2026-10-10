/* Public presentation only: asset loaders, view heads, CSS/JS and licensed fonts. */
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable,Writable}=require('node:stream'),ftp=require('../node_modules/basic-ftp');
const sites=['szakmester.hu','fachmeister.eu','mojmajstor.eu','masterbun.ro','dobrymistrz.pl','werkbijons.eu','mastrolavoro.it'];
const assets=['js/platform-shell-v1.js','css/platform-shell-v1.css','assets/fonts/sos-inter-latin.woff2','assets/fonts/sos-inter-latin-ext.woff2'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function read(c,p){const b=[];await c.downloadTo(new Writable({write(x,e,cb){b.push(x);cb()}}),p);return Buffer.concat(b)}
async function main(){
  if(!process.argv.includes('--live'))throw Error('Explicit --live required');
  const loader=await fs.readFile('artifacts/szakmester/public/js/platform-shell-v1.js','utf8');
  const version=loader.match(/platform-shell-v1\.css\?v=([a-zA-Z0-9_-]+)/)?.[1];
  if(!version)throw Error('Shared presentation cache version is required.');
  const tag='<script defer src="/js/platform-shell-v1.js?v='+version+'"></script>';
  const dir='.local/releases/platform-shell-'+Date.now(),records=[],c=new ftp.Client(45000);
  async function publish(root,file,after,before){
    const remote=root+file,backup=path.join(dir,root.split('/')[1],file);
    await fs.mkdir(path.dirname(backup),{recursive:true});
    if(before)await fs.writeFile(backup,before);
    if(!before||!before.equals(after)){
      const stage=remote.replace(/(\.[^./]+)$/,'.shell-stage$1');
      await c.ensureDir(path.posix.dirname(remote));
      try{
        await c.uploadFrom(Readable.from(after),stage);
        if(sha(await read(c,stage))!==sha(after))throw Error('Stage mismatch');
        if(before&&sha(await read(c,remote))!==sha(before))throw Error('Live presentation drift: '+file);
        await c.rename(stage,remote);
        if(sha(await read(c,remote))!==sha(after))throw Error('Readback mismatch');
      }finally{await c.remove(stage).catch(()=>{})}
    }
    records.push({site:root.split('/')[1],file,before:before?sha(before):null,after:sha(after)});
    await fs.writeFile(path.join(dir,'receipt.json'),JSON.stringify(records,null,2));
  }
  try{
    await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    const chosen=process.argv.find(x=>x.startsWith('--site='));
    for(const site of chosen?sites.filter(x=>chosen.slice(7).split(',').includes(x)):sites){
      const root='/'+site+'/public_html/',entry=await c.list(root);
      for(const file of process.argv.includes('--js-only')?assets.filter(x=>x==='js/platform-shell-v1.js'):process.argv.includes('--entries-only')||process.argv.includes('--no-fonts')?assets.filter(x=>/\.(js|css)$/.test(x)):assets){
        let before=null;try{before=await read(c,root+file)}catch(e){if(e.code!==550)throw e}
        await publish(root,file,await fs.readFile('artifacts/szakmester/public/'+file),before);
      }
      if(process.argv.includes('--js-only')){console.log(site+': final shell JavaScript readback verified.');continue}
      // Only existing HTML heads in presentation views. No auth or API controllers.
      const views=await c.list(root+'php/').catch(e=>{if(e.code===550)return [];throw e});
      const htmlFiles=entry.filter(x=>/^index\.(html|php)$/.test(x.name)).map(x=>x.name)
        .concat(process.argv.includes('--entries-only')?[]:views.filter(x=>/view\.php$/.test(x.name)&&!/(admin|master-suite|dashboard)/i.test(x.name)).map(x=>'php/'+x.name));
      for(const file of htmlFiles){
        const before=await read(c,root+file),text=before.toString();
        if(!text.includes('</head>'))continue;
        const updated=text.includes('js/platform-shell-v1.js')
          ? text.replace(/(platform-shell-v1\.js)(?:\?[^"'<> ]*)?/g,'$1?v='+version)
          : text.replace('</head>',tag+'\n</head>');
        const after=Buffer.from(updated);
        if(before.equals(after))continue;
        await publish(root,file,after,before);
      }
      // Cover dynamically created HTML views whose entries already load this helper.
      const file='js/brand-compat-v1.js';
      try{
        const before=await read(c,root+file);
        if(before.includes(Buffer.from('platform-shell-v1.js'))){
          const after=Buffer.from(before.toString().replace(/(platform-shell-v1\.js)(?:\?[^"'<> ]*)?/g,'$1?v='+version));
          if(!before.equals(after))await publish(root,file,after,before);
        }else{
          const hook='\n(function(){var s=document.currentScript;if(!document.querySelector(\'script[src*=\"platform-shell-v1.js\"]\')){var n=document.createElement(\"script\");n.src=new URL(\"platform-shell-v1.js?v='+version+'\",s.src).href;n.defer=true;document.head.appendChild(n)}})();\n';
          await publish(root,file,Buffer.concat([before,Buffer.from(hook)]),before);
        }
      }catch(e){if(e.code!==550)throw e}
      console.log(site+': public shell and existing public HTML view hooks verified'+(process.argv.includes('--no-fonts')?' (font files unchanged).':', including both font files.'));
    }
    console.log('Receipt: '+dir+'/receipt.json');
  }finally{c.close()}
}
main().catch(e=>{console.error(/password|credential|login|token/i.test(e.message)?'Presentation release failed; credentials not displayed.':e.message);process.exitCode=1});
