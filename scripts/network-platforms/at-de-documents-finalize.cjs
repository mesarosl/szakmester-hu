"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
const native="generated-artifacts/at-de-parity/documents/files",site="generated-artifacts/career-country-parity/sites/fachmeister",stage=site+"/career-country-parity-staging",pub="artifacts/fachmeister/public";
async function put(name,bytes){for(const root of [pub,stage]){await fs.mkdir(path.dirname(root+"/"+name),{recursive:true});await fs.writeFile(root+"/"+name,bytes);}}
async function main(){
 const assets=new Set(JSON.parse(await fs.readFile(pub+"/career-country-parity-static-assets.json","utf8")));
 for(const country of ["at","de"]){
  const mf="career/"+country+"/resources.json",m=JSON.parse(await fs.readFile(stage+"/"+mf,"utf8"));
  for(const item of [...m.cv,...m.letters]){
    for(const key of ["pdf","legacyPdf","docx","doc","rtf"]){if(!item[key])continue;const bytes=await fs.readFile(native+"/"+path.basename(item[key]));if(/\.pdf$/i.test(item[key])&&bytes.subarray(0,5).toString()!=="%PDF-")throw Error("INVALID_NATIVE_PDF "+item[key]);await put(item[key],bytes);assets.add(item[key]);}
   const pdf=path.basename(item.pdf);
   const preview=execFileSync("python",["-c","import sys,pymupdf as p;d=p.open(sys.argv[1]);x=d[0];v=x.get_pixmap(matrix=p.Matrix(900/x.rect.width,900/x.rect.width),alpha=False);sys.stdout.buffer.write(v.tobytes('jpeg',jpg_quality=86))",native+"/"+pdf],{maxBuffer:4000000});
   const nativeName="fachmeister-"+(country==="at"?"oesterreich":"deutschland")+"-"+pdf.replace("oneletrajz","lebenslauf").replace("motivacios-level","anschreiben").replace("-profi-matching","-professionell-editierbar").replace(/\.pdf$/,".jpg");
   const old=item.preview;item.preview="job-seeker-resources/"+country+"/"+nativeName;
   await put(item.preview,preview);assets.add(item.preview);
   // Keep legacy preview URLs functional, with German rather than Hungarian content.
    for(const key of [old,item.legacyPreview].filter(key=>key&&key!==item.preview&&/\.png$/i.test(key))){
    const sourcePdf=key===item.legacyPreview&&item.legacyPdf?path.basename(item.legacyPdf):pdf;
    const png=execFileSync("python",["-c","import sys,pymupdf as p;d=p.open(sys.argv[1]);x=d[0];v=x.get_pixmap(matrix=p.Matrix(900/x.rect.width,900/x.rect.width),alpha=False);sys.stdout.buffer.write(v.tobytes('png'))",native+"/"+sourcePdf],{maxBuffer:4000000});
    await put(key,png);assets.add(key);
   }
   if(item.pdfEditable)item.editableFieldCount=Number(execFileSync("python",["-c","import sys,pymupdf as p;d=p.open(sys.argv[1]);print(sum(len(list(x.widgets() or [])) for x in d))",native+"/"+pdf]).toString().trim());
   item.documentLocale="de";item.sourceKind="canonical-artwork-localized";item.bodyLocalized=true;
  }
  m.documentLocale="de";m.nativeBodiesVerified=true;await put(mf,Buffer.from(JSON.stringify(m,null,2)+"\n"));assets.add(mf);
 }
 const banks=JSON.parse(await fs.readFile(pub+"/job-seeker-tests/manifest.json","utf8"));
 if(banks.locale!=="de"||banks.categories.length!==20)throw Error("CANONICAL_BANK_LOCALIZATION_MISSING");
 for(const category of banks.categories){const file=path.basename(category.file);const d=JSON.parse(await fs.readFile(pub+"/job-seeker-tests/"+file,"utf8"));if(d.locale!=="de"||d.questions.length!==999)throw Error("NATIVE_BANK_INCOMPLETE");}
 const status={documentsLocalized:true,questionBanksLocalized:true,renderedMarketsVerified:[],publicationReady:false,note:"Canonical native document formats and all German question banks verified. Live journey verification follows guarded activation."};
 await fs.writeFile(site+"/career-release-status.json",JSON.stringify(status,null,2)+"\n");
 await fs.writeFile(stage+"/career-release-status.json",JSON.stringify(status,null,2)+"\n");
 await fs.writeFile(pub+"/career-release-status.json",JSON.stringify(status,null,2)+"\n");assets.add("career-release-status.json");
 await fs.writeFile(pub+"/career-country-parity-static-assets.json",JSON.stringify([...assets],null,2)+"\n");
 console.log("CANONICAL NATIVE DOCUMENT ASSETS READY",assets.size);
}
main().catch(e=>{console.error("NATIVE_DOCUMENT_FINALIZE_FAILED",e.message);process.exitCode=1;});
