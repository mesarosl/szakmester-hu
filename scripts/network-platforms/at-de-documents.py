"""Localize the actual canonical sample artwork, not substitute CV designs."""
from pathlib import Path
import json, sys, zipfile, io
import xml.etree.ElementTree as ET
import pymupdf as pdf
import re

root=Path("artifacts/szakmester/public/job-seeker-resources")
out=Path("generated-artifacts/at-de-parity/documents")
out.mkdir(parents=True,exist_ok=True)
W="{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
def items(document):
    result=[]
    for n,page in enumerate(document):
        for block in page.get_text("dict")["blocks"]:
            if "lines" not in block: continue
            group=None
            for line in block["lines"]:
                spans=line["spans"]
                if not spans: continue
                text="".join(s["text"] for s in spans)
                if not text.strip(): continue
                s=spans[0];style=(s["font"],round(s["size"],2),s["color"])
                rect=pdf.Rect(line["bbox"])
                if group and group["style"]==style and abs(rect.x0-group["rect"][0])<3 and rect.y0-group["rect"][3]<5:
                    group["text"]+=" "+text;group["rect"]=list(pdf.Rect(group["rect"])|rect)
                else:
                    group={"page":n,"text":text,"rect":list(rect),"style":style}
                    result.append(group)
    return result
def paragraphs(data):
    tree=ET.fromstring(data)
    return [(p,[t for t in p.iter(W+"t")]) for p in tree.iter(W+"p")]
def brand(s):
    s=s.replace("www.szakmester.hu","www.fachmeister.eu").replace("Szakmester.hu","Fachmeister.eu").replace("SzakMester.hu","FachMeister.eu").replace("SZAKMESTER","FACHMEISTER").replace("FACHMEISTER.HU","FACHMEISTER.EU").replace("Dolgozzunk együtt!","Arbeiten wir zusammen!").replace("AI-PORTRÉ","KI-ILLUSTRATION")
    months={"január":"Januar","február":"Februar","március":"März","április":"April","május":"Mai","június":"Juni","július":"Juli","augusztus":"August","szeptember":"September","október":"Oktober","november":"November","december":"Dezember"}
    for hu,de in months.items():s=re.sub(r"\b"+hu+r"\b",de,s,flags=re.I)
    return s
if sys.argv[1]=="extract":
    texts=set(); inventory={}
    for file in root.glob("*.pdf"):
        if "-matching" in file.name: continue # derive from the current vector artwork
        doc=pdf.open(file);records=items(doc);inventory[file.name]=records
        texts.update(i["text"] for i in records)
        for page in doc:
            for widget in page.widgets() or []:
                if isinstance(widget.field_value,str):texts.add(widget.field_value)
    for file in root.glob("*.docx"):
        with zipfile.ZipFile(file) as z:
            for name in z.namelist():
                if name.startswith("word/") and name.endswith(".xml"):
                    try:
                        for _,ts in paragraphs(z.read(name)):
                            text="".join(t.text or "" for t in ts)
                            if text.strip():texts.add(text)
                    except ET.ParseError:pass
    (out/"inventory.json").write_text(json.dumps(inventory,ensure_ascii=False))
    (out/"texts.json").write_text(json.dumps(sorted(texts),ensure_ascii=False))
    print("CANONICAL DOCUMENT TEXTS",len(texts))
