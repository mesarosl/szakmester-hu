/** Scoped code-only release. Existing credentials, encrypted state and native records are never uploaded. */
import {Client} from "../node_modules/basic-ftp/dist/index.js";
import {Readable} from "node:stream";
import {createHash,randomBytes} from "node:crypto";
import {readFileSync,writeFileSync,mkdtempSync,chmodSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createRequire} from "node:module";
const {patchNative}=createRequire(import.meta.url)('./patch-team.cjs');
const temp=mkdtempSync('/tmp/adr-team-release-');chmodSync(temp,0o700);
const ftp=new Client(30000);
const hash=b=>createHash('sha256').update(b).digest('hex');
const domains=['szakmester.hu','masterbun.ro','fachmeister.eu','mojmajstor.eu','dobrymistrz.pl','werkbijons.eu'];
const shared=['team.php','native-source.php','native-guard.php','staff-inbox.php'];
const owner=['country-registry.php','file-nexus.php','file-controller.php','ui.php','ui.js','ui.css'];
const receipts=[];
async function get(p) {
  const chunks=[];const {Writable}=await import('node:stream');
  await ftp.downloadTo(new Writable({write(c,enc,cb){chunks.push(Buffer.from(c));cb();}}),p);
  return Buffer.concat(chunks);
}
async function optional(p){try{return await get(p);}catch(e){if(e.code===550)return null;throw e;}}
async function put(p,b,before=undefined) {
  if(before===undefined) before=await optional(p);
  if(before?.equals(b)) return;
  if(p.endsWith('/ui.php')&&before) {
    const ids=s=>[...s.matchAll(/\bid="([a-zA-Z0-9_-]+)"/g)].map(m=>m[1]);
    const nextIds=new Set(ids(b.toString()));
    if(ids(before.toString()).some(id=>!nextIds.has(id)))throw Error('Existing live owner UI element would be removed; stopped.');
  }
  if(p.endsWith('/file-controller.php')&&before) {
    const actions=s=>[...s.matchAll(/\$action\s*===\s*'([^']+)'/g)].map(m=>m[1]);
    const nextActions=new Set(actions(b.toString()));
    if(actions(before.toString()).some(action=>!nextActions.has(action)))throw Error('Existing live owner action would be removed; stopped.');
  }
  if(before)writeFileSync(temp+'/'+randomBytes(16).toString('hex'),before,{mode:0o600});
  const staged=p.replace(/(\.[^.]+)$/,'.team-stage$1');
  try {
    await ftp.uploadFrom(Readable.from(b),staged);
    if(hash(await get(staged))!==hash(b))throw Error('Stage verification failed');
    const now=await optional(p);
    if((now?hash(now):null)!==(before?hash(before):null))throw Error('Concurrent code edit; stopped safely');
    await ftp.rename(staged,p);
    if(hash(await get(p))!==hash(b))throw Error('Readback verification failed');
    receipts.push(p);
  }finally{await ftp.remove(staged).catch(()=>{});}
}
try {
  if(!process.argv.includes('--live'))throw Error('Explicit live flag required');
  for(const f of [...shared,...owner].filter(x=>x.endsWith('.php')))
    execFileSync('php',['-l','scripts/adriagroup/module/'+f],{stdio:'ignore'});
  execFileSync('php',['scripts/adriagroup/team-tests.php'],{stdio:'ignore'});
  await ftp.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
  const selected=process.argv.find(x=>x.startsWith('--files='))?.slice(8).split(',');
  if(selected) {
    if(selected.some(f=>![...shared,...owner].includes(f)))throw Error('Unknown scoped module');
    for(const host of domains)for(const f of selected)if(host==='szakmester.hu'||shared.includes(f))
      await put('/'+host+'/public_html/services/adriagroup/module/'+f,readFileSync('scripts/adriagroup/module/'+f));
    console.log('Scoped modules verified on their existing sites; protected state untouched.');
  } else {
  // Preflight every fresh native auth baseline before changing any country.
  const plans=[];
  for(const host of domains) {
    const p='/'+host+'/public_html/admin/index.php';
    const before=await optional(p);
    if(!before&&!['dobrymistrz.pl','werkbijons.eu'].includes(host))throw Error('Missing native admin baseline');
    const patched=before?Buffer.from(patchNative(before.toString())):readFileSync('scripts/adriagroup/country-portal.php');
    const lint=temp+'/lint.php';writeFileSync(lint,patched,{mode:0o600});
    execFileSync('php',['-l',lint],{stdio:'ignore'});
    plans.push({host,p,before,patched});
  }
  for(const {host,p,before,patched}of plans) {
    const base='/'+host+'/public_html/services/adriagroup/';
    if(!process.argv.includes('--native-only')) {
      for(const f of shared)await put(base+'module/'+f,readFileSync('scripts/adriagroup/module/'+f));
      await put(base+'bridge.php',readFileSync('scripts/adriagroup/bridge.php'));
    }
    await put(p,patched,before);
    console.log(host+': country-local staff login, capabilities and Boss inbox installed; stored data preserved.');
  }
  const base='/szakmester.hu/public_html/services/adriagroup/module/';
  if(!process.argv.includes('--native-only'))for(const f of owner)await put(base+f,readFileSync('scripts/adriagroup/module/'+f));
  console.log('Owner Nexus UI/API installed; '+receipts.length+' code files verified. No account/configuration/data file uploaded.');
  }
}catch(e){console.error('Team release failed: '+(/password|token|credential/i.test(e.message)?'private details suppressed':e.message));process.exitCode=1;}
finally{ftp.close();}
