"use strict";
const { parseHTML } = require("../node_modules/linkedom");
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
(async () => {
  const { document } = parseHTML('<html><head></head><body><aside id="old-banner-error"><span data-banner-studio-error-text>Old network error</span></aside><p id="other-error" role="alert">Other important message</p></body></html>');
  const script = document.createElement("script");
  script.src = "https://www.szakmester.hu/js/banner-studio-live.js";
  Object.defineProperty(document, "currentScript", { value: script });
  const handlers = new Map(), intervals = [], warnings = [];
  const location = { href: "https://www.szakmester.hu/", pathname: "/", hash: "" };
  const window = {
    location,
    addEventListener(name, fn) { handlers.set(name, fn); },
    setInterval(fn, ms) { intervals.push({ fn, ms }); },
    setTimeout() {},
  };
  let request = 0;
  vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/banner-studio-live.js", "utf8"), {
    window, document, URL, console: { warn: (...args) => warnings.push(args) },
    MutationObserver: class { observe() {} },
    fetch: async () => {
      request++;
      if (request === 1) throw new TypeError("Network Error");
      if (request === 2) return { ok: false, status: 503 };
      if (request === 3) return { ok: true, json: async () => ({ invalid: true }) };
      return { ok: true, json: async () => [] };
    },
  });
  const settle = () => new Promise(resolve => setImmediate(resolve));
  await settle();
  assert(!document.querySelector("#old-banner-error"), "Old banner popup removed");
  assert(document.querySelector("#other-error"), "Unrelated site messages preserved");
  assert.equal(warnings.length, 1, "Network error remains diagnosable");
  handlers.get("focus")();
  await settle();
  const retry = intervals.find(item => item.ms === 30000);
  assert(retry, "Automatic retry retained");
  retry.fn();
  await settle();
  retry.fn();
  await settle();
  assert.equal(request, 4, "Network failure, HTTP failure, invalid JSON structure and recovery exercised");
  assert.equal(warnings.length, 3);
  assert.equal(document.querySelectorAll("[data-banner-studio-error-text]").length, 0, "No error popup created");
  assert.equal(document.querySelectorAll("[role=status]").length, 0, "No replacement status popup");
  console.log("PASS: Network Error, HTTP 503 and invalid advertisement response create no popup; old banner error removed, other messages preserved, focus/timer retry and recovery retained.");
})().catch(error => { console.error(error); process.exitCode = 1; });
