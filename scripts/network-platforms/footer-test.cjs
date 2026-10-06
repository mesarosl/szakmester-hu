const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const { strip } = require("./publish.cjs");
class Element {
  constructor(tag, text = "") { this.tag = tag; this.textContent = text; this.children = []; this.dataset = {}; this.attributes = {}; }
  append(...children) { for (const n of children) { this.children.push(n); n.parentElement = this; } }
  setAttribute(k, v) { this.attributes[k] = v; }
  querySelectorAll(s) { return this.children.flatMap(n => [...(n.tag === s ? [n] : []), ...n.querySelectorAll(s)]); }
  closest() { return null; }
  replaceChildren(...children) { this.children = []; this.append(...children); }
  before(n) { const p = this.parentElement; p.children.splice(p.children.indexOf(this), 0, n); n.parentElement = p; }
  remove() { const p = this.parentElement; p.children.splice(p.children.indexOf(this), 1); this.parentElement = null; }
  get isConnected() { return !!this.parentElement; }
}
function fixture(domain, hash = "", lang = "hu", script = "") {
  const body = new Element("body"), footer = new Element("footer"), native = new Element("section");
  const note = new Element("p", "Original partner information remains visible.");
  const legal = new Element("a", "Original legal link");
  legal.href = "/privacy"; footer.append(legal); native.append(note); body.append(native, footer);
  const vote = new Element("span", "🇮🇹"), count = new Element("span", "13 / 1000");
  const nativeFlag = new Element("img"); nativeFlag.src = "/flags/es.svg"; nativeFlag.loading = "lazy";
  const listeners = {}, location = { hostname: domain, pathname: "/", hash, href: `https://${domain}/` + hash + script };
  const document = {
    body, documentElement: { lang }, currentScript: { src: `https://${domain}/js/network-partner-flags.js` },
    createElement: t => new Element(t), createTextNode: text => new Element("#text", text),
    querySelector: s => s === "[data-network-footer-section]" ? body.children.find(n => n.dataset.networkFooterSection) || null : null,
    querySelectorAll: s => s === "footer" ? [footer] : s === "button img" ? [nativeFlag] : s === "button span" ? [vote, count] :
      s.startsWith(".international-sisters") ? [native] : []
  };
  const flags = Object.fromEntries(["hu","at","de","nl","hr","rs","si","ba","me","mk","ro","pl","it","al","gr","be","no","sk","es","pt","dk","bg","tr"].map(c => [c, "data:image/svg+xml;base64," + c]));
  vm.runInNewContext(fs.readFileSync(__dirname + "/footer-layout.js", "utf8"), {
    window: { NetworkPartnerFlags: flags }, document, location, URL, requestAnimationFrame: f => f(),
    addEventListener: (name, f) => { listeners[name] = f; }, MutationObserver: class { observe() {} }
  });
  const section = () => document.querySelector("[data-network-footer-section]");
  const cards = () => section().querySelectorAll("a").filter(n => n.dataset.networkFooterCard);
  assert.equal(cards().length, 13);
  assert.equal(new Set(cards().map(c => c.dataset.networkFooterCountryCode)).size, 13);
  assert.deepEqual(cards().map(c => c.children[0].children[0].width), Array(13).fill(36));
  assert(cards().every(c => c.target === "_blank" && c.rel === "noopener noreferrer"));
  assert.equal(footer.children[0], legal, "legal and navigation nodes are never replaced");
  assert.equal(native.children[0], note, "framework-owned native nodes are not destroyed");
  assert.equal(section().querySelectorAll("p").at(-1).textContent, note.textContent, "original notes stay visible");
  assert.equal(vote.children[0].dataset.partnerFlag, "it", "vote flags are real images on the original control");
  assert.equal(count.textContent, "13 / 1000", "counts are untouched");
  assert.equal(nativeFlag.loading, "eager", "native voting images load immediately");
  assert.equal(nativeFlag.src, flags.es, "native voting image uses the embedded SVG");
  assert.equal(nativeFlag.dataset.partnerFlag, "es");
  listeners.hashchange(); listeners.popstate();
  assert.equal(body.children.filter(n => n.dataset.networkFooterSection).length, 1, "scans cannot duplicate the footer");
  assert.equal(vote.children.length, 1, "vote flag replacement is idempotent");
  return { section, cards, location, listeners };
}
for (const [site, country, lang] of [["szakmester.hu","hu","hu"],["werkbijons.eu","nl","nl"],["masterbun.ro","ro","ro"],["dobrymistrz.pl","pl","pl"],["mastrolavoro.it","it","it"]]) {
  const f = fixture(site, "", lang);
  assert.equal(f.cards().find(c => c.attributes["aria-current"] === "page").dataset.networkFooterCountryCode, country);
}
for (const [route, country, lang] of [["at","at","de"],["de","de","de"],["hrvatska","hr","hr"],["srbija","rs","sr"],["slovenija","si","sl"],["bosna","ba","bs"],["crna-gora","me","bs"],["makedonija","mk","mk"]]) {
  const f = fixture(["at","de"].includes(route) ? "fachmeister.eu" : "mojmajstor.eu", "#/" + route, lang);
  assert.equal(f.cards().find(c => c.attributes["aria-current"] === "page").dataset.networkFooterCountryCode, country);
}
const serbian = fixture("mojmajstor.eu", "#/srbija", "hr", "?script=cyr");
assert.equal(serbian.section().lang, "sr-Cyrl");
assert.match(serbian.cards().find(c => c.dataset.networkFooterCountryCode === "rs").href, /script=cyr/);
serbian.location.hash = "#/slovenija"; serbian.location.href = "https://mojmajstor.eu/#/slovenija";
serbian.listeners.hashchange(); assert.equal(serbian.section().lang, "sl");
for (const site of ["fachmeister.eu","mojmajstor.eu"]) assert(!fixture(site).cards().some(c => c.attributes["aria-current"]), "country-selector landing must not claim a country");
const html = '<script type="module" src="/assets/original.js"></script>\n<footer>Keep me</footer>\n<script defer data-network-partner-flags="abc" src="/js/owned.js"></script>\n</body>';
assert.equal(strip(html), '<script type="module" src="/assets/original.js"></script>\n<footer>Keep me</footer>\n</body>');
console.log("PASS: 13 countries, 12 locales, landing/current-country state, route changes, Cyrillic URLs, untouched legal links/vote counts, real SVG flags, idempotency and owned-tag-only HTML changes.");
