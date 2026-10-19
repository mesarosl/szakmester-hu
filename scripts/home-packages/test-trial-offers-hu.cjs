"use strict";
const { parseHTML } = require("../node_modules/linkedom");
const vm = require("node:vm"), fs = require("node:fs"), assert = require("node:assert/strict");
const dir = "artifacts/szakmester/public/js/";
const plans = JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/pricing-default.json")).plans;
(async () => {
  const { document, window } = parseHTML('<html lang="hu"><head></head><body><section aria-label="Szakmester csomagok"><header><h2>Szakmester csomagok</h2></header><div class="grid">' +
    plans.map(p => `<article><h3>${p.name}</h3><p>${p.description}</p><ul><li>${p.features[0]}</li></ul></article>`).join("") +
    '</div><section aria-labelledby="lucky-heading"><h3 id="lucky-heading">Szerencsés csomag</h3><p>Korábbi ajánlat</p><ul><li>Ajándék további 2, 3, 4 vagy 6 hónap</li></ul></section></section></body></html>');
  const originalArticles = [...document.querySelectorAll("article")];
  const originalTextNodes = originalArticles.map(card => card.querySelector("h3").firstChild);
  const callbacks = [], timers = [];
  const location = { hostname: "www.szakmester.hu", pathname: "/arjegyzek", hash: "", href: "https://www.szakmester.hu/arjegyzek" };
  const script = document.createElement("script");
  Object.defineProperty(document, "currentScript", { get: () => script });
  const context = vm.createContext({
    window, document, location, URL, Event: window.Event, console,
    setTimeout: fn => { timers.push(fn); return timers.length; },
    clearTimeout: () => {},
    MutationObserver: class { constructor(fn) { callbacks.push(fn); } observe() {} },
    fetch: async () => ({ ok: true, json: async () => ({ plans }) }),
  });
  function drain() {
    let safety = 0;
    while (timers.length) {
      assert(++safety < 100, "No self-scheduling render loop");
      timers.shift()();
    }
  }
  for (const filename of ["package-modern.js", "package-panels.js", "hu-approved-package-prices.js"]) {
    script.src = "https://www.szakmester.hu/js/" + filename;
    vm.runInContext(fs.readFileSync(dir + filename, "utf8"), context);
    drain();
  }
  await new Promise(resolve => setImmediate(resolve));
  drain();
  callbacks.forEach(fn => fn());
  drain();
  const root = document.querySelector("section[aria-label]");
  const trial = root.querySelector("[data-package-hu-trial]");
  assert(trial, "Live legacy markup gains the trial information card");
  assert.equal(root.querySelectorAll("[data-package-hu-trial]").length, 1);
  const paid = originalArticles;
  paid.forEach((card, i) => {
    assert(card.isConnected, "Original React article remains connected");
    assert.equal(card.querySelector("h3").firstChild, originalTextNodes[i], "Original React text-node identity retained");
    assert(card.textContent.includes(plans[i].features[0]), "Managed feature retained");
    assert(card.textContent.includes(plans[i].price), "Published fee present");
  });
  assert(paid[1].textContent.includes("3"), "Profi approved advertisement entitlement shown");
  assert(paid[2].textContent.includes("15"), "Maximalista approved advertisement entitlement shown");
  for (const text of ["600", "6 hónap", "jóváhagyás", "Minimalista", "Maximalista", "automatikus"]) {
    assert(trial.textContent.includes(text), "Trial includes: " + text);
  }
  const obsolete = root.querySelector("section[aria-labelledby='lucky-heading']");
  assert(obsolete.hidden && obsolete.getAttribute("aria-hidden") === "true", "Obsolete fifth card is not visible or announced");
  const visibleCards = [...root.querySelectorAll("[data-package-card]")].filter(card => !card.hidden && !card.closest("[data-hu-lucky-secondary]"));
  assert.equal(visibleCards.length, 4, "Exactly four displayed cards, not five");
  assert(!root.querySelector("[data-package-hu-trial]").classList.contains("bg-orange-50"), "No Tailwind background overriding the approved navy card");
  visibleCards.forEach(card => assert.equal(card.style.getPropertyValue("border-radius"), "0", "Approved square card corners"));
  paid.forEach((card, index) => {
    const published = card.querySelector("[data-hu-package-content]");
    assert(published, "Legacy card receives current published details");
    for (const feature of plans[index].features) assert(published.textContent.includes(feature), "Full approved feature retained");
    assert(published.textContent.includes("webshopos értékesítési"), "Webshop is included for every purchased package, not only Maximalista");
    assert(published.textContent.includes("50, 100 vagy 200"), "Owner-set product quotas explained");
    assert(published.textContent.includes("bérelhető gépek"), "Separate rental quota explained");
  });
  assert(!require("node:fs").readFileSync("artifacts/szakmester/public/css/package-modern.css", "utf8").includes("li:nth-child(n+5)"), "No arbitrary four-feature cap");
  const buttons = root.querySelectorAll("[data-package-toggle]");
  assert.equal(buttons.length, 4, "Exactly three paid-plan detail buttons plus one trial detail button");
  function click(node) { node.dispatchEvent(new window.Event("click", { bubbles: true })); }
  click(trial.querySelector("[data-package-toggle]"));
  const modal = document.querySelector("[data-package-panel]");
  assert(!modal.hidden && modal.hasAttribute("open"), "Trial popup opens");
  assert(modal.textContent.includes("Maximalista"), "Trial popup includes decision information");
  assert(modal.textContent.includes("automatikus"), "Trial popup includes no automatic paid renewal");
  const closeButton = modal.querySelector("button");
  assert(closeButton, "Popup has a close control");
  click(closeButton);
  assert(modal.hidden, "Popup closes");
  click(paid[1].querySelector("[data-package-toggle]"));
  assert(modal.textContent.includes(plans[1].price), "Profi popup includes its fee");
  assert(modal.textContent.includes(plans[1].features[0]), "Profi popup includes managed features");
  assert(modal.textContent.includes(plans[1].features.at(-1)), "Profi popup includes the last approved detail");
  assert(!modal.querySelector("[data-hu-replaced-package-content]"), "No obsolete copied text in popup");
  callbacks.forEach(fn => fn());
  drain();
  assert.equal(root.querySelectorAll("[data-package-hu-trial]").length, 1, "Repeated scans do not duplicate trial");
  assert.equal(root.querySelectorAll("[data-package-toggle]").length, 4, "Repeated scans do not duplicate actions");
  console.log("PASS: exactly four visible cards, no fifth bonus card, full approved live descriptions/features in legacy cards and modal, prices, trial terms, original React-node identity, popup open/close and idempotent rescans.");
})().catch(error => { console.error(error); process.exitCode = 1; });
