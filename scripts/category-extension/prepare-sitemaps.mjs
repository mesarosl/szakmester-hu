import ftp from '../node_modules/basic-ftp/dist/index.js';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{Writable}from'node:stream';
import{createHash}from'node:crypto';
const base='/tmp/category-extension-baseline',out='/tmp/category-extension-sitemaps';
const b=JSON.parse(await readFile(base+'/manifest.json','utf8')),files=[];
const p=JSON.parse(await readFile('scripts/category-extension/payload.json','utf8'));
const huMap=JSON.parse(await readFile('/tmp/category-extension-release/work-hu/mapping.json','utf8'));
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const sha=x=>createHash('sha256').update(x).digest('hex');
const client=new ftp.Client(120000);
try{
 await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
 for(const [site,info]of Object.entries(b)){
  let paths=Object.keys(JSON.parse(await readFile(`/tmp/category-extension-release/${site}/php/category-extension/routes.json`,'utf8')).routes);
  if(site==='szakmester')paths=p.nodes.map(n=>'/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/'+huMap[n.key]);
  const urls=[...new Set(paths.map(path=>'https://www.'+info.domain+path))];
  const chunks=[];
  let exists=true;
  try{await client.downloadTo(new Writable({write(c,e,d){chunks.push(c);d();}}),`/${info.domain}/public_html/sitemap.xml`);}
  catch(e){if(e.code!==550)throw e;exists=false;}
  const old=Buffer.concat(chunks),xml=exists?old.toString('utf8'):
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.'+info.domain+'/</loc></url></urlset>';
  let additions=[];
  if(xml.includes('</urlset>')){
   additions=urls.filter(url=>!xml.includes('<loc>'+esc(url)+'</loc>')).map(url=>'<url><loc>'+esc(url)+'</loc></url>');
   if(!additions.length)continue;
  }else if(xml.includes('</sitemapindex>')){
   const url='https://www.'+info.domain+'/sitemap-category-extension.xml';
   if(!xml.includes(url))additions=['<sitemap><loc>'+url+'</loc></sitemap>'];
   const extra='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    urls.map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('')+'</urlset>';
   await mkdir(out+'/'+site,{recursive:true,mode:0o700});
   const local=out+'/'+site+'/extra.xml';await writeFile(local,extra,{mode:0o600});
   files.push({site,remote:'sitemap-category-extension.xml',local,sha:sha(extra),expected:null});
  }else throw Error('Existing sitemap schema not recognized: '+site);
  const end=xml.includes('</urlset>')?'</urlset>':'</sitemapindex>';
  const updated=xml.replace(end,additions.join('')+end);
  await mkdir(out+'/'+site,{recursive:true,mode:0o700});
  const local=out+'/'+site+'/sitemap.xml';await writeFile(local,updated,{mode:0o600});
  files.push({site,remote:'sitemap.xml',local,sha:sha(updated),expected:exists?sha(old):null});
  await writeFile(`artifacts/${site}/public/sitemap.xml`,updated);
 }
 await writeFile(out+'/manifest.json',JSON.stringify(files,null,2),{mode:0o600});
 console.log(`Prepared ${files.length} additive sitemap targets, every old URL preserved.`);
}finally{client.close();}
