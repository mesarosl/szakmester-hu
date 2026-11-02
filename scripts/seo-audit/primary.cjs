"use strict";
// Reuse the existing, read-only primary-sitemap checker without overwriting prior reports.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{createRequire}=require("node:module");
const sourcePath=path.resolve(__dirname,"../hu-public-repair/full-live-audit.cjs");
let source=fs.readFileSync(sourcePath,"utf8");
const oldOutput='const out = "generated-artifacts/hu-audit-crosscheck";';
assert.ok(source.includes(oldOutput),"Existing auditor output contract changed");
source=source.replace(oldOutput,'const out = "generated-artifacts/hu-seo-ai-audit/primary";');
for(const name of ["extraPages","endpoints"]){
 const regex=new RegExp("^const "+name+" = \\[[\\s\\S]*?^\\];","m");
 assert.ok(regex.test(source),"Existing auditor list contract changed: "+name);
 source=source.replace(regex,"const "+name+" = [];");
}
// Only the 441 primary-sitemap entries and their public stylesheet/script HEAD requests.
new Function("require",source)(createRequire(sourcePath));
