"use strict";
// Cheap DOM and barcode checks for the isolated review, not production accounts.
const fs = require("node:fs/promises");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { parseHTML } = require("../node_modules/linkedom");
const sharp = require("../node_modules/sharp");
const QRCode = require("../node_modules/qrcode");

async function main() {
  const root = "generated-artifacts/master-account-preview-v2/print";
  const html = await fs.readFile(`${root}/latvanyterv.html`, "utf8");
  const { document, window } = parseHTML(html);
  Object.defineProperty(window.HTMLSelectElement.prototype, "value", {
    configurable: true,
    get() {
      const option = this.querySelector("option[selected]") || this.querySelector("option");
      return option?.getAttribute("value") ?? option?.textContent ?? "";
    },
    set(value) {
      for (const option of this.querySelectorAll("option")) {
        const match = (option.getAttribute("value") ?? option.textContent) === String(value);
        option.toggleAttribute("selected", match);
      }
    },
  });
  window.print = () => {};
  for (const script of document.querySelectorAll("script:not([src])")) {
    new vm.Script(script.textContent);
    vm.runInNewContext(script.textContent, {
      window, document, URL, console,
      location: new URL("https://www.szakmester.hu/latvanytervek/mester-fiok-zene-20261015/print/latvanyterv.html#doors"),
    });
  }
  const faces = () => [...document.querySelectorAll(".new-door-face svg.door-object")];
  assert.equal(faces().length, 6);
  assert.equal(window.doorQrData.size, 49);
  assert.equal(window.doorQrData.errorCorrection, "H");
  const weekdayNames = ["HÉTFŐ", "KEDD", "SZERDA", "CSÜTÖRTÖK", "PÉNTEK", "SZOMBAT", "VASÁRNAP"];
  const language = document.getElementById("doorLanguagePair");
  for (const [code, push, pull, closed] of [
    ["hu-en", "PUSH", "PULL", "CLOSED"],
    ["hu-de", "DRÜCKEN", "ZIEHEN", "GESCHLOSSEN"],
  ]) {
    language.value = code;
    language.dispatchEvent(new window.Event("change"));
    for (const face of faces()) {
      const kind = face.id.endsWith("-push") ? "push" : "pull";
      assert(face.querySelector("title").textContent.includes(kind === "push" ? push : pull));
      assert(face.textContent.includes(kind === "push" ? "TOLNI" : "HÚZNI"));
      assert(face.textContent.includes(closed));
      assert(face.textContent.includes("Dolgozzunk együtt"));
      assert([...face.querySelectorAll("text")].some(node => node.textContent.includes("fűtésszerelő")));
      for (const name of weekdayNames) assert(face.textContent.includes(name));
      const silhouette = [...face.children].find(node => ["path", "circle"].includes(node.localName));
      assert.equal(silhouette.getAttribute("fill"), "#fff");
      const qr = face.querySelector(".door-qr-szakmester");
      assert.equal(qr.getAttribute("viewBox"), "0 0 57 57");
      assert.equal(qr.querySelector("path").getAttribute("transform"), "translate(4 4)");
      assert(qr.querySelector("image").getAttribute("href").startsWith("data:image/png"));
    }
  }
  // Check that the brand backing does not touch finder, timing or alignment modules.
  const matrix = QRCode.create("https://www.szakmester.hu/latvanytervek/mester-megjelenes-20261015/adatlap.html", {
    errorCorrectionLevel: "H", version: 8,
  }).modules;
  for (let y = 16; y < 21; y++) {
    for (let x = 16; x < 33; x++) assert.equal(Boolean(matrix.isReserved(y, x)), false);
  }
  // Rasterize the actual composed QR, including its embedded wordmark.
  for (const [shape, mm] of [["angular", 45], ["arch", 45], ["circle", 450 / 1960 * 180]]) {
    const qr = document.getElementById(`door-${shape}-push`).querySelector(".door-qr-szakmester").cloneNode(true);
    const pixels = Math.round(mm / 25.4 * 300);
    qr.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    qr.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    qr.setAttribute("width", String(pixels));
    qr.setAttribute("height", String(pixels));
    qr.removeAttribute("x");
    qr.removeAttribute("y");
    await sharp(Buffer.from(qr.outerHTML)).png().toFile(`${root}/qr-check-${shape}.png`);
  }
  const days = weekdayNames.map((name, index) => ({
    name, start: index === 2 ? "" : "09:15", end: "16:45", closed: index === 6,
  }));
  assert(window.applyDoorListingPreview({ displayName: "Saját <üzlet> & partner", days, logoUrl: null }));
  for (const face of faces()) {
    assert(face.querySelector("title").textContent.includes("Saját <üzlet> & partner"));
    assert(face.textContent.includes("NINCS MEGADVA"));
    assert(!face.querySelector("üzlet"));
    assert.equal([...face.querySelectorAll("text")].filter(node => node.textContent.includes("ZÁRVA /")).length, 1);
  }
  assert(window.applyDoorListingPreview({
    displayName: "HosszúEgybeírtVállalkozásnév".repeat(5), days, logoUrl: "https://www.szakmester.hu/minta-logo.png",
  }));
  for (const face of faces()) {
    assert([...face.querySelectorAll("image")].some(node => node.getAttribute("href") === "https://www.szakmester.hu/minta-logo.png"));
  }
  assert.equal(window.applyDoorListingPreview({ displayName: "Bad", days, logoUrl: "javascript:alert(1)" }), false);
  assert.equal(window.applyDoorListingPreview({ displayName: "Bad", days: [], logoUrl: null }), false);
  assert.equal(document.querySelectorAll(".old-door-templates .door-card").length, 3);
  assert.equal(document.querySelectorAll(".card-wrap").length, 3);
  assert.equal(document.querySelectorAll(".layout-choice").length, 10);
  assert.equal(document.querySelectorAll(".premium-card-art").length, 2);
  assert.equal(document.getElementById("cards").dataset.printFamily, "new");
  const posters = [...document.querySelectorAll(".annual-calendar")];
  assert.equal(posters.length, 2);
  assert.equal(document.querySelectorAll(".annual-choice.selected").length, 1);
  const yearSelect = document.getElementById("yearSelect");
  for (const year of [2026, 2027, 2028]) {
    yearSelect.value = String(year);
    yearSelect.dispatchEvent(new window.Event("change"));
    for (const poster of posters) {
      assert.equal(poster.querySelectorAll(".annual-month").length, 12);
      assert.equal(poster.querySelectorAll(".annual-day:not(.empty)").length, year === 2028 ? 366 : 365);
      const february = poster.querySelectorAll(".annual-month")[1];
      assert.equal(february.querySelectorAll(".annual-day:not(.empty)").length, year === 2028 ? 29 : 28);
      assert.equal(poster.querySelectorAll(".annual-day.holiday").length, 11);
      assert.equal(poster.querySelector(".annual-business-name").textContent, "HosszúEgybeírtVállalkozásnév".repeat(5));
      assert.equal(poster.querySelector(".annual-business-logo img").getAttribute("src"), "https://www.szakmester.hu/minta-logo.png");
    }
  }
  const email = document.getElementById("emailInput");
  email.value = "nevjegy@example.test";
  email.dispatchEvent(new window.Event("input"));
  assert(document.getElementById("premium-card-back").textContent.includes(email.value));
  const tabs = [...document.querySelectorAll(".tab")];
  tabs.find(tab => tab.dataset.tab === "cards").dispatchEvent(new window.Event("click"));
  window.dispatchEvent(new window.Event("beforeprint"));
  assert.equal(document.querySelectorAll(".premium-card-face.print-end").length, 1);
  tabs.find(tab => tab.dataset.tab === "calendar").dispatchEvent(new window.Event("click"));
  document.getElementById("sizeSelect").value = "A5";
  document.getElementById("sizeSelect").dispatchEvent(new window.Event("change"));
  window.dispatchEvent(new window.Event("beforeprint"));
  assert([...document.querySelectorAll("style")].some(node => node.textContent.includes("@page{size:A5 portrait")));
  document.querySelectorAll(".annual-choice-head button")[1].dispatchEvent(new window.Event("click"));
  assert.equal(document.querySelector(".annual-choice.selected").dataset.style, "fieldbook");
  tabs.find(tab => tab.dataset.tab === "doors").dispatchEvent(new window.Event("click"));
  document.getElementById("sizeSelect").value = "A5";
  window.dispatchEvent(new window.Event("beforeprint"));
  assert([...document.querySelectorAll("style")].some(node => node.textContent === "@page{size:A4 portrait;margin:6mm}"));
  assert.equal(document.querySelectorAll(".new-door-face.print-end").length, 1);
  assert(document.querySelector(".new-door-face.print-end").id.endsWith("-pull-face"));
  document.querySelector(".old-door-templates .door-card").dispatchEvent(new window.Event("click", { bubbles: true }));
  assert.equal(document.getElementById("doors").dataset.printFamily, "legacy");
  document.querySelectorAll(".new-door-meta button")[1].dispatchEvent(new window.Event("click", { bubbles: true }));
  assert.equal(document.getElementById("doors").dataset.printFamily, "new");
  assert.equal(document.querySelectorAll(".new-door-card.is-print-selected .new-door-face").length, 4);
  console.log("PASS: temporary door pairs preserved; two-sided card, editable contacts, two complete annual calendars, leap years/holidays, logo hydration, A4/A5 print selection and all legacy materials");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
