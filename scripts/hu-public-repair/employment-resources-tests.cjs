"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
let checks=0;
for(const name of ["job-seeker-toolkit-v1","job-seeker-tests-ui-v1","job-seeker-layout-v1"]){
 const code=fs.readFileSync("artifacts/szakmester/public/js/"+name+".js","utf8");
 const fn=code.match(/function (?:routeIsActive|isActive)\(\) \{[\s\S]*?\n  \}/)?.[0];assert(fn);
 function active(pathname,hash=""){const location={pathname,hash};return vm.runInNewContext("("+fn+")()",{window:{location},location});}
 for(const slug of ["munkat-keresok","allasborze-allashirdetesek-allas-kereses"]){
  for(const prefix of ["/","/szakmester/"]){
   assert.equal(active(prefix+slug),true);assert.equal(active(prefix+slug+"/"),true);checks+=2;
  }
  for(const hash of ["#/"+slug,"#/"+slug+"?nezet=allashirdetesek","#/"+slug+"/?nezet=allashirdetok"]){assert.equal(active("/szakmester/",hash),true);checks++;}
  assert.equal(active("/"+slug,"#/kontakt"),false);checks++;
 }
 for(const path of ["/","/kontakt","/szakmester/szakmesterek","/allasborze-allashirdetesek-allas-kereses-mas"]){assert.equal(active(path),false);checks++;}
}
const manifest=JSON.parse(fs.readFileSync("artifacts/szakmester/public/job-seeker-resources/manifest.json"));
assert.equal(manifest.cv.length,10);assert.equal(manifest.letters.length,5);checks+=2;
for(const path of ["artifacts/szakmester/index.html","artifacts/szakmester/public/index.html"]){
 const html=fs.readFileSync(path,"utf8");
 for(const name of ["job-seeker-toolkit-v1","job-seeker-tests-ui-v1","job-seeker-layout-v1"]){assert(html.includes(name+".js?v=employment-resources-20261107"));checks++;}
}
console.log("PASS:",checks,"resource route/version checks; 10 CV and 5 letter templates retained; old/new URLs, preview prefixes and hash queries supported.");
