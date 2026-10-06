import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
const out='/tmp/category-list-extension',sha=x=>createHash('sha256').update(x).digest('hex');
const base=JSON.parse(await readFile(out+'/baseline.json','utf8')),files=[];
async function add(f,bytes){
 const local=out+'/candidates/'+f.site+'/'+f.remote;
 await mkdir(path.dirname(local),{recursive:true,mode:0o700});await writeFile(local,bytes,{mode:0o600});
 files.push({site:f.site,remote:f.remote,expected:f.expected,local,sha:sha(bytes)});
}
const helper=await readFile('scripts/category-extension/catalogue.js');
for(const f of base.filter(f=>f.remote==='php/category-extension/catalogue.js'&&['werkbijons','fachmeister','mojmajstor'].includes(f.site))){
 await add(f,helper);
 await writeFile(`artifacts/${f.site}/public/php/category-extension/catalogue.js`,helper);
}
for(const f of base.filter(f=>f.remote.endsWith('.html')&&f.original)){
 let text=await readFile(f.original,'utf8');
 if(['masterbun','dobrymistrz'].includes(f.site)){
  const output=out+'/'+f.site+'/extended.html';
  execFileSync('python',['scripts/category-extension/extend-static-list.py',f.site,f.site==='masterbun'?'ro':'pl',f.original,output],{stdio:'inherit'});
  text=await readFile(output,'utf8');
  await writeFile(`artifacts/${f.site}/public/index.html`,text);
 }else if(f.site==='werkbijons'&&!text.includes('data-approved-category-list')){
  if(text.split('</body>').length!==2)throw Error('Unique body end required: '+f.remote);
  text=text.replace('</body>','<script defer data-approved-category-list src="/php/category-extension/catalogue.js?v=country-list-20261006"></script></body>');
 }
 await add(f,Buffer.from(text));
}
await writeFile(out+'/manifest.json',JSON.stringify(files,null,2),{mode:0o600});
console.log('Prepared guarded list extension targets:',files.length);
