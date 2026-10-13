const fs=require('node:fs'),path=require('node:path');
const acorn=require('../../node_modules/.pnpm/acorn@8.16.0/node_modules/acorn');
const saved=JSON.parse(fs.readFileSync(__dirname+'/native-copy.json'));
const keys=new Map(Object.entries(saved.source).map(([id,text])=>[text,id]));
const locales=['de','ro','pl','nl','hr','sl','bs','sr','sr-Cyrl','cnr','mk'];
const source='artifacts/szakmester/public/';
const output='generated-artifacts/career-country-parity';
fs.mkdirSync(output,{recursive:true});
function translate(text,locale){
 const key=keys.get(text);
 if(!key)return text;
 const value=saved[locale]?.[key];
 if(typeof value!=='string'||!value)throw Error('Missing career label '+locale+':'+key);
 return value;
}
function jsCopy(file,locale){
 let text=fs.readFileSync(__dirname+'/templates/'+file,'utf8');
 const changes=[];
 function walk(node){
  if(!node||typeof node!=='object')return;
  if(node.type==='Literal'&&typeof node.value==='string'&&keys.has(node.value))changes.push({from:node.start,to:node.end,value:JSON.stringify(translate(node.value,locale))});
  for(const v of Object.values(node)){if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);}
 }
 walk(acorn.parse(text,{ecmaVersion:'latest'}));
 for(const change of changes.sort((a,b)=>b.from-a.from))text=text.slice(0,change.from)+change.value+text.slice(change.to);
 acorn.parse(text,{ecmaVersion:'latest'});return text;
}
function translateJson(data,locale){
 if(typeof data==='string')return translate(data,locale);
 if(Array.isArray(data))return data.map(v=>translateJson(v,locale));
 if(data&&typeof data==='object')return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,translateJson(v,locale)]));
 return data;
}
for(const locale of locales){
 const dir=output+'/locales/'+locale;fs.mkdirSync(dir,{recursive:true});
 for(const file of ['job-seeker-toolkit-v1.js','job-seeker-tests-ui-v1.js','job-seeker-layout-v1.js'])fs.writeFileSync(dir+'/'+file,jsCopy(file,locale));
 for(const [file,name]of [['job-seeker-resources/manifest.json','resources.json'],['job-seeker-tests/manifest.json','tests.json']])fs.writeFileSync(dir+'/'+name,JSON.stringify(translateJson(JSON.parse(fs.readFileSync(source+file)),locale)));
}
console.log('All eleven language/script bundles compiled from canonical HU source with exact keyed translations.');
module.exports={translate,translateJson,output};
