// Fast DOM contract test for the changed filter/load-more flow; no browser or live writes.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),{dataset}=require('./locales.cjs');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.events={};this.value='';this.isConnected=true;this.classList={add:cls=>{this.className=(this.className||'')+' '+cls;}};}
 append(...nodes){this.children.push(...nodes);}
 prepend(node){this.children.unshift(node);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(name,value){this[name]=value;}
 addEventListener(type,fn){this.events[type]=fn;}
 remove(){this.isConnected=false;}
 querySelector(selector){
  const matches=node=>selector.split(',').some(part=>{
   part=part.trim();
   if(part.startsWith('.'))return (node.className||'').split(' ').includes(part.slice(1));
   if(part.startsWith('input[name='))return node.tag==='input'&&node.name===part.match(/name="([^"]+)"/)[1]&&(!part.includes(':checked')||node.checked);
   if(part==='section[data-worker-promo-ads]')return node.tag==='section'&&Object.hasOwn(node.dataset,'workerPromoAds');
   return node.tag===part;
  });
  for(const child of this.children){if(matches(child))return child;const found=child.querySelector?.(selector);if(found)return found;}
  return null;
 }
}
(async()=>{
 const root=new Element('main'),head=new Element('head'),doc={
  currentScript:{src:'https://www.fachmeister.eu/js/worker-promo-ads-v1.js?v=3'},readyState:'complete',head,
  body:root,documentElement:{lang:'de'},createElement:tag=>new Element(tag),createTextNode:text=>{const n=new Element('#text');n.textContent=text;return n;},getElementById:()=>root,
  querySelector:selector=>selector.includes("main.worker-search")?root:root.querySelector(selector),
  addEventListener(){}
 };
 const env={document:doc,window:{},URL,location:{hostname:'www.fachmeister.eu',hash:'#/de/arbeitssuchende',pathname:'/',search:'',href:'https://www.fachmeister.eu/#/de/arbeitssuchende'},
  MutationObserver:class{observe(){}},addEventListener(){},requestAnimationFrame:fn=>fn(),
  fetch:async url=>({ok:true,json:async()=>String(url).includes('advertiser-details-locales')?JSON.parse(fs.readFileSync('scripts/advertiser-details/locales.json')):dataset()})};
 env.console=console;
 vm.runInNewContext(fs.readFileSync('artifacts/szakmester/public/js/worker-promo-ads-v1.js','utf8').replace('}).catch(() => {','}).catch((error) => { console.error(error);'),env);
 await new Promise(resolve=>setImmediate(resolve));
 const section=root.querySelector('section[data-worker-promo-ads]'),grid=section.querySelector('.worker-promo__grid');
 assert.equal(grid.children.length,12);assert.equal(grid.children[0].dataset.originCountry,'hu');
 const hungarian=grid.children.find(card=>card.dataset.originCountry==='hu').querySelector('.worker-promo__origin');
 assert.equal(hungarian.children[1].textContent,'Ungarn');assert.equal(hungarian.children[2].textContent,'Wohnort: Budapest');
 const filter=section.querySelector('select'),more=section.querySelector('.worker-promo__more');
 filter.value='hu';filter.events.change();
 assert.equal(grid.children.length,11);assert(grid.children.every(card=>card.dataset.originCountry==='hu'));assert(more.hidden);
 filter.value='';filter.events.change();assert.equal(grid.children.length,12);
 more.events.click();assert.equal(grid.children.length,24);
 for(let i=0;i<9;i++)more.events.click();
 assert.equal(grid.children.length,121);assert(more.hidden);
 const toolbar=section.querySelector('.worker-promo__toolbar');
 const selects=toolbar.children.filter(n=>n.tag==='label').map(n=>n.children.find(c=>c.tag==='select'));
 const category=selects[1],group=toolbar.querySelector('fieldset');
 assert.equal(category.children.length,dataset().categories.length+1);
 category.value='1120';category.events.change();assert.equal(grid.children.length,0);assert(!section.querySelector('.worker-promo__empty').hidden);
 const radios=group.children.filter(n=>n.tag==='label').map(n=>n.children.find(c=>c.tag==='input'));
 radios[0].checked=false;radios[1].checked=true;group.events.change();assert.equal(grid.children.length,1);assert.equal(grid.children[0].dataset.originCountry,'hu');
 filter.value='de';filter.events.change();assert.equal(grid.children.length,0);
 filter.value='';filter.events.change();assert.equal(grid.children.length,1);
 console.log(`DOM flow: anonymous38 first, all${dataset().categories.length} categories, country+experience/desired filters, empty result, local CTA and load all121 passed.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
