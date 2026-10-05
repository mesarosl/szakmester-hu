/** TLS FTP is transport only; all video/audio assembly is handled by PHP/FFmpeg. */
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {execFileSync,execFile}=require('node:child_process');
const {Writable,Readable}=require('node:stream');
const ftp=require('../node_modules/basic-ftp');
const domains=['szakmester.hu','fachmeister.eu','mojmajstor.eu','werkbijons.eu','masterbun.ro','dobrymistrz.pl','mastrolavoro.it'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
let stopping=false;
process.on('SIGTERM',()=>{stopping=true});process.on('SIGINT',()=>{stopping=true});
async function cycle(){
  const client=new ftp.Client(30000);
  let healthPath=null;
  const read=async remote=>{const chunks=[];await client.downloadTo(new Writable({write(b,_,done){chunks.push(b);done()}}),remote);return Buffer.concat(chunks)};
  const atomic=async(remote,bytes)=>{const stage=remote+'.stage-'+crypto.randomUUID();await client.uploadFrom(Readable.from([bytes]),stage);if(sha(await read(stage))!==sha(bytes))throw Error('TRANSFER_READBACK_FAILED');await client.rename(stage,remote)};
  const php=async(mode,payload,work)=>{
    const input=path.join(work,'request.json');await fs.writeFile(input,JSON.stringify(payload),{mode:0o600});
    let heartbeat=Promise.resolve(), heartbeatBusy=false;
    const keepAlive=setInterval(()=>{
      if(heartbeatBusy)return;
      heartbeatBusy=true;
      heartbeat=client.send('NOOP').then(()=>healthPath
        ?atomic(healthPath,Buffer.from(JSON.stringify({heartbeatAt:new Date().toISOString(),autoPublishEnabled:false}))):null)
        .catch(()=>{}).finally(()=>{heartbeatBusy=false});
    },25000);
    try {
      const output=await new Promise(resolve=>execFile('php',[path.join(__dirname,'worker.php'),mode,input],
        {timeout:450000,maxBuffer:65536,encoding:'utf8'},(error,stdout)=>resolve(stdout||'{}')));
      return JSON.parse(output);
    } finally { clearInterval(keepAlive); await heartbeat; }
  };
  try{
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    for(const domain of domains){
      if(stopping)break;
      const privateRoot='/'+domain+'/private-data/worker-account-data',root=privateRoot+'/video-jobs';
      // Loopia LIST can return [] for a missing directory. CWD verifies existence.
      let files;try{await client.cd(root);files=await client.list(root)}catch(e){if(e.code===550)continue;throw e}
      healthPath=root+'/_worker-health.json';
      await atomic(root+'/_worker-health.json',Buffer.from(JSON.stringify({heartbeatAt:new Date().toISOString(),autoPublishEnabled:false})));
      let catalogue={};
      try{catalogue=JSON.parse(await read('/'+domain+'/private-data/video-music/catalogue.json'))}catch(e){if(e.code!==550)throw e}
      for(const item of files.filter(f=>f.isFile&&/^[a-f0-9]{32}\.json$/.test(f.name))){
        const recordPath=root+'/'+item.name;
        let bytes=await read(recordPath),job=JSON.parse(bytes);
        if(job.status==='processing'&&Date.now()-Date.parse(job.processingAt)>600000){
          job.status='failed';job.errorCode='WORKER_INTERRUPTED';
          if(sha(await read(recordPath))===sha(bytes))await atomic(recordPath,Buffer.from(JSON.stringify(job)));
          try{await client.removeDir(root+'/'+job.id+'.claim')}catch{}
          continue;
        }
        if(!['queued','blocked_music'].includes(job.status))continue;
        if(job.status==='blocked_music'){
          const entry=catalogue[job.musicKey];
          if(!entry||entry.commercialUse!==true||entry.previewAllowed!==true||!entry.licenseEvidence)continue;
        }
        if(!/^[a-f0-9]{32}$/.test(job.ownerId)||job.originDomain!==domain||job.videoConsent!==true
          ||!/^[a-f0-9]{32}$/.test(job.id)||item.name!==job.id+'.json')continue;
        const claim=root+'/'+job.id+'.claim';
        try{await client.send('MKD '+claim)}catch{continue}
        const work=await fs.mkdtemp(path.join(os.tmpdir(),'master-video-private-'));await fs.chmod(work,0o700);
        const assetDirectory=path.join(work,'assets'),musicDirectory=path.join(work,'music'),outputDirectory=path.join(work,'output');
        for(const dir of [assetDirectory,musicDirectory,outputDirectory])await fs.mkdir(dir,{mode:0o700});
        const ownerRoot=privateRoot+'/master-onboarding-'+job.ownerId;
        try{
          const state=JSON.parse(await read(ownerRoot+'/draft.json'));
          if(!(await php('validate',{job,state},work)).current){job.status='canceled';job.errorCode='PROFILE_CHANGED'}
          else{
            const entry=catalogue[job.musicKey];
            if(!entry||entry.commercialUse!==true||entry.previewAllowed!==true||!entry.licenseEvidence
              ||!/^[a-zA-Z0-9_.-]+\.(mp3|wav)$/.test(entry.file||'')){
              job.status='blocked_music';job.errorCode='LICENSED_MUSIC_REQUIRED';
            }else{
              job.status='processing';job.processingAt=new Date().toISOString();
              if(sha(await read(recordPath))!==sha(bytes))throw Error('VIDEO_CHANGED');
              bytes=Buffer.from(JSON.stringify(job));await atomic(recordPath,bytes);
              for(const file of [job.profileFile,...job.referenceFiles]){
                if(!/^[a-f0-9]{32}\.webp$/.test(file))throw Error('INVALID_ASSET');
                await fs.writeFile(path.join(assetDirectory,file),await read(ownerRoot+'/'+file),{mode:0o600});
              }
              const musicPath='/'+domain+'/private-data/video-music/'+entry.file;
              if(await client.size(musicPath)>100*1024*1024)throw Error('MUSIC_FILE_TOO_LARGE');
              await fs.writeFile(path.join(musicDirectory,entry.file),await read(musicPath),{mode:0o600});
              const result=await php('render',{job,assetDirectory,musicDirectory,outputDirectory,catalogue},work);
              if(!result.ok)throw Error(result.error||'VIDEO_RENDER_FAILED');
              const currentState=JSON.parse(await read(ownerRoot+'/draft.json'));
              if(!(await php('validate',{job,state:currentState},work)).current){job.status='canceled';job.errorCode='PROFILE_CHANGED'}
              else{
                if(sha(await read(recordPath))!==sha(bytes))throw Error('VIDEO_CHANGED');
                const video=await fs.readFile(path.join(outputDirectory,job.id+'.mp4'));
                await atomic(root+'/'+job.id+'.mp4',video);
                // Revocation may occur during transport: never mark stale media ready.
                const afterTransfer=JSON.parse(await read(ownerRoot+'/draft.json'));
                if(!(await php('validate',{job,state:afterTransfer},work)).current){job.status='canceled';job.errorCode='PROFILE_CHANGED'}
                else{job.status='ready';job.generatedVideoPath=job.id+'.mp4';job.completedAt=new Date().toISOString();job.approvedByOwner=false;job.autoPublishEnabled=false}
              }
            }
          }
        }catch(error){job.status='failed';job.errorCode=/^[A-Z_]+$/.test(error.message)?error.message:'VIDEO_WORKER_FAILED'}
        finally{
          try{
            if(sha(await read(recordPath))===sha(bytes))await atomic(recordPath,Buffer.from(JSON.stringify(job)));
            await client.removeDir(claim);
          }finally{await fs.rm(work,{recursive:true,force:true})}
        }
        console.log('Private video '+domain+': '+job.status); // no names, contacts, tokens or credentials
      }
    }
  }finally{client.close()}
}
async function main(){
  execFileSync('ffmpeg',['-version'],{timeout:10000,stdio:'ignore'});
  execFileSync('php',['-r','exit(function_exists("proc_open") && function_exists("imagepng") ? 0 : 1);'],{timeout:10000,stdio:'ignore'});
  console.log('PHP private video worker started; social publication OFF');
  do{try{await cycle()}catch{console.error('Private video worker connection/cycle failed; will retry')}
    if(process.argv.includes('--once')||stopping)break;
    for(let i=0;i<30&&!stopping;i++)await new Promise(r=>setTimeout(r,1000));
  }while(!stopping);
}
if(require.main===module)main().catch(()=>{process.exitCode=1});
module.exports={cycle};