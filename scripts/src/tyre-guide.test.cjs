const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const copy = require("../templates/tyre-guide/copy.json");
const {patchArticle} = require("./prepare-tyre-guide-release.cjs");
test("long illustrated cards keep one mobile column after the shared paper theme marks them",()=>{
  const css=fs.readFileSync("scripts/templates/tyre-guide/guide.css","utf8");
  assert.match(css,/@media\(max-width:900px\)\{\.tyre-guide \.tyre-guide__cards\[data-tips-paper-grid\]\{grid-template-columns:1fr/);
});
test("every locale has complete figures, advice, figures and safety caveats",()=>{
  assert.equal(Object.keys(copy).length,12);
  for(const [locale,data] of Object.entries(copy)) {
    assert.ok(data.title&&data.intro&&data.warning&&data.sources,locale);
    assert.equal(data.sections.length,3);
    assert.equal(data.stats.length,4);
    for(const section of data.sections)assert.equal(section.length,5);
  }
  assert.ok(copy.hu.warning.includes("nincs általános november 1"));
  assert.ok(!/[a-z]{4,}/i.test(copy["sr-Cyrl"].title));
});
test("route selection is scoped, translated and safe on SPA navigation",()=>{
  const source=fs.readFileSync("scripts/templates/tyre-guide/guide.js","utf8");
  const contextSource=source.slice(0,source.indexOf("  function el("))+"return context();})()";
  function context(host,pathname,hash="",base="/",search="",cyrl=false) {
    return vm.runInNewContext(contextSource,{
      URL,location:{hostname:host,pathname,hash,search},
      document:{currentScript:{src:"https://"+host+base+"js/guide.js"},querySelector:()=>cyrl?{}:null}
    });
  }
  assert.equal(context("www.szakmester.hu","/tippek-trukkok").locale,"hu");
  assert.equal(context("preview.local","/szakmester/tippek-trukkok","","/szakmester/").locale,"hu");
  assert.equal(context("www.szakmester.hu","/","#/tippek-trukkok").locale,"hu");
  assert.equal(context("www.szakmester.hu","/tippek-trukkok/23"),null);
  assert.equal(context("www.szakmester.hu","/admin"),null);
  assert.equal(context("www.szakmester.hu","/"),null);
  for(const [path,locale] of [["hrvatska","hr"],["slovenija","sl"],["bosna","bs"],["srbija","sr"],["crna-gora","bs"],["makedonija","mk"]]) {
    assert.equal(context("www.mojmajstor.eu","/"+path+"/savjeti").locale,locale);
  }
  assert.equal(context("www.mojmajstor.eu","/srbija/saveti","","/","?script=cyr").locale,"sr-Cyrl");
  for(const [host,path,locale] of [["fachmeister.eu","de/tipps-tricks","de"],["werkbijons.eu","tips","nl"],["masterbun.ro","sfaturi","ro"],["dobrymistrz.pl","porady","pl"],["mastrolavoro.it","consigli","it"]]) {
    assert.equal(context(host,"/"+path+"/").locale,locale);
  }
});
test("article updater fails closed when current copy or publication status differs",()=>{
  assert.throws(()=>patchArticle({id:23,published:false,title:"Gumiszerelés",content:""}, {images:[]},copy.hu));
  assert.throws(()=>patchArticle({id:23,published:true,title:"Gumiszerelés",content:"Changed by admin"}, {images:[]},copy.hu));
});
test("figures appear beside the visible short guide even with an empty legacy main",()=>{
  class Element {
    constructor(tag){this.tag=tag;this.children=[];this.dataset={};}
    append(...nodes){this.children.push(...nodes);}
    setAttribute(){}
    querySelector(){return null;}
  }
  const main=new Element("main"), notes=new Element("section");
  notes.after=node=>{notes.nextElementSibling=node;node.isConnected=true;};
  const notesGrid=new Element("div");
  notesGrid.closest=()=>notes;
  let source=fs.readFileSync("scripts/templates/tyre-guide/guide.js","utf8")
    .replace("/*__COPY__*/ {}",JSON.stringify(copy))
    .replace("/*__IMAGES__*/ []",JSON.stringify(["media/season.png","media/repair.png","media/damage.png"]));
  vm.runInNewContext(source,{
    URL, location:{hostname:"www.fachmeister.eu",pathname:"/de/tipps-tricks",hash:"",search:""},
    document:{currentScript:{src:"https://www.fachmeister.eu/js/guide.js"},body:{},
      createElement:tag=>new Element(tag),
      querySelector:selector=>selector==="main"?main:selector==="[data-country-tip-notes]"?notesGrid:selector==="[data-tyre-guide]"?notes.nextElementSibling:null},
    MutationObserver:class{observe(){}},window:{addEventListener(){}},requestAnimationFrame:fn=>fn()
  });
  const guide=notes.nextElementSibling;
  assert.ok(guide);
  assert.equal(guide.lang,"de");
  const cards=guide.children.find(n=>n.className==="tyre-guide__cards");
  assert.equal(cards.children.length,3);
  assert.equal(cards.children[0].children[1].children[0].src,"https://www.fachmeister.eu/media/season.png");
  assert.equal(guide.children.find(n=>n.tag==="dl").children.length,4);
});
