import assert from "node:assert/strict";
import test from "node:test";
import {
  countryMarketSwitchSearch,
  mergeCountryQueries,
} from "../src/lib/country-public-query.ts";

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

test("switching an AT worker search to DE remaps market and clears AT-only location filters", () => {
  const atSearch = new URLSearchParams(
    "q=Elektriker&category=12&subcategory=34&country=AT&region=Wien&county=Wien&city=Graz&postcode=1010&street=Ringstra%C3%9Fe&workType=full&workerStatus=student",
  );
  const deSearch = countryMarketSwitchSearch(atSearch, "at", "de", "worker-search");

  assert.equal(deSearch.get("q"), "Elektriker");
  assert.equal(deSearch.get("category"), "12");
  assert.equal(deSearch.get("subcategory"), "34");
  assert.equal(deSearch.get("country"), "DE");
  assert.equal(deSearch.get("workType"), "full");
  assert.equal(deSearch.get("workerStatus"), "student");
  for (const localFilter of ["region", "county", "city", "postcode", "street"]) {
    assert.equal(deSearch.has(localFilter), false, `${localFilter} should not carry across markets`);
  }
});

test("same-market navigation preserves local filters and non-worker switches drop the worker-country filter", () => {
  const search = new URLSearchParams("q=Dach&region=Tirol&country=AT&county=Tirol");
  const sameMarket = countryMarketSwitchSearch(search, "at", "at", "worker-search");
  assert.equal(sameMarket.get("region"), "Tirol");
  assert.equal(sameMarket.get("country"), "AT");

  const masterSearch = countryMarketSwitchSearch(search, "at", "de", "masters-search");
  assert.equal(masterSearch.get("q"), "Dach");
  assert.equal(masterSearch.has("country"), false);
  assert.equal(masterSearch.has("region"), false);
  assert.equal(masterSearch.has("county"), false);
});