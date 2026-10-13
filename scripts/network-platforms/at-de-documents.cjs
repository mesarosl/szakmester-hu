"use strict";
const fs=require("node:fs/promises"),{execFileSync}=require("node:child_process"),{translate,isHuman}=require("./at-de-question-localization.cjs");
async function main(){
 execFileSync("python",["scripts/network-platforms/at-de-documents.py","extract"],{stdio:"inherit"});
 const out="generated-artifacts/at-de-parity/documents",texts=JSON.parse(await fs.readFile(out+"/texts.json","utf8"));
 // Document headings without accents (e.g. SZAKMAI TAPASZTALAT) are human
 // content too; the question-generator detector is deliberately narrower.
 await translate(texts.filter(t=>/\p{L}/u.test(t)&&!/^[-+0-9@.\s]+$/.test(t)),out+"/de-text.json");
 execFileSync("python",["scripts/network-platforms/at-de-documents.py","render"],{stdio:"inherit",timeout:300000});
 const dir=process.cwd()+"/"+out+"/files";
 for(const format of ["doc:MS Word 97","rtf:Rich Text Format"]){
  execFileSync("libreoffice",["-env:UserInstallation=file:///tmp/fachmeister-native-documents","--headless","--convert-to",format,"--outdir",dir,...(await fs.readdir(dir)).filter(f=>f.endsWith(".docx")).map(f=>dir+"/"+f)],{stdio:"inherit",timeout:300000});
 }
 for(const file of (await fs.readdir(dir)).filter(f=>f.endsWith(".docx")))for(const extension of ["doc","rtf"]){
  const generated=dir+"/"+file.replace(/\.docx$/,"."+extension);
  if(!(await fs.stat(generated).catch(()=>null))?.size)throw Error("OFFICE_CONVERSION_MISSING "+file+" "+extension);
 }
 console.log("GERMAN DOCUMENT FORMATS COMPLETE");
}
main().catch(e=>{console.error("NATIVE_DOCUMENTS_FAILED",e.message);process.exitCode=1;});
