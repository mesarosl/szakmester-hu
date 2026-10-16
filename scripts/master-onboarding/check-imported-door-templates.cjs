"use strict";
const fs = require("node:fs/promises");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { parseHTML, DOMParser } = require("../node_modules/linkedom");
const sharp = require("../node_modules/sharp");
const PDFLib = require("../../artifacts/szakmester/node_modules/pdf-lib");
const QRCode = require("../node_modules/qrcode");
const directory = "generated-artifacts/master-account-preview-v2/print";

(async () => {
  const html = await fs.readFile(`${directory}/latvanyterv.html`, "utf8");
  const { document, window } = parseHTML(html);
  const location = new URL("https://www.szakmester.hu/latvanytervek/mester-fiok-zene-20261015/print/latvanyterv.html");
  Object.defineProperty(window.HTMLSelectElement.prototype, "value", {
    configurable: true,
    get() { return (this.querySelector("option[selected]") || this.querySelector("option"))?.getAttribute("value") || ""; },
    set(value) { for (const item of this.querySelectorAll("option")) item.toggleAttribute("selected", (item.getAttribute("value") || item.textContent) === String(value)); },
  });
  const originalCreate = document.createElement.bind(document);
  document.createElement = tag => {
    const element = originalCreate(tag);
    if (tag === "dialog") {
      element.showModal = () => element.setAttribute("open", "");
      element.close = () => element.removeAttribute("open");
    }
    if (tag === "canvas") {
      element.getContext = () => ({
        fillRect() {}, drawImage(image) { element.sourceSvg = image.svg; },
      });
      element.toBlob = callback => {
        sharp(Buffer.from(element.sourceSvg)).resize(element.width, element.height).png().toBuffer()
          .then(bytes => callback(new Blob([bytes], { type: "image/png" })));
      };
    }
    return element;
  };
  class Image {
    set src(value) {
      fetch(value).then(response => response.text()).then(svg => { this.svg = svg; this.onload(); }).catch(error => this.onerror(error));
    }
  }
  window.print = () => {};
  const context = vm.createContext({
    window, document, location, console, URL, Blob, Uint8Array, DOMParser, Image, setTimeout, TextEncoder,
    XMLSerializer: class { serializeToString(svg) { return svg.outerHTML; } },
  });
  vm.runInContext(await fs.readFile(`${directory}/pdf-lib.min.js`, "utf8"), context);
  window.PDFLib = context.PDFLib;
  for (const script of document.querySelectorAll("script:not([src])")) vm.runInContext(script.textContent, context);
  vm.runInContext(await fs.readFile(`${directory}/door-qr-core.js`, "utf8"), context);
  for (const file of ["imported-master-data.js", "imported-door-colors.js", "imported-door-templates.js", "imported-door-tools.js"]) {
    vm.runInContext(await fs.readFile(`scripts/master-onboarding/${file}`, "utf8"), context);
  }
  const tools = window.SzakmesterDoorTools, templates = window.SzakmesterDoorTemplates;
  assert.equal(document.querySelectorAll("#importedDoorGallery .imported-door-thumbnail").length, 6);
  assert.equal(document.querySelectorAll("#importedDoorGallery .imported-hours-row").length, 21);
  assert(document.querySelector(".imported-door-previous .door-showcase"));
  assert.equal(document.querySelectorAll(".premium-card-art").length, 2);
  assert.equal(document.querySelectorAll(".annual-calendar").length, 2);
  assert.throws(() => tools.normalize({ name: "Bad", days: [], logoUrl: null }));
  const logo = document.querySelector(".topbar .sm-logo").src;
  const days = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"]
    .map((name, index) => ({ name, start: "09:15", end: "16:45", closed: index === 6 }));
  assert(window.applyDoorListingPreview({ displayName: "Saját <üzlet> & Társa", days, logoUrl: logo }));
  assert(document.getElementById("importedDoorGallery").textContent.includes("SAJÁT <ÜZLET> & TÁRSA"));
  assert(!document.querySelector("#importedDoorGallery üzlet"));
  const thumbnail = document.querySelector(".imported-door-thumbnail");
  thumbnail.dispatchEvent(new window.Event("click"));
  assert(document.querySelector(".imported-door-dialog[open] .imported-door-large svg"));
  assert.equal(document.querySelectorAll(".imported-door-dialog").length, 1);
  const dialogButtons = document.querySelectorAll(".imported-door-dialog button");
  [...dialogButtons].find(button => button.textContent === "Másik oldal").dispatchEvent(new window.Event("click"));
  assert(document.querySelector(".imported-door-dialog .imported-door-push"));
  [...document.querySelectorAll(".imported-door-dialog button")].find(button => button.textContent === "Bezárás").dispatchEvent(new window.Event("click"));
  assert.equal(document.querySelectorAll(".imported-door-dialog").length, 0);
  const select = document.querySelector("#importedDoorGallery select");
  select.value = "hu-de";
  select.dispatchEvent(new window.Event("change"));
  assert(document.querySelector("#importedDoorGallery .imported-door-push").textContent.includes("DRÜCKEN"));
  const masterData = {
    name: "Kovács János", profession: "Mester Épületvillamossági Szerelő", logo: "⚡",
    qrCodeText: "https://szakmester.hu",
    hours: { workingDays: "07:00 - 19:00", saturday: "08:00 - 14:00", sunday: "ZÁRVA" },
  };
  const mapped = tools.normalize(masterData);
  assert.equal(mapped.days.length, 7);
  assert.equal(mapped.days[0].start, "07:00");
  assert.equal(mapped.days[4].end, "19:00");
  assert.equal(mapped.days[5].start, "08:00");
  assert.equal(mapped.days[6].closed, true);
  assert.equal(mapped.logoUrl, null, "An emoji is not a fetched logo URL");
  assert(window.applyMasterData(masterData));
  assert(document.querySelector("#importedDoorGallery").textContent.includes("KOVÁCS JÁNOS"));
  assert(document.querySelector("#importedDoorGallery").textContent.replace(/\s/g, "").includes("MESTERÉPÜLETVILLAMOSSÁGISZERELŐ"));
  assert.throws(() => tools.normalize({ ...masterData, qrCodeText: "javascript:alert(1)" }));
  assert.throws(() => tools.normalize({ ...masterData, hours: { ...masterData.hours, saturday: "29:90 - 33:40" } }));
  const adapter = window.SzakmesterMasterData;
  const savedStatus = {
    account: { id: "test-only" }, publicationPaused: true,
    draft: { listings: [{ country: "HU", displayName: "Mentett Mester", categorySlugs: ["electric"],
      openingHours: days.map((row, day) => ({ day, from: row.start, to: row.end, closed: row.closed })) }] },
    media: [], csrfToken: "never-project-this", privateBilling: "never-project-this",
  };
  savedStatus.draft.listings[0].openingHours[2].from = "10:00";
  const savedData = adapter.fromAccountStatus(savedStatus, "HU", [{ slug: "electric", name: "Villanyszerelő" }]);
  assert.equal(savedData.profession, "Villanyszerelő");
  assert.equal(savedData.days[2].start, "10:00");
  assert.equal(savedData.hours.workingDays, null, "Unequal weekdays must not be collapsed");
  assert.equal(savedData.printable, false);
  assert.equal(savedData.qrCodeText, "");
  assert(!JSON.stringify(savedData).includes("never-project-this"));
  assert.throws(() => adapter.fromAccountStatus({ account: null }));
  const dynamicQr = tools.qrFromData(logo, mapped.qrCodeText);
  await sharp(Buffer.from(dynamicQr)).resize(684, 684).png().toFile(`${directory}/master-data-qr.png`);
  assert.notEqual(dynamicQr, tools.qrFromData(logo, "https://szakmester.hu/masik-adatlap"));
  const colors = window.SzakmesterDoorColors;
  assert.equal(colors.foreground("#ffffff"), "#000000");
  assert.equal(colors.foreground("#000000"), "#ffffff");
  assert.throws(() => colors.validate({ primary: "red; color:red", secondary: "#000000" }));
  const pixels = new Uint8Array([0, 128, 255, 255, 0, 128, 255, 255, 20, 30, 40, 255, 255, 0, 0, 0]);
  assert.equal(colors.fromPixels(pixels).primary, "#0080ff", "Transparent pixels cannot set the logo color");
  assert.throws(() => colors.fromPixels(new Uint8Array([0, 0, 0, 0])));
  assert(window.applyMasterData({ ...masterData, colors: { primary: "#0080ff", secondary: "#ffffff" } }));
  assert.equal(document.querySelector("#importedDoorGallery").style.getPropertyValue("--master-primary"), "#0080ff");
  document.querySelector(".imported-door-thumbnail").dispatchEvent(new window.Event("click"));
  assert.equal(document.querySelector(".imported-door-dialog").style.getPropertyValue("--master-secondary"), "#ffffff");
  assert.equal(document.querySelector(".imported-door-dialog .imported-sticker-surface").getAttribute("stroke"), "#0080ff");
  const colorInput = document.querySelector('#importedDoorGallery input[type="color"]');
  colorInput.value = "#e02040";
  colorInput.dispatchEvent(new window.Event("input"));
  assert.equal(document.querySelector(".imported-door-dialog").style.getPropertyValue("--master-primary"), "#e02040");
  assert.equal(document.querySelector(".imported-door-dialog .imported-action-bar").getAttribute("fill"), "#e02040");
  [...document.querySelectorAll(".imported-door-dialog button")].find(button => button.textContent === "Bezárás").dispatchEvent(new window.Event("click"));
  const qrSvg = tools.qrFromData(logo);
  for (const format of templates.formats) {
    const faces = [];
    for (const kind of ["pull", "push"]) {
      const face = templates.createFace({
        shape: format.id, kind, language: "hu-en", name: "Minta Műhely", days,
        logoUrl: null, brandLogoUrl: logo, qrSvg, mode: "demo",
      });
      assert.equal(face.querySelectorAll(".imported-hours-row").length, kind === "pull" ? 7 : 0);
      assert(!face.querySelector("foreignObject"));
      assert(face.textContent.includes("Dolgozzunk együtt"));
      assert.equal(face.querySelector(".imported-action-bar").getAttribute("fill"), kind === "pull" ? "#27ae60" : "#2980b9");
      assert.equal(face.querySelector(".imported-action-label").getAttribute("text-anchor"), "middle");
      assert(!face.querySelector('path[d="M12 24 H78 M59 5 L78 24 L59 43"]'), "No unrequested arrow may overlap the label");
      faces.push(face);
    }
    const themed = templates.createFace({
      shape: format.id, kind: "pull", language: "hu-en", name: "Színes Mester", days,
      logoUrl: null, brandLogoUrl: logo, qrSvg, mode: "demo",
      colors: { primary: "#0080ff", secondary: "#ffffff" },
    });
    const themedPdf = await tools.createPdf([themed], format);
    assert.equal((await PDFLib.PDFDocument.load(themedPdf)).getPageCount(), 1);
    assert.equal(themed.querySelector(".imported-sticker-surface").getAttribute("fill"), "#ffffff");
    const pdf = await tools.createPdf(faces, format);
    await fs.writeFile(`${directory}/feltoltott-minta-${format.id}.pdf`, pdf);
    const read = await PDFLib.PDFDocument.load(pdf);
    assert.equal(read.getPageCount(), 2);
    assert(Math.abs(read.getPage(0).getWidth() - format.widthMm / 25.4 * 72) < 0.1);
    assert(Math.abs(read.getPage(0).getHeight() - format.heightMm / 25.4 * 72) < 0.1);
    const face = faces[0].cloneNode(true);
    face.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    await sharp(Buffer.from(face.outerHTML), { density: 300 }).png().toFile(`${directory}/feltoltott-minta-${format.id}.png`);
    const actualQr = faces[0].querySelector(".imported-qr-svg").cloneNode(true);
    actualQr.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    actualQr.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    const qrPixels = Math.round((Number(actualQr.getAttribute("width")) / 10) / 25.4 * 300);
    actualQr.setAttribute("width", qrPixels);
    actualQr.setAttribute("height", qrPixels);
    actualQr.removeAttribute("x"); actualQr.removeAttribute("y");
    await sharp(Buffer.from(actualQr.outerHTML)).png().toFile(`${directory}/imported-qr-${format.id}.png`);
  }
  console.log("PASS: imported design six faces, input hydration/escaping, clickable large preview, language switch, actual two-page PDFs at exact sizes, QR raster fixtures, older cards/calendars preserved");
})().catch(error => { console.error(error); process.exitCode = 1; });
