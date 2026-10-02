import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const mapDataPath = join(scriptDir, "../src/components/home/countryMaps/geodata.json");
const mapData = JSON.parse(readFileSync(mapDataPath, "utf8"));

const expected = {
  hr: { regions: 21, units: 21 },
  si: { regions: 12, units: 12 },
  rs: { regions: 5, units: 32 },
  ba: { regions: 12, units: 12 },
  me: { regions: 4, units: 25 },
  mk: { regions: 8, units: 8 },
};

for (const [country, counts] of Object.entries(expected)) {
  const dataset = mapData[country];
  assert.ok(dataset, `${country}: generated dataset exists`);
  assert.equal(dataset.regions.length, counts.regions, `${country}: legacy map/filter region count`);
  assert.equal(dataset.sourceUnitCounts, counts.units, `${country}: sourced unit count`);
  assert.ok(/^https?:\/\//.test(dataset.source.url), `${country}: source URL is recorded`);
  assert.ok(dataset.source.license, `${country}: source license is recorded`);
  assert.ok(/^https?:\/\//.test(dataset.source.licenseUrl), `${country}: license URL is recorded`);

  const renderedUnits = dataset.regions.flatMap((region) => {
    assert.ok(region.id, `${country}: region has a stable filter ID`);
    assert.ok(Number.isFinite(region.labelX) && Number.isFinite(region.labelY), `${country}/${region.id}: map label position is finite`);
    assert.ok(Array.isArray(region.units) && region.units.length > 0, `${country}/${region.id}: source units are individually rendered`);
    return region.units;
  });
  assert.equal(renderedUnits.length, counts.units, `${country}: rendered path count matches source-unit count`);

  const ids = renderedUnits.map((unit) => unit.sourceId ?? unit.id);
  assert.equal(new Set(ids).size, counts.units, `${country}: rendered source-unit IDs are unique`);
  for (const unit of renderedUnits) {
    assert.ok(unit.id && unit.d.length > 5, `${country}: rendered unit has a name and geometry`);
    assert.match(unit.d, /^M/, `${country}/${unit.id}: SVG path begins with a move command`);
    assert.match(unit.d, /Z/, `${country}/${unit.id}: SVG path contains a closed polygon`);
  }
}

const montenegroUnits = mapData.me.regions.flatMap((region) => region.units);
for (const name of ["Tuzi", "Zeta"]) {
  const municipality = montenegroUnits.find((unit) => unit.id === name);
  assert.ok(municipality, `Montenegro: current municipality ${name} is included`);
  assert.match(municipality.sourceUrl, /^https:\/\/www\.openstreetmap\.org\/relation\/\d+$/);
}
assert.ok(
  mapData.me.regions.find((region) => region.id === "Centralni").units.some((unit) => unit.id === "Tuzi") &&
    mapData.me.regions.find((region) => region.id === "Centralni").units.some((unit) => unit.id === "Zeta"),
  "Montenegro: Tuzi and Zeta retain the legacy Centralni click filter",
);
assert.match(mapData.me.source.license, /Open Database License/);

const bosniaMapping = mapData.ba.mapping;
assert.match(bosniaMapping, /10 Federation cantons/);
assert.match(bosniaMapping, /Republika Srpska/);
assert.match(bosniaMapping, /Brčko District/);
assert.match(bosniaMapping, /not 12 cantons/);

console.log("Validated sourced regional map data: HR 21, SI 12, RS 32 districts, BA 12 units, ME 25 municipalities, MK 8.");