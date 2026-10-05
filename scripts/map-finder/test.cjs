const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process");
(async function () {
const scope={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,"core.js"),"utf8"),scope);
const core=scope.NetworkMapFinderCore,region={id:"pest",name:"Pest"},category={id:"10",name:"Asztalos"};
const rows=[{id:1,title:"Fixture A",county:"Pest",category:"Asztalos",phone:"DO_NOT_PROJECT"},
 {id:2,title:"Fixture B",county:"Vas",category:"Asztalos"},
 {id:3,title:"Fixture C",county:"Pest",category:"Kőműves"},
 {id:4,title:"Fixture D",regionId:"pest",categoryId:10}];
assert.equal(core.filterMasters(rows,region,category).length,2);
assert.equal(core.filterMasters(rows,null,category).length,3,"category searches can span all regions");
assert.equal(core.filterMasters(rows,region,null).length,0);
assert.equal(core.filterMasters(rows,region,category).some(r=>"phone" in r),false);
const child={id:"egyedi-butor",name:"Egyedi bútor",aliases:["11"]};
assert.equal(core.filterMasters(rows,region,category,child).length,0,"a child filter must not silently return every parent match");
assert.equal(core.filterMasters([{...rows[0],subcategoryId:11}],region,category,child).length,1);
assert.equal(core.filterMasters([{...rows[0],subcategories:[{slug:"egyedi-butor"}]}],region,category,child).length,1);
assert.equal(core.filterMasters([{...rows[0],subcategory:"Other child"}],region,category,child).length,0);
const envelope={country:"HU",type:"masters",submissionsPaused:true,total:rows.length,items:rows};
assert.equal(core.validateFeed(envelope,"hu").length,4);
assert.throws(()=>core.validateFeed(envelope,"de"));
assert.throws(()=>core.validateFeed({...envelope,total:9},"hu"));
assert.throws(()=>core.validateFeed({...envelope,type:"workers"},"hu"));
assert.throws(()=>core.validateFeed({...envelope,submissionsPaused:false},"hu"));
assert.throws(()=>core.validateFeed({...envelope,items:[{title:"Wrong scope",country:"DE"}],total:1},"hu"));
const controllerSource=fs.readFileSync(path.join(__dirname,"controller.js"),"utf8");
const helperCss=fs.readFileSync(path.join(__dirname,"view.css"),"utf8");
assert.equal(controllerSource.includes("nmf-reading-section"),false,"homepage catalog must not be moved to a reading section");
assert.equal(helperCss.includes("nmf-reading-section"),false,"shared layout must not add a separate reading section");
assert.match(controllerSource,/home\.insertAdjacentElement\("afterend",mount\)/,"the helper stays below the complete native map/catalog grid");
assert.match(controllerSource,/document\.addEventListener\("click",handleHomeTradeClick,true\)/,"home trade-card clicks are intercepted in capture phase");
assert.match(controllerSource,/current\.view\.setCategory\(current\.category\)[\s\S]*?loadSubcategories\(instance,""\)\.then[\s\S]*?current===instance&&instance\.category===category\.id/,"a selected-region trade card loads child options and only submits while that category remains current");
assert.doesNotMatch(controllerSource,/status\.scrollIntoView/,"home-card searches must not scroll the page");
assert.match(controllerSource,/function associateHomeTradeLinks[\s\S]*?link\.setAttribute\("data-nmf-category",String\(matches\[0\]\.id\)\)/,"legacy card anchors get a category ID from reviewed config data without changing their href");
assert.match(controllerSource,/event\.preventDefault\(\);\s*event\.stopPropagation\(\)/,"the helper intercept prevents native/Wouter navigation");
assert.match(controllerSource,/insertBefore\.parentNode\.insertBefore\(button,insertBefore\)/,"legacy region disclosures add a toggle without moving React-owned list children");
assert.match(helperCss,/1504px/,"sister map hosts and finder match the measured 1504px HU content width");
assert.match(helperCss,/max-height: 320px/,"sister maps keep HU's 320px desktop map height");
assert.match(fs.readFileSync(path.join(__dirname,"build-runtime.cjs"),"utf8"),/szakmester.*fachmeister.*mojmajstor.*werkbijons.*masterbun.*dobrymistrz/,"the full six-site runtime bundle list is restored");
for (const [file,checks] of [
  ["../../artifacts/fachmeister/src/pages/FachHomeCategoryBrowser.tsx",[/visible\.slice\(0, 8\)/,/data-compact-native/,/data-nmf-category/,/masterSearchHref/]],
  ["../../artifacts/mojmajstor/src/pages/CountryHomeCategoryBrowser.tsx",[/visible\.slice\(0, 8\)/,/data-compact-native/,/data-nmf-category/,/category/]],
  ["../../artifacts/werkbijons/src/components/HomeCategoryMapBrowser.tsx",[/visibleParents\.slice\(0, 8\)/,/data-compact-native/,/data-nmf-category/,/vakgebied/,/provincie/]],
]) {
  const source=fs.readFileSync(path.join(__dirname,file),"utf8");
  checks.forEach(pattern=>assert.match(source,pattern,`${file} must render the compact home selector`));
}
for (const [file,summary] of [
  ["../../artifacts/werkbijons/src/components/NetherlandsMap.tsx","Toon alle 12 provincies"],
  ["../../artifacts/fachmeister/src/components/home/GermanyMap.tsx","Alle 16 Bundesländer anzeigen"],
  ["../../artifacts/fachmeister/src/components/home/AustriaMap.tsx","Alle 9 Bundesländer anzeigen"],
]) {
  const source=fs.readFileSync(path.join(__dirname,file),"utf8");
  assert.ok(source.includes("<details")&&source.includes("<summary")&&source.includes(summary),`${file} exposes a localized, initially-closed region disclosure`);
  assert.equal(source.includes("<details open"),false,`${file} does not expand the region list by default`);
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"map-finder-test-"));
try {
 fs.mkdirSync(path.join(tmp,"php"));fs.mkdirSync(path.join(tmp,"admin-data"));
 const file=path.join(tmp,"php/search.php");fs.copyFileSync(path.join(__dirname,"master-search.php"),file);
const fixtures=[{id:1,name:"Approved fixture",status:"approved",country:"HU",county:"Pest",category:"Asztalos",subcategory:"Egyedi bútor",subcategories:[{slug:"egyedi-butor",phone:"PRIVATE"}],phone:"PRIVATE"},
 {id:2,name:"Pending fixture",status:"pending"},{id:3,name:"Inactive fixture",active:"false"},
 {id:4,name:"Foreign fixture",country:"DE"},{id:5,name:"Rejected fixture",rejected:"true"},
 {id:6,name:"Unapproved fixture",approved:false}];
 fs.writeFileSync(path.join(tmp,"admin-data/approved-masters.json"),JSON.stringify(fixtures));
 const payload=JSON.parse(cp.execFileSync("php",["-r",`$_GET['country']='hu'; require '${file}';`],{encoding:"utf8"}));
 assert.equal(payload.total,1);assert.equal(payload.items[0].title,"Approved fixture");assert.equal("phone" in payload.items[0],false);
 assert.equal(payload.items[0].subcategory,"Egyedi bútor");
 assert.equal(payload.items[0].subcategories[0].slug,"egyedi-butor");
 assert.equal("phone" in payload.items[0].subcategories[0],false);
 assert.equal(core.validateFeed(payload,"hu").length,1);
 const foreign=JSON.parse(cp.execFileSync("php",["-r",`$_GET['country']='de'; require '${file}';`],{encoding:"utf8"}));
 assert.equal(foreign.error,"Invalid country or method");
fs.mkdirSync(path.join(tmp,"data"));
fs.copyFileSync(path.join(__dirname,"../../artifacts/szakmester/public/php/subcategories.php"),path.join(tmp,"php/subcategories.php"));
fs.writeFileSync(path.join(tmp,"data/categories.json"),JSON.stringify([
 {slug:"asztalos",isActive:true},{slug:"epito",isActive:true},{slug:"hidden",isActive:false}
]));
fs.writeFileSync(path.join(tmp,"admin-data/subcategories.json"),JSON.stringify([
 {id:11,parentSlug:"asztalos",slug:"egyedi",name:"Egyedi bútor",privateNote:"DO_NOT_PROJECT"},
 {id:12,parentSlug:"epito",slug:"egyedi",name:"Egyedi építés"},
 {id:13,parentSlug:"hidden",slug:"rejtett",name:"Hidden"}
]));
const childFile=path.join(tmp,"php/subcategories.php");
const all=JSON.parse(cp.execFileSync("php",["-r",`$_SERVER['REQUEST_METHOD']='GET'; $_GET['all']='1'; require '${childFile}';`],{encoding:"utf8"}));
assert.equal(all.length,2,"only children of public active categories are searchable");
assert.equal(new Set(all.map(r=>r.parentSlug+":"+r.slug)).size,2,"same child slug under two parents stays unambiguous");
assert.equal(all.every(r=>Object.keys(r).sort().join(",")==="id,name,parentSlug,slug"),true,"owner-only fields do not leave the all-children projection");
const parentRows=JSON.parse(cp.execFileSync("php",["-r",`$_SERVER['REQUEST_METHOD']='GET'; $_GET['parent']='asztalos'; require '${childFile}';`],{encoding:"utf8"}));
assert.equal(parentRows.length,1,"existing parent-specific public endpoint remains available");
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
// Exercise the production controller with lightweight DOM doubles; never write fixtures to a website.
const events=new Map(),callbacks=[],location=new URL("https://example.nl/?script=cyr#/srbija");
const group={tagName:"g",getAttribute:k=>k==="aria-pressed"?"false":null,
  addEventListener:(key,fn)=>events.set("g:"+key,fn),removeEventListener:()=>{}};
const shape={tagName:"path",closest:()=>group,getAttribute:k=>k==="d"?"M 1 2 L 3 4":k==="aria-pressed"?"false":null,
  addEventListener:(key,fn)=>events.set("path:"+key,fn),removeEventListener:()=>{}};
const button={tagName:"BUTTON",getAttribute:k=>k==="aria-pressed"?"true":k==="aria-label"?"Provincie Drenthe":null,
  querySelector:()=>({textContent:"Drenthe"}),textContent:"Drenthe +",
  addEventListener:(key,fn)=>events.set("button:"+key,fn),removeEventListener:()=>{}};
const section={querySelectorAll:()=>[button]},svg={contains:node=>node===group,closest:key=>key==="section"?section:null,
  parentElement:section,matches:()=>true,querySelectorAll:()=>[shape]};
  let fetchCalls=0;
  const browser={URL,URLSearchParams,AbortController,WeakMap,Map,console,location,requestAnimationFrame:fn=>callbacks.push(fn),
  history:{state:null,replaceState:(_state,_title,url)=>{location.href=url.href;}},
  document:{currentScript:{dataset:{site:"werkbijons"},src:"https://example.nl/js/map-finder.js"},
    querySelector:()=>null,querySelectorAll:key=>key==="svg"?[svg]:key.includes("svg")?[svg]:[button],addEventListener:()=>{}},NetworkMapFinderCore:core};
  browser.window=browser;browser.fetch=()=>{fetchCalls++;return new Promise(()=>{});};browser.addEventListener=()=>{};
const notifications=[];browser.PopStateEvent=function(type){this.type=type;};browser.dispatchEvent=event=>notifications.push(event.type);
const controller=fs.readFileSync(path.join(__dirname,"controller.js"),"utf8")
    .replace("})( );","window.__test={findNativeMap:findNativeMap,bindNative:bindNative,chooseRegion:chooseRegion,handleHomeTradeClick:handleHomeTradeClick,associateHomeTradeLinks:associateHomeTradeLinks,query:query,setCurrent:function(value){current=value;}};})( );");
vm.runInNewContext(controller,browser);
assert.equal(browser.__test.query().get("script"),"cyr");
const native=browser.__test.findNativeMap({map:{regions:[{id:"Drenthe",name:"Drenthe",units:["M 1 2 L 3 4"]}]}});
assert.equal(native.ids.get(button),"Drenthe");
assert.equal(native.ids.get(group),"Drenthe");
const instance={native,region:"",category:"10",request:0,view:{setRegion:()=>{},setState:()=>{}}};
browser.__test.setCurrent(instance);browser.__test.bindNative(instance);
events.get("button:click")({timeStamp:10});
assert.equal(instance.region,"Drenthe");
assert.equal(new URLSearchParams(location.search).get("region"),"Drenthe");
assert.equal(new URLSearchParams(location.hash.split("?")[1]).get("region"),"Drenthe");
assert.equal(new URLSearchParams(location.search).get("script"),"cyr");
callbacks.shift()();
assert.equal(notifications[0],"popstate");
const beforeKeyboard=instance.request;
events.get("button:keydown")({key:"Enter",timeStamp:11});
assert.equal(instance.request,beforeKeyboard);
events.get("g:click")({timeStamp:12});
assert.equal(instance.region,"");
// Clearing a Dutch URL-selected province must reset local state, not toggle it
// on by synthesizing another click after reload.
const nativeResetEvents=[];
group.dispatchEvent=event=>nativeResetEvents.push({type:event.type,key:event.key});
browser.KeyboardEvent=function(type,options){this.type=type;Object.assign(this,options);};
instance.region="Drenthe";
browser.__test.chooseRegion(instance,"");
assert.equal(instance.region,"");
assert.deepEqual(nativeResetEvents,[{type:"keydown",key:"Escape"}]);
assert.equal(browser.__test.query().get("region"),null);
  const legacyAttributes={href:"/category/asztalos"};
  const legacyAnchor={href:"/category/asztalos",textContent:"Asztalos",getAttribute:key=>legacyAttributes[key]??null,setAttribute:(key,value)=>{legacyAttributes[key]=value;}};
  browser.__test.associateHomeTradeLinks({config:{categories:[category]}},{catalog:{querySelectorAll:()=>[legacyAnchor]}});
  assert.equal(legacyAttributes["data-nmf-category"],"10","the live legacy card maps to the actual category using its local label");
  assert.equal(legacyAttributes.href,"/category/asztalos","legacy navigation href remains untouched as the native fallback");
  let helperState="";
  let appliedCategory="";
  let scrolled=false;
  instance.region="Drenthe";instance.category="";
  instance.config={code:"nl",locale:"nl",publicOrigin:"https://example.nl",map:{regions:[{id:"Drenthe",name:"Drenthe"}]},categories:[category]};
  browser.NetworkMapFinderSubcategories={nl:[]};
  instance.root={querySelector:()=>({scrollIntoView:()=>{scrolled=true;},focus:()=>{}})};
  instance.view={setRegion:()=>{},setCategory:id=>{appliedCategory=id;},setSubcategories:()=>{},setState:value=>{helperState=value;}};
  browser.__test.setCurrent(instance);
  const tradeLink={target:"",getAttribute:key=>key==="data-nmf-category"?"10":null,hasAttribute:()=>false,closest:()=>tradeLink};
  let prevented=false,propagationStopped=false;
  browser.__test.handleHomeTradeClick({target:tradeLink,button:0,defaultPrevented:false,preventDefault:()=>{prevented=true;},stopPropagation:()=>{propagationStopped=true;}});
  assert.equal(prevented,true,"selected-region home trade cards stay in the current home and run the helper");
  assert.equal(propagationStopped,true,"Wouter cannot route away before the async home search finishes");
  assert.equal(instance.category,"10");assert.equal(appliedCategory,"10");
  assert.equal(browser.__test.query().get("region"),"Drenthe");
  assert.equal(browser.__test.query().get("category"),"10");
  await Promise.resolve();
  assert.equal(helperState,"loading","the existing approved-feed search enters its loading state after child options load");
  assert.equal(fetchCalls,2,"the home trade-card click invokes the existing public approved-feed request");
  assert.equal(scrolled,false,"the result scroll runs after the async feed response");
// Conservative old-bundle fallback: only a named Dutch map root and its labelled paths.
const oldPath={tagName:"path",textContent:"",getAttribute:key=>key==="d"?"M OLD GEOMETRY":key==="aria-label"?"Drenthe":null,
  querySelector:()=>null,closest:()=>oldPath,addEventListener:()=>{},removeEventListener:()=>{}};
const oldSvg={tagName:"svg",children:[],matches:selector=>selector===".home-category-map-browser__map-content svg",
  querySelectorAll:selector=>selector.includes("button[aria-pressed]")?[]:[oldPath],closest:()=>null,contains:node=>node===oldPath,parentElement:section};
const mapRoot={querySelectorAll:()=>[]},host={dataset:{},classList:{add:()=>{},remove:()=>{}},contains:()=>true};
const catalog={querySelector:()=>null},mapConfig={code:"nl",map:{regions:[{id:"Drenthe",name:"Drenthe",aliases:["Drenthe"],units:["M CURRENT GEOMETRY"]}]}};
browser.document.querySelector=selector=>selector===".home-category-map-browser__map"?mapRoot:
  selector===".home-category-map-browser"?host:selector===".home-category-map-browser__catalog"?catalog:null;
browser.document.querySelectorAll=selector=>selector===".home-category-map-browser__map-content svg"?[oldSvg]:[];
assert.equal(browser.__test.findNativeMap(mapConfig).ids.get(oldPath),"Drenthe");
  console.log("PASS: approved-feed filtering/privacy, home-card search interception, local filtered destinations, region disclosures, map geometry, six-site target parity, and country-script preservation.");
})().catch(error => { console.error(error); process.exitCode = 1; });