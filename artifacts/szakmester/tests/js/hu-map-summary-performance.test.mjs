import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../../public/js/map-finder.js",import.meta.url),"utf8");
const a=source.indexOf("  function summarizeMasterRows("),b=source.indexOf("\n  function countyMapFill(",a);
const summarize=new Function(source.slice(a,b)+";return summarizeMasterRows;")();
const normalize=v=>String(v||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const regions=[{id:"csongrad",name:"Csongrád-Csanád",aliases:["Csongrád"]},{id:"budapest",name:"Budapest"},{id:"pest",name:"Pest"}];
test("one-pass summary preserves county aliases, Budapest districts, city leaders and empty counties",()=>{
 const rows=[{county:"Csongrád",city:"Szeged"},{county:"Csongrád-Csanád",city:"Szeged"},{county:"csongrad",city:"Makó"},{county:"Budapest",city:"Budapest II."},{county:"Budapest",city:"Budapest 5. kerület"}];
 const result=summarize(rows,regions,normalize);
 assert.equal(result.countyCounts.get(result.countyKey("Csongrád-Csanád")),3);
 assert.equal(result.cityCounts.get("csongrad").get("szeged").count,2);
 assert.deepEqual(result.leadingCities.get("csongrad"),{city:"Szeged",count:2});
 assert.deepEqual(result.leadingCities.get("budapest"),{city:"Budapest",count:2});
 assert.equal(result.countyCounts.get("pest")||0,0);
 assert.equal(result.leadingCities.has("pest"),false);
});
test("ties use the same Hungarian alphabetical ordering",()=>{
 const result=summarize([{county:"Pest",city:"Vác"},{county:"Pest",city:"Érd"}],regions,normalize);
 assert.equal(result.leadingCities.get("pest").city,"Érd");
});
test("thousands of rows use linear normalization work, not repeated county-wide scans",()=>{
 let calls=0;
 const rows=Array.from({length:20000},(_,i)=>({county:i%2?"Pest":"Csongrád",city:"Város "+i}));
 const start=performance.now(),result=summarize(rows,regions,v=>{calls++;return normalize(v);});
 assert.equal([...result.countyCounts.values()].reduce((a,b)=>a+b,0),20000);
 assert.ok(calls<rows.length+50,`Unexpected repeated normalization: ${calls}`);
 console.log(`20,000 records summarized in ${(performance.now()-start).toFixed(1)} ms; ${calls} normalizations.`);
});
const loaderStart=source.indexOf("  function loadHuCategoryCatalog("),loaderEnd=source.indexOf("\n  function huMapCategoryIds(",loaderStart);
const makeLoader=global=>new Function("global",`var huCategoryCatalog=null,huCategoryCatalogPending=null;${source.slice(loaderStart,loaderEnd)};return loadHuCategoryCatalog;`)(global);
const catalogue=[{group:"haz",slug:"festes",name:"Festés",isActive:true}];
test("map reuses the page's category request instead of downloading it again",async()=>{
 const global={__huMasterCategoryCatalogPromise:Promise.resolve(catalogue)};
 const load=makeLoader(global);
 const result=await load({fetch(){throw Error("Duplicate request");}});
 assert.deepEqual(result,catalogue);
});
test("failed catalogue requests are not cached and can be retried",async()=>{
 const global={},load=makeLoader(global);let calls=0;
 const instance={config:{publicOrigin:"https://www.szakmester.hu/"},fetch:async()=>({ok:++calls>1,json:async()=>catalogue})};
 await assert.rejects(load(instance),/unavailable/);
 assert.equal(global.__huMasterCategoryCatalogPromise,null);
 assert.deepEqual(await load(instance),catalogue);
 assert.equal(calls,2);
});
test("county count labels choose points inside the county, not an external bounding-box centre",()=>{
 const start=source.indexOf("  function countyCountPosition("),end=source.indexOf("\n  function ensureCountyCounts(",start);
 const position=new Function(source.slice(start,end)+";return countyCountPosition;")();
 const path={getBBox:()=>({x:0,y:0,width:100,height:100}),ownerSVGElement:{createSVGPoint:()=>({x:0,y:0})},isPointInFill:p=>p.x<45};
 const point=position(path);
 assert.ok(path.isPointInFill(point));
 assert.ok(point.x<45);
 const open={...path,isPointInFill:()=>true};
 const separated=position(open,[{x:50,y:50}]);
 assert.ok(Math.abs(separated.x-50)>=84||Math.abs(separated.y-50)>=36,"Adjacent county labels must be separated");
});
test("compact overview ranks only four leaders; selected counties show five population-ranked towns and recent counts only",()=>{
 const start=source.indexOf("  function summarizeMasterRows("),end=source.indexOf("\n  function countyMapFill(",start);
 const summarize=new Function(source.slice(start,end)+";return summarizeMasterRows;")();
 const a=source.indexOf("  function masterSummaryRows("),b=source.indexOf("\n  function render(",a);
 const summaryRows=new Function(source.slice(a,b)+";return masterSummaryRows;")();
 const regions=["A","B","C","D","E"].map(name=>({id:name,name}));
 const rows=regions.flatMap((r,i)=>Array.from({length:10-i*2},()=>({county:r.name,city:r.name+"1"})));
 const normalize=v=>String(v||"").toLowerCase();
 const all=summarize(rows,regions,normalize);
 const recent=summarize([{county:"A",city:"A1"},{county:"A",city:"A2"},{county:"A",city:"A2"}],regions,normalize);
 assert.deepEqual(summaryRows(all,recent,regions,null,null).map(r=>r.count),[10,8,6,4]);
 const county={largestCities:Array.from({length:6},(_,i)=>({city:"A"+(i+1),population:1000-i}))};
 assert.deepEqual(summaryRows(all,recent,regions,county,{name:"A"}),[
  {city:"A1",count:1},{city:"A2",count:2},{city:"A3",count:0},{city:"A4",count:0},{city:"A5",count:0},
 ]);
 assert.doesNotMatch(source.slice(source.indexOf("/* HU-only county overview")),/\.(?:latestList|populationNote|masterDisclosure)\b/);
});
