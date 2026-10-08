const fs=require("node:fs/promises"),path=require("node:path"),{createRequire}=require("node:module");
const {execFileSync}=require("node:child_process");
const req=createRequire(path.resolve("artifacts/szakmester/package.json"));
const {PDFDocument,rgb,drawText}=req("pdf-lib"),fontkit=req("@pdf-lib/fontkit");
const root=path.resolve("artifacts/szakmester/public/job-seeker-resources"),work=path.resolve(".local/matching-cv-build");
async function run(){
  const manifest=JSON.parse(await fs.readFile(path.join(root,"manifest.json"),"utf8"));
  for(const [i,item]of manifest.cv.entries()){
    const stem=`oneletrajz-${String(i+1).padStart(2,"0")}-profi`,next=stem+"-matching";
    const fields=JSON.parse(await fs.readFile(path.join(work,stem+"-fields.json"),"utf8"));
    const document=await PDFDocument.load(await fs.readFile(path.join(work,stem+"-artwork.pdf")));
    document.registerFontkit(fontkit);
    const fonts={};
    async function fontFor(name){
      const sans=/Sans/.test(name),bold=/Bold/.test(name);
      const fontName=`DejaVu${sans?"Sans":"Serif"}${bold?"-Bold":""}`;
      if(!fonts[fontName]){
        fonts[fontName]=await document.embedFont(await fs.readFile(`/usr/share/fonts/truetype/dejavu/${fontName}.ttf`),{subset:false});
        // Ensure common new Hungarian/European input is represented in the font map.
        fonts[fontName].encodeText("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ÁÉÍÓÖŐÚÜŰáéíóöőúüűÄäßÇçÑñ€@+–—./,:;()[]");
      }
      return fonts[fontName];
    }
    for(const [n,spec]of fields.entries()){
      const page=document.getPage(spec.page),height=page.getHeight(),box=spec.bbox;
      const x=box[0]-.6,y=height-box[3]-.6,width=(spec.fieldRight||box[2])-box[0]+1.2,fieldHeight=box[3]-box[1]+1.2;
      const font=await fontFor(spec.font),field=document.getForm().createTextField("cv_"+String(n+1).padStart(2,"0"));
      field.setText(spec.lines.map(l=>l.text).join("\n"));
      field.setMaxLength(3000);
      if(spec.lines.length>1)field.enableMultiline();
      field.addToPage(page,{x,y,width,height:fieldHeight,borderWidth:0,font,backgroundColor:rgb(...spec.background.map(v=>v/255)),
        textColor:rgb(((spec.color>>16)&255)/255,((spec.color>>8)&255)/255,(spec.color&255)/255)});
      field.setFontSize(spec.size);
      // Initial appearance exactly follows the chosen Word-export artwork.
      field.updateAppearances(font,()=>spec.lines.flatMap(line=>drawText(font.encodeText(line.text),{
        color:rgb(((spec.color>>16)&255)/255,((spec.color>>8)&255)/255,(spec.color&255)/255),
        font:font.name,size:spec.size,x:line.origin[0]-x,y:height-line.origin[1]-y,
        rotate:{type:"degrees",angle:0},xSkew:{type:"degrees",angle:0},ySkew:{type:"degrees",angle:0}
      })));
    }
    document.setSubject("Az előnézettel azonos, offline kitölthető önéletrajz. A kép Word/Pages fájlban cserélhető.");
    await fs.writeFile(path.join(root,next+".pdf"),await document.save({updateFieldAppearances:false}));
    for(const ext of ["docx","doc","rtf"])await fs.copyFile(path.join(root,stem+"."+ext),path.join(root,next+"."+ext));
    execFileSync("pdftoppm",["-f","1","-singlefile","-scale-to","1150","-png",path.join(root,next+".pdf"),path.join(root,next)],{stdio:"pipe"});
    item.legacyPreview=`job-seeker-resources/${item.id}.png`;
    for(const [field,ext]of Object.entries({pdf:"pdf",preview:"png",docx:"docx",doc:"doc",rtf:"rtf"}))item[field]=`job-seeker-resources/${next}.${ext}`;
    item.pdfEditable=true;item.formatSet="matching";item.editableFieldCount=fields.length;
  }
  manifest.version=3;
  await fs.writeFile(path.join(root,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
  console.log("10 matching editable PDFs, Word DOCX/DOC, Mac-compatible RTF and matching previews generated.");
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={run};
