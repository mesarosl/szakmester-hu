import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const groups=[
 ['szakmester','szakmester.hu',['hu']],['fachmeister','fachmeister.eu',['de','at']],
 ['mojmajstor','mojmajstor.eu',['si','hr','ba','rsLat','rsCyr','me','mk']],
 ['werkbijons','werkbijons.eu',['nl']],['masterbun','masterbun.ro',['ro']],['dobrymistrz','dobrymistrz.pl',['pl']]
];
const sha=x=>createHash('sha256').update(x).digest('hex');
async function get(url){const response=await fetch(url,{signal:AbortSignal.timeout(25000)});assert.equal(response.status,200,url);return Buffer.from(await response.arrayBuffer())}
for(const [site,domain,locales] of groups){
 for(const locale of locales){
  const relative='php/category-extension/catalogue-'+locale+'.json';
  const remote=await get('https://www.'+domain+'/'+relative+'?verify=country-list-20261006');
  assert.equal(sha(remote),sha(await readFile(`artifacts/${site}/public/${relative}`)));
  const data=JSON.parse(remote);
  assert.equal(data.entries.length,121);
  const child=data.entries.find(e=>e.kind!=='category');
  const url=new URL(child.canonical);
  if(locale==='rsCyr')url.searchParams.set('script','cyr');
  const html=(await get(url)).toString();
  assert.ok(html.includes(child.name),locale+' native detail heading');
  console.log('PUBLIC PASS:',domain,locale,'121 approved entries; native child page 200');
 }
 if(['masterbun','dobrymistrz'].includes(site)){
  const html=(await get('https://www.'+domain+'/?verify=country-list-20261006')).toString();
  assert.equal((html.match(/class="parent-item"/g)||[]).length,195);
  console.log('PUBLIC PASS:',domain,'195 integrated category cards');
 }
 if(site==='werkbijons'){
  const data=JSON.parse(await get('https://www.'+domain+'/data/category-catalog.nl.json?verify=country-list-20261006'));
  assert.equal(data.parents.length,195);
  const html=(await get('https://www.'+domain+'/categorieen?verify=country-list-20261006')).toString();
  assert.ok(html.includes('/assets/index-CW2hU49P.js'));
  const slug=data.parents.find(p=>p.urlSlug.includes('--')).urlSlug;
  await get('https://www.'+domain+'/categorieen/'+slug);
  console.log('PUBLIC PASS:',domain,'195 searchable categories; updated standalone entry; collision-safe native URL 200');
 }
}
