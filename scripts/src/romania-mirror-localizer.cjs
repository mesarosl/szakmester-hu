const fs=require("node:fs");
const path=require("node:path");
const ts=require("typescript");
const {textKey}=require("./romania-mirror-translations.cjs");
const locale=path.resolve(__dirname,"../../artifacts/masterbun/src/mirror-locales/ro.json");
const fixed={
  "Szakmester.hu":"MasterBun.ro","SZAKMESTER":"MASTERBUN",
  "SZAK":"MASTER","Webshop":"Magazin","INFO":"INFO",
  "Magyarország":"România","Magyarországi szakmakategóriák":"Categorii profesionale din România",
  "hu-HU":"ro-RO",".hu":".ro",".HU":".RO",
  "Szakmesterek":"Meșteri","Kapcsolat":"Contact","Merre":"Încotro","induljon?":"pornim?",
  "Szak-":"Meș-","mesterek":"teri","keresek":"caut","Mester-":"Meșteri —",
  "Tájékoztató":"Informații","tájékoztató":"informații","TÁJÉKOZTATÓ":"INFORMAȚII",
  "/ tájékoztató":"/ informații","0 Ft":"0 lei",
  "– link nincs megadva":"– nu este configurat un link","szavazat az":"voturi din",
  "Megbízható Magyar Szolgáltatói Platform":"Platformă de încredere pentru furnizori români",
  "Elolvasom":"Citiți","/ Tájékoztató":"/ Informații",
  "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai":"/categorii",
  "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/":"/categorii/",
  "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester":"/mesteri",
  "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?search=":"/mesteri?search=",
  "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?county=":"/mesteri?county="
};
function translate(source,file,strict=false,overrides={}) {
  const dictionary={...JSON.parse(fs.readFileSync(locale,"utf8")),...fixed,...overrides};
  const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,
    /\.tsx(?:$|\?)/.test(file)?ts.ScriptKind.TSX:/\.ts(?:$|\?)/.test(file)?ts.ScriptKind.TS:ts.ScriptKind.JS);
  const changes=[],missing=new Set();
  function visit(node){
    if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)||ts.isJsxText(node)){
      const key=textKey(node.text);
      // Live visual overlays select localized accessible labels. Translate just
      // the label inside a selector; never translate its CSS or data markers.
      let translated=dictionary[key] ?? (ts.isStringLiteral(node)
        ? node.text.replace(/aria-label=(["'])([^"']+)\1/g,(all,quote,label)=>{
          const value=dictionary[textKey(label)];
          return value?`aria-label=${quote}${value}${quote}`:all;
        }) : undefined);
      if ((!translated || translated === node.text) && node.text.includes("<")) {
        translated=node.text.replace(/(>)([^<>]+)(?=<)/g,(all,start,part)=>{
          const value=dictionary[textKey(part)];
          return value?start+part.match(/^\s*/)[0]+value+part.match(/\s*$/)[0]:all;
        });
      }
      if(translated&&translated!==key){
        const raw=node.text,prefix=raw.match(/^\s*/)[0],suffix=raw.match(/\s*$/)[0];
        changes.push({start:node.getStart(tree),end:node.end,
          value:ts.isJsxText(node)?prefix+translated.replace(/[{}]/g,c=>c==="{"?"&#123;":"&#125;")+suffix:JSON.stringify(prefix+translated+suffix)});
      }else if(strict&&/[áéíóöőúüű]/i.test(key)&&!dictionary[key]&&!/^(?:https?:|\/|\.\/|data:|@)/.test(key)){
        missing.add(key);
      }
    }
    if(ts.isTemplateHead(node)||ts.isTemplateMiddle(node)||ts.isTemplateTail(node)){
      const raw=node.text;
      const text=raw.includes("<")?raw.replace(/(^|>)([^<>]*)(?=<|$)/g,(all,start,part)=>{
        const value=dictionary[textKey(part)];
        return value?start+part.match(/^\s*/)[0]+value+part.match(/\s*$/)[0]:all;
      }):dictionary[textKey(raw)]?raw.match(/^\s*/)[0]+dictionary[textKey(raw)]+raw.match(/\s*$/)[0]:raw;
      if(text!==raw){
        const escaped=text.replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${");
        changes.push({start:node.getStart(tree),end:node.end,value:
          (ts.isTemplateHead(node)?"`":"}")+escaped+(ts.isTemplateTail(node)?"`":"${")});
      }
    }
    ts.forEachChild(node,visit);
  }
  visit(tree);
  for(const change of changes.sort((a,b)=>b.start-a.start))
    source=source.slice(0,change.start)+change.value+source.slice(change.end);
  return {code:source,translated:changes.length,missing:[...missing]};
}
function mirrorTranslationPlugin() {
  return {name:"exact-primary-romanian-literals",enforce:"pre",
    transform(source,id) {
      if(!id.includes("/src/mirror/")||!/\.[jt]sx?(?:$|\?)/.test(id))return null;
      const result=translate(source,id);
      return {code:result.code,map:null};
    }
  };
}
module.exports={translate,mirrorTranslationPlugin};
