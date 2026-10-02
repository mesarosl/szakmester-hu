import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("a footer minden megbeszélt tájékoztatóra és a munkakeresőkre is hivatkozik", () => {
  const footer = read("src/components/layout/Footer.tsx");
  const router = read("src/PausedPublicRouter.tsx");
  for (const route of ["/rolunk", "/aszf", "/adatvedelem", "/cookie-kezeles", "/arjegyzek", "/impresszum", "/szabalyzat", "/munkat-keresok", "/hirdetes-feladasa"]) {
    assert.ok(footer.includes(route), `Hiányzik a láblécből: ${route}`);
    assert.ok(router.includes(route), `Hiányzik a szüneteltetett routerből: ${route}`);
  }
  assert.match(router, /HirdetesFeladasa paused/);
});

test("a Rólunk oldal működési leírása és kapcsolatfelvételi része szünetben sem tűnhet el", () => {
  const about = read("src/pages/Rolunk.tsx");
  for (const heading of ["Küldetésünk", "Hogyan működik?", "Ön is szakmester?"]) {
    assert.ok(about.includes(heading));
  }
  assert.doesNotMatch(about, /!paused\s*&&/);
  assert.match(about, /href="\/kontakt"/);
  assert.match(about, /href="\/hirdetes-feladasa"/);
});

test("a kapcsolatfelvételi űrlap látható marad, de a szüneteltetés nem enged adatküldést", () => {
  const contact = read("src/pages/Kontakt.tsx");
  assert.match(contact, /<fieldset disabled=\{paused\}/);
  assert.match(contact, /if \(paused\) \{[\s\S]*?return;/);
  assert.doesNotMatch(contact, /\{paused \? \(/);
  assert.doesNotMatch(contact, /href="#"/);
  assert.ok(contact.includes("Kövess minket"));
  assert.ok(contact.includes("Központ"));
});

test("a hirdetési tájékoztató szünetben a rögzített csomagokat mutatja, nem a régi havi mintadíjakat", () => {
  const posting = read("src/pages/HirdetesFeladasa.tsx");
  assert.match(posting, /paused \? <div[^>]*><PricingOverview paused/);
  assert.match(posting, /<fieldset disabled=\{paused\}/);
  assert.match(posting, /if \(paused\) \{[\s\S]*?return;/);
});

test("az összes rögzített csomagjellemző látható, az ajánlóűrlap pedig megmarad szünetben is", () => {
  const pricing = read("src/components/home/PricingOverview.tsx");
  assert.match(pricing, /plan\.features\.map/);
  assert.match(pricing, /data\.lucky\.features\.map/);
  assert.match(pricing, /<RecommendMaster paused=\{paused\}/);
  assert.match(pricing, /<fieldset disabled=\{paused \|\| sending\}/);
  assert.doesNotMatch(pricing, /Az árak és a pontos feltételek később lesznek elérhetők/);
});