// Guarded release from captured Loopia baseline. Public code only, never private records.
const fs=require('node:fs/promises'),crypto=require('node:crypto');
const {Readable,Writable}=require('node:stream'),ftp=require('../node_modules/basic-ftp');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const root='/szakmester.hu/public_html/',baseline='generated-artifacts/premium-media-baseline';
const additions=['php/master-suite-preserved-head.php'];
async function read(client,p){
  const chunks=[];try{await client.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb()}}),root+p);return Buffer.concat(chunks)}
  catch(e){if(e.code===550)return null;throw e}
}
(async()=>{
  if(!process.argv.includes('--live'))throw Error('Explicit live release required.');
  const manifest=JSON.parse(await fs.readFile(baseline+'/manifest.json'));
  const targets=[...Object.keys(manifest.targets),...additions];
  const client=new ftp.Client(45000),receipt=[];
  try{
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    // Check EVERY baseline before publishing the first file.
    for(const p of targets){const b=await read(client,p);if((b?hash(b):null)!==(manifest.targets[p] ?? null))throw Error('Live drift: '+p)}
    for(const [p,h] of Object.entries(manifest.protected)){const b=await read(client,p);if((b?hash(b):null)!==h)throw Error('Protected baseline drift: '+p)}
    // Deploy dependencies first and HTML entry views last.
    targets.sort((a,b)=>{
      const rank=p=>p.startsWith('services/')||p==='php/master-suite-preserved-head.php'?0:p.endsWith('-view.php')?3:p.endsWith('master-suite.php')||p.endsWith('master-suite-core.php')?2:1;
      return rank(a)-rank(b);
    });
    for(const p of targets){
      const next=await fs.readFile('artifacts/szakmester/public/'+p);
      if(hash(next)===manifest.targets[p])continue;
      const stage=p.replace(/(\.[^./]+)$/,'.premium-stage$1');
      try{
        await client.uploadFrom(Readable.from(next),root+stage);
        const staged=await read(client,stage);
        if(!staged||hash(staged)!==hash(next))throw Error('Stage mismatch: '+p);
        const current=await read(client,p);
        if((current?hash(current):null)!==(manifest.targets[p] ?? null))throw Error('Concurrent live change: '+p);
        await client.rename(root+stage,root+p);
        if(hash(await read(client,p))!==hash(next))throw Error('Readback mismatch: '+p);
        receipt.push({path:p,before:manifest.targets[p] ?? null,after:hash(next)});
        await fs.writeFile(baseline+'/release-receipt.json',JSON.stringify(receipt,null,2));
      }finally{await client.remove(root+stage).catch(()=>{})}
    }
    for(const [p,h] of Object.entries(manifest.protected)){const b=await read(client,p);if((b?hash(b):null)!==h)throw Error('Protected file changed: '+p)}
    console.log('PASS: '+receipt.length+' marketplace code files released and read back; registration, credentials, moderation and routing unchanged.');
  }finally{client.close()}
})().catch(e=>{console.error(/credential|password|login|token/i.test(e.message)?'Release failed; credentials not displayed.':e.message);process.exitCode=1});
