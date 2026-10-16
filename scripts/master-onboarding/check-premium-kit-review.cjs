"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { parseHTML } = require("../node_modules/linkedom");
const root = "artifacts/mockup-sandbox/public/reviews/master-premium-kit/";
const { document, window } = parseHTML(fs.readFileSync(root + "index.html", "utf8"));
const $ = id => document.getElementById(id);
window.location = new URL("https://www.szakmester.hu/latvanytervek/mester-premium-csomag-20261016/index.html");
window.matchMedia = () => ({ matches: false, addEventListener() {} });
let cleared = 0, pendingTimer = 0;
window.setInterval = () => ++pendingTimer;
window.clearInterval = () => { cleared++; };
window.HTMLElement.prototype.focus = () => {};
// linkedom has no select.value setter or image layout/decoding.
Object.defineProperty($("profileSelect"), "value", { writable: true, value: "0" });
Object.defineProperty(window.HTMLImageElement.prototype, "naturalWidth", { get: () => 360 });
let resets = 0;
$("smModalMsgForm").reset = () => { resets++; };
$("smModalMsgForm").reportValidity = () => true;
const png = "data:image/png;base64," + fs.readFileSync(root + "images/preview-qr-1.png").toString("base64");
const sizes = { smBcardRenderNode: [321, 208], smCalPageNode: [794, 1123], smStickerNode: [250, 440] };
for (const [id, [width, height]] of Object.entries(sizes)) {
  Object.defineProperty($(id), "offsetWidth", { get: () => width });
  Object.defineProperty($(id), "offsetHeight", { get: () => height });
}
window.html2canvas = async node => {
  const [width, height] = sizes[node.id];
  return { width: width * 3, height: height * 3, toDataURL: () => png };
};
const context = vm.createContext({
  window, document, console, URL, URLSearchParams, TextEncoder, TextDecoder,
  atob, btoa, Uint8Array, ArrayBuffer, setTimeout, clearTimeout, navigator: { userAgent: "Node preview validation" },
  fetch() { throw Error("Preview must not send account data."); }
});
vm.runInContext(fs.readFileSync(root + "kit-core.js", "utf8"), context);
window.MasterKitCore = context.MasterKitCore;
const core = context.MasterKitCore;
assert.equal(core.month(2026, 0).offset, 3);
assert.equal(core.month(2028, 1).days, 29);
assert.equal(core.month(2027, 1).days, 28);
assert.throws(() => core.month(2201, 0));
assert.throws(() => core.normalize({ draft: { listings: [] } }));
for (const [width, height] of [[250, 440], [440, 250], [330, 330]]) {
  const size = core.fit(width, height, 190, 277);
  assert(size.width <= 190.0001 && size.height <= 277.0001);
  assert(Math.abs(size.width / size.height - width / height) < 0.00001);
}
const url = core.previewUrl(window.location.href, 2);
assert(url.startsWith("https://www.szakmester.hu/latvanytervek/"));
assert(url.includes("master=3"));
// Load the exact browser-shipped jsPDF library, not a mocked PDF constructor.
vm.runInContext(fs.readFileSync(root + "vendor/jspdf.umd.min.js", "utf8"), context);
const RealPdf = context.jspdf.jsPDF;
const pdfs = [];
window.jspdf = {
  jsPDF: function (...args) {
    const pdf = new RealPdf(...args);
    pdf.save = filename => pdfs.push({ filename, bytes: pdf.output(), width: pdf.internal.pageSize.getWidth(), height: pdf.internal.pageSize.getHeight() });
    return pdf;
  }
};
vm.runInContext(fs.readFileSync(root + "preview.js", "utf8"), context);
const api = window.MasterPremiumPreview;
assert.equal($("smMasterModal").hidden, false);
assert.equal($("smMasterModal").getAttribute("aria-hidden"), "false");
assert.equal($("smModalHoursList").children.length, 7);
assert.equal($("smAnnualGrid").children.length, 12);
const year = $("yearSelect");
year.value = "2028"; api.renderCalendar();
assert.equal($("smAnnualGrid").children[1].querySelectorAll(".sm-day-cell").length, 29);
year.value = "2201"; assert.equal(api.renderCalendar(), false);
year.value = "2026"; api.renderCalendar();
$("smModalFavBtn").click();
assert($("favoriteStatus").textContent.includes("Szerverre nem mentettünk"));
$("smModalMsgForm").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
assert($("messageStatus").textContent.includes("üzenetet nem küldtünk"));
const previousResets = resets;
api.render(1);
assert(resets > previousResets);
assert($("smModalDisplayName").textContent.includes("Tóth Nóra"));
assert.equal($("smMasterModal").style.getPropertyValue("--master-primary"), "#3C8DAD");
assert.equal($("smModalMainSlide").hidden, true);
assert.equal($("messageStatus").textContent, "");
api.close(); assert(cleared > 0);
assert.equal($("smMasterModal").getAttribute("aria-hidden"), "true");
api.open(); assert.equal($("smMasterModal").hidden, false);
api.render(2);
assert.equal($("smModalMainSlide").hidden, false);
assert($("smStQr").querySelector("img").getAttribute("src").endsWith("preview-qr-3.png"));
for (const shape of ["portrait", "landscape", "circle"]) {
  api.setShape(shape); assert($("smStickerNode").classList.contains(shape));
  for (const side of ["pull", "push"]) {
    api.setSide(side); assert($("smStickerNode").classList.contains("side-" + side));
    assert.equal($("smStActionText").textContent.includes("TOLNI"), side === "push");
  }
}
(async () => {
  await api.exportPdf("card");
  await api.exportPdf("calendar");
  await api.exportPdf("sticker");
  assert.equal(pdfs.length, 3, $("previewStatus").textContent);
  assert(Math.abs(pdfs[0].width - 85) < 0.01);
  assert(Math.abs(pdfs[0].height - 55) < 0.01);
  assert(Math.abs(pdfs[1].width - 210) < 0.01);
  assert(Math.abs(pdfs[1].height - 297) < 0.01);
  for (const pdf of pdfs) {
    assert(pdf.bytes.startsWith("%PDF-"));
    assert(pdf.bytes.includes("/Subtype /Image"));
    assert(pdf.bytes.includes("/MediaBox"));
    assert(pdf.filename.includes("minta-3"));
  }
  assert.equal($("smStickerPrintBtn").disabled, false);
  console.log("PASS: 3 profiles; 7 days; 12 aligned months/leap year; 3 shapes x 2 sides; scoped colors; no-send form; local favorite; lifecycle; valid QR targets; real jsPDF outputs 85x55mm/A4 with embedded image.");
})().catch(error => { console.error(error); process.exitCode = 1; });
