import ftp from '../node_modules/basic-ftp/dist/index.js';
import {Writable} from 'node:stream';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const out='/tmp/category-list-extension',sha=x=>createHash('sha256').update(x).digest('hex');
const domains={szakmester:'szakmester.hu',fachmeister:'fachmeister.eu',mojmajstor:'mojmajstor.eu',werkbijons:'werkbijons.eu',masterbun:'masterbun.ro',dobrymistrz:'dobrymistrz.pl',mastrolavoro:'mastrolavoro.it'};
const old=Object.fromEntries(Object.entries(domains).map(([site,domain])=>[site,{domain}]));
const client=new ftp.Client(120000),manifest=[];
async function get(remote){try{await client.size(remote)}catch(e){if(e.code===550)return null;throw e}const chunks=[];await client.downloadTo(new Writable({write(c,e,d){chunks.push(c);d()}}),remote);return Buffer.concat(chunks)}
try{
 await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
 const original=JSON.parse(await readFile('artifacts/werkbijons/src/data/category-catalog.nl.json','utf8'));
 await mkdir(out,{recursive:true,mode:0o700});
 await writeFile(out+'/domains.json',JSON.stringify(old),{mode:0o600});
 await writeFile(out+'/original-slugs.json',JSON.stringify(original.parents.map(c=>c.sourceSlug)));
 for(const site of ['masterbun','dobrymistrz','werkbijons','fachmeister','mojmajstor']){
  const root='/'+old[site].domain+'/public_html';
  let paths=['php/category-extension/catalogue.js'];
  if(['masterbun','dobrymistrz'].includes(site))paths.push('index.html');
  if(site==='werkbijons'){
   const items=await client.list(root);paths.push(...items.filter(i=>i.isFile&&i.name.endsWith('.html')).map(i=>i.name));
   for(const dirname of ['categorieen','vakgebieden']){try{const rows=await client.list(root+'/'+dirname);paths.push(...rows.filter(i=>i.isFile&&i.name.endsWith('.html')).map(i=>dirname+'/'+i.name))}catch(e){if(e.code!==550)throw e}}
  }
  await mkdir(out+'/'+site,{recursive:true,mode:0o700});
  for(const path of paths){const bytes=await get(root+'/'+path),local=out+'/'+site+'/'+path.replaceAll('/','__');if(bytes)await writeFile(local,bytes,{mode:0o600});manifest.push({site,remote:path,original:bytes?local:null,expected:bytes?sha(bytes):null});}
  console.log('Fresh public entries captured:',site,paths.length);
 }
 await writeFile(out+'/baseline.json',JSON.stringify(manifest,null,2),{mode:0o600});
}finally{client.close()}
