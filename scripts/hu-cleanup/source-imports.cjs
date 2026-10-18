"use strict";
// Conservative source-only removal candidates. No files are deleted.
const fs=require("node:fs/promises"),path=require("node:path"),ts=require("typescript");
const root=process.cwd(),excluded=new Set(["node_modules","public","dist","dist-static",".git","vendor"]);
async function walk(dir){
 const out=[];
 for(const e of await fs.readdir(dir,{withFileTypes:true})){
  if(e.isSymbolicLink()||excluded.has(e.name)||e.name.startsWith("."))continue;
  const file=path.join(dir,e.name);
  if(e.isDirectory())out.push(...await walk(file));
  else if(/\.(?:tsx?|[cm]?js)$/.test(file))out.push(file);
 }
 return out;
}
(async()=>{
 const files=[...await walk("artifacts"),...await walk("lib"),...await walk("scripts")];
 const target="artifacts/szakmester/src/components/ui/";
 const candidates=files.filter(f=>f.startsWith(target)&&f.endsWith(".tsx"));
 const incoming=new Map(candidates.map(f=>[path.resolve(f),new Set()]));
 const dynamic=[];
 for(const file of files){
  const text=await fs.readFile(file,"utf8");
  const source=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true);
  const artifact=file.match(/^artifacts\/[^/]+/)?.[0];
  const options={moduleResolution:ts.ModuleResolutionKind.Bundler,baseUrl:path.resolve(artifact||"."),
   paths:{"@/*":["src/*"]},allowJs:true};
  function visit(node){
   let spec=null;
   if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteralLike(node.moduleSpecifier))spec=node.moduleSpecifier.text;
   if(ts.isCallExpression(node)&&(node.expression.kind===ts.SyntaxKind.ImportKeyword||node.expression.getText(source)==="require")){
    if(node.arguments[0]&&ts.isStringLiteralLike(node.arguments[0]))spec=node.arguments[0].text;
    else if(file.startsWith("artifacts/szakmester/src/"))dynamic.push({file,kind:"nonliteral module import"});
   }
   if(spec){
    const resolved=ts.resolveModuleName(spec,path.resolve(file),options,ts.sys).resolvedModule?.resolvedFileName;
    if(resolved&&incoming.has(path.resolve(resolved)))incoming.get(path.resolve(resolved)).add(file);
   }
   ts.forEachChild(node,visit);
  }
  visit(source);
  if(file.startsWith("artifacts/szakmester/src/")&&text.includes("import.meta.glob"))dynamic.push({file,kind:"module glob"});
  for(const candidate of candidates)if(text.includes(candidate)||text.includes(candidate.slice("artifacts/szakmester/".length)))incoming.get(path.resolve(candidate)).add(file);
 }
 const unused=[];
 for(const file of candidates)if(incoming.get(path.resolve(file)).size===0){
  const stat=await fs.stat(file);unused.push({file,bytes:stat.size});
 }
 const result={at:new Date().toISOString(),filesInspected:files.length,uiFilesChecked:candidates.length,
  unresolvedHuDynamicImports:dynamic,zeroIncomingReferenceCandidates:unused,
  deletionApproved:false,deleted:[],note:"Source candidates only. Check release/test dependencies and obtain approval before removal. Live JS remains untouched."};
 await fs.writeFile("generated-artifacts/hu-cleanup/source-imports.json",JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
})().catch(()=>{console.error("Source import audit incomplete; no deletion performed.");process.exitCode=1;});
