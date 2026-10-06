import ftp from '../node_modules/basic-ftp/dist/index.js';
import {readFile,writeFile}from'node:fs/promises';
import {Writable}from'node:stream';
import {createHash}from'node:crypto';
const b='/tmp/category-extension-baseline',m=JSON.parse(await readFile(b+'/manifest.json','utf8'));
const release=JSON.parse(await readFile('/tmp/category-extension-release/manifest.json','utf8'));
const client=new ftp.Client(30000),sha=x=>createHash('sha256').update(x).digest('hex');
try{
 await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
 for(const f of release.filter(f=>f.remote==='php/content-protection/content-protection.js')){
  const chunks=[];await client.downloadTo(new Writable({write(c,e,d){chunks.push(c);d();}}),`/${m[f.site].domain}/public_html/${f.remote}`);
  const data=Buffer.concat(chunks),source=await readFile(`artifacts/${f.site}/public/${f.remote}`);
  if(sha(data)!==sha(source))throw Error('Live protection module differs from source; additive reconciliation required: '+f.site);
  const local=`${b}/${f.site}/${f.remote.replaceAll('/','__')}`;
  await writeFile(local,data,{mode:0o600});m[f.site].files[f.remote]={local,sha:sha(data),sourceMatches:true};
  f.expected=sha(data);
 }
 await writeFile(b+'/manifest.json',JSON.stringify(m,null,2),{mode:0o600});
 await writeFile('/tmp/category-extension-release/manifest.json',JSON.stringify(release,null,2),{mode:0o600});
 console.log('Captured and reconciled all seven existing protection scripts; no live writes.');
}finally{client.close();}
