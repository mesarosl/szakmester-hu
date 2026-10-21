"use strict";
const ts=require("typescript");
const{publishBundleTransform}=require("../hu-public-repair/publish-footer-category-label.cjs");

function replaceLegacyMasterSearch(source){
 const tree=ts.createSourceFile("live.js",source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),matches=[];
 function visit(node){
  if(ts.isCallExpression(node)&&node.arguments.length>=2&&ts.isStringLiteral(node.arguments[0])&&node.arguments[0].text==="section"&&ts.isObjectLiteralExpression(node.arguments[1])){
   const props=node.arguments[1].properties;
   if(props.some(p=>ts.isPropertyAssignment(p)&&p.name.getText(tree)==="className"&&ts.isStringLiteral(p.initializer)&&p.initializer.text==="master-search__panel"))matches.push(node);
  }
  ts.forEachChild(node,visit);
 }
 visit(tree);
 if(matches.length!==1)throw Error("Expected exactly one obsolete master search section");
 const node=matches[0];
 if(!ts.isPropertyAccessExpression(node.expression))throw Error("Unexpected JSX runtime");
 const runtime=node.expression.expression.getText(tree);
 const replacement=runtime+'.jsx("div", { className: "hu-master-search-slot", "data-hu-master-search-slot": "" })';
 return source.slice(0,node.getStart(tree))+replacement+source.slice(node.end);
}
module.exports={replaceLegacyMasterSearch};
if(require.main===module)publishBundleTransform({
 transformBundle:replaceLegacyMasterSearch,
 assetTag:"interactive-master-search",
 mapSource:"artifacts/szakmester/public/js/map-finder.js",
}).catch(e=>{console.error(e.message);process.exitCode=1});
