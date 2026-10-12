// Scoped live edit: three registration choices, no new advertiser signup.
const fs=require('node:fs/promises'),{Readable}=require('node:stream'),{createHash,randomBytes}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {connect,download}=require('../src/official-country-mirror.cjs');
const sites={'szakmester.hu':'hu','masterbun.ro':'ro','dobrymistrz.pl':'pl','fachmeister.eu':'at','mojmajstor.eu':'hr','werkbijons.eu':'nl'};
const sha=b=>createHash('sha256').update(b).digest('hex');
(async()=>{
 const client=await connect(),plans=[];
 try{
  for(const host of Object.keys(sites))for(const file of ['registration.php','php/email-registration-api.php']){
   const remote='/'+host+'/public_html/'+file,before=await download(client,remote);let text=before.toString();
   if(file==='registration.php'){
    text=text.replace("in_array($role,['master','worker','megrendelo','advertiser'],true))$role='master'","in_array($role,['master','worker','megrendelo'],true))$role='master'");
    text=text.replace("$roles=['master'=>1,'worker'=>2,'megrendelo'=>3,'advertiser'=>4];","$roles=['master'=>1,'worker'=>2,'megrendelo'=>3];");
    if(!text.includes("$roles=['master'=>1,'worker'=>2,'megrendelo'=>3];"))throw Error('Page anchor missing: '+host);
   }else if(!text.includes("if($role==='advertiser' && $action==='start')")){
    const needle="    $action=$_GET['action'] ?? 'status';";
    if(text.split(needle).length!==2)throw Error('API anchor missing: '+host);
    text=text.replace(needle,needle+"\n    if($role==='advertiser' && $action==='start') emailRegistrationReply(422,['ok'=>false,'code'=>'ROLE']);");
   }
   const bytes=Buffer.from(text);if(bytes.equals(before))continue;
   const lint='/tmp/registration-role-'+randomBytes(8).toString('hex')+'.php';
   await fs.writeFile(lint,bytes,{mode:0o600});execFileSync('php',['-l',lint],{stdio:'ignore'});
   plans.push({remote,before,bytes});
  }
  for(const p of plans){
   const stage=p.remote+'.roles-'+randomBytes(5).toString('hex')+'.php';
   await client.uploadFrom(Readable.from(p.bytes),stage);
   if(sha(await download(client,stage))!==sha(p.bytes)||sha(await download(client,p.remote))!==sha(p.before))throw Error('Readback or concurrent update detected');
   await client.rename(stage,p.remote);
   if(sha(await download(client,p.remote))!==sha(p.bytes))throw Error('Final readback failed');
  }
  console.log('Verified '+plans.length+' scoped live code changes; no account/data/configuration files uploaded.');
 }finally{client.close();}
 for(const [host,country]of Object.entries(sites)){
  const origin='https://www.'+host;
  const response=await fetch(origin+'/registration.php?country='+country);
  const html=await response.text();
  if(response.status!==200||html.includes('role=advertiser'))throw Error('Live role selector verification failed: '+host);
  for(const role of ['master','worker','megrendelo'])if(!html.includes('role='+role))throw Error('Existing role removed: '+host);
  const blocked=await fetch(origin+'/php/email-registration-api.php?country='+country+'&role=advertiser&action=start',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  const data=await blocked.json();
  if(blocked.status!==422||data.code!=='ROLE')throw Error('Advertiser signup not blocked: '+host);
  console.log(host+': three existing choices present, advertiser absent, new advertiser signup rejected.');
 }
})().catch(e=>{console.error('Scoped registration correction failed: '+e.message);process.exitCode=1;});
