import ftp from '../node_modules/basic-ftp/dist/index.js';
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {Writable} from 'node:stream';
import {createHash} from 'node:crypto';
import path from 'node:path';
const out='/tmp/category-dutch-release',dist='artifacts/werkbijons/dist/public';
const domains=JSON.parse(await readFile('/tmp/category-list-extension/domains.json','utf8'));
const previous=JSON.parse(await readFile('/tmp/category-list-extension/baseline.json','utf8'));
const sha=x=>createHash('sha256').update(x).digest('hex'),files=[];
const client=new ftp.Client(120000);
async function get(remote){
 try{await client.size(remote)}catch(e){if(e.code===550)return null;throw e}
 const chunks=[];await client.downloadTo(new Writable({write(c,e,d){chunks.push(c);d()}}),remote);
 return Buffer.concat(chunks);
}
async function add(site,remote,bytes){
 const original=await get('/'+domains[site].domain+'/public_html/'+remote),local=out+'/candidate/'+site+'/'+remote;
 await mkdir(path.dirname(local),{recursive:true,mode:0o700});await writeFile(local,bytes,{mode:0o600});
 if(original){const backup=out+'/original/'+site+'/'+remote;await mkdir(path.dirname(backup),{recursive:true,mode:0o700});await writeFile(backup,original,{mode:0o600})}
 files.push({site,remote,local,sha:sha(bytes),expected:original?sha(original):null});
}
try{
 await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
 const assets=(await readdir(dist+'/assets')).filter(f=>/^index-.*\.(js|css)$/.test(f));
 const js=assets.filter(f=>f.endsWith('.js')),css=assets.filter(f=>f.endsWith('.css'));
 if(js.length!==1||css.length!==1)throw Error('Unique reviewed JS/CSS required');
 for(const name of assets)await add('werkbijons','assets/'+name,await readFile(dist+'/assets/'+name));
 await add('werkbijons','data/category-catalog.nl.json',await readFile('artifacts/werkbijons/src/data/category-catalog.nl.json'));
 const helper=await readFile('scripts/category-extension/catalogue.js');
 for(const site of ['werkbijons','fachmeister','mojmajstor']){
  await add(site,'php/category-extension/catalogue.js',helper);
  await writeFile(`artifacts/${site}/public/php/category-extension/catalogue.js`,helper);
 }
 for(const f of previous.filter(f=>f.site==='werkbijons'&&f.remote.endsWith('.html'))){
  const current=await get('/'+domains.werkbijons.domain+'/public_html/'+f.remote);
  if(!current)throw Error('Live entry missing');
  let text=current.toString(),jsCount=0,cssCount=0;
  text=text.replace(/(<script\b[^>]*type=["']module["'][^>]*src=["'])\/assets\/[^"']+\.js(["'][^>]*>)/g,(_,a,b)=>{jsCount++;return a+'/assets/'+js[0]+b});
  text=text.replace(/(<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'])\/assets\/[^"']+\.css(["'][^>]*>)/g,(_,a,b)=>{cssCount++;return a+'/assets/'+css[0]+b});
  if(jsCount!==1||cssCount!==1)throw Error('Entry asset contract failed: '+f.remote);
  await add(f.site,f.remote,Buffer.from(text));
 }
 await writeFile(out+'/domains.json',JSON.stringify(domains),{mode:0o600});
 await writeFile(out+'/manifest.json',JSON.stringify(files,null,2),{mode:0o600});
 console.log('Prepared Dutch complete catalogue; narrow asset/entry patch:',files.length,'targets. Existing live body, navigation and compatibility scripts retained.');
}finally{client.close()}
