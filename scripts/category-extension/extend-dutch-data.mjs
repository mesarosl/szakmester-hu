import ftp from '../node_modules/basic-ftp/dist/index.js';
import {readFile,writeFile} from 'node:fs/promises';
import {Writable} from 'node:stream';
import {createHash} from 'node:crypto';
const file='artifacts/werkbijons/src/data/category-catalog.nl.json';
const data=JSON.parse(await readFile(file,'utf8'));
const entries=JSON.parse(await readFile('artifacts/werkbijons/public/php/category-extension/catalogue-nl.json','utf8')).entries;
const client=new ftp.Client(120000);
async function get(remote){
 const chunks=[];await client.downloadTo(new Writable({write(c,e,d){chunks.push(c);d()}}),remote);
 return JSON.parse(Buffer.concat(chunks).toString());
}
try{
 await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
 const parents=await get('/szakmester.hu/public_html/data/categories.json');
 const children=await get('/szakmester.hu/public_html/admin-data/subcategories.json');
 const previousParents=data.parents.length,previousChildren=data.children.length;
 function content(entry){
  const title=entry.metaTitle||entry.name, description=entry.metaDescription||entry.shortDescription;
  return {name:entry.name,urlSlug:new URL(entry.canonical).pathname.split('/').filter(Boolean).at(-1),
   routeAliases:[],shortDescription:entry.shortDescription,description:entry.longDescription,
   seoTitle:title,seoDescription:description,keywords:Array.isArray(entry.keywords)?entry.keywords:[]};
 }
 for(const entry of entries){
  const parent=parents.find(p=>p.slug===entry.parentSlug);
  if(!parent)throw Error('Approved live parent missing: '+entry.nodeKey);
  if(entry.kind==='category'){
   if(data.parents.some(p=>String(p.id)===String(parent.id)))continue;
   const localized=content(entry);
   if(data.parents.some(p=>p.urlSlug===localized.urlSlug))localized.urlSlug+='--'+parent.id;
   data.parents.push({id:String(parent.id),sourceSlug:parent.slug,sourceName:parent.name,sourceAliases:[],
    groupId:entry.group,sortOrder:data.parents.length+1,...localized});
  }else{
   const child=children.find(c=>String(c.parentId??c.parent_id)===String(parent.id)&&c.slug===entry.slug);
   if(!child)throw Error('Approved live child missing: '+entry.nodeKey);
   if(data.children.some(c=>String(c.id)===String(child.id)))continue;
   data.children.push({id:String(child.id),parentId:String(parent.id),sourceSlug:child.slug,sourceName:child.name,
    sortOrder:data.children.length+1,...content(entry)});
  }
 }
 if(new Set(data.parents.map(p=>p.id)).size!==data.parents.length)throw Error('Duplicate parent');
 if(new Set(data.children.map(p=>p.id)).size!==data.children.length)throw Error('Duplicate child');
 if(new Set(data.parents.map(p=>p.urlSlug)).size!==data.parents.length)throw Error('Duplicate native route');
 if(data.children.some(c=>!data.parents.some(p=>p.id===c.parentId)))throw Error('Orphan child');
 data.sourceFingerprint=createHash('sha256').update(JSON.stringify(parents)).digest('hex');
 await writeFile(file,JSON.stringify(data,null,2)+'\n');
 console.log('Dutch original data retained:',previousParents,'->',data.parents.length,'parents;',previousChildren,'->',data.children.length,'children');
}finally{client.close()}
