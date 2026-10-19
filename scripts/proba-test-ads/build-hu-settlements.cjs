"use strict";
// Geographic facts only: Magyar Posta/KSH association; never creates accounts or approvals.
const fs = require("node:fs/promises");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { patchTrialRuntime } = require("./hu-trial-runtime.cjs");
const source = "https://raw.githubusercontent.com/ferenci-tamas/IrszHnk/master/IrszHnk.json";
async function main() {
  const response = await fetch(source);
  if (!response.ok) throw Error("Settlement source HTTP " + response.status);
  const input = await response.json();
  if (!Array.isArray(input)) throw Error("Invalid settlement source");
  const towns = new Map(), postcodes = new Map();
  const old = JSON.parse(await fs.readFile("artifacts/szakmester/public/data/hu-public-postcodes.json", "utf8"));
  for (const row of old) postcodes.set(row.city + "|" + row.zip, row);
  for (const row of input) {
    const label = row["Helység.megnevezése"], zip = String(row.IRSZ || "");
    if (typeof label !== "string" || !/^\d{4}$/.test(zip)) throw Error("Missing official settlement/postcode");
    const city = label.startsWith("Budapest ") ? "Budapest" : label;
    const county = city === "Budapest" ? "Budapest" : row["Vármegye.megnevezése"];
    if (typeof county !== "string" || !county) throw Error("Missing county");
    if (!towns.has(city)) towns.set(city, { id: "hu-" + row["Helység.KSH.kódja"], city, county, zip, zips: [] });
    const town = towns.get(city);
    if (town.county !== county) throw Error("Ambiguous settlement county: " + city);
    if (!town.zips.includes(zip)) town.zips.push(zip);
    postcodes.set(city + "|" + zip, { city, zip, county });
  }
  if (towns.size < 3155 || new Set([...towns.values()].map(row => row.county)).size !== 20)
    throw Error("Incomplete national settlement coverage: " + towns.size);
  const settlements = [...towns.values()].sort((a, b) => a.city.localeCompare(b.city, "hu"));
  for (const town of settlements) town.zips.sort();
  const catalog = {
    version: 1, enabled: true, isTest: true,
    source, sources: ["https://www.posta.hu/static/internet/download/Iranyitoszam-Internet_uj.xlsx", "https://www.ksh.hu/docs/helysegnevtar/hnt_letoltes_2025.xlsx"],
    settlementCount: settlements.length, settlements,
  };
  const destinations = [
    ["data/hu-master-trial-settlements.json", JSON.stringify(catalog)],
    ["data/hu-public-postcodes.json", JSON.stringify([...postcodes.values()])],
  ];
  for (const [file, data] of destinations) {
    const output = path.join("artifacts/szakmester/public", file);
    await fs.writeFile(output, data + "\n");
    console.log(file + ": " + Buffer.byteLength(data) + " bytes");
  }
  const runtimePath = "artifacts/szakmester/public/js/hu-public-repair.js";
  const runtime = execFileSync("git", ["show", "HEAD:" + runtimePath], { encoding: "utf8", maxBuffer: 2000000 });
  const frontend = await fs.readFile("scripts/hu-public-repair/public.js", "utf8");
  await fs.writeFile(runtimePath, patchTrialRuntime(runtime, frontend));
  console.log("Rebuilt four owned search branches; preceding AND following runtime modules preserved.");
  console.log("Verified " + settlements.length + " municipalities in 20 counties/capital; Budapest district postcodes combined, existing postcode entries preserved.");
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