else:
    translations=json.loads((out/"de-text.json").read_text())
    inventory=json.loads((out/"inventory.json").read_text())
    native=out/"files";native.mkdir(exist_ok=True)
    def tr(s):
        t=brand(translations.get(s,s))
        return t.upper() if s.isupper() else t
    for name,records in inventory.items():
        doc=pdf.open(root/name)
        for page in doc:
            for widget in page.widgets() or []:
                if isinstance(widget.field_value,str):
                    widget.field_value=tr(widget.field_value);widget.update()
        changed=[i for i in records if tr(i["text"])!=i["text"]]
        for i in changed:doc[i["page"]].add_redact_annot(pdf.Rect(i["rect"]),fill=None)
        for page in doc:page.apply_redactions(images=0,graphics=0,text=0)
        fields=[]
        for i in records:
            page=doc[i["page"]];rect=pdf.Rect(i["rect"]);font,size,color=i["style"]
            # Keep the source line box and source color; fit longer German copy.
            fontname="debold" if "bold" in font.lower() else "deregular"
            fontfile="/usr/share/fonts/truetype/dejavu/DejaVuSans"+("-Bold" if fontname=="debold" else "")+".ttf"
            rgb=((color>>16&255)/255,(color>>8&255)/255,(color&255)/255)
            text=tr(i["text"])
            # A source heading's glyph bounds are not its column width. Use
            # available space, but never cross another text column or portrait.
            right=page.rect.width-30
            for other in records:
                if other["page"]!=i["page"] or other is i:continue
                r=pdf.Rect(other["rect"])
                if r.x0>=rect.x1-1 and r.y0<rect.y1 and r.y1>rect.y0:right=min(right,r.x0-5)
            for image in page.get_image_info():
                r=pdf.Rect(image["bbox"])
                if r.x0>=rect.x1 and r.y0<rect.y1 and r.y1>rect.y0:right=min(right,r.x0-5)
            box=pdf.Rect(rect.x0,rect.y0-1,max(rect.x1+1,right),rect.y1+3)
            fitted=float(size)
            if i in changed:
                while fitted>=5.5:
                    spare=page.insert_textbox(box,text,fontname=fontname,fontfile=fontfile,fontsize=fitted,color=rgb)
                    if spare>=0:break
                    fitted-=0.25
                if fitted<5.5:raise RuntimeError("Native text does not fit: "+name+" "+i["text"][:70])
            readonly=i["text"].isupper() or "szakmester.hu" in i["text"].lower() or "Dolgozzunk együtt!" in i["text"]
            if "-profi.pdf" in name and not readonly:fields.append((i["page"],box,text,fitted,rgb))
        doc.set_metadata({**doc.metadata,"title":tr(doc.metadata.get("title","")),"author":"Fachmeister.eu"})
        doc.save(native/name,garbage=4,deflate=True)
        if fields:
            # Keep the exact translated artwork and make source data areas editable.
            for n,rect,text,size,color in fields:doc[n].add_redact_annot(rect,fill=None)
            for page in doc:page.apply_redactions(images=0,graphics=0,text=0)
            for index,(n,rect,text,size,color) in enumerate(fields):
                w=pdf.Widget();w.field_name=f"cv_{index+1:02}";w.field_type=pdf.PDF_WIDGET_TYPE_TEXT;w.field_value=text;w.rect=rect
                w.text_font="Helv";w.text_fontsize=size;w.text_color=color
                if rect.height>size*2:w.field_flags=pdf.PDF_TX_FIELD_IS_MULTILINE
                doc[n].add_widget(w)
            doc.save(native/name.replace("-profi.pdf","-profi-matching.pdf"),garbage=4,deflate=True)
        doc.close()
    for file in root.glob("*.docx"):
        with zipfile.ZipFile(file) as src,zipfile.ZipFile(native/file.name,"w",zipfile.ZIP_DEFLATED) as dst:
            for info in src.infolist():
                data=src.read(info.filename)
                if info.filename.startswith("word/") and info.filename.endswith(".xml"):
                    try:
                        tree=ET.fromstring(data)
                        namespaces=dict(item for _,item in ET.iterparse(io.BytesIO(data),events=("start-ns",)))
                        for prefix,uri in namespaces.items():
                            try:ET.register_namespace(prefix,uri)
                            except ValueError:pass
                        for p in tree.iter(W+"p"):
                            ts=list(p.iter(W+"t"));text="".join(t.text or "" for t in ts)
                            if ts and text.strip():
                                ts[0].text=tr(text)
                                for t in ts[1:]:t.text=""
                        data=ET.tostring(tree,encoding="utf-8",xml_declaration=True)
                        # Preserve namespaces referred to by mc:Ignorable attributes.
                        for prefix,uri in namespaces.items():
                            key=(f'xmlns:{prefix}="' if prefix else 'xmlns="').encode()
                            if key not in data:
                                marker=data.find(b">",data.find(b"?>")+2)
                                if data[marker-1:marker]==b"/":marker-=1
                                declaration=f' xmlns{":"+prefix if prefix else ""}="{uri}"'.encode()
                                data=data[:marker]+declaration+data[marker:]
                        data=data.replace(b'hu-HU',b'de-DE')
                    except ET.ParseError:pass
                dst.writestr(info,data)
    print("CANONICAL GERMAN DOCUMENTS RENDERED",len(list(native.iterdir())))
