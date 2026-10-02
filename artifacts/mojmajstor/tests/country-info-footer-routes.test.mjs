import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../src/pages/CountryPage.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../src/components/layout/CountryPortalFooter.tsx", import.meta.url), "utf8");
const infoContent = readFileSync(new URL("../src/lib/country-info-content.ts", import.meta.url), "utf8");

test("country footer links its distinct localized pricing and community-guidance pages", () => {
  assert.match(page, /pricing:pageHref\("pricing"\)/);
  assert.match(page, /rules:pageHref\("rules"\)/);
  assert.match(page, /pricing:pricingPageTitle/);
  assert.match(page, /rules:communityRulesTitle\(locale\)/);
  assert.match(footer, /"pricing" \| "rules"/);
  assert.match(footer, /"advertising",\s*"pricing",\s*"terms",\s*"rules"/);
  assert.match(footer, /href=\{informationLinks\[key\]\}/);
});

test("pricing stays a dedicated informational page while community rules reuse localized draft guidance", () => {
  assert.match(page, /routeSection==="pricing" && <CountryPricingPage/);
  assert.match(page, /routeSection === "rules" && sourcePolicyPage/);
  assert.match(page, /sections: sourcePolicyPage\.sections\.slice\(1, 2\)/);
  assert.match(page, /policyPage \&\& policyKey \&\& <CountryEditorialPage/);
  assert.match(page, /page\.sections\.map/);

  for (const title of ["Pravila skupnosti", "Pravila zajednice", "Правила заједнице", "Правила на заедницата"]) {
    assert.ok(infoContent.includes("terms: page("), "country translations retain the source use-guidance page");
    assert.ok(page.includes(title), `localized community-guidance title exists: ${title}`);
  }
});

test("Serbian Cyrillic routes retain script-aware native links and all legal bodies render their sections", () => {
  assert.match(page, /informationLinks=\{informationLinks\}/);
  assert.match(page, /withLocaleScript\(href,locale\)/);
  assert.match(page, /withLocaleScript\(`\$\{base\}\/\$\{sectionPaths\[code\]\[target\]\}`,locale\)/);
  assert.match(page, /page\.sections\.map\(\(section,index\)/);
  assert.match(page, /section\.paragraphs\.map\(\(paragraph,paragraphIndex\)/);
  assert.doesNotMatch(footer, /href=""|href=\{""\}/);
});