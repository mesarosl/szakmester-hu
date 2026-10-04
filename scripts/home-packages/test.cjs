/* Lightweight DOM regression checks; optional DOM dependency supplied by path. */
const {parseHTML} = require(process.argv[2] || "linkedom");
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const source = fs.readFileSync(require("node:path").join(__dirname, "package-panels.js"), "utf8");
function fixture(body, lang = "hu") {
  const {window, document} = parseHTML(`<html lang="${lang}"><head></head><body>${body}</body></html>`);
  const context = {window, document, location:{pathname:"/",hash:""},
    MutationObserver:class {observe() {}}, setTimeout:fn=>fn()};
  vm.runInNewContext(source, context);
  return {window, document, click:element=>element.dispatchEvent(new window.Event("click", {bubbles:true}))};
}
const hu = fixture(`<section aria-label="Szakmester csomagok"><h2>Csomagok</h2><div class="grid">
  <article><h3>Alap</h3><p>Meglévő alapleírás</p><ul><li>Meglévő lehetőség</li></ul></article>
  <article><h3>Maximalista</h3><p>Meglévő Maximalista-leírás</p><ul><li>Másik lehetőség</li></ul><a href="/original">Meglévő művelet</a></article>
  <article><h3>Harmadik</h3><p>Harmadik leírás</p><ul><li>Harmadik lehetőség</li></ul></article>
  </div><section aria-labelledby="lucky-heading"><h3 id="lucky-heading">Szerencsés</h3><p>Meglévő ajánlat</p><ul><li>Ajánlat tartalma</li></ul></section>
  <section><h3>Ajánlás</h3><form><input></form></section></section>`);
const buttons = hu.document.querySelectorAll("[data-package-toggle]");
assert.equal(buttons.length, 4, "All four offers enhanced, recommendation form excluded");
hu.click(buttons[0]);
let panel = hu.document.querySelector("[data-package-panel]");
assert.equal(panel.hidden, false);
assert.equal(buttons[0].getAttribute("aria-expanded"), "true");
assert.ok(panel.textContent.includes("Meglévő lehetőség"));
assert.equal(panel.previousElementSibling.className, "grid", "Panel opens after the row, not inside a narrow card");
hu.click(buttons[1]);
assert.equal(buttons[0].getAttribute("aria-expanded"), "false");
assert.equal(buttons[1].getAttribute("aria-expanded"), "true");
assert.equal(hu.document.querySelectorAll("[data-package-panel]").length, 1, "One shared panel per section");
assert.ok(panel.textContent.includes("Másik lehetőség"));
assert.ok(!panel.textContent.includes("Meglévő alapleírás"), "Selected package content only");
hu.click(hu.document.querySelector('a[href="/original"]'));
assert.equal(panel.hidden, false, "Existing links keep their behavior");
hu.click(buttons[1]);
assert.equal(panel.hidden, true, "Clicking selected details again closes it");
hu.click(hu.document.querySelector("article h3"));
assert.equal(panel.hidden, false, "Card itself is clickable");
const escape = new hu.window.Event("keydown", {bubbles:true});
escape.key = "Escape"; panel.dispatchEvent(escape);
assert.equal(panel.hidden, true, "Escape closes the inline panel");
hu.click(buttons[3]);
assert.equal(panel.previousElementSibling.getAttribute("aria-labelledby"), "lucky-heading");
assert.ok(panel.textContent.includes("Ajánlat tartalma"), "Fourth offer is readable too");
hu.click(panel.querySelector("button"));
assert.equal(panel.hidden, true, "Close control works");
const de = fixture(`<section><div class="container"><h2>Wählen Sie das passende Paket!</h2><div class="grid"><div><h3>Basis</h3><p>Originalbeschreibung</p><ul><li><span class="line-through">Nicht enthalten</span></li></ul></div></div></div></section>`, "de");
assert.equal(de.document.querySelector("[data-package-toggle]").textContent, "Paketdetails");
de.click(de.document.querySelector("[data-package-toggle]"));
assert.ok(de.document.querySelector("[data-package-panel] .line-through"), "Excluded feature styling retained");
assert.ok(de.document.querySelector("[data-package-container]"), "Existing narrow container marked for full-width styling");
const empty = fixture("<main><h1>În curând</h1></main>", "ro");
assert.equal(empty.document.querySelectorAll("[data-package-panel]").length, 0, "Prelaunch page gains no new offer");
const cyr = fixture('<section><h2>Пакети за мајсторе</h2><div class="grid"><div><h3>Пакет</h3><p>Опис</p></div></div></section>', "sr-Cyrl");
assert.equal(cyr.document.querySelector("[data-package-toggle]").textContent, "Детаљи пакета");
console.log("Passed: four offers, card/button open, toggle/close/Escape, selected-only content, existing links, original features, localisation and prelaunch guard.");