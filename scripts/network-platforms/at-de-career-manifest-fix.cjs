"use strict";
const fs = require("node:fs/promises");
const pub = "artifacts/fachmeister/public";
const titles = {
  arithmetic:"Rechnen", math:"Mathematik", percent:"Prozentrechnung",
  physics:"Physik", chemistry:"Chemie", practice:"Praktische Erfahrung",
  behavior:"Verhalten am Arbeitsplatz", music:"Musikkenntnisse",
  science:"Wissenschaftliche Grundlagen", logic:"Logisches Denken",
  mixed:"Gemischtes Wissen", english:"Englisch", german:"Deutsch",
  italian:"Italienisch", romanian:"Rumänisch", hungarian:"Ungarisch",
  dutch:"Niederländisch", french:"Französisch", spanish:"Spanisch",
  portuguese:"Portugiesisch"
};
async function main() {
  const file = pub + "/job-seeker-tests/manifest.json";
  const manifest = JSON.parse(await fs.readFile(file, "utf8"));
  for (const category of manifest.categories) {
    if (!titles[category.id]) throw Error("Unknown original category");
    category.title = titles[category.id];
    const bankFile = pub + "/" + category.file;
    const bank = JSON.parse(await fs.readFile(bankFile, "utf8"));
    if (!Array.isArray(bank.questions) || bank.questions.length !== 999) throw Error("Original question bank incomplete");
    bank.title = category.title;
    bank.description = category.description;
    await fs.writeFile(bankFile, JSON.stringify(bank, null, 2) + "\n");
  }
  await fs.writeFile(file, JSON.stringify(manifest, null, 2) + "\n");
  const configFile = pub + "/data/career-country-parity.json";
  const config = JSON.parse(await fs.readFile(configFile, "utf8"));
  for (const entry of config.filter(x => ["at","de"].includes(x.country))) {
    entry.config.testsManifest = "job-seeker-tests/manifest.json?v=fach-native-3";
    entry.config.resourcesManifest = `career/${entry.country}/resources.json?v=fach-native-documents-3`;
  }
  await fs.writeFile(configFile, JSON.stringify(config, null, 2) + "\n");
  console.log("Original category IDs retained; native manifest labels updated.");
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
