"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {parseHTML} = require("linkedom");
const bridge = fs.readFileSync("scripts/network-platforms/country-current-bridge.js", "utf8");
for (const [language, pathname, hash] of [
  ["pl", "/rejestracja/pracownik", ""],
  ["nl", "/", "#/registratie/vakman"],
  ["ro", "/inregistrare/client", ""],
  ["de", "/de/registrierung", ""],
  ["sr", "/srbija/registracija", ""],
  ["sr-Cyrl", "/srbija/registracija", ""],
]) {
  const {document} = parseHTML(`<html lang="${language}"><body><main><form><input type="email"><button>Register with Google</button><a href="/oauth/facebook/signup">Continue with Facebook</a></form></main><footer><a href="https://facebook.com/example">Facebook</a></footer></body></html>`);
  const sandbox = {document, window:{addEventListener(){}}, location:{pathname, hash, search:""},
    MutationObserver:class {observe(){}}, setTimeout(){}, clearTimeout(){}};
  vm.runInNewContext(bridge, sandbox);
  assert.equal(document.querySelectorAll("[data-email-only-registration]").length, 1);
  assert.equal(document.querySelector("main button").getAttribute("aria-disabled"), "true");
  assert.equal(document.querySelector("main a").getAttribute("aria-disabled"), "true");
  assert.equal(document.querySelector("footer a").getAttribute("aria-disabled"), null);
  assert.equal(document.querySelector("input[type=email]").getAttribute("disabled"), null);
  vm.runInNewContext(bridge, sandbox);
  assert.equal(document.querySelectorAll("[data-email-only-registration]").length, 1);
}
const {document} = parseHTML('<html lang="nl"><main><form><button>Continue with Google</button></form></main></html>');
vm.runInNewContext(bridge, {document, window:{addEventListener(){}}, location:{pathname:"/", hash:"", search:""},
  MutationObserver:class {observe(){}}, setTimeout(){}, clearTimeout(){}});
assert.equal(document.querySelector("[data-email-only-registration]"), null);
assert.equal(document.querySelector("button").getAttribute("aria-disabled"), null);
console.log("PASS: six native registration routes, email fields kept enabled, deferred social registration only, footer social links preserved, duplicate guards and home-route isolation.");
