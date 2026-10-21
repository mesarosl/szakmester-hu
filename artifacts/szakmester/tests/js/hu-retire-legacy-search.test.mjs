import test from "node:test";
import assert from "node:assert/strict";
import retirement from "../../../../scripts/map-finder/retire-legacy-master-search.cjs";
const old='jsxRuntimeExports.jsxs("section", { className: "master-search__panel", children: [jsxRuntimeExports.jsx("h2", {id:"master-filter-heading",children:"Milyen szakembert keres?"}), jsxRuntimeExports.jsx("input", {name:"postcode"})] })';
test("the whole obsolete search section is replaced by one empty map slot",()=>{
 const source='const a=["keep-before",'+old+',"keep-results"];';
 const next=retirement.replaceLegacyMasterSearch(source);
 assert.equal(next,'const a=["keep-before",jsxRuntimeExports.jsx("div", { className: "hu-master-search-slot", "data-hu-master-search-slot": "" }),"keep-results"];');
 assert.doesNotMatch(next,/master-filter-heading|Milyen szakembert|name:"postcode"|master-search__panel/);
});
test("missing or duplicated search sections block publishing",()=>{
 assert.throws(()=>retirement.replaceLegacyMasterSearch("const a=[];"),/exactly one/);
 assert.throws(()=>retirement.replaceLegacyMasterSearch("const a=["+old+","+old+"];"),/exactly one/);
});
