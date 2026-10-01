import assert from "node:assert/strict";
import { parseCountryQuery, updateCountryQuery } from "./country-query";

const fixtures = [
  {
    name: "native clean query permalink",
    search: "?q=elektri%C4%8Dar&region=Ljubljana&id=47&script=lat",
    hash: "",
    expected: { q: "električar", region: "Ljubljana", id: "47", script: "lat" },
  },
  {
    name: "legacy hash route with query",
    search: "",
    hash: "#/srbija/majstori?q=vodoinstalater&region=Ni%C5%A1&id=8",
    expected: { q: "vodoinstalater", region: "Niš", id: "8", script: null },
  },
  {
    name: "native values override legacy hash values",
    search: "?q=native&script=cyr",
    hash: "#/srbija/oglasi?q=legacy&region=Beograd",
    expected: { q: "native", region: "Beograd", id: null, script: "cyr" },
  },
];

for (const fixture of fixtures) {
  assert.deepEqual(parseCountryQuery(fixture.search, fixture.hash), fixture.expected, fixture.name);
}

const detailHref = updateCountryQuery(
  "/srbija/majstori",
  "?q=varioc&region=Ni%C5%A1&script=cyr&keep=1",
  "",
  { id: "31" },
);
assert.equal(
  detailHref,
  "/srbija/majstori?q=varioc&region=Ni%C5%A1&script=cyr&keep=1&id=31",
  "same-path detail permalink retains filters and Serbian script",
);
assert.deepEqual(
  parseCountryQuery(detailHref.slice(detailHref.indexOf("?")), ""),
  { q: "varioc", region: "Niš", id: "31", script: "cyr" },
  "detail query is directly parseable",
);
const backHref = updateCountryQuery(
  "/srbija/majstori",
  detailHref.slice(detailHref.indexOf("?")),
  "",
  { id: null },
);
assert.equal(
  backHref,
  "/srbija/majstori?q=varioc&region=Ni%C5%A1&script=cyr&keep=1",
  "back to list preserves query, region, script, and unrelated parameters",
);