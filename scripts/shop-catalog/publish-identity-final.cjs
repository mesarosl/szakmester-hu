// Final localized naming fix only. Fresh baselines; no other remote path may change.
const fs=require('node:fs/promises'),crypto=require('node:crypto'),ftp=require('../node_modules/basic-ftp'),{Readable,Writable}=require('node:stream');
const sites=['szakmester.hu','masterbun.ro','fachmeister.eu','mojmajstor.eu','dobrymistrz.pl','werkbijons.eu'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function read(c,p){const parts=[];await c.downloadTo(new Writable({write(b,e,cb){parts.push(b);cb();}}),p);return Buffer.concat(parts);}
(async()=>{
 if(!process.argv.includes('--live'))throw Error('Explicit live flag required');
 const out='generated-artifacts/market-identity-final-'+Date.now();await fs.mkdir(out,{recursive:true});
 const c=new ftp.Client(45000),next=await fs.readFile('scripts/shop-catalog/market-names.js'),receipt=[];
 try{
  await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  for(const domain of sites){
   const root='/'+domain+'/public_html/',p='js/online-market-identity.js',stage='js/online-market-identity.final-stage.js',before=await read(c,root+p);
   if(before.equals(next))continue;
   await fs.writeFile(out+'/'+domain+'.before.js',before);
   try{
    await c.uploadFrom(Readable.from(next),root+stage);
    if(hash(await read(c,root+stage))!==hash(next)||hash(await read(c,root+p))!==hash(before))throw Error('Concurrent code drift');
    await c.rename(root+stage,root+p);
    if(hash(await read(c,root+p))!==hash(next))throw Error('Readback mismatch');
    receipt.push({domain,before:hash(before),after:hash(next)});
    await fs.writeFile(out+'/receipt.json',JSON.stringify(receipt,null,2));
   }finally{await c.remove(root+stage).catch(()=>{});}
  }
  console.log('Final localized naming verified on '+sites.length+' domains. No account, catalog SQL, admin or app bundle changed.');
 }finally{c.close();}
})().catch(()=>{console.error('Final identity-only release failed; no credentials displayed.');process.exitCode=1;});
