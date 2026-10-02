import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const footer = readFileSync(new URL("../src/components/SiteFooter.tsx", import.meta.url), "utf8");
const pages = readFileSync(new URL("../src/pages/PausedPages.tsx", import.meta.url), "utf8");

test("footer routes for the existing informational and legal pages stay linked", () => {
  for (const route of ["over-ons", "tarieven", "voorwaarden", "privacy", "cookiebeleid", "impressum", "contact"]) {
    assert.ok(footer.includes(`page("${route}")`), `${route} remains linked from the footer`);
  }
  assert.doesNotMatch(footer, /href=""|href=\{""\}/);
});

test("paused Dutch legal routes retain distinct explanatory copy and explicit unpublished status", () => {
  for (const [route, title, explanation, status] of [
    ["voorwaarden", "Gebruiksvoorwaarden nog niet gepubliceerd.", "Deze pagina geeft geen juridisch advies", "Officiële gebruiksvoorwaarden zijn niet gepubliceerd."],
    ["privacy", "Privacyverklaring nog niet gepubliceerd.", "verwerkingsverantwoordelijke", "Officiële privacydetails zijn niet gepubliceerd."],
    ["cookiebeleid", "Cookiebeleid nog niet gepubliceerd.", "cookiecategorieën", "Officiële cookie-informatie is niet gepubliceerd."],
    ["impressum", "Impressumgegevens nog niet gepubliceerd.", "wettelijk vereist impressum", "Officiële impressumgegevens zijn niet gepubliceerd."],
  ]) {
    assert.ok(pages.includes(`${route}: {`), `${route} has its own route content`);
    assert.ok(pages.includes(title), `${route} retains its localized title`);
    assert.ok(pages.includes(explanation), `${route} retains an explanatory body, not just a pause label`);
    assert.ok(pages.includes(status), `${route} retains its explicit publication status`);
  }
});

test("Dutch about and pricing retain existing informational sections without unpublished amounts", () => {
  assert.match(pages, /"over-ons": \{[\s\S]*?Het platform is bedoeld om informatie over vakgebieden/);
  assert.match(pages, /tarieven: \{[\s\S]*?We noemen geen bedragen zolang die niet officieel zijn vastgesteld/);
  assert.match(pages, /geen actieve pakketten of officieel gepubliceerde bedragen/);
});