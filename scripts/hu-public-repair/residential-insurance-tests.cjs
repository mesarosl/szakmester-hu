"use strict";
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const { parseHTML } = require("../node_modules/linkedom");
const source = fs.readFileSync("artifacts/szakmester/public/js/hu-insurance-residential.js", "utf8");
function fixture(host, existing, delayed) {
  const { document } = parseHTML("<html><head></head><body></body></html>");
  Object.defineProperty(document, "currentScript", { value: { src: "https://" + host + "/js/hu-insurance-residential.js" } });
  const markup = '<section><div><h2 id="insurance-heading">Védett szakember =<br><span>sikeres vállalkozás</span></h2><p>Felelősségbiztosítás nélkül minden munkánál kockázatot vállal.</p>' +
    (existing ? '<div data-hu-insurance-residential>Korábban jóváhagyott lakossági tájékoztató</div>' : "") +
    '</div><form action="/php/submit.php?type=insurance"><input name="name" value="Megőrzendő"><input name="consent" type="checkbox"></form></section>';
  if (!delayed) document.body.innerHTML = markup;
  const window = { SectionReview: { snapshot() {} }, addEventListener() {} };
  const context = { document, window, URL, location: { hostname: host, pathname: "/", hash: "" }, MutationObserver: class { observe() {} }, setTimeout() {} };
  vm.runInNewContext(source, context);
  if (delayed) document.body.innerHTML = markup;
  const form = document.querySelector("form"), beforeForm = form.outerHTML;
  const heading = document.querySelector("h2"), span = heading.querySelector("span"), firstText = heading.firstChild;
  if (host === "szakmester.hu") {
    window.SzakmesterResidentialInsurance.refresh();
    assert.equal(heading.textContent, "Lakossági és vállalkozói biztosítások");
    assert.match(heading.parentElement.querySelector("p").textContent, /Lakossági és vállalkozói biztosítások magánszemélyeknek, családoknak/);
    assert.equal(document.querySelectorAll("[data-hu-insurance-residential]").length, 1);
    if (existing) assert.match(document.querySelector("[data-hu-insurance-residential]").textContent, /Korábban jóváhagyott/);
    window.SzakmesterResidentialInsurance.refresh();
    assert.equal(document.querySelectorAll("[data-hu-insurance-residential]").length, 1);
    assert.equal(heading.querySelector("span"), span);
    assert.equal(heading.firstChild, firstText);
  } else assert.match(heading.textContent, /Védett szakember/);
  assert.equal(document.querySelector("form"), form);
  assert.equal(form.outerHTML, beforeForm, "Form fields, consent, recipient contract and entered data unchanged");
}
fixture("szakmester.hu", false, true);
fixture("szakmester.hu", true, false);
fixture("fachmeister.eu", false, false);
console.log("PASS independent initialization with existing review registry, late-mounted insurance section, explicit residential headline/introduction, existing supplement retained, no duplicates, original React nodes and form unchanged, HU-only.");
