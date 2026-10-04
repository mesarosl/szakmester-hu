const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
class Element {
  constructor(tag) { this.tag=tag; this.children=[]; this.dataset={}; this.style={}; this.attributes={}; }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.append(item); }
  setAttribute(key,value) { this.attributes[key]=value; }
  getAttribute(key) { return key==="src"?this.src:this.attributes[key]||null; }
  querySelectorAll(selector) {
    const tag=selector.startsWith("a")?"a":"img";
    return this.children.flatMap(child=>[...(child.tag===tag?[child]:[]),...child.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0]||null; }
}
function fixture(lang, selector) {
  const grid = new Element("div"), existing = new Element("a");
  existing.href="https://www.szakmester.hu/"; existing.className="existing-card";
  const oldImage = new Element("img"); oldImage.src="/flags/hu.svg"; existing.append(oldImage); grid.append(existing);
  let observe;
  const context = {
    window:{NetworkPartnerFlags:Object.fromEntries(["hu","ro","pl","it"].map(c=>[c,"data:image/svg+xml;base64,"+c])),addEventListener(){}},
    document:{documentElement:{lang},querySelectorAll:s=>s===selector?[grid]:[],createElement:tag=>new Element(tag)},
    location:{href:"https://www.werkbijons.eu/",search:"",hash:""},URL,URLSearchParams,
    requestAnimationFrame:fn=>fn(),MutationObserver:class{constructor(fn){observe=fn;}observe(){}}
  };
  vm.runInNewContext(fs.readFileSync(__dirname+"/runtime.js","utf8"),context);
  observe();
  assert.equal(grid.children.length,4,"repeated DOM scans must not duplicate partner cards");
  assert.equal(grid.children[0],existing,"existing countries and content are preserved");
  assert.match(oldImage.src,/^data:image\/svg\+xml;base64,/,"old flag references are self-contained");
  for(const code of ["ro","pl","it"]) {
    const card=grid.children.find(c=>c.dataset.networkPartner===code);
    assert(card); assert.equal(card.target,"_blank"); assert.equal(card.rel,"noopener noreferrer");
    assert.match(card.querySelector("img").src,/^data:image\/svg\+xml;base64,/);
  }
  assert.equal(grid.children.find(c=>c.dataset.networkPartner==="pl").href,"https://dobrymistrz.pl/");
  return grid;
}
fixture("nl",".international-sisters__grid");
const sr=fixture("sr-Cyrl",".country-sister-platforms__grid");
assert.match(sr.children.find(c=>c.dataset.networkPartner==="pl").getAttribute("aria-label"),/Пољска/);
console.log("PASS: real flag references, Romanian/Polish/Italian links, idempotency, existing content, and Cyrillic labels.");