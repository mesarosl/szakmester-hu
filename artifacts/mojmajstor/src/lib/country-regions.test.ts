import assert from "node:assert/strict";
import { getCountryRegions } from "./country-regions";

const expectedCounts = { si: 12, hr: 21, rs: 5, ba: 10, me: 4, mk: 8 } as const;
const locales = ["si", "hr", "ba", "me", "mk", "rs-lat", "rs-cyr"] as const;

for (const locale of locales) {
  for (const [country, expectedCount] of Object.entries(expectedCounts) as Array<[keyof typeof expectedCounts, number]>) {
    const regions = getCountryRegions(country, locale);
    assert.equal(regions.length, expectedCount, `${locale} retains the fixed ${country} region set`);
    assert.equal(new Set(regions.map(({ value }) => value)).size, expectedCount, `${country} has stable unique region IDs`);
    assert.ok(regions.every(({ label }) => label.trim().length > 0), `${locale} region names are localized`);
  }
}

assert.ok(
  getCountryRegions("rs", "rs-cyr").every(({ label }) => !/[A-Za-z]/.test(label)),
  "Serbian Cyrillic public region filters have native-script labels",
);