const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm"), fs = require("node:fs");
class Element {
  constructor(tag) { this.tagName=tag;this.children=[];this.attrs={};this.events={};this.textContent="";this.parentNode=null; }
  append(...nodes) { for(const node of nodes)this.appendChild(node); }
  appendChild(node) { node.parentNode=this;this.children.push(node);return node; }
  replaceChildren(...nodes) { for(const node of this.children)node.parentNode=null;this.children=[];this.append(...nodes); }
  setAttribute(name,value) { this.attrs[name]=value; }
  addEventListener(name,callback) { this.events[name]=callback; }
}
function setup() {
  const sandbox={window:{},document:{createElement:tag=>new Element(tag)},console,Map,WeakMap};
  vm.runInNewContext(fs.readFileSync(__dirname+"/registration.js","utf8"),sandbox);
  return sandbox.window.MasterVideoRegistration;
}
const descendants=node=>[node,...node.children.flatMap(descendants)];
const text=node=>descendants(node).map(el=>el.textContent).join(" ");
const select=(node,cls)=>descendants(node).find(el=>el.className===cls);
function change(input,checked) {input.checked=checked;input.events.change();}
test("all 13 locales use their own site name and translated undecided scenes",()=>{
  const api=setup();
  for(const [locale,market,brand] of [["hu","hu","Szakmester"],["de","at","Fachmeister"],["nl","nl","WerkBijOns"],
    ["hr","hr","MojMajstor"],["sr","rs","MojMajstor"],["sr-Cyrl","rs","MojMajstor"],["bs","ba","MojMajstor"],
    ["sl","si","MojMajstor"],["cnr","me","MojMajstor"],["mk","mk","MojMajstor"],["ro","ro","MasterBun"],
    ["pl","pl","DobryMistrz"],["it","it","MastroLavoro"]]) {
    const root=api.mount(new Element("div"),{locale,market}),copy=text(root);
    assert.ok(!copy.includes("to be agreed"),locale);
    assert.ok(copy.includes(brand),locale);
    if(market!=="hu")assert.ok(!copy.includes("Szakmester"),locale);
    assert.equal(select(root,"master-video-checkbox").checked,false);
    assert.equal(select(root,"master-video-select").disabled,true);
  }
});
test("permissions remain independent and country-isolated, and repeated mount preserves the DOM",()=>{
  const api=setup(),container=new Element("div");
  const root=api.mount(container,{locale:"hu",market:"hu"}),checkbox=select(root,"master-video-checkbox");
  assert.equal(api.mount(container,{locale:"hu",market:"hu"}),root);
  assert.equal(select(root,"master-video-checkbox"),checkbox);
  change(checkbox,true);
  change(select(root,"master-video-check master-video-consent").children[0],true);
  change(select(root,"master-video-check master-video-platform").children[0],true);
  const value=api.getValue("hu");
  assert.equal(value.requested,true);assert.equal(value.mediaConsent,true);
  assert.deepEqual(Array.from(value.platforms),["youtube"]);
  api.mount(new Element("div"),{locale:"nl",market:"nl"});
  assert.equal(api.getValue("nl").requested,false);
  assert.deepEqual(Array.from(api.getValue("nl").platforms),[]);
  assert.deepEqual(Array.from(api.getValue("hu").platforms),["youtube"]);
  change(select(root,"master-video-checkbox"),false);
  assert.equal(api.getValue("hu").mediaConsent,false);
  assert.deepEqual(Array.from(api.getValue("hu").platforms),[]);
});
test("only configured music IDs are selectable; removing a track clears its preference",()=>{
  const api=setup(),root=api.mount(new Element("div"),{locale:"nl",market:"nl"});
  change(select(root,"master-video-checkbox"),true);
  api.setMusicCatalog([{id:"valid-track",title:"Licensed test track"},{id:"../../bad",title:"Bad"}]);
  let music=select(root,"master-video-select");
  assert.equal(music.disabled,false);assert.equal(music.children.length,2);
  music.value="valid-track";music.events.change();assert.equal(api.getValue("nl").musicId,"valid-track");
  api.setMusicCatalog([]);assert.equal(api.getValue("nl").musicId,null);
  assert.equal(select(root,"master-video-select").disabled,true);
});