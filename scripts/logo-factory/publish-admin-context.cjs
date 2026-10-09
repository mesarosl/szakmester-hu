// Targeted completion for existing private shells, including country wrappers.
const fs=require('node:fs/promises'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process');
const {connect,download}=require('../src/official-country-mirror.cjs');
const {patchAdmin}=require('./patch-admin.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit --live required');
 const c=await connect(),tmp=await fs.mkdtemp('/tmp/native-admin-context-');
 await fs.chmod(tmp,0o700);
 try{
  for(const [dir,host]of [['szakmester','szakmester.hu'],['fachmeister','fachmeister.eu'],['mojmajstor','mojmajstor.eu'],['masterbun','masterbun.ro']]){
   const root='/'+host+'/public_html/';
   const before=await download(c,root+'admin/index.php');
   const shell=Buffer.from(patchAdmin(before.toString()));
   for(const [file,bytes]of [
    ['admin/index.php',shell],
    ['admin/logo-media-admin.php',await fs.readFile('scripts/logo-factory/admin-bootstrap.php')],
    ['admin/logo-media-panel.php',await fs.readFile('scripts/logo-factory/admin-panel.php')]]){
    const old=await download(c,root+file);
    await fs.writeFile(tmp+'/'+host+'-'+file.split('/').pop(),old,{mode:0o600});
    if(!old.equals(bytes)){
     await fs.writeFile(tmp+'/lint.php',bytes,{mode:0o600});
     execFileSync('php',['-l',tmp+'/lint.php'],{stdio:'ignore'});
     const stage=root+file.replace('.php','.native-context-stage.php');
     try{
      await c.uploadFrom(Readable.from(bytes),stage);
      if(hash(await download(c,stage))!==hash(bytes))throw Error('Staged integrity failed');
      if(hash(await download(c,root+file))!==hash(old))throw Error('Concurrent private shell edit');
      await c.rename(stage,root+file);
     }finally{await c.remove(stage).catch(()=>{})}
    }
    if(hash(await download(c,root+file))!==hash(bytes))throw Error('Final readback failed');
    await fs.writeFile('artifacts/'+dir+'/public/'+file,bytes);
   }
   console.log(host+': existing shell route and native country-wrapper asset URLs verified.');
  }
 }finally{c.close()}
})().catch(e=>{console.error('Private presentation release failed: '+e.message.replace(/password|cookie|token/gi,'private'));process.exitCode=1});
