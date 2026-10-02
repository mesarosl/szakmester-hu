import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(readFileSync(new URL("../src/data/category-catalog.nl.json", import.meta.url), "utf8"));
const homeBrowser = readFileSync(new URL("../src/components/HomeCategoryMapBrowser.tsx", import.meta.url), "utf8");
const journeys = readFileSync(new URL("../src/pages/CategoryJourneys.tsx", import.meta.url), "utf8");
const journeysCss = readFileSync(new URL("../src/pages/CategoryJourneys.css", import.meta.url), "utf8");

test("the homepage map catalogue shows localized parent and expandable child summaries", () => {
  assert.match(homeBrowser, /className="home-category-map-browser__description">\{parent\.shortDescription\}/);
  assert.match(homeBrowser, /className="home-category-map-browser__child-description">\{child\.shortDescription\}/);
  assert.match(homeBrowser, /normalizeSearch\(`\$\{parent\.name\} \$\{parent\.shortDescription\}/);
  assert.match(homeBrowser, /child\.shortDescription/);

  for (const parent of catalog.parents) {
    assert.ok(parent.shortDescription?.trim(), `parent ${parent.id} localized summary`);
    assert.ok(parent.description?.trim(), `parent ${parent.id} full localized body`);
    assert.ok(parent.description.length > parent.shortDescription.length, `parent ${parent.id} has long-form editorial copy`);
  }
  for (const child of catalog.children) {
    assert.ok(child.shortDescription?.trim(), `child ${child.id} localized summary`);
    assert.ok(child.description?.trim(), `child ${child.id} full localized body`);
    assert.ok(child.description.length > child.shortDescription.length, `child ${child.id} has long-form editorial copy`);
  }

  assert.match(catalog.parents.find((parent) => String(parent.id) === "10").description, /maatwerkmeubels|inbouwkasten/i,
    "the Dutch parent describes the carpenter's real work");
  assert.match(catalog.children.find((child) => String(child.parentId) === "10").description, /ruimte|standaardmeubels/i,
    "the Dutch child body describes custom furniture work");
});

test("the category index and both parent and child detail routes keep full bodies visible", () => {
  assert.match(journeys, /<span>\{parent\.shortDescription\}<\/span>/);
  assert.match(journeys, /<small>\{item\.shortDescription\}<\/small>/);
  assert.match(journeys, /<div className="category-journey__prose">\{child\?\.description \|\| parent\.description/);
  assert.match(journeys, /<div className="category-journey__prose">\{parent\.description\}<\/div>/);
  assert.match(journeysCss, /\.category-journey__prose[^}]*white-space: pre-line/);
});