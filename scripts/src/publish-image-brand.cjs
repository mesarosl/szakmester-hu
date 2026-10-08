#!/usr/bin/env node
// Targeted FTPS release. Never upload private stores, account auth, routing or local PHP wholesale.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {execFileSync}=require('node:child_process');
const {connect,download}=require('./official-country-mirror.cjs');
const release=path.resolve('.local/releases/image-brand');
const source=path.resolve('artifacts/szakmester/public');
const domains=['szakmester.hu','fachmeister.eu','mojmajstor.eu','masterbun.ro','dobrymistrz.pl','werkbijons.eu','mastrolavoro.it'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const evidence={at:new Date().toISOString(),sites:[]};
const apply=process.argv.includes('--apply');
async function get(c,p){try{return await download(c,p);}catch(e){if(e.code===550)return null;throw e;}}
async function put(c,p,b){await c.ensureDir(path.posix.dirname(p));await c.uploadFrom(Readable.from(b),p);}
function lint(b,site,name){
  const p=path.join(release,'prepared',site,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b);
  if(name.endsWith('.php'))execFileSync('php',['-l',p],{stdio:'pipe'});
}
async function publish(c,root,site,name,bytes,expected){
  bytes=Buffer.isBuffer(bytes)?bytes:Buffer.from(bytes);
  const current=await get(c,root+'/'+name);
  if(expected!==undefined&&hash(current??Buffer.alloc(0))!==hash(expected??Buffer.alloc(0)))throw Error('Baseline changed: '+site+'/'+name);
  if(current&&hash(current)===hash(bytes))return;
  lint(bytes,site,name);
  if(current){const p=path.join(release,'baseline',site,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,current);}
  if(apply){
    await put(c,root+'/'+name,bytes);
    const after=await get(c,root+'/'+name);
    if(!after||hash(after)!==hash(bytes))throw Error('Release verification failed: '+site+'/'+name);
  }
  return {file:name,before:current?hash(current):null,after:hash(bytes)};
}
(async()=>{
  fs.mkdirSync(release,{recursive:true});
  const c=await connect();
  try{
    for(const site of domains){
      const root='/'+site+'/public_html';
      const result={domain:site,files:[],hooks:[],protected:{}};
      const protectedNames=['.htaccess','php/worker-account-core.php','php/worker-profile-submit.php','php/worker-profile-submit-v1.php','php/worker-profile-cache.php'];
      for(const name of protectedNames){const b=await get(c,root+'/'+name);result.protected[name]=b?hash(b):null;}
      const add=async(...args)=>{const r=await publish(c,root,site,...args);if(r)result.files.push(r);};
      await add('services/ImageOptimizer.php',fs.readFileSync('services/ImageOptimizer.php'));
      await add('php/services/ImageOptimizer.php',"<?php\ndeclare(strict_types=1);\nrequire_once dirname(__DIR__,2).'/services/ImageOptimizer.php';\n");
      await add('php/image-upload-context.php',fs.readFileSync(source+'/php/image-upload-context.php'));
      const registry=await get(c,root+'/data/work-countries.json');
      if(!registry)await add('data/work-countries.json',fs.readFileSync(source+'/data/work-countries.json'),null);
      // Only promote PHP controllers that match the captured working implementation.
      for(const name of ['master-onboarding-core.php','master-onboarding.php']){
        const live=await get(c,root+'/php/'+name);
        if(!live)continue;
        const baseline=fs.readFileSync(release+'/baseline/'+name);
        const local=fs.readFileSync(source+'/php/'+name);
        let candidate=local;
        if(hash(live)!==hash(baseline)&&hash(live)!==hash(local)){
          // Preserve country-specific eligibility, validations and localized messages.
          let code=live.toString();
          if(name==='master-onboarding-core.php'){
            if(!code.includes("'/image-upload-context.php'"))code=code.replace("require_once __DIR__ . '/worker-account-core.php';","require_once __DIR__ . '/worker-account-core.php';\nrequire_once __DIR__ . '/image-upload-context.php';");
            if(!code.includes('imageUploadNameMasterMedia($state'))code=code.replace('        if ($changed) {','        if ($changed) {\n            imageUploadNameMasterMedia($state, $directory);');
            if(!code.includes('imageUploadNameMasterMedia($state'))throw Error('Unknown master draft writer: '+site);
          }else{
            if(!code.includes("'/image-upload-context.php'"))code=code.replace("require_once __DIR__ . '/master-onboarding-core.php';","require_once __DIR__ . '/master-onboarding-core.php';\nrequire_once __DIR__ . '/image-upload-context.php';");
            const start=code.indexOf("    if ($action === 'upload') {");
            const end=code.indexOf("    if ($action === 'remove') {",start);
            const l=local.toString(),ls=l.indexOf("    if ($action === 'upload') {"),le=l.indexOf("    if ($action === 'remove') {",ls);
            if(start<0||end<0)throw Error('Unknown master upload branch: '+site);
            code=code.slice(0,start)+l.slice(ls,le)+code.slice(end);
            code=code.replace("filename=\"hirdetesi-kep.webp\"","filename=\"' . basename($found) . '\"");
            if(!code.includes('$removedFile = null')){
              const marker="        $media = masterOnboardingWithDraft($account['id'], static function (array &$state, string $directory) use ($id): array {";
              if(!code.includes(marker))throw Error('Unknown master media deletion: '+site);
              code=code.replace(marker,"        $removedFile = null;\n"+marker.replace('use ($id)','use ($id, &$removedFile)'));
              code=code.replace("                if ($row['id'] === $id) {","                if ($row['id'] === $id) {\n                    $removedFile = $row['file'];");
              code=code.replace("@unlink($directory . '/' . $id . '.webp');","{ if (is_string($removedFile)) @unlink($directory . '/' . $removedFile); @rmdir($directory . '/' . $id); }");
            }
          }
          candidate=Buffer.from(code);
        }
        await add('php/'+name,candidate,live);
        result.hooks.push(name);
      }
      // Private-only new endpoints; do not replace/activate the staged signup/profile-submit flow.
      const account=await get(c,root+'/php/worker-account-core.php');
      if(account&&account.includes('workerAccountResolvePrivateDirectory')){
        await add('php/worker-photo-core.php',fs.readFileSync(source+'/php/worker-photo-core.php'));
        await add('php/worker-photo.php',fs.readFileSync(source+'/php/worker-photo.php'));
        result.hooks.push('private-worker-photo-and-reference-endpoint');
      }
      const masterJs=await get(c,root+'/js/master-onboarding-form-v1.js');
      if(masterJs){
        let code=masterJs.toString();
        if(!code.includes('data.append("imageMetadata"')){
          const anchor='          data.append("kind", kind);';
          if(!code.includes(anchor))throw Error('Unknown live master uploader: '+site);
          const local=fs.readFileSync(source+'/js/master-onboarding-form-v1.js','utf8');
          const start=local.indexOf(anchor),end=local.indexOf('          }));',start)+14;
          const metadata=local.slice(start,end);
          if(!metadata.includes('imageMetadata')||!metadata.endsWith('}));'))throw Error('Metadata patch extraction failed.');
          code=code.replace(anchor,metadata);
        }
        if(!code.includes('Telephely megye / tartomány (képfájlnévhez)')){
          const line=code.split('\n').find(line=>line.includes('this.field("Település"')&&line.includes('listing.city'));
          if(!line)throw Error('Province field anchor unavailable: '+site);
          const local=fs.readFileSync(source+'/js/master-onboarding-form-v1.js','utf8');
          const province=local.split('\n').find(line=>line.includes('Telephely megye / tartomány (képfájlnévhez)'));
          code=code.replace(line,line+'\n'+province);
          code=code.replace('regionMode: "all", regions: [], mediaIds: [],','regionMode: "all", regions: [], province: "", mediaIds: [],');
          code=code.replace(/(^[ \t]*city: listing\.city,\r?$)/m,'$1\n          province: listing.province || listing.regions[0] || "",');
        }
        await add('js/master-onboarding-form-v1.js',code,masterJs);
      }
      await add('css/brand-compat-v1.css',fs.readFileSync(source+'/css/brand-compat-v1.css'));
      await add('js/brand-compat-v1.js',fs.readFileSync(source+'/js/brand-compat-v1.js'));
      if(result.hooks.includes('private-worker-photo-and-reference-endpoint'))await add('js/worker-reference-gallery-v1.js',fs.readFileSync(source+'/js/worker-reference-gallery-v1.js'));
      for(const filename of fs.readdirSync(source+'/job-seeker-resources/portraits')){
        if(!/^(oneletrajz|portrait)-0[1-5]\.jpg$/.test(filename))continue;
        const live=await get(c,root+'/job-seeker-resources/portraits/'+filename);
        if(!live)await add('job-seeker-resources/portraits/'+filename,fs.readFileSync(source+'/job-seeker-resources/portraits/'+filename),null);
      }
      for(const entry of ['index.html','index.php']){
        const before=await get(c,root+'/'+entry);if(!before)continue;
        let html=before.toString();if(!html.includes('</head>'))continue;
        if(!html.includes('/css/brand-compat-v1.css'))html=html.replace('</head>','<link rel="stylesheet" href="/css/brand-compat-v1.css?v=image-brand-20261008">\n<script defer src="/js/brand-compat-v1.js?v=image-brand-20261008"></script>\n</head>');
        if(result.hooks.includes('private-worker-photo-and-reference-endpoint')&&!html.includes('/js/worker-reference-gallery-v1.js'))html=html.replace('</head>','<script defer src="/js/worker-reference-gallery-v1.js?v=image-brand-20261008"></script>\n</head>');
        await add(entry,html,before);
      }
      for(const name of protectedNames){const b=await get(c,root+'/'+name);if((b?hash(b):null)!==result.protected[name])throw Error('Protected file changed: '+site+'/'+name);}
      evidence.sites.push(result);fs.writeFileSync(release+'/evidence.json',JSON.stringify(evidence,null,2));
      console.log(JSON.stringify({domain:site,mode:apply?'uploaded-and-verified':'prepared',changed:result.files.length,hooks:result.hooks}));
    }
  }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
