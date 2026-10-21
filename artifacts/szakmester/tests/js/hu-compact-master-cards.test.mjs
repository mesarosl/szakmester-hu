import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const css=readFileSync(new URL("../../public/css/hu-master-results-compact.css",import.meta.url),"utf8");
test("responsive columns use 2 on phones, 4 on smaller monitors, 5 on large monitors",()=>{
 assert.match(css,/grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
 assert.match(css,/@media \(min-width: 768px\)[\s\S]*?repeat\(4,/);
 assert.match(css,/@media \(min-width: 1600px\)[\s\S]*?repeat\(5,/);
});
test("twenty-card batches are full rows at every requested column count",()=>{
 for(const cols of [2,4,5])for(const total of [20,40,60,80])assert.equal(total%cols,0);
 const js=readFileSync(new URL("../../public/js/hu-public-repair.js",import.meta.url),"utf8");
 assert.match(js,/huVisibleRows = "20"/);
 assert.match(js,/filtered\.slice\(start, start \+ 20\)/);
});
test("compact styling does not hide ads or leak to the homepage and dialogs",()=>{
 const selectors=css.split("\n").map(s=>s.trim()).filter(s=>s.includes("main."));
 assert.ok(selectors.length>10);
 assert.ok(selectors.every(s=>s.startsWith("main.master-search .hu-public-results")));
 assert.doesNotMatch(css,/display:\s*none|visibility:\s*hidden/);
});
