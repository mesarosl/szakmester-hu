/** Explicit guarded release, including authorized JSON APPEND candidates. No recursive uploads. */
import ftp from '../node_modules/basic-ftp/dist/index.js';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { Writable } from 'node:stream';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
const manifestPath=process.argv[2]||'/tmp/category-extension-release/manifest.json';
const manifest=JSON.parse(await readFile(manifestPath,'utf8'));
const baseline=JSON.parse(await readFile(process.argv[3]||'/tmp/category-extension-baseline/manifest.json','utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const client=new ftp.Client(120000);
const done=[];
async function read(remote,attempt=0){
  // SIZE is a control-channel check; absent targets need no passive data connection.
  try {await client.size(remote);}catch(e){if(e.code===550)return null;throw e;}
  const chunks=[];
  try {await client.downloadTo(new Writable({write(c,e,d){chunks.push(c);d();}}),remote);return Buffer.concat(chunks);}
  catch(e){
    if(e.code===550)return null;
    if(attempt>=2)throw Error(`${remote}: ${e.message}`);
    client.close();
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
    return read(remote,attempt+1);
  }
}
try {
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
  // ALL old files checked before ANY write. Uncaptured existing files abort, never get overwritten.
  for(const f of manifest) {
    console.log(`Preflight ${f.site}/${f.remote}`);
    const remote=`/${baseline[f.site].domain}/public_html/${f.remote}`;
    const current=await read(remote);
    if(current&&sha(current)===f.sha){f.skip=true;continue;}
    if((current?sha(current):null)!==f.expected)throw Error(`Live baseline changed or existing target not captured: ${f.site}/${f.remote}`);
    if(sha(await readFile(f.local))!==f.sha)throw Error('Candidate changed');
  }
  const ordered=[...manifest].sort((a,b)=>{
    const entry=p=>p==='index.php'||p==='admin/index.php'||p==='php/country-category-seo.php'||p==='.htaccess';
    return Number(entry(a.remote))-Number(entry(b.remote));
  });
  for(const f of ordered) {
    if(f.skip){done.push({site:f.site,remote:f.remote,status:'identical'});continue;}
    const root=`/${baseline[f.site].domain}/public_html`;
    const remote=`${root}/${f.remote}`;
    // Recheck immediately before the atomic rename, including mutable admin-owned JSON.
    const current=await read(remote);
    if((current?sha(current):null)!==f.expected)throw Error(`Concurrent change: ${f.site}/${f.remote}`);
    const dir=remote.slice(0,remote.lastIndexOf('/'));
    await client.ensureDir(dir);
    const temp=remote+'.category-extension-stage';
    await client.uploadFrom(f.local,temp);
    if(sha(await read(temp))!==f.sha)throw Error(`Stage readback failed: ${f.site}/${f.remote}`);
    await client.rename(temp,remote);
    if(sha(await read(remote))!==f.sha)throw Error(`Commit readback failed: ${f.site}/${f.remote}`);
    done.push({site:f.site,remote:f.remote,status:'verified'});
    console.log(`Verified ${f.site}/${f.remote}`);
  }
  await writeFile(dirname(manifestPath)+'/receipt.json',JSON.stringify(done,null,2),{mode:0o600});
  console.log(`COMPLETE ${done.length} guarded targets, prior data preserved.`);
} catch(error) {
  await writeFile(dirname(manifestPath)+'/partial-receipt.json',JSON.stringify(done,null,2),{mode:0o600});
  // Do not roll back mutable data over intervening admin edits. Report the exact committed scope.
  console.error(`Release stopped safely after ${done.length} verified targets: ${error.message}`);
  process.exitCode=1;
} finally {client.close();}
