"use strict";
const ts=require("typescript");
function literal(node){
  if(ts.isStringLiteral(node)||ts.isNumericLiteral(node))return ts.isStringLiteral(node)?node.text:Number(node.text);
  if(node.kind===ts.SyntaxKind.TrueKeyword)return true;
  if(node.kind===ts.SyntaxKind.FalseKeyword)return false;
  if(ts.isArrayLiteralExpression(node))return node.elements.map(literal);
  if(ts.isObjectLiteralExpression(node))return Object.fromEntries(node.properties.map(p=>{
    if(!ts.isPropertyAssignment(p)||!p.name.text)throw new Error("NON_LITERAL_CATEGORY");
    return [p.name.text,literal(p.initializer)];
  }));
  throw new Error("NON_LITERAL_CATEGORY");
}
function parse(text){
  const sf=ts.createSourceFile("live.js",text,ts.ScriptTarget.ESNext,true,ts.ScriptKind.JS);
  if(sf.parseDiagnostics.length)throw new Error("INVALID_BUNDLE_SYNTAX");
  const variables=new Map(),functions=new Map();
  for(const statement of sf.statements){
    if(ts.isVariableStatement(statement))for(const d of statement.declarationList.declarations)
      if(ts.isIdentifier(d.name))variables.set(d.name.text,d);
    if(ts.isFunctionDeclaration(statement)&&statement.name)functions.set(statement.name.text,statement);
  }
  const group=variables.get("CATEGORY_GROUPS$1");
  if(!group?.initializer||!ts.isArrayLiteralExpression(group.initializer))throw new Error("CATEGORY_CONSTANT_CHANGED");
  return {sf,variables,functions,groups:literal(group.initializer)};
}
function baseRows(text){
  const {groups}=parse(text);let id=0;
  return groups.flatMap(g=>g.items.map((r,index)=>({
    id:++id,
    slug:r.id,name:r.label,icon:r.id,group:g.id,isActive:true,sortOrder:index,
  })));
}
function patch(text,records,site){
  const {sf,variables,functions,groups}=parse(text),changes=[];
  const workerGroups=groups.map(group=>({...group,items:records.filter(r=>r.isActive&&r.group===group.id).map(r=>({
    ...(group.items.find(i=>i.id===r.slug)||group.items[0]),id:r.slug,label:r.name,
    emoji:group.items.find(i=>i.id===r.slug)?.emoji||group.emoji,
  }))}));
  const refs=new Map([["CATEGORY_GROUPS$1","__worker_profession_groups"],
    ["MUNKAS_CATEGORIES","__worker_profession_items"],["MUNKAKERESO_SPECIALTIES","__worker_profession_labels"],
    ["ALL_CATEGORIES","__worker_profession_items"],["idFromLabel","__worker_profession_id_from_label"]]);
  const workers=["MunkatKeresok","MunkakersoRegisztracio"];
  const dependencies=new Map();
  function variableRefs(node){
    const names=new Set();
    function visit(n){
      if(ts.isIdentifier(n)&&variables.has(n.text)){
        const p=n.parent;
        if(!(ts.isPropertyAccessExpression(p)&&p.name===n)&&!(ts.isPropertyAssignment(p)&&p.name===n))names.add(n.text);
      }
      ts.forEachChild(n,visit);
    }
    visit(node);return names;
  }
  function related(name,seen=new Set()){
    if(refs.has(name))return true;
    if(seen.has(name))return false;
    const d=variables.get(name);if(!d?.initializer)return false;
    seen=new Set([...seen,name]);
    return [...variableRefs(d.initializer)].some(n=>related(n,seen));
  }
  function rewriteExpression(node){
    let result=node.getText(sf);const edits=[];
    function visit(n){if(ts.isIdentifier(n)&&refs.has(n.text)){
      const p=n.parent;
      if(!(ts.isPropertyAccessExpression(p)&&p.name===n)&&!(ts.isPropertyAssignment(p)&&p.name===n))
        edits.push({start:n.getStart(sf)-node.getStart(sf),end:n.end-node.getStart(sf),text:refs.get(n.text)});
    }ts.forEachChild(n,visit);}
    visit(node);
    for(const e of edits.sort((a,b)=>b.start-a.start))result=result.slice(0,e.start)+e.text+result.slice(e.end);
    return result;
  }
  const cloned=[];
  function clone(name){
    if(refs.has(name))return;
    const node=variables.get(name)?.initializer;if(!node||!related(name))return;
    for(const dependency of variableRefs(node))if(related(dependency))clone(dependency);
    const replacement="__worker_profession_alias_"+cloned.length;
    refs.set(name,replacement);
    cloned.push(`const ${replacement}=${rewriteExpression(node)};\n`);
  }
  for(const name of workers){
    const fn=functions.get(name);if(!fn)throw new Error("WORKER_COMPONENT_CHANGED");
    for(const dependency of variableRefs(fn.body))if(related(dependency))clone(dependency);
  }
  for(const name of workers){
    const fn=functions.get(name);
    if(!fn)throw new Error("WORKER_COMPONENT_CHANGED");
    let count=0;
    function walk(node){
      if(ts.isIdentifier(node)&&refs.has(node.text)){
        const parent=node.parent;
        if(ts.isPropertyAccessExpression(parent)&&parent.name===node)return;
        if(ts.isPropertyAssignment(parent)&&parent.name===node)return;
        changes.push({start:node.getStart(sf),end:node.end,text:refs.get(node.text)});count++;
      }
      ts.forEachChild(node,walk);
    }
    walk(fn.body);
    if(!count)throw new Error("WORKER_REFERENCE_NOT_FOUND");
  }
  const render=sf.statements.find(s=>ts.isExpressionStatement(s)&&s.getText(sf).includes(".render("));
  if(!render)throw new Error("RENDER_ENTRY_CHANGED");
  const dictionary=Object.fromEntries(records.filter(r=>r.slug.startsWith("worker-")).map(r=>[r.slug,r.names||{}]));
  const localization=site==="mojmajstor"
    ? `const __worker_profession_dictionary=${JSON.stringify(dictionary)};\n`+
      `function __worker_profession_locale(){const u=new URL(location.href),parts=(u.pathname+"/"+u.hash).split("/");if(parts.some(p=>/^rs-(cir|cyrl)$/.test(p)))return "sr-Cyrl";const c=[u.searchParams.get("country"),...parts,localStorage.getItem("mojmajstor-country")].find(c=>["si","hr","rs","me","ba","mk"].includes(c));const lang=document.documentElement.lang;if(c==="rs")return /Cyrl|cir/i.test(lang)?"sr-Cyrl":"sr-Latn";return ({si:"sl",hr:"hr",me:"me",ba:"bs",mk:"mk"})[c]||"hr";}\n`+
      `for(const group of __worker_profession_groups)for(const item of group.items){const names=__worker_profession_dictionary[item.id];if(names){const old=item.label;Object.defineProperty(item,"label",{enumerable:true,get(){return names[__worker_profession_locale()]||old;}});}}\n`
    : "";
  const prefix=`\n/* Independent jobseeker catalogue; master constants above remain byte-identical. */\n`+
    `const __worker_profession_groups=${JSON.stringify(workerGroups)};\n`+localization+
    `const __worker_profession_items=__worker_profession_groups.flatMap(g=>g.items);\n`+
    `const __worker_profession_labels=[];__worker_profession_items.forEach((item,i)=>Object.defineProperty(__worker_profession_labels,i,{enumerable:true,configurable:true,get(){return item.label;}}));\n`+
    `const __worker_profession_id_from_label=label=>__worker_profession_items.find(i=>i.label===label)?.id;\n`+cloned.join("");
  changes.push({start:render.getStart(sf),end:render.getStart(sf),text:prefix});
  let output=text;
  for(const change of changes.sort((a,b)=>b.start-a.start))output=output.slice(0,change.start)+change.text+output.slice(change.end);
  // The actual live master catalogue, not the current source, is the protected baseline.
  const after=parse(output);
  if(JSON.stringify(after.groups)!==JSON.stringify(groups))throw new Error("MASTER_CONSTANT_CHANGED");
  for(const name of ["Munkaborze","MesterségekLeirasa","KategoriaLeiras","MesterRegisztracio","HirdetesFeladasa"]){
    const old=functions.get(name),next=after.functions.get(name);
    if(old&&old.getText(sf)!==next?.getText(after.sf))throw new Error("MASTER_COMPONENT_CHANGED");
  }
  return output;
}
module.exports={parse,baseRows,patch};
