import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const code=await readFile('scripts/category-extension/catalogue.js','utf8');
const cases=[
 ['fachmeister','de','/de/gewerke',''],['fachmeister','at','/at/gewerke',''],
 ['mojmajstor','si','/slovenija/kategorije',''],['mojmajstor','hr','/hrvatska/zanati',''],
 ['mojmajstor','ba','/bosna/zanati',''],['mojmajstor','rsLat','/srbija/kategorije',''],
 ['mojmajstor','rsCyr','/srbija/kategorije','?script=cyr'],['mojmajstor','me','/crna-gora/zanati',''],
 ['mojmajstor','mk','/makedonija/zanati',''],['werkbijons','nl','/categorieen',''],
 ['werkbijons','nl','/werkbijons/categorieen','']
];
class Element{
 constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.style={};}
 appendChild(child){child.parent=this;this.children.push(child);return child}
 remove(){this.parent.children=this.parent.children.filter(n=>n!==this)}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
}
for(const [site,locale,route,search] of cases){
 const data=JSON.parse(await readFile(`artifacts/${site}/public/php/category-extension/catalogue-${locale}.json`,'utf8'));
 assert.equal(data.entries.length,121);
 const main=new Element('main'),listeners={};
 const mount=route.startsWith('/werkbijons/')?'/werkbijons':'';
 const context={URL,URLSearchParams,console,setTimeout:fn=>fn(),location:{pathname:route,hash:'',search},
  fetch:async url=>{assert.ok(String(url).endsWith('catalogue-'+locale+'.json'));return {ok:true,json:async()=>data}},
  window:{addEventListener:(key,fn)=>listeners[key]=fn},
  document:{currentScript:{src:'https://example.test'+mount+'/php/category-extension/catalogue.js'},
   readyState:'complete',createElement:tag=>new Element(tag),
   getElementById:id=>main.all().find(n=>n.id===id),querySelector:()=>main,body:main}};
 vm.runInNewContext(code,context);
 await new Promise(resolve=>setImmediate(resolve));
 const links=main.all().filter(n=>n.tag==='a');
 assert.equal(links.length,121,route);
 assert.equal(new Set(links.map(n=>n.href)).size,121);
 for(const entry of data.entries)assert.ok(links.some(n=>n.textContent===entry.name),entry.nodeKey);
 if(locale==='rsCyr')assert.ok(links.every(n=>n.href.endsWith('?script=cyr')));
 const entry=data.entries.find(e=>e.kind==='subcategory')||data.entries.find(e=>e.kind==='child');
 assert.ok(entry);
 context.location.pathname=mount+new URL(entry.canonical).pathname;
 listeners.popstate();await new Promise(resolve=>setImmediate(resolve));
 const section=main.all().find(n=>n.id==='approved-category-extension');
 assert.ok(section.children.some(n=>n.tag==='h2'&&n.textContent===entry.name));
 assert.ok(section.children.some(n=>n.textContent===entry.longDescription));
 console.log('PASS localized index, 121 unique links, native child detail:',locale,route);
}
