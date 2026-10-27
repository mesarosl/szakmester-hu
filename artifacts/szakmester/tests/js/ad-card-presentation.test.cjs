const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const listeners = {};
const makeNode = (tagName = "div") => {
  const attrs = new Map();
  const children = [];
  return {
    tagName,
    attrs,
    children,
    dataset: {},
    style: { setProperty() {}, removeProperty() {} },
    setAttribute(name, value) { attrs.set(name, value); },
    getAttribute(name) { return attrs.has(name) ? attrs.get(name) : null; },
    removeAttribute(name) { attrs.delete(name); },
    append(node) { children.push(node); },
    querySelector(selector) {
      if (selector === "[data-ad-worker-identity]") return children.find((node) => node.dataset?.adWorkerIdentity) || null;
      if (selector === "img") return children.find((node) => node.tagName === "img") || null;
      return null;
    },
    get childElementCount() { return children.length; },
    get textContent() { return this._textContent || children.map((node) => node.textContent || "").join(" "); },
    set textContent(value) { this._textContent = String(value); },
  };
};
const document = {
  currentScript: { src: "https://www.szakmester.hu/js/ad-card-presentation.js" },
  baseURI: "https://www.szakmester.hu/",
  readyState: "complete",
  documentElement: { },
  head: { append() {} },
  createElement: (tagName) => makeNode(tagName),
  querySelectorAll: () => [],
  querySelector: () => null,
  addEventListener: (name, callback) => { listeners[name] = callback; },
};
class MutationObserver { observe() {} }
const window = { addEventListener() {} };
vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/ad-card-presentation.js", "utf8"), {
  window, document, location: new URL("https://www.szakmester.hu/"), MutationObserver, URL, String, Object, Map, WeakSet, Array,
});

const attrs = new Map();
const styleValues = new Map();
let writes = 0;
const children = [makeNode("h3"), makeNode("button")];
children[0].textContent = "Profile details";
const card = {
  style: {
    setProperty(name, value) {
      if (styleValues.get(name) !== value) { styleValues.set(name, value); writes += 1; }
    },
    removeProperty(name) {
      if (styleValues.delete(name)) writes += 1;
    },
  },
  getAttribute(name) { return attrs.has(name) ? attrs.get(name) : null; },
  setAttribute(name, value) {
    if (attrs.get(name) !== value) { attrs.set(name, value); writes += 1; }
  },
  removeAttribute(name) { attrs.delete(name); },
  append(node) { children.push(node); writes += 1; },
  querySelector(selector) {
    if (selector === "[data-ad-worker-identity]") return children.find((node) => node.dataset?.adWorkerIdentity) || null;
    if (selector === "img") return children.find((node) => node.tagName === "img") || null;
    return null;
  },
  get childElementCount() { return children.length; },
  get textContent() { return children.map((node) => node.textContent || "").join(" "); },
  replaceChildren() { throw new Error("decorator must not replace children"); },
  insertBefore() { throw new Error("decorator must not move children"); },
};
const originalChildren = children.slice();
const record = {
  name: "Nyilvános név",
  publicName: "Nyilvános név",
  age: 38,
  avatarUrl: "https://cdn.example.test/public.webp",
  originCountryName: "Magyarország",
  publicationCountry: "Németország",
  birthDate: "1986-02-03",
  birth_year: 1986,
  realName: "Private Legal Name",
  privateName: "Private Alias",
};

const decorate = window.HuAdCardPresentation.decorate;
assert.equal(typeof decorate, "function");
assert.equal(decorate(card, record, "worker"), card);
const once = writes;
assert.equal(decorate(card, record, "worker"), card);
assert.equal(writes, once, "rendering the same record twice is idempotent");
assert.equal(children[0], originalChildren[0], "pre-existing first child remains in place");
assert.equal(children[1], originalChildren[1], "pre-existing action node remains in place");
assert.equal(attrs.get("data-ad-origin-country"), "Magyarország");
assert.equal(attrs.get("data-ad-type"), "worker");
const publicOutput = [...attrs.entries(), ...styleValues.entries()].flat().join("|");
for (const forbidden of ["1986-02-03", "1986", "Private Legal Name", "Private Alias"]) {
  assert.equal(publicOutput.includes(forbidden), false, `private field leaked: ${forbidden}`);
}
assert.equal(attrs.get("data-ad-public-identity"), "Nyilvános név");
const identity = children.find((node) => node.dataset?.adWorkerIdentity);
assert.ok(identity, "worker identity details are visible in an owned, marked addon");
assert.equal(identity.textContent.includes("Nyilvános név"), true);
assert.equal(identity.textContent.includes("38 év"), true);
assert.equal(identity.querySelector("img").src, record.avatarUrl, "provided public photo is shown");
assert.equal(attrs.get("data-ad-origin-platform"), "Szakmester.hu");

decorate(card, { originCountryName: "Románia", publicationCountry: "Németország" }, "master");
assert.equal(attrs.get("data-ad-origin-country"), "Románia", "origin is not replaced by the target market");
assert.equal(attrs.get("data-ad-origin-platform"), "Masterbun.ro", "foreign origin uses the corresponding platform wordmark");

attrs.delete("data-ad-origin-country");
attrs.delete("data-ad-origin-platform");
attrs.delete("data-ad-origin-legend");
attrs.delete("data-ad-origin-logo");
decorate(card, { isTest: true }, "test");
assert.equal(attrs.has("data-ad-presentation-frame"), false, "test records without explicit origin are not labeled HU");
children[0].textContent = "Hirdető országa: Németország · származási település: Berlin";
decorate(card, {}, "test");
assert.equal(attrs.get("data-ad-origin-country"), "Németország", "existing advertiser-origin text is honored");
assert.equal(attrs.get("data-ad-origin-platform"), "Fachmeister.eu");
decorate(card, { originCountryName: "Németország" }, "job");
assert.equal(attrs.has("data-ad-presentation-frame"), false, "jobs never receive an origin/country legend");
assert.equal(attrs.has("data-ad-origin-country"), false);
assert.equal(attrs.get("data-ad-content-frame"), "true", "jobs retain their content-only frame");
decorate(card, {kind:"platform",domain:"szakmester.hu",publicationCountry:"DE"}, "company");
assert.equal(attrs.get("data-ad-origin-country"),"Magyarország","own company ad uses its explicit source brand, not target country");
assert.equal(attrs.get("data-ad-origin-logo"),"true","HU origin shows the real platform logo");
attrs.clear();
const ownCompanyCard = {
  ...card,
  classList:{contains:name=>name==="hu-master-card--logo"},
  textContent:"szakmester.hu Szakmester saját céges hirdetése",
  querySelector:selector=>selector===".hu-master-card__name"?{textContent:"szakmester.hu"}:null,
};
decorate(ownCompanyCard,{},"company");
assert.equal(attrs.get("data-ad-origin-country"),"Magyarország","already-rendered own company cards retain source branding without intercepting lexical renderer calls");
console.log("ad-card presentation privacy, ownership and repeat-safety checks passed");
