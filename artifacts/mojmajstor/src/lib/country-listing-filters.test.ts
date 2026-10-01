import assert from "node:assert/strict";
import { COUNTRY_CATEGORIES } from "./country-catalogue";
import {
  isMarketCountryCode,
  MARKET_COUNTRY_CODES,
  readCountryListingFilters,
  shouldReplaceListingHistory,
} from "./country-listing-filters";

assert.deepEqual(MARKET_COUNTRY_CODES, ["si", "hr", "rs", "ba", "me", "mk"]);
for (const code of MARKET_COUNTRY_CODES) assert.equal(isMarketCountryCode(code), true);
assert.equal(isMarketCountryCode(""), false, "an empty country cannot select an any-country route");
assert.equal(isMarketCountryCode("xx"), false, "unknown country codes are rejected");
assert.equal(isMarketCountryCode(undefined), false, "missing country values are rejected");

const category = COUNTRY_CATEGORIES.find((item) => item.children.length > 0);
assert.ok(category, "the approved category catalogue has a parent with children");
const child = category.children[0];

const valid = readCountryListingFilters(
  new URLSearchParams(`category=${category.id}&subcategory=${child.id}`),
  "hr",
  COUNTRY_CATEGORIES,
);
assert.equal(valid.category, String(category.id));
assert.equal(valid.subcategory, String(child.id));

const unknownParent = readCountryListingFilters(
  new URLSearchParams(`category=999999&subcategory=${child.id}`),
  "hr",
  COUNTRY_CATEGORIES,
);
assert.equal(unknownParent.category, "", "unknown parent IDs are cleared");
assert.equal(unknownParent.subcategory, "", "children of an unknown parent are cleared");

const incompatibleChild = readCountryListingFilters(
  new URLSearchParams(`category=${category.id}&subcategory=999999`),
  "hr",
  COUNTRY_CATEGORIES,
);
assert.equal(incompatibleChild.category, String(category.id));
assert.equal(incompatibleChild.subcategory, "", "unknown or incompatible child IDs are cleared");

const missingChild = readCountryListingFilters(
  new URLSearchParams(`category=${category.id}&subcategory=`),
  "hr",
  COUNTRY_CATEGORIES,
);
assert.equal(missingChild.category, String(category.id));
assert.equal(missingChild.subcategory, "", "an absent child leaves the valid parent selected");

assert.equal(shouldReplaceListingHistory({ q: "electrician" }), true, "continuous search typing may replace history");
assert.equal(shouldReplaceListingHistory({ q: "" }), true, "clearing a search box may replace history");
assert.equal(shouldReplaceListingHistory({ region: "Ljubljana" }), false, "committed region choices push history");
assert.equal(shouldReplaceListingHistory({ category: String(category.id), subcategory: "" }), false, "category choices push history");
assert.equal(shouldReplaceListingHistory({ workTypes: ["full"] }), false, "work-type choices push history");
assert.equal(shouldReplaceListingHistory({ workerStatus: "student" }), false, "status choices push history");
assert.equal(
  shouldReplaceListingHistory({ q: null, region: null, category: null, subcategory: null, workTypes: [], workerStatus: null }),
  false,
  "resetting committed filters pushes history",
);