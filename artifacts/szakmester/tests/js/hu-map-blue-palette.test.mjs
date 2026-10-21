import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../../public/js/map-finder.js",import.meta.url),"utf8");
const a=source.indexOf("  function countyMapFill("),b=source.indexOf("\n  function render(instance)",a);
const fill=new Function(source.slice(a,b)+";return countyMapFill;")();
test("all unselected counties stay blue, including zero matches after selecting a county",()=>{
 for(const ratio of [0,.01,.1,.5,.9,1]){
  const rgb=fill(ratio,false).match(/\d+/g).map(Number);
  assert.ok(rgb[2]>rgb[1]&&rgb[1]>rgb[0]);
  assert.ok(rgb[0]<=147&&rgb[1]<=197&&rgb[2]<=253);
 }
 assert.equal(fill(0,false),"rgb(147,197,253)");
 assert.equal(fill(1,false),"rgb(30,58,138)");
 assert.equal(fill(0,true),"#1e3a8a");
});
test("orange hover wins over inline fills; settlement rows have explicit dark text",()=>{
 assert.match(source,/\.nmf-map-region:hover.*fill:#f97316!important/);
 assert.match(source,/hu-map-activity__table th.*color:#102b50!important/);
 assert.match(source,/var fill=countyMapFill/);
 assert.match(source,/path\.style\.fill=fill/);
});
