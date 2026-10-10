const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {parseHTML}=require('../node_modules/linkedom');
const cfg=require('./config.json');
const source=fs.readFileSync('scripts/slogan-engine/platform-slogan.js','utf8');
(async()=>{
 const cases=[...Object.keys(cfg.domains),...Object.keys(cfg.aliases),...cfg.austrian_hosts];
 for(const host of cases){
  const canonical=cfg.aliases[host]||host;
  const austrian=cfg.austrian_hosts.includes(host);
  const token=austrian?cfg.austrian:cfg.domains[canonical];
  const parts=cfg.brands[austrian?'fachmeister.eu':canonical];
  const brand=parts[0]+parts[1];
  const oldParts=brand==='WERBIJON'?['Werk','BijOns']:parts.slice(0,2).map(p=>p.toLowerCase());
  const lower=token[1].toLocaleLowerCase(token[0]),initial=/\p{L}/u.exec(lower);
  const logoText=lower.slice(0,initial.index)+initial[0].toLocaleUpperCase(token[0])+lower.slice(initial.index+initial[0].length);
  const {document}=parseHTML(`<html><head></head><body>
   <header><a data-platform-wordmark><span data-brand-part="first">${oldParts[0]}</span><span data-brand-part="second">${oldParts[1]}</span><small data-brand-domain>.eu</small></a>
   <span class="header-slogan">Old slogan</span><span class="mobile-slogan">Old mobile</span>
   <span style="font-family:'Dancing Script',cursive">Old script slogan</span>
   <span data-site-slogan>${token[1]}</span></header>
   <footer><span data-platform-slogan>Old footer</span><h3><a><span data-platform-wordmark><span data-brand-part="first">${oldParts[0]}</span><span data-brand-part="second">${oldParts[1]}</span></span></a></h3><p>${token[1]}</p><p class="footer-copy">Footer copy stays as written.</p></footer>
   <div data-transparent-logo><span data-logo-slogan>Old transparent text</span></div>
   <textarea>Dolgozzunk össze!</textarea><div contenteditable>Dolgozzunk össze!</div>
   </body></html>`);
  Object.defineProperty(document,'currentScript',{value:{src:'https://'+host+'/js/platform-slogan.js'}});
  const first=document.querySelector('header [data-brand-part="first"]'),second=document.querySelector('header [data-brand-part="second"]');
  const firstText=first.firstChild,secondText=second.firstChild;
  const parent=first.parentNode,headerCaption=document.querySelector('.header-slogan');
  const sloganNode=headerCaption.firstChild;
  let handled=0;headerCaption.addEventListener('identity-check',()=>handled++);
  const value={host,language:token[0],slogan:token[1],logoSlogan:logoText,brand,brandParts:parts.slice(0,2),
   brandAliases:cfg.brand_aliases[brand]||[],domainLabel:host==='mojmajstor.eu'?'.EU':parts[2],symbol:'®',version:cfg.version};
  const window={addEventListener(){},dispatchEvent(){}};
  vm.runInNewContext(source,{document,window,location:{hostname:host,pathname:'/',hash:''},URL,
   history:{pushState(){}},fetch:async()=>({ok:true,json:async()=>value}),
   MutationObserver:class{observe(){}},NodeFilter:{SHOW_TEXT:4},requestAnimationFrame(){},
   CustomEvent:class{},console});
  await new Promise(r=>setImmediate(r));
  assert.equal(window.PlatformSlogan?.slogan,token[1],host+' canonical API token');
  assert.equal(headerCaption.textContent,logoText,host+' handwritten header companion');
  assert.equal(document.querySelector('.mobile-slogan').textContent,logoText,host+' mobile logo companion');
  assert.equal(document.querySelector('[data-logo-slogan]').textContent,logoText,host+' transparent logo companion');
  assert.equal(document.querySelector('footer [data-platform-slogan]').textContent,token[1],host+' non-logo marked slogan remains uppercase');
  assert.equal(document.querySelector('header [data-site-slogan]').textContent,token[1],host+' arbitrary site slogan remains untouched');
  assert.equal(document.querySelector('footer h3 + p').textContent,logoText,host+' adjacent caption after nested footer wordmark');
  assert.equal(document.querySelector('.footer-copy').textContent,'Footer copy stays as written.',host+' unrelated footer text remains unchanged');
  assert.equal(first.textContent+second.textContent,brand,host+' wordmark');
  assert.equal(first.firstChild,firstText);assert.equal(second.firstChild,secondText);
  assert.equal(first.parentNode,parent);assert.equal(headerCaption.firstChild,sloganNode);
  headerCaption.dispatchEvent(new document.defaultView.Event('identity-check'));
  assert.equal(handled,1,host+' event handler preserved');
  assert.equal(headerCaption.style.textTransform,'none',host+' logo casing override');
  assert.equal(document.querySelector('textarea').textContent,'Dolgozzunk össze!');
  assert.equal(document.querySelector('[contenteditable]').textContent,'Dolgozzunk össze!');
 }
 console.log('PASS: logo companions use sentence case; canonical page slogans/wordmarks remain uppercase; DOM nodes and handlers stay intact.');
})().catch(e=>{console.error(e);process.exitCode=1});
