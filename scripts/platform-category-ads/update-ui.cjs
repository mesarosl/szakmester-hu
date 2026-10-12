const fs=require('node:fs/promises'),crypto=require('node:crypto'),path=require('node:path'),{Readable}=require('node:stream');
const{connect,download}=require('../src/official-country-mirror.cjs');
(async()=>{
 const client=await connect(),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 try{
  for(const host of ['szakmester.hu','masterbun.ro','dobrymistrz.pl','fachmeister.eu','mojmajstor.eu','werkbijons.eu']){
   const root='/'+host+'/public_html';
   const files=[...['admin.php','admin.js','admin.css','public.js','public.css'].map(f=>['scripts/platform-category-ads/ui/'+f,root+'/services/platform-category-ads/ui/'+f]),['artifacts/szakmester/public/php/platform-category-ads-core.php',root+'/php/platform-category-ads-core.php']];
   for(const[local,remote]of files){
    const before=await download(client,remote),bytes=await fs.readFile(local);if(before.equals(bytes))continue;
    const check=await download(client,remote);if(!before.equals(check))throw Error('Concurrent source edit');
    const tmp=remote+'.platform-ui-'+crypto.randomBytes(4).toString('hex');await client.uploadFrom(Readable.from(bytes),tmp);
    if(hash(await download(client,tmp))!==hash(bytes))throw Error('Upload mismatch');await client.rename(tmp,remote);
    if(hash(await download(client,remote))!==hash(bytes))throw Error('Final upload mismatch');
   }
   const remote=root+'/index.html',before=await download(client,remote);
   const bytes=Buffer.from(before.toString().replace(/platform-category-ads\/ui\/public\.js\?v=\d+/g,'platform-category-ads/ui/public.js?v=2'));
   if(!before.equals(bytes)){await client.uploadFrom(Readable.from(bytes),remote+'.platform-ui-stage');await client.rename(remote+'.platform-ui-stage',remote);}
   console.log(host+': current UI and core verified, no ad data stores replaced.');
  }
 }finally{client.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
