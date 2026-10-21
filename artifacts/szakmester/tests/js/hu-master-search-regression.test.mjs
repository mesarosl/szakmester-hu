import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const repair = readFileSync(path.join(root, "public/js/hu-public-repair.js"), "utf8");
const mapFinder = readFileSync(path.join(root, "public/js/map-finder.js"), "utf8");
const reactMap = readFileSync(path.join(root, "src/components/home/HungaryMap.tsx"), "utf8");

function section(name, nextName) {
  const start = repair.indexOf(`  function ${name}(`);
  const end = repair.indexOf(`\n  function ${nextName}(`, start);
  assert.notEqual(start, -1, `missing production function ${name}`);
  assert.notEqual(end, -1, `missing production function boundary ${nextName}`);
  return repair.slice(start, end);
}
function mapSection(name, nextName) {
  const start = mapFinder.indexOf(`  function ${name}(`);
  const end = mapFinder.indexOf(`\n  function ${nextName}(`, start);
  assert.notEqual(start, -1, `missing production map function ${name}`);
  assert.notEqual(end, -1, `missing production map function boundary ${nextName}`);
  return mapFinder.slice(start, end);
}

function buildFiltersAndMatcher(query, controls, catalog, postcodes = [], observeNormalization = () => {}) {
  const fakeDocument = { querySelector: () => null, querySelectorAll: () => controls };
  const route = () => ({ params: new URLSearchParams(query) });
  const norm = (value) => {observeNormalization();return String(value ?? "").trim().toLocaleLowerCase("hu-HU").normalize("NFD").replace(/[\u0300-\u036f]/g, "");};
  const slug = (value) => norm(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return new Function(
    "document", "route", "norm", "slug", "postcodes", "categoryCatalog",
    `${section("collectFilters", "matchesTerm")}
     ${section("matchesTerm", "matchesLocation")}
     ${section("matchesLocation", "filterRecords")}
     ${section("filterRecords", "dispatchSearchSnapshot")}
     return { collectFilters, filterRecords };`,
  )(fakeDocument, route, norm, slug, postcodes, catalog);
}

const catalog = [
  { id: 1, slug: "villanyszerelo", name: "Villanyszerelő", group: "haz", isActive: true },
  { id: 2, slug: "festo", name: "Festő", group: "haz", isActive: true },
  { id: 3, slug: "autoszerelo", name: "Autószerelő", group: "auto", isActive: true },
];

test("company search is accent-insensitive and never matches a company mentioned only in the description",()=>{
 const controls=[{name:"company",id:"",type:"search",value:"acs mester",dataset:{huMapFilter:""},hasAttribute:name=>name==="data-hu-map-filter",getAttribute:()=>null}];
 const functions=buildFiltersAndMatcher("company=old",controls,catalog);
 const filters=functions.collectFilters();
 assert.equal(filters.company,"acs mester");
 assert.equal(filters.search,"");
 const rows=[
  {id:1,name:"Ács Mester Kft.",category:"Festő"},
  {id:2,name:"Másik vállalkozás",description:"Ács Mester Kft."},
  {id:3,name:"Kapcsolattartó",companyName:"ÁCS MESTER Bt."},
 ];
 assert.deepEqual(functions.filterRecords(rows,filters).map(r=>r.id),[1,3]);
});

test("all six quick-search conditions are combined rather than replacing one another",()=>{
 const functions=buildFiltersAndMatcher("",[],catalog);
 const row={id:1,name:"Ács Mester Kft.",county:"Pest",city:"Budapest",zip:"1151",categorySlug:"villanyszerelo",category:"Villanyszerelő",categoryId:1,subcategories:[{id:101,name:"Dugaljak"}]};
 const filters={categoryGroup:"haz",county:"Pest",category:"villanyszerelo",subcategory:"101",company:"acs mester",postcode:"1151"};
 assert.deepEqual(functions.filterRecords([row],filters),[row]);
 for(const [key,value]of Object.entries({categoryGroup:"auto",county:"Baranya",category:"autoszerelo",subcategory:"999",company:"másik cég",postcode:"99"})){
  assert.equal(functions.filterRecords([row],{...filters,[key]:value}).length,0,key+" must narrow the same records");
 }
});

test("each of the six filters works alone; later fields only refine the result",()=>{
 const functions=buildFiltersAndMatcher("",[],[
  {id:1,slug:"villanyszerelo",name:"Villanyszerelő",group:"haz"},
  {id:2,slug:"autoszerelo",name:"Autószerelő",group:"auto"},
  {id:3,slug:"asztalos",name:"Asztalos",group:"haz"},
 ]);
 const rows=[
  {id:1,name:"Ács Mester",county:"Pest",zip:"1151",categorySlug:"villanyszerelo",subcategories:["101"]},
  {id:2,name:"Másik Mester",county:"Baranya",zip:"7621",categorySlug:"villanyszerelo",subcategories:["101"]},
  {id:3,name:"Autós Mester",county:"Pest",zip:"1151",categorySlug:"autoszerelo",subcategories:["101"]},
  {id:4,name:"Ács Cég",county:"Pest",zip:"2000",categorySlug:"asztalos",subcategories:["102"]},
 ];
 const values={categoryGroup:"haz",county:"Pest",category:"villanyszerelo",subcategory:"villanyszerelo:101",company:"acs",postcode:"1151"};
 const expected={categoryGroup:[1,2,4],county:[1,3,4],category:[1,2],subcategory:[1,2],company:[1,4],postcode:[1,3]};
 let filters={},previous=rows;
 for(const [field,value]of Object.entries(values)){
  assert.deepEqual(functions.filterRecords(rows,{[field]:value}).map(r=>r.id),expected[field],field+" works without any other field");
  filters={...filters,[field]:value};
  const result=functions.filterRecords(rows,filters);
  assert.ok(result.length>0&&result.every(r=>previous.includes(r)),field+" only narrows earlier choices");
  previous=result;
 }
 assert.deepEqual(previous.map(r=>r.id),[1]);
});

test("main-category refinement limits independent subcategory choices and publishes their selection",async()=>{
 const rows=[
  {parentSlug:"villanyszerelo",slug:"dugalj",name:"Dugalj"},
  {parentSlug:"autoszerelo",slug:"fek",name:"Fék"},
 ];
 let options=[],changes=0,saves=0;
 const instance={category:"",categoryGroup:"haz",children:Promise.resolve(rows),
  view:{setSubcategories(list){options=list;}},
  subcategorySelect:{dispatchEvent(){changes++;}}};
 const children=new Function("active","huMapCategoryIds","save",mapSection("children","loadHuCategoryCatalog")+";return children;")(instance,()=>["villanyszerelo"],()=>saves++);
 await children(instance,"villanyszerelo:dugalj");
 assert.deepEqual(options.map(r=>r.id),["villanyszerelo:dugalj"]);
 assert.equal(instance.subcategory,"villanyszerelo:dugalj");
 instance.categoryGroup="";
 await children(instance,instance.subcategory);
 assert.equal(options.length,2);
 assert.equal(instance.subcategory,"villanyszerelo:dugalj","Clearing a broader condition keeps an independent finer choice");
 assert.equal(changes,2);assert.equal(saves,2);
 assert.match(repair,/if \(group && \(!selected/);
});

test("clearing the category retains an independent subcategory; an incompatible category resets it",()=>{
 const start=mapFinder.indexOf("      onCategory:function (id) {\n");
 const end=mapFinder.indexOf("\n      onSubcategory:",start);
 assert.ok(start>=0&&end>start);
 const body=mapFinder.slice(start,end).replace(/^\s*onCategory:/,"").replace(/,\s*$/,"");
 const instance={category:"villanyszerelo",subcategory:"dugalj",childOptions:[{id:"dugalj",parentId:"villanyszerelo"}]};
 let restore;
 const onCategory=new Function("instance","save","children","return ("+body+");")(instance,()=>{},(_,value)=>restore=value);
 onCategory("");
 assert.equal(instance.subcategory,"villanyszerelo:dugalj");
 assert.equal(restore,"villanyszerelo:dugalj");
 instance.childOptions=[{id:"villanyszerelo:dugalj",parentId:"villanyszerelo"}];
 onCategory("villanyszerelo");
 assert.equal(restore,"dugalj");
 onCategory("autoszerelo");
 assert.equal(instance.subcategory,"");
});

test("numeric category and subcategory IDs must not match prefixes of other IDs",()=>{
 const functions=buildFiltersAndMatcher("",[],[{id:101,slug:"autoszerelo",name:"Autószerelő",group:"auto",isActive:true}]);
 const row={id:1,name:"Mester",categoryId:1,categorySlug:"villanyszerelo",category:"Villanyszerelő",subcategories:[{id:10,name:"Dugaljak"}]};
 for(const filters of [{categoryGroup:"auto"},{category:"101"},{subcategory:"101"}])assert.equal(functions.filterRecords([row],filters).length,0);
});

test("group lookup normalizes a catalogue index once, never every catalogue-row pair",()=>{
 const catalogue=Array.from({length:635},(_,i)=>({id:i+100,slug:"auto-"+i,name:"Autós szakma "+i,group:"auto"}));
 const rows=Array.from({length:4000},(_,i)=>({id:i,categoryId:1,categorySlug:"villanyszerelo",category:"Villanyszerelő"}));
 let normalizations=0;
 const functions=buildFiltersAndMatcher("",[],catalogue,[],()=>normalizations++);
 assert.equal(functions.filterRecords(rows,{categoryGroup:"auto"}).length,0);
 assert.ok(normalizations<15*rows.length+10*catalogue.length,"Group matching must remain linear: "+normalizations);
});

test("only the owned results move directly after the quick-search form, without an observer loop",()=>{
 let box=null,moves=0,created=0;
 const heading={id:"",textContent:"Régi keresőcím"};
 const group={dataset:{},label:"",querySelector:()=>heading,getAttribute(){return this.label;},setAttribute(key,value){this.label=value;}};
 const form={closest:()=>group,insertAdjacentElement:(position,node)=>{
  assert.equal(position,"afterend");assert.equal(node,box);moves++;
  node.previousElementSibling=form;node.isConnected=true;
 }};
 const main={querySelector:selector=>selector.includes('"results"')?box:selector.includes(".nmf-form")?form:null};
 const document={querySelector:()=>main,createElement:(tag)=>{
  assert.equal(tag,"div","Results belong to the existing search section, not a separate section");
  created++;box={dataset:{},setAttribute(){},isConnected:false};return box;
 }};
 const getTarget=new Function("document","own",section("searchTarget","ensureContainer")+";return searchTarget;")(document,"data-hu-public-repair");
 assert.equal(getTarget(),box);
 assert.equal(getTarget(),box);
 assert.equal(created,1);assert.equal(moves,1);
 assert.equal(box.previousElementSibling,form);
 assert.equal(group.dataset.huUnifiedMasterSearch,"true");
 assert.equal(group.label,"Találatok a keresésre");
 assert.equal(heading.textContent,"Találatok a keresésre");
 assert.equal(heading.id,"hu-public-results-title");
});

test("group-only selection remains a group filter, not the category slug", () => {
  const controls = [{
    name: "categoryGroup", id: "", type: "select-one", value: "haz",
    dataset: {}, getAttribute: () => null,
  }];
  const functions = buildFiltersAndMatcher("categoryGroup=haz", controls, catalog);
  const filters = functions.collectFilters();
  assert.equal(filters.categoryGroup, "haz");
  assert.equal(filters.category, "");
  const rows = [
    { id: 1, categorySlug: "villanyszerelo", category: "Villanyszerelő", city: "Szeged", county: "Csongrád-Csanád" },
    { id: 2, categorySlug: "festo", category: "Festő", city: "Pécs", county: "Baranya" },
    { id: 3, categorySlug: "autoszerelo", category: "Autószerelő", city: "Győr", county: "Győr-Moson-Sopron" },
  ];
  assert.deepEqual(functions.filterRecords(rows, filters).map((row) => row.id), [1, 2]);
  assert.match(repair, /selected\.group !== group/);
  assert.match(repair, /subcategory\|alkategoria\/i\.test\(label\)/);
});

test("native map-owned group and postcode controls are canonical over the page controls", () => {
  const control = (name, value, owned = false) => ({
    name, id: "", type: "select-one", value, dataset: {}, getAttribute: () => null,
    hasAttribute: (attribute) => attribute === "data-hu-map-filter" && owned,
  });
  const controls = [
    control("category", "autoszerelo"),
    control("categoryGroup", "auto"),
    control("postcode", "1111"),
    control("category", "villanyszerelo", true),
    control("categoryGroup", "haz", true),
    control("postcode", "105", true),
  ];
  const filters = buildFiltersAndMatcher("", controls, catalog).collectFilters();
  assert.equal(filters.category, "villanyszerelo");
  assert.equal(filters.categoryGroup, "haz");
  assert.equal(filters.postcode, "105");
  assert.match(mapFinder, /name="categoryGroup"/);
  assert.match(mapFinder, /name="postcode"/);
  assert.match(mapFinder, /categoryGroup:instance\.categoryGroup,postcode:instance\.postcode/);
  assert.match(mapFinder, /huSelectedCategoryCount/);
  assert.match(reactMap, /filterCategoryGroup: controlledCategoryGroup/);
});

test("a declared postcode wins over settlement fallback; prefix searches remain supported", () => {
  const functions = buildFiltersAndMatcher("", [], catalog, [{ zip: "1051", city: "Budapest" }]);
  const rows = [
    { id: "right", city: "Budapest", county: "Budapest", zip: "1051" },
    { id: "other", city: "Budapest", county: "Budapest", zip: "1111" },
    { id: "no-zip", city: "Budapest", county: "Budapest" },
  ];
  assert.deepEqual(functions.filterRecords(rows, { postcode: "105" }).map((row) => row.id), ["right", "no-zip"]);
});

test("pagination starts at twenty and filter identity resets the visible window", () => {
  assert.match(repair, /target\.dataset\.huVisibleRows = "20"/);
  assert.match(repair, /filtered\.slice\(0,\s*visibleCount\)/);
  assert.match(repair, /renderCards\(rows, grid, true\)/);
  assert.match(repair, /target\.dataset\.huVisibleRows = String\(nextVisible\)/);
  assert.match(repair, /dataset\.huLoadMore/);
});

test("native map waits for a filtered snapshot and stays height bounded", () => {
  assert.match(mapFinder, /huSearchSnapshotReady = snapshot \? "true" : "false"/);
  assert.match(mapFinder, /A szűrt térképadatok betöltése/);
  assert.match(mapFinder, /height:clamp\(210px,25vw,300px\)/);
  assert.match(mapFinder, /@media\(max-width:720px\).*grid-template-columns:1fr/s);
});

test("master search replaces the existing panel, never mounts inside the introductory hero", () => {
  assert.match(mapFinder, /var hostPanel = isMaster \? main\.querySelector\("\[data-hu-master-search-slot\],\.master-search__panel"\) : null/);
  assert.match(mapFinder, /if\(isMaster&&!hostPanel\)return/);
  assert.match(mapFinder, /hostPanel\.setAttribute\("data-hu-master-search-integrated",""\)/);
  assert.match(mapFinder, /panelHeader\.insertAdjacentElement\("afterend",root\)/);
  assert.match(mapFinder, /data-hu-master-search-integrated.*max-width:none!important/);
  assert.match(mapFinder, /initialSync:!isMaster&&!home/);
  assert.match(mapFinder, /active\.hostPanel\.removeAttribute\("data-hu-master-search-integrated"\)/);
  const page=readFileSync(path.join(root,"src/pages/Szakmesterek.tsx"),"utf8");
  assert.equal((page.match(/<HungaryMap\b/g)||[]).length,1);
  assert.match(page, /<section data-master-search-integrated/);
  assert.doesNotMatch(page, /max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl/);
});

test("repeated more clicks request and append twenty records without duplicate advertisements", async () => {
  const marker = '      more.addEventListener("click", () => {';
  const start = repair.indexOf(marker);
  const end = repair.indexOf("\n      });", start);
  assert.ok(start >= 0 && end > start);
  const body = repair.slice(start + marker.length, end);
  const filtered = Array.from({length:65}, (_,id) => ({id}));
  const target = {dataset:{huVisibleRows:"20"}};
   const grid = {isConnected:true,rows:filtered.slice(0,20),append(row){this.rows.push(row);},replaceChildren(){this.rows=[];}};
  const rendererStart=repair.indexOf("  function renderCards(");
  const rendererEnd=repair.indexOf("\n  window.HuPublicRepair.renderCards",rendererStart);
  const renderCards = new Function("makeCard",repair.slice(rendererStart,rendererEnd)+"; return renderCards;")(row=>row);
  let removed = false;
  const more = {setAttribute(){},remove(){removed=true;}};
   const batches=[];
   const requestCardRecords=async rows=>{batches.push(rows.length);return rows;};
   const click = new Function("filtered","target","grid","renderCards","more","requestCardRecords","searchPaintSignature","filters",body)
     .bind(null,filtered,target,grid,renderCards,more,requestCardRecords,()=>"painted",{});
   await click(); await click(); await click();
  assert.equal(grid.rows.length,65);
  assert.equal(new Set(grid.rows.map(row=>row.id)).size,65);
  assert.equal(target.dataset.huVisibleRows,"65");
  assert.equal(removed,true);
   assert.deepEqual(batches,[20,20,5]);
});

test("the seven-day panel excludes demo/platform records and checks a rolling boundary", () => {
  const recentApprovedMasters = new Function(`${mapSection("recentApprovedMasters", "link")}; return recentApprovedMasters;`)();
  const now = Date.UTC(2026, 0, 8, 12);
  const ago = (days) => new Date(now - days * 24 * 60 * 60 * 1000).toISOString();
  const rows = [
    { id: "boundary", kind: "master", approvedAt: ago(7) },
    { id: "newest", kind: "master", approvedAt: ago(1) },
    { id: "old", kind: "master", approvedAt: ago(7.01) },
    { id: "future", kind: "master", approvedAt: new Date(now + 1).toISOString() },
    { id: "test", kind: "master", isTest: true, approvedAt: ago(1) },
    { id: "fiction", kind: "master", isFictional: true, approvedAt: ago(1) },
    { id: "platform", kind: "platform", approvedAt: ago(1) },
    { id: "marketing", kind: "master", countInRealStatistics: false, approvedAt: ago(1) },
    { id: "republished", kind: "master", firstPublishedAt: ago(40), approvedAt: ago(1) },
    { id: "original-date-wins", kind: "master", firstPublishedAt: ago(7.01), publishedAt: ago(1), approvedAt: ago(1) },
  ];
  assert.deepEqual(recentApprovedMasters(rows, now).map((row) => row.id), ["newest", "boundary"]);
});
