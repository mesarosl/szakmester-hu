/* Genuine OOXML, binary Word DOC and RTF. Personalization stays on the user's device. */
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
const {createRequire}=require("node:module");
const siteRequire=createRequire(path.resolve("artifacts/szakmester/package.json"));
const {Packer}=siteRequire("docx");
const {samples}=require("./cv-professional-content.cjs");
const output=path.resolve("artifacts/szakmester/public/job-seeker-resources");
async function generate() {
  const {createCvDocument}=require("./cv-professional-renderer.cjs");
  const manifest=JSON.parse(await fs.readFile(path.join(output,"manifest.json"),"utf8"));
  if(manifest.cv.length!==10||manifest.letters.length!==5)throw Error("Existing 10 CV/5 letter contract required");
  const generated=[];
  for(const [i,sample]of samples.entries()){
    const id=`oneletrajz-${String(i+1).padStart(2,"0")}`;
    const name=id+"-profi";
    const photo=await fs.readFile(path.join(output,"portraits",id+".jpg"));
    const document=await createCvDocument(sample,photo);
    await fs.writeFile(path.join(output,name+".docx"),await Packer.toBuffer(document));
    generated.push({id,name,sample});
  }
  const files=generated.map(x=>path.join(output,x.name+".docx"));
  for(const format of ["pdf:writer_pdf_Export","doc:MS Word 97","rtf:Rich Text Format"]){
    const log=execFileSync("libreoffice",["-env:UserInstallation=file:///tmp/szakmester-cv-office","--headless","--convert-to",format,"--outdir",output,...files],{timeout:120000,encoding:"utf8",stdio:["ignore","pipe","pipe"],env:{...process.env,SAL_LOG:"-WARN"}});
    console.log(log.trim());
  }
  for(const {id,name,sample} of generated){
    for(const ext of ["docx","doc","rtf","pdf"])if((await fs.stat(path.join(output,name+"."+ext))).size<1000)throw Error("Incomplete export "+name+"."+ext);
    execFileSync("pdftoppm",["-f","1","-singlefile","-scale-to","1150","-png",path.join(output,name+".pdf"),path.join(output,name)],{timeout:30000,stdio:"pipe"});
    const item=manifest.cv.find(x=>x.id===id);
    if(!item)throw Error("Original sample missing "+id);
    item.legacyPdf=item.legacyPdf||item.pdf;
    Object.assign(item,{
      pdf:`job-seeker-resources/${name}.pdf`,preview:`job-seeker-resources/${name}.png`,
      docx:`job-seeker-resources/${name}.docx`,doc:`job-seeker-resources/${name}.doc`,
      rtf:`job-seeker-resources/${name}.rtf`,photo:true,designLabel:sample.designLabel,
      photoNotice:sample.photoNotice
    });
  }
  manifest.version=2;
  manifest.guidanceSources=[
    {title:"Europass – áttekinthető önéletrajz, fordított időrend és releváns tapasztalat",url:"https://europass.europa.eu/en/create-europass-cv"},
    {title:"Apple Pages – Word-dokumentum megnyitása Macen",url:"https://support.apple.com/guide/pages/open-or-close-a-document-tancdeedb11c/mac"}
  ];
  manifest.templateNotice="Saját szerkesztésű, Europass-ajánlásokhoz igazodó fiktív minták; nem hivatalos Europass-sablonok.";
  await fs.writeFile(path.join(output,"professional-cv-samples.json"),JSON.stringify({fictional:true,samples},null,2));
  await fs.writeFile(path.join(output,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
  execFileSync("python",["scripts/src/prepare-matching-cv-forms.py"],{stdio:"inherit"});
  await require("./generate-matching-cv-forms.cjs").run();
  console.log(JSON.stringify({enhancedCvs:10,formats:["docx","doc","rtf","editable-pdf"],legacyPdfsPreserved:true,lettersUnchanged:5}));
}
if(require.main===module)generate().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={generate};
