const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { isDnsUnavailable } = require("./network.cjs");
assert.equal(isDnsUnavailable({ code: "ENOTFOUND" }), true);
assert.equal(isDnsUnavailable({ cause: { code: "EAI_AGAIN" } }), true);
assert.equal(isDnsUnavailable({ code: "ERR_TLS_CERT_ALTNAME_INVALID" }), false);
assert.equal(isDnsUnavailable({ name: "TimeoutError" }), false);
const source = fs.readFileSync(path.join(__dirname, "module/content-protection.js"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "module/content-protection.css"), "utf8");

class TestElement {
  constructor(kind = "text") { this.kind = kind; }
  closest(selector) {
    if (selector.includes(".selectable-contact") && this.kind === "contact") return this;
    if (selector.includes("input") && ["input", "textarea", "select", "editable", "allow", "textbox"].includes(this.kind)) return this;
    if (selector.includes("img") && ["img", "picture", "canvas", "image"].includes(this.kind)) return this;
    return null;
  }
}
function harness(autoEnabled = false) {
  const events = new Map(), windowEvents = new Map(), classes = new Set();
  const emitter = map => ({
    addEventListener: (name, fn) => map.set(name, fn),
    removeEventListener: (name, fn) => { if (map.get(name) === fn) map.delete(name); },
  });
  const document = {
    ...emitter(events),
    currentScript: { dataset: { enabled: String(autoEnabled) } },
    body: { hasAttribute: () => false },
    documentElement: { classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name) } },
  };
  const window = { ...emitter(windowEvents), location: { pathname: "/szakmester/", hash: "" } };
  let observe = null;
  const context = {
    document, window, Element: TestElement,
    MutationObserver: class { constructor(fn) { observe = fn; } observe() {} disconnect() { observe = null; } },
  };
  vm.runInNewContext(source, context);
  function event(name, options = {}) {
    const target = options.target || new TestElement();
    const result = { type: name, target, key: "", ctrlKey: false, metaKey: false, blocked: false,
      composedPath: () => [target], preventDefault() { this.blocked = true; }, ...options };
    events.get(name)?.(result);
    return result.blocked;
  }
  return { events, windowEvents, classes, window, document, event,
    api: window.SiteContentProtection, mutate: () => observe?.() };
}
const test = harness();
assert.equal(test.events.size, 0, "Inactive import registered interceptors");
assert.equal(test.classes.size, 0);
assert.equal(test.api.activate(), false);
assert.equal(test.api.activate({ enabled: "true" }), false);
assert.equal(test.api.activate({ enabled: true }), true);
assert.equal(test.api.activate({ enabled: true }), true, "Activation not idempotent");
assert.equal(test.events.size, 5);
assert.ok(test.classes.has("site-content-protected"));
for (const key of ["c", "C", "x", "u"]) assert.equal(test.event("keydown", { key, ctrlKey: true }), true);
for (const key of ["c", "x", "u"]) assert.equal(test.event("keydown", { key, metaKey: true }), true);
assert.equal(test.event("keydown", { key: "F12" }), true);
for (const key of ["c", "x", "u", "a", "Tab"]) assert.equal(test.event("keydown", { key }), false);
for (const type of ["copy", "cut", "selectstart"]) assert.equal(test.event(type), true);
for (const kind of ["input", "textarea", "select", "editable", "allow", "textbox", "contact"]) {
  const target = new TestElement(kind);
  for (const key of ["c", "x"]) assert.equal(test.event("keydown", { target, key, ctrlKey: true }), false);
  for (const type of ["copy", "cut", "selectstart"]) assert.equal(test.event(type, { target }), false);
}
assert.equal(test.event("keydown", { key: "F12", target: new TestElement("input") }), true);
const contact = new TestElement("contact");
contact.nodeType = 1;
contact.contains = node => node === contact;
test.window.getSelection = () => ({ isCollapsed: false, anchorNode: contact, focusNode: contact });
assert.equal(test.event("copy"), false, "Selection inside a contact must copy even when event target is body");
assert.equal(test.event("keydown", { key: "c", ctrlKey: true }), false);
test.window.getSelection = () => ({ isCollapsed: false, anchorNode: contact, focusNode: new TestElement("text") });
assert.equal(test.event("copy"), true, "Mixed contact/protected selections must remain blocked");
delete test.window.getSelection;
assert.equal(test.event("contextmenu", { target: new TestElement("img") }), true);
assert.equal(test.event("contextmenu"), false, "Right click on ordinary text was blocked");
for (const route of ["/admin", "/admin-login.php", "/php/video/preview.php", "/regisztracio", "/account",
  "/account-jelentkezes.php", "/inloggen", "/registratie", "/anmelden", "/autentificare", "/logowanie", "/prijava", "/login.php", "/%61dmin"]) {
  test.window.location.pathname = "/szakmester" + route;
  test.mutate();
  assert.equal(test.classes.size, 0, "Exempt route still disabled CSS selection");
  assert.equal(test.event("keydown", { key: "F12" }), false);
  assert.equal(test.event("contextmenu", { target: new TestElement("img") }), false);
}
test.window.location.pathname = "/szakmester/";
test.window.location.hash = "#/admin";
test.windowEvents.get("hashchange")();
assert.equal(test.classes.size, 0, "Hash admin not exempt");
test.window.location.hash = "#/kategoria";
test.windowEvents.get("popstate")();
assert.equal(test.classes.size, 1, "Protection not restored after route change");
test.api.deactivate();
assert.equal(test.classes.size, 0);
assert.equal(test.events.size, 0);
assert.equal(test.windowEvents.size, 0);
assert.equal(test.event("keydown", { key: "F12" }), false);
assert.equal(harness(true).classes.size, 1, "Explicit script flag did not activate");
assert.ok(css.includes("html.site-content-protected"));
assert.ok(css.includes("user-select: none") && css.includes("user-select: text"));
assert.ok(!/^\s*(body|\*)\s*\{/m.test(css), "CSS affects disabled pages");
console.log("PASS JS/CSS: inactive defaults, requested keys, Mac keys, image-only context menu, form editing, admin/hash/SPA exemptions, clean deactivation.");
