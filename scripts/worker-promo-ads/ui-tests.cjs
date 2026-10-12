// Fast DOM contract test for the changed filter/load-more flow; no browser or live writes.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),{dataset}=require('./locales.cjs');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.events={};this.value='';this.isConnected=true;}
 append(...nodes){this.children.push(...nodes);}
 prepend(node){this.children.unshift(node);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(name,value){this[name]=value;}
 addEventListener(type,fn){this.events[type]=fn;}
 remove(){this.isConnected=false;}
 querySelector(selector){
  const matches=node=>selector.split(',').some(part=>{
   part=part.trim();
   if(part.startsWith('.'))return node.className===part.slice(1);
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
  body:root,documentElement:{lang:'de'},createElement:tag=>new Element(tag),getElementById:()=>root,
  querySelector:selector=>selector.includes("main.worker-search")?root:root.querySelector(selector),
  addEventListener(){}
 };
 const env={document:doc,window:{},URL,location:{hostname:'www.fachmeister.eu',hash:'#/de/arbeitssuchende',pathname:'/',search:'',href:'https://www.fachmeister.eu/#/de/arbeitssuchende'},
  MutationObserver:class{observe(){}},addEventListener(){},requestAnimationFrame:fn=>fn(),
  fetch:async()=>({ok:true,json:async()=>dataset()})};
 vm.runInNewContext(fs.readFileSync('artifacts/szakmester/public/js/worker-promo-ads-v1.js','utf8'),env);
 await new Promise(resolve=>setImmediate(resolve));
 const section=root.querySelector('section[data-worker-promo-ads]'),grid=section.querySelector('.worker-promo__grid');
 assert.equal(grid.children.length,12);assert.equal(new Set(grid.children.map(card=>card.dataset.originCountry)).size,12);
 const hungarian=grid.children.find(card=>card.dataset.originCountry==='hu').querySelector('.worker-promo__origin');
 assert.equal(hungarian.children[1].textContent,'Ungarn');assert.equal(hungarian.children[2].textContent,'Wohnort: Budapest');
 const filter=section.querySelector('select'),more=section.querySelector('.worker-promo__more');
 filter.value='hu';filter.events.change();
 assert.equal(grid.children.length,10);assert(grid.children.every(card=>card.dataset.originCountry==='hu'));assert(more.hidden);
 filter.value='';filter.events.change();assert.equal(grid.children.length,12);
 more.events.click();assert.equal(grid.children.length,24);
 for(let i=0;i<8;i++)more.events.click();
 assert.equal(grid.children.length,120);assert(more.hidden);
 console.log('DOM flow passed: 12 origins initially, Ungarn/Wohnort Budapest frame, 10 HU filter results, reset and load all 120, localized demo-only count.');
})().catch(e=>{console.error(e);process.exitCode=1;});
