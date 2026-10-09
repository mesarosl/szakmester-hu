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
  const {document}=parseHTML(`<html><head></head><body>
   <header><a data-platform-wordmark><span data-brand-part="first">${oldParts[0]}</span><span data-brand-part="second">${oldParts[1]}</span><small data-brand-domain>.eu</small></a>
   <span class="header-slogan">Old slogan</span><span class="mobile-slogan">Old mobile</span></header>
   <footer><span data-platform-slogan>Old footer</span></footer>
   <div data-transparent-logo><span data-logo-slogan>Old transparent text</span></div>
   <textarea>Dolgozzunk össze!</textarea><div contenteditable>Dolgozzunk össze!</div>
   </body></html>`);
  Object.defineProperty(document,'currentScript',{value:{src:'https://'+host+'/js/platform-slogan.js'}});
  const first=document.querySelector('[data-brand-part="first"]'),second=document.querySelector('[data-brand-part="second"]');
  const firstText=first.firstChild,secondText=second.firstChild;
  const parent=first.parentNode,sloganNode=document.querySelector('.header-slogan').firstChild;
  const value={host,language:token[0],slogan:token[1],brand,brandParts:parts.slice(0,2),
   brandAliases:cfg.brand_aliases[brand]||[],domainLabel:host==='mojmajstor.eu'?'.EU':parts[2],symbol:'®',version:cfg.version};
  const window={addEventListener(){},dispatchEvent(){}};
  vm.runInNewContext(source,{document,window,location:{hostname:host,pathname:'/',hash:''},URL,
   history:{pushState(){}},fetch:async()=>({ok:true,json:async()=>value}),
   MutationObserver:class{observe(){}},NodeFilter:{SHOW_TEXT:4},requestAnimationFrame(){},
   CustomEvent:class{},console});
  await new Promise(r=>setImmediate(r));
  assert.equal(window.PlatformSlogan?.slogan,token[1],host);
  for(const n of document.querySelectorAll('.header-slogan,.mobile-slogan,[data-platform-slogan],[data-logo-slogan]'))
   assert.equal(n.textContent,token[1],host+' rendered token');
  assert.equal(first.textContent+second.textContent,brand,host+' wordmark');
  assert.equal(first.firstChild,firstText);assert.equal(second.firstChild,secondText);
  assert.equal(first.parentNode,parent);assert.equal(document.querySelector('.header-slogan').firstChild,sloganNode);
  assert.equal(document.querySelector('textarea').textContent,'Dolgozzunk össze!');
  assert.equal(document.querySelector('[contenteditable]').textContent,'Dolgozzunk össze!');
 }
 console.log('PASS: all 20 host cases render exact uppercase desktop/mobile/footer/transparent text, preserve React node identities and editable input.');
})().catch(e=>{console.error(e);process.exitCode=1});
