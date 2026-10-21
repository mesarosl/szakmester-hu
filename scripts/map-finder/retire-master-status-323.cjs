"use strict";
const ts=require("typescript");
const{publishBundleTransform}=require("../hu-public-repair/publish-footer-category-label.cjs");
function removeMasterStatus(source){
 const tree=ts.createSourceFile("live.js",source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),matches=[];
 function visit(node){
  if(ts.isCallExpression(node)&&node.arguments.length>=2&&ts.isStringLiteral(node.arguments[0])&&node.arguments[0].text==="section"&&ts.isObjectLiteralExpression(node.arguments[1])){
   if(node.arguments[1].properties.some(p=>ts.isPropertyAssignment(p)&&p.name.getText(tree)==="className"&&ts.isStringLiteral(p.initializer)&&p.initializer.text==="master-search__availability"))matches.push(node);
  }
  ts.forEachChild(node,visit);
 }
 visit(tree);
 if(matches.length!==1)throw Error("Expected exactly one 3.23 availability section, found "+matches.length);
 const node=matches[0];
 return source.slice(0,node.getStart(tree))+"null"+source.slice(node.end);
}
module.exports={removeMasterStatus};
if(require.main===module)publishBundleTransform({transformBundle:removeMasterStatus,assetTag:"without-master-status"}).catch(e=>{console.error(e.message);process.exitCode=1});
