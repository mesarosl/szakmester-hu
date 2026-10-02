import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../src/pages/CountryPage.tsx", import.meta.url), "utf8");
const homeBrowser = readFileSync(new URL("../src/pages/CountryHomeCategoryBrowser.tsx", import.meta.url), "utf8");
const detailBrowser = readFileSync(new URL("../src/pages/CountryPage.tsx", import.meta.url), "utf8");

test("every MojMajstor locale renders stored parent and child summaries in category links", () => {
  assert.match(page, /resolveCategoryCopy\(locale,"parent",row\.id\)/);
  assert.match(page, /parentCopy\?\.shortDescription&&<span className="category-item-description">\{parentCopy\.shortDescription\}<\/span>/);
  assert.match(page, /resolveCategoryCopy\(locale,"child",child\.id\)/);
  assert.match(page, /childCopy\?\.shortDescription&&<span className="subcategory-description">\{childCopy\.shortDescription\}<\/span>/);
  assert.match(page, /<Link key=\{child\.id\} href=\{withLocaleScript\(childHref\(base,chosenCategory,child,locale\),locale\)\} className="subcategory-row"><span className="subcategory-copy">/);
  assert.match(page, /shortDescription:resolveCategoryCopy\(locale,"parent",category\.id\)\?\.shortDescription/);
  assert.match(page, /shortDescription:resolveCategoryCopy\(locale,"child",child\.id\)\?\.shortDescription/);
  assert.match(homeBrowser, /className="country-home-category-card__description">\{shortDescription\}/);
  assert.match(homeBrowser, /className="country-home-category-card__child-description">\{child\.shortDescription\}/);
  assert.match(homeBrowser, /shortDescription\?\.toLowerCase\(\)\.includes\(needle\)/);
  assert.match(detailBrowser, /detailCopy\?\.description&&<div className="category-editorial-copy">/);

  const localeFiles = ["si", "hr", "ba", "rsLat", "rsCyr", "me", "mk"];
  for (const file of localeFiles) {
    const catalogue = JSON.parse(readFileSync(new URL(`../src/lib/category-localizations/${file}.json`, import.meta.url), "utf8"));
    assert.equal(Object.keys(catalogue.parents).length, 142, `${file} parent catalogue`);
    assert.equal(Object.keys(catalogue.children).length, 103, `${file} child catalogue`);
    for (const [kind, records] of Object.entries(catalogue)) {
      for (const [id, record] of Object.entries(records)) {
        assert.ok(record.shortDescription?.trim(), `${file} ${kind} ${id} summary`);
        assert.ok(record.description?.trim(), `${file} ${kind} ${id} full localized body`);
      }
    }
  }

  assert.match(JSON.parse(readFileSync(new URL("../src/lib/category-localizations/hr.json", import.meta.url), "utf8")).parents["1"].description, /elektr/i,
    "Croatian parent body contains category-specific electrical-work guidance");
  assert.match(JSON.parse(readFileSync(new URL("../src/lib/category-localizations/me.json", import.meta.url), "utf8")).children["1"].description, /aluminijum/i,
    "Montenegrin child body contains category-specific window-installation guidance");
  const cyrillic = JSON.parse(readFileSync(new URL("../src/lib/category-localizations/rsCyr.json", import.meta.url), "utf8"));
  assert.match(cyrillic.parents["1"].shortDescription, /[\u0400-\u04FF]/, "Serbian Cyrillic copy remains selected as its own locale");
});