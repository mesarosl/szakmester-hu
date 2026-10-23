"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { routing } = require("./publish-at-unchanged-copy.cjs");
const { rewrite } = require("./compile-at-copy.cjs");
test("scope-aware source mapping preserves local variables, property names and strings", () => {
  const source = 'function card(){const location=element();location.append(x);} resolve(location,base); const a={location}; const b={location:"location"}; window.location="/x";';
  const compiled = rewrite(source);
  assert.ok(compiled.includes("location.append(x)"));
  assert.ok(compiled.includes("resolve(window.__HU_COPY_LOCATION__,base)"));
  assert.ok(compiled.includes("{location:window.__HU_COPY_LOCATION__}"));
  assert.ok(compiled.includes('{location:"location"}'));
  assert.ok(compiled.includes('window.__HU_COPY_LOCATION__.href="/x"'));
});
function browser() {
  class Storage {
    getItem(k) { return Object.hasOwn(this, k) ? String(this[k]) : null; }
    setItem(k, v) { this[k] = String(v); }
    removeItem(k) { delete this[k]; }
  }
  class Element { setAttribute() {} }
  class Document {
    get cookie() { return this.jar || ""; }
    set cookie(value) { this.jar = value.split(";")[0]; }
    addEventListener() {}
  }
  class HTMLFormElement extends Element {}
  class XMLHttpRequest { open() {} }
  const document = new Document();
  document.jar = "country_session=must-not-be-read; hu_copy_example=visible";
  const localStorage = new Storage(), sessionStorage = new Storage();
  localStorage.setItem("account", "austrian-private-state");
  const navigation = [], historyCalls = [], requests = [];
  const location = {
    origin: "https://www.fachmeister.eu", pathname: "/at/rolunk", search: "", hash: "",
    assign: x => navigation.push(x), replace: x => navigation.push(x), reload() {},
  };
  const history = {
    pushState: (...args) => historyCalls.push(args),
    replaceState: (...args) => historyCalls.push(args),
  };
  const window = {
    location, localStorage, sessionStorage, addEventListener() {},
    fetch: (...args) => { requests.push(args); return Promise.resolve(new Response("{}")); },
  };
  const context = { window, document, history, location, Element, Document, HTMLFormElement,
    XMLHttpRequest, URL, Request, Response, console };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("scripts/hu-cleanup/at-copy-runtime.js", "utf8"), context);
  return { window, document, history, localStorage, navigation, historyCalls, requests };
}
test("the old root security and DE rules remain byte-for-byte outside the AT block", () => {
  const original = "# BEGIN MANAGED SECURITY BASELINE\nsecurity\n# END MANAGED SECURITY BASELINE\nRewriteRule ^de/ index.php [L]\n";
  const next = routing(original);
  assert.equal(next.replace(/# BEGIN HU UNCHANGED AT COPY[\s\S]*?# END HU UNCHANGED AT COPY\n/, ""), original);
  assert.ok(next.includes("^at(?:/.*)?$"));
  assert.throws(() => routing(next));
});
test("the source sees the Hungarian hostname and the original unprefixed route", () => {
  const b = browser(), loc = b.window.__HU_COPY_LOCATION__;
  assert.equal(loc.hostname, "www.szakmester.hu");
  assert.equal(loc.pathname, "/rolunk");
  assert.equal(loc.href, "https://www.szakmester.hu/rolunk");
});
test("public SPA navigation stays in AT but account entry stays on the original HU domain", () => {
  const b = browser();
  b.history.pushState({}, "", "/arjegyzek");
  assert.equal(b.historyCalls[0][2], "https://www.fachmeister.eu/at/arjegyzek");
  b.window.__HU_COPY_LOCATION__.assign("/registration.php?role=master");
  assert.equal(b.navigation[0], "https://www.szakmester.hu/registration.php?role=master");
});
test("all public content routes including contact, shop, SOS and listing pages remain in AT", () => {
  for (const route of ["/kontakt", "/premium-shop/index.php", "/sos-mentoszolgalat.php",
    "/mester-adatlap.php?id=12", "/munka-feladas.php"]) {
    const b = browser();
    b.window.__HU_COPY_LOCATION__.assign(route);
    assert.equal(b.navigation[0], "https://www.fachmeister.eu/at" + route);
  }
});
test("only the cloned asset cache key is removed from the source request", async () => {
  const b = browser();
  await b.window.fetch("https://www.fachmeister.eu/at/_hu-copy/asset/data/map-finder-config.json?v=original&__hu_copy=old");
  assert.equal(new URL(b.requests[0][0]).searchParams.get("__hu_fetch"), "/data/map-finder-config.json?v=original");
});
test("HTML retains complete text, source-relative resources and versioned viewer URLs", () => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "at-copy-html-"));
  const moduleDir = path.join(fixture, "domain/public_html/at/_hu-copy");
  fs.mkdirSync(moduleDir, { recursive: true });
  fs.copyFileSync("scripts/hu-cleanup/at-copy-support.php", moduleDir + "/support.php");
  fs.copyFileSync("scripts/hu-cleanup/at-copy-runtime.js", moduleDir + "/runtime.js");
  try {
    const source = '<html><head><link rel="stylesheet" href="css/shop.css"><script src="js/shop.js"></script><style>@font-face{font-family:Reference;src:url("https://www.szakmester.hu/fonts/DancingScript-Bold.ttf")}</style></head><body><h1>Eredeti magyar cím</h1><p>Az eredeti teljes magyar szöveg.</p></body></html>';
    const result = spawnSync("php", ["-r", "require $argv[1]; echo hc_html(stream_get_contents(STDIN),'/premium-shop/index.php');", moduleDir + "/support.php"], { input: source, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes('<base href="https://www.szakmester.hu/premium-shop/index.php">'));
    assert.ok(result.stdout.includes("/asset/premium-shop/js/shop.js?__hu_copy="));
    assert.ok(result.stdout.includes("/asset/premium-shop/css/shop.css?__hu_copy="));
    assert.ok(result.stdout.includes("runtime.js?__hu_copy="));
    assert.ok(result.stdout.includes("/asset/fonts/DancingScript-Bold.ttf?__hu_copy="));
    assert.ok(result.stdout.includes("<h1>Eredeti magyar cím</h1><p>Az eredeti teljes magyar szöveg.</p>"));
  } finally { fs.rmSync(fixture, { recursive: true, force: true }); }
});
test("copied browser state cannot read, overwrite or clear the original country account state", () => {
  const b = browser(), store = b.window.localStorage;
  assert.equal(store.getItem("account"), null);
  store.setItem("account", "copy-only");
  assert.equal(b.localStorage.getItem("account"), "austrian-private-state");
  assert.equal(b.localStorage.getItem("hu-copy-preview:account"), "copy-only");
  assert.deepEqual(Object.keys(store), ["account"]);
  store.clear();
  assert.equal(b.localStorage.getItem("account"), "austrian-private-state");
  assert.equal(b.document.cookie, "example=visible");
});
test("public GET data is relayed without country credentials", async () => {
  const b = browser();
  await b.window.fetch("/php/public-member-parity.php?action=public", { credentials: "include" });
  assert.ok(b.requests[0][0].startsWith("https://www.fachmeister.eu/at/_hu-copy/front.php?__hu_fetch="));
  assert.equal(b.requests[0][1].credentials, "omit");
});
test("data resolved relative to a copied script maps back to the original source path", async () => {
  const b = browser();
  await b.window.fetch("https://www.fachmeister.eu/at/_hu-copy/asset/data/map-finder-config.json");
  const url = new URL(b.requests[0][0]);
  assert.equal(url.searchParams.get("__hu_fetch"), "/data/map-finder-config.json");
  b.window.__HU_COPY_LOCATION__.assign("https://www.fachmeister.eu/de/");
  assert.equal(b.navigation[0], "https://www.fachmeister.eu/de/");
});
