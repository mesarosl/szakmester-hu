import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../src/pages/CountryPublicPages.tsx", import.meta.url), "utf8");
const homeBrowser = readFileSync(new URL("../src/pages/FachHomeCategoryBrowser.tsx", import.meta.url), "utf8");
const homeAdapter = readFileSync(new URL("../src/pages/CountryHomeAdapter.tsx", import.meta.url), "utf8");

test("AT and DE category cards render their stored localized summaries on two lines", () => {
  assert.match(page, /getCountryCategoryLocalization\(country,\s*"parents",\s*item\.id\)/);
  assert.match(page, /localization\?\.shortDescription[\s\S]*?line-clamp-2[^>]*>\{localization\.shortDescription \?\? localization\.lead\}/);
  assert.match(homeAdapter, /shortDescription: getCountryCategoryLocalization\(country, "parents", parent\.id\)\?\.shortDescription/);
  assert.match(homeAdapter, /shortDescription: getCountryCategoryLocalization\(country, "children", child\.id\)\?\.shortDescription/);
  assert.match(homeBrowser, /className="fach-home-browse__description">\{item\.shortDescription\}/);
  assert.match(homeBrowser, /className="fach-home-browse__child-description">\{child\.shortDescription\}/);
  assert.match(page, /parentLocalization\?\.description[\s\S]*?parentLocalization\.description/);
  assert.match(page, /childLocalization\?\.description[\s\S]*?childLocalization\.description/);
  assert.match(page, /country-category-detail__layout/);

  for (const locale of ["at", "de"]) {
    const catalogue = JSON.parse(readFileSync(new URL(`../src/data/category-localizations/${locale}.json`, import.meta.url), "utf8"));
    assert.equal(Object.keys(catalogue.parents).length, 142, `${locale} parent catalogue`);
    assert.equal(Object.keys(catalogue.children).length, 103, `${locale} child catalogue`);
    for (const [kind, records] of Object.entries(catalogue)) {
      for (const [id, record] of Object.entries(records)) {
        assert.ok(record.shortDescription?.trim(), `${locale} ${kind} ${id} summary`);
        assert.ok(record.description?.trim(), `${locale} ${kind} ${id} full localized body`);
      }
    }
  }
  assert.match(catalogueForAT().parents["1"].description, /Elektro/i,
    "Austrian parent description describes electrical work instead of generic review status");
});

function catalogueForAT() {
  return JSON.parse(readFileSync(new URL("../src/data/category-localizations/at.json", import.meta.url), "utf8"));
}

test("category descriptions remain inside their existing category links", () => {
  assert.match(page, /<Link href=\{scoped\(country, `\/categories\/\$\{parentPathSlug\(item, country\)\}`\)\}[^>]*>[\s\S]*?\{item\.label\}[\s\S]*?\{localization\.shortDescription \?\? localization\.lead\}[\s\S]*?<\/Link>/);
});