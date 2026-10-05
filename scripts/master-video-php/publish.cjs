/** Versioned PHP-module release; never writes account records, music licences, or auth core. */
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Writable,Readable}=require('node:stream');
const {execFileSync}=require('node:child_process');
const ftp=require('../node_modules/basic-ftp');
const sites={szakmester:'szakmester.hu',fachmeister:'fachmeister.eu',mojmajstor:'mojmajstor.eu',
  werkbijons:'werkbijons.eu',masterbun:'masterbun.ro',dobrymistrz:'dobrymistrz.pl',mastrolavoro:'mastrolavoro.it'};
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
async function run(){
  const source=path.resolve(__dirname,'../../artifacts/szakmester/public/php/video');
  const backup=await fs.mkdtemp('/tmp/php-private-video-release-');await fs.chmod(backup,0o700);
  const files=[];
  async function collect(dir=''){for(const entry of await fs.readdir(path.join(source,dir),{withFileTypes:true})){
    const relative=path.join(dir,entry.name);
    if(entry.isDirectory())await collect(relative);
    else if(entry.name.endsWith('.php')){
      execFileSync('php',['-l',path.join(source,relative)],{stdio:'pipe'});
      files.push({relative,bytes:await fs.readFile(path.join(source,relative))});
    }
  }}
  await collect();
  const preferencesPath=path.resolve(__dirname,'../master-video/preferences.php');
  execFileSync('php',['-l',preferencesPath],{stdio:'pipe'});
  files.push({relative:'master-video-preferences.php',parentPhp:true,bytes:await fs.readFile(preferencesPath)});
  const client=new ftp.Client(60000),changed=[],receipt=[];
  const read=async remote=>{const chunks=[];await client.downloadTo(new Writable({write(b,_,cb){chunks.push(b);cb()}}),remote);return Buffer.concat(chunks)};
  const existing=async remote=>{try{await client.size(remote);return await read(remote)}catch(e){if(e.code===550)return null;throw e}};
  try{
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    for(const[site,domain]of Object.entries(sites)){
      console.log(domain+': installing private PHP modules');
      if(site!=='szakmester')await fs.cp(source,path.resolve(__dirname,'../../artifacts',site,'public/php/video'),{recursive:true});
      const root='/'+domain+'/public_html/php/video';
      await client.ensureDir(root);
      for(const folder of ['Models','Services','Controllers','Views'])await client.ensureDir(root+'/'+folder);
      for(const file of files){
        const remote=file.parentPhp?'/'+domain+'/public_html/php/'+file.relative:root+'/'+file.relative;
        const before=await existing(remote);
        if(before&&sha(before)===sha(file.bytes))continue;
        if(before)await fs.writeFile(path.join(backup,site+'-'+sha(remote)+'.original'),before,{mode:0o600});
        const stage=remote+'.stage-'+crypto.randomUUID();
        await client.uploadFrom(Readable.from([file.bytes]),stage);
        if(sha(await read(stage))!==sha(file.bytes))throw Error('Stage readback mismatch');
        const current=await existing(remote);
        if((before===null&&current!==null)||(before&&(!current||sha(before)!==sha(current))))throw Error('Concurrent module update');
        await client.rename(stage,remote);
        if(sha(await read(remote))!==sha(file.bytes))throw Error('Published readback mismatch');
        changed.push({remote,before,bytes:file.bytes});
      }
      const preferences=await fs.readFile(path.resolve(__dirname,'../master-video/preferences.php'));
      await fs.writeFile(path.resolve(__dirname,'../../artifacts',site,'public/php/master-video-preferences.php'),preferences);
      receipt.push({domain,modules:files.length,privateAccountDataTouched:false});
      console.log(domain+': module file readbacks verified');
    }
    // Public readiness check does not sign in or create accounts.
    for(const row of receipt){
      let checked=false;
      for(const prefix of ['www.','']){
        try{
          const base='https://'+prefix+row.domain;
          const res=await fetch(base+'/php/video/preview.php?action=config',{signal:AbortSignal.timeout(15000)});
          const config=await res.json();
          if(!res.ok||config.context.domain!==row.domain||config.styles.length!==7||config.autoPublishEnabled!==false)throw Error('Domain readiness failed');
          const closed=await fetch(base+'/php/video/preview.php?action=status',{signal:AbortSignal.timeout(15000)});
          if(![401,503].includes(closed.status))throw Error('Anonymous owner endpoint must stay closed');
          row.httpsVerified=true;row.checkedHost=prefix+row.domain;checked=true;break;
        }catch{}
      }
      if(!checked){row.httpsVerified=false;row.reason='Public DNS/TLS or module readiness blocker'}
      console.log(row.domain+': PHP modules installed; HTTPS '+(checked?'verified':'blocked')+'; social OFF');
    }
    await fs.writeFile(path.join(backup,'receipt.json'),JSON.stringify(receipt,null,2),{mode:0o600});
    console.log('Private PHP module release receipt: '+path.join(backup,'receipt.json'));
    if(receipt.some(r=>!r.httpsVerified))process.exitCode=2;
  }catch(error){
    for(const item of changed.reverse()){
      try{
        const current=await existing(item.remote);if(!current||sha(current)!==sha(item.bytes))continue;
        if(item.before===null)await client.remove(item.remote);
        else{const stage=item.remote+'.restore-'+crypto.randomUUID();await client.uploadFrom(Readable.from([item.before]),stage);await client.rename(stage,item.remote)}
      }catch{}
    }
    throw error;
  }finally{client.close()}
}
run().catch(()=>{console.error('Private video module release failed; unchanged private/account data preserved');process.exitCode=1});