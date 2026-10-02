import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const routes = readFileSync(new URL("../src/lib/country-routes.ts", import.meta.url), "utf8");
const footer = readFileSync(new URL("../src/components/layout/Footer.tsx", import.meta.url), "utf8");
const pages = readFileSync(new URL("../src/pages/CountryPublicPages.tsx", import.meta.url), "utf8");
const info = readFileSync(new URL("../src/data/country-info-content.ts", import.meta.url), "utf8");

test("country footer keeps advertising and its distinct existing prices URL separate", () => {
  assert.match(footer, /countryPath\(country, "\/ads"\)/);
  assert.match(footer, /countryPath\(country, "\/preise"\)/);
  assert.match(routes, /if \(section === "preise"\) return `\/\$\{country\}\/preise`/);
  assert.doesNotMatch(routes, /preise:\s*"werbung"/);
  assert.match(pages, /const isPricePage = rawSection === "preise"/);
  assert.match(pages, /section === "ads" \? isPricePage \? "Preise & Werbemöglichkeiten"/);
  assert.match(pages, /<CountryEditorialPage country=\{country\} section=\{section\}/);
});

test("country information and legal routes retain complete localized sections beside pause status", () => {
  assert.match(pages, /sectionsMarkup/);
  assert.match(pages, /sections\.map\(\(block, index\)/);
  assert.match(pages, /country-legal-index/);
  assert.match(pages, /country-ads-paused/);
  assert.match(pages, /country-info-callout/);
  for (const sectionTitle of [
    "Daten im Katalog und im Browser",
    "Browser-Speicher und Steuerung",
    "Sachgerechte Nutzung und Inhalte",
    "Fragen und rechtliche Hinweise",
  ]) {
    assert.ok(info.includes(sectionTitle), `localized German copy includes ${sectionTitle}`);
  }
});

test("prices and legal footer destinations are non-empty native country routes", () => {
  assert.match(footer, /countryPath\(country, "\/legal\/terms"\)/);
  assert.match(footer, /countryPath\(country, "\/legal\/privacy"\)/);
  assert.match(footer, /countryPath\(country, "\/legal\/cookies"\)/);
  assert.match(footer, /countryPath\(country, "\/legal\/imprint"\)/);
  assert.doesNotMatch(footer, /href=""|href=\{""\}/);
});