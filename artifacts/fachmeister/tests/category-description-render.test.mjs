import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../src/pages/CountryPublicPages.tsx", import.meta.url), "utf8");

test("AT and DE category cards render their stored localized summaries on two lines", () => {
  assert.match(page, /getCountryCategoryLocalization\(country,\s*"parents",\s*item\.id\)/);
  assert.match(page, /localization\?\.shortDescription[\s\S]*?line-clamp-2[^>]*>\{localization\.shortDescription \?\? localization\.lead\}/);

  for (const locale of ["at", "de"]) {
    const catalogue = JSON.parse(readFileSync(new URL(`../src/data/category-localizations/${locale}.json`, import.meta.url), "utf8"));
    assert.equal(Object.keys(catalogue.parents).length, 142, `${locale} parent catalogue`);
    assert.equal(Object.keys(catalogue.children).length, 103, `${locale} child catalogue`);
    for (const [kind, records] of Object.entries(catalogue)) {
      for (const [id, record] of Object.entries(records)) {
        assert.ok(record.shortDescription?.trim(), `${locale} ${kind} ${id} summary`);
      }
    }
  }
});

test("category descriptions remain inside their existing category links", () => {
  assert.match(page, /<Link href=\{scoped\(country, `\/categories\/\$\{parentPathSlug\(item, country\)\}`\)\}[^>]*>[\s\S]*?\{item\.label\}[\s\S]*?\{localization\.shortDescription \?\? localization\.lead\}[\s\S]*?<\/Link>/);
});