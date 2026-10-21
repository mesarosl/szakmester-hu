"use strict";
const ts=require("typescript");
const{publishBundleTransform}=require("../hu-public-repair/publish-footer-category-label.cjs");
function replaceMasterIntroWithMap(source){
 const tree=ts.createSourceFile("live.js",source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const found={hero:[],slot:[],main:[]};
 function visit(node){
  if(ts.isCallExpression(node)&&node.arguments.length>=2&&ts.isStringLiteral(node.arguments[0])&&ts.isObjectLiteralExpression(node.arguments[1])){
   const prop=node.arguments[1].properties.find(p=>ts.isPropertyAssignment(p)&&p.name.getText(tree)==="className"&&ts.isStringLiteral(p.initializer));
   if(prop){
    const kind={"master-search__hero":"hero","hu-master-search-slot":"slot","master-search":"main"}[prop.initializer.text];
    if(kind)found[kind].push({node,prop});
   }
  }
  ts.forEachChild(node,visit);
 }
 visit(tree);
 for(const [kind,rows]of Object.entries(found))if(rows.length!==1)throw Error("Expected one master "+kind);
 const hero=found.hero[0].node,slot=found.slot[0].node,main=found.main[0];
 if(!(main.node.pos<hero.pos&&hero.end<slot.pos&&slot.end<main.node.end))throw Error("Unexpected intro/map ownership");
 if(!slot.getText(tree).includes('"data-hu-master-search-slot"')||source.includes('"data-hu-map-replaces-intro"'))throw Error("Unexpected map slot baseline");
 const edits=[
  {a:hero.getStart(tree),b:hero.end,text:slot.getText(tree)},
  {a:slot.getStart(tree),b:slot.end,text:"null"},
  {a:main.prop.initializer.end,b:main.prop.initializer.end,text:', "data-hu-map-replaces-intro": "", "data-review-section": "3.8"'},
 ];
 for(const edit of edits.sort((a,b)=>b.a-a.a))source=source.slice(0,edit.a)+edit.text+source.slice(edit.b);
 return source;
}
module.exports={replaceMasterIntroWithMap};
if(require.main===module)publishBundleTransform({
 transformBundle:replaceMasterIntroWithMap,
 assetTag:"master-map-in-place",
 mapSource:"artifacts/szakmester/public/js/map-finder.js",
}).catch(e=>{console.error(e.message);process.exitCode=1});
