import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const{replaceMasterIntroWithMap}=require("../../../../scripts/map-finder/replace-master-intro-with-map.cjs");
const fixture='const Page=()=>jsx.jsxs("main",{className:"master-search",children:[jsx.jsx("div",{className:"master-search__hero",children:"Old intro"}),jsx.jsxs("div",{className:"master-search__body",children:[jsx.jsx("div",{className:"hu-master-search-slot","data-hu-master-search-slot":""}),jsx.jsx("section",{className:"master-search__availability",children:"Keep this"})]})]});';
test("map replaces the removed intro, outside the narrower body, without a duplicate mount",()=>{
 const next=replaceMasterIntroWithMap(fixture);
 assert.ok(!next.includes("master-search__hero"));
 assert.ok(!next.includes("Old intro"));
 assert.equal(next.match(/data-hu-master-search-slot/g).length,1);
 assert.ok(next.indexOf("hu-master-search-slot")<next.indexOf("master-search__body"));
 assert.ok(next.includes('"data-review-section": "3.8"'));
 assert.ok(next.includes("Keep this"));
});
test("unexpected or repeated live transformations are rejected",()=>{
 assert.throws(()=>replaceMasterIntroWithMap(fixture.replace("master-search__hero","other")));
 assert.throws(()=>replaceMasterIntroWithMap(replaceMasterIntroWithMap(fixture)));
});
