import assert from "node:assert/strict";
import test from "node:test";
import { mergeCountryQueries } from "../src/lib/country-public-query.ts";

test("reads native browser search parameters when Wouter location is only a pathname", () => {
  const query = mergeCountryQueries("/de/auftraege", "?q=Elektrik&region=Tirol");
  assert.equal(query.get("q"), "Elektrik");
  assert.equal(query.get("region"), "Tirol");
});

test("merges legacy hash-route query with native browser query", () => {
  const query = mergeCountryQueries("/at/auftraege?id=42&q=Sanit%C3%A4r", "?region=Wien");
  assert.equal(query.get("id"), "42");
  assert.equal(query.get("q"), "Sanitär");
  assert.equal(query.get("region"), "Wien");
});

test("route query wins on duplicate keys and ignores route fragments", () => {
  const query = mergeCountryQueries("/de/fachbetriebssuche?q=hash#fragment", "q=native&region=Berlin");
  assert.equal(query.get("q"), "hash");
  assert.equal(query.get("region"), "Berlin");
});