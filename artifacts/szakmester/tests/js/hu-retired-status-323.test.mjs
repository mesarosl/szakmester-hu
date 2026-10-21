import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {removeMasterStatus}=require("../../../../scripts/map-finder/retire-master-status-323.cjs");
const status='r.jsx("section",{className:"master-search__availability",children:"Old status"})';
test("removes only the old status JSX while preserving map, guide and result siblings",()=>{
 const prefix='const main=r.jsxs("main",{children:[r.jsx("div",{"data-hu-master-search-slot":""}),';
 const suffix=',r.jsx("div",{className:"master-search__guide"}),r.jsx("section",{className:"hu-public-results"})]});';
 assert.equal(removeMasterStatus(prefix+status+suffix),prefix+"null"+suffix);
});
test("does not silently remove zero or multiple sections",()=>{
 assert.throws(()=>removeMasterStatus("const value=null;"),/exactly one/);
 assert.throws(()=>removeMasterStatus(`const value=[${status},${status}];`),/exactly one/);
});
test("preview source retains map and guide but no longer contains the removed status",()=>{
 const source=readFileSync(new URL("../../src/pages/PausedMasterSearch.tsx",import.meta.url),"utf8");
 assert.doesNotMatch(source,/master-search__availability|status-profiles-paused/);
 assert.match(source,/data-hu-master-search-slot/);
 assert.match(source,/MasterRegistrationPresentation/);
});
