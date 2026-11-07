"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const config=JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/approved-site-copy.json"));
config.pages.home.slider=JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/home-hero-defaults.json")).entries;
const code=fs.readFileSync("artifacts/szakmester/public/js/hu-approved-copy.js","utf8");
let checks=0;
function fixture(key){
 const page=config.pages[key],url=new URL(config.origin+(key==="employers"?"/?nezet=allashirdetok#/allasborze-allashirdetesek-allas-kereses":page.path));
 const extra=key==="jobs"?'<section data-job-board-hero-copy-compat><div class="direction-hero__intro"><h1>Így halad a munka.</h1></div></section><section class="job-live"><h1 id="job-live-title">Milyen munkát keres?</h1></section>':"";
  const columns=["Szakmesterek","Munkabörze","Munkát keresek","Mesterhirdetések","Webshop"].map((x,i)=>`<a class="direction-hero__column${i===0?" is-active":""}" href="/#/munkat-keresok"><span class="direction-hero__column-label"><span>${x}</span><span></span></span><span class="direction-hero__column-expanded"><strong>${x}</strong></span></a>`).join("");
  const {document}=parseHTML(`<html><head><title>Régi</title><script id="hu-approved-copy-config" type="application/json">${JSON.stringify(config)}</script></head><body><div id="root"><div><header>Menu</header><section class="direction-hero"><div class="direction-hero__intro"><h1>Régi főcím</h1></div>${columns}<div class="direction-hero__story"><p class="direction-hero__eyebrow">Régi</p><h2>Régi</h2><p>Régi leírás</p><a class="direction-hero__cta" href="/">Régi gomb<svg></svg></a></div><img class="direction-hero__image"></section>${extra}<button data-mode="offers">Munkáltatók</button><button data-mode="seekers">Álláskeresők</button><form id="keep-form"><input value="Megőrzött adat"></form><footer>Megőrzött lábléc</footer></div></div></body></html>`);
 Object.defineProperty(document,"currentScript",{value:{src:config.origin+"/js/hu-approved-copy.js"}});
 const handlers={},timers=[],observers=[],window={addEventListener:(type,fn)=>{handlers[type]=fn}};
 const location={get pathname(){return url.pathname},get search(){return url.search},get hash(){return url.hash},get href(){return url.href},assign(next){url.href=new URL(next,url).href}};
 const history={replaceState(_state,_unused,next){url.href=new URL(next,url).href}};
 vm.runInNewContext(code,{window,document,location,history,URL,URLSearchParams,console,MutationObserver:class{constructor(fn){observers.push(fn)}observe(){}},setTimeout(fn){timers.push(fn)}});
 while(timers.length)timers.shift()();
 return {document,window,handlers,location,timers,observers};
}
for(const key of ["home","jobs","workers","employers","offers","ads"]){
 const f=fixture(key),d=f.document;
 assert.equal(d.querySelectorAll("main").length,0);
 assert.equal(d.querySelectorAll("[data-hu-approved-copy]").length,1);
 assert.equal(d.querySelector("h1").textContent,key==="home"?(config.pages.home.slider[0].introHeading ?? config.pages.home.slider[0].heading):config.pages[key].h1);
 assert.equal(d.querySelectorAll("h1").length,1);
 assert.equal(d.querySelector("#keep-form input").getAttribute("value"),"Megőrzött adat");
 assert.equal(d.querySelector("#root>div").lastElementChild.tagName,"FOOTER");
 checks+=6;
 if(key==="jobs"){
  assert.equal(d.querySelector("#job-live-title").tagName,"H2");
  assert.equal(d.querySelector("[data-hu-job-explainer-title]").textContent,"Így halad a munka.");checks+=2;
 }
 if(key==="home"){
  const labels=[...d.querySelectorAll(".direction-hero__column strong")].map(n=>n.textContent);
   assert.deepEqual(labels,config.pages.home.slider.map(entry=>entry.label));checks++;
   assert.equal(d.querySelector(".direction-hero__lead").textContent,config.pages.home.slider[0].introDescription ?? config.pages.home.slider[0].description);checks++;
   const hero=d.querySelector(".direction-hero"),copy=d.querySelector('[data-hu-approved-copy="home"]');
   const banner=d.createElement("aside");banner.id="keep-banner";hero.after(banner);
   f.observers[0]([{target:hero.parentElement}]);
   while(f.timers.length)f.timers.shift()();
   assert.equal(hero.nextElementSibling,copy);assert.equal(copy.nextElementSibling,banner);checks+=2;
   const columns=[...d.querySelectorAll(".direction-hero__column")];
   for(let i=0;i<5;i++){
    columns.forEach((column,j)=>column.classList.toggle("is-active",i===j));
    f.observers[0]([{target:columns[i]}]);
    while(f.timers.length)f.timers.shift()();
    const entry=config.pages.home.slider[i],cta=d.querySelector(".direction-hero__cta");
    assert.equal(d.querySelector(".direction-hero__intro h1").textContent,entry.introHeading ?? entry.heading);
    assert.equal(d.querySelector(".direction-hero__lead").textContent,entry.introDescription ?? entry.description);
    assert.equal(d.querySelector(".direction-hero__story h2").textContent,entry.heading);
    assert.equal(d.querySelector(".direction-hero__story p:not(.direction-hero__eyebrow)").textContent,entry.description);
    assert.equal(cta.textContent,entry.cta);
    assert.equal(cta.querySelectorAll("svg").length,1);
    assert.equal(cta.getAttribute("href"),config.origin+entry.href);
    assert.equal(columns[i].getAttribute("href"),config.origin+entry.href);checks+=8;
   }
  const tile=d.querySelectorAll(".direction-hero__column")[2];
  f.handlers.click({target:tile,preventDefault(){},stopImmediatePropagation(){}});
   assert.equal(f.location.href,config.origin+config.pages.home.slider[2].href);checks++;
 }
 if(key==="employers"){
  f.handlers.click({target:d.querySelector('[data-mode="seekers"]')});
  while(f.timers.length)f.timers.shift()();
  assert.equal(new URL(f.location.href).searchParams.has("nezet"),false);
  assert.equal(d.title,config.pages.workers.title);
  f.handlers.click({target:d.querySelector('[data-mode="offers"]')});
  while(f.timers.length)f.timers.shift()();
  assert.equal(new URL(f.location.href).searchParams.get("nezet"),"allashirdetok");
  assert.equal(new URL(f.location.href).hash,"#/allasborze-allashirdetesek-allas-kereses");
  assert.equal(d.title,config.pages.employers.title);checks+=5;
  const h1=d.querySelector("h1");h1.textContent="Régi React-főcím";d.title="Régi React-SEO";
  f.observers[0]([{target:h1}]);f.observers[1]([]);
  while(f.timers.length)f.timers.shift()();
  assert.equal(h1.textContent,config.pages.employers.h1);
  assert.equal(d.title,config.pages.employers.title);
  f.observers[1]([]);assert.equal(f.timers.length,0);checks+=3;
 }
}
console.log(`Approved HU DOM copy: ${checks} checks passed (legacy containers without main, role routing, native H2, form/footer preservation).`);
