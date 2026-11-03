"use strict";
const renames=[
 {id:898,slug:"ajtoszereles-z-rszerel-lakatos",before:"Zárszerelö-lakatos",after:"Zárszerelő és lakatos"},
 {id:20,slug:"gipszkartonozas-szarazepites",before:"Gipszkartonozó-szárazépitő",after:"Gipszkartonozó és szárazépítő"},
 {id:938,slug:"kutfuro-k-ttisztit-",before:"Kútfúró és kúttisztitó",after:"Kútfúró és kúttisztító"},
 {id:953,slug:"takaritas-es-haztartasi-segitseg",before:"Ház és lakás takaritás",after:"Ház- és lakástakarítás"},
 {id:941,slug:"lomtalanitas-szem-t-elsz-llit-sittsz-ll-t-s",before:"Lomtalanítás és szemét elszállitás",after:"Lomtalanítás és szemétszállítás"},
];
const canonicalBlock=`# BEGIN HU CANONICAL WWW
RewriteEngine On
RewriteCond %{HTTP_HOST} ^szakmester\\.hu(?::[0-9]+)?$ [NC]
RewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$
RewriteCond %{REQUEST_URI} !^/(?:api|php|admin|adriagroup)(?:/|$) [NC]
RewriteRule ^ https://www.szakmester.hu%{REQUEST_URI} [R=301,L,NE]
# END HU CANONICAL WWW
`;
function canonicalHtaccess(text){
 return canonicalBlock+text.replace(/# BEGIN HU CANONICAL WWW[\s\S]*?# END HU CANONICAL WWW\s*/g,"");
}
function correctLabels(value,receipt=[]){
 if(Array.isArray(value))return value.map(item=>correctLabels(item,receipt));
 if(!value||typeof value!=="object")return value;
 const next={};for(const[key,item]of Object.entries(value))next[key]=correctLabels(item,receipt);
 const correction=renames.find(item=>next.slug===item.slug&&next.name===item.before);
 if(correction){next.name=correction.after;receipt.push({id:next.id??null,slug:correction.slug,before:correction.before,after:correction.after});}
 return next;
}
function correctReferences(value){
 if(typeof value==="string"){for(const item of renames)value=value.split(item.before).join(item.after);return value;}
 if(Array.isArray(value))return value.map(correctReferences);
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,correctReferences(item)]));
 return value;
}
function factualBody(text){
 return text
 .replace(/(?:[Aa] Szakmester\.hu-n|Éppen ezért a Szakmester\.hu-n)\s+kizárólag ellenőrzött[^.]*?gyűjtöttünk össze\./gu,
  "A Szakmester.hu jóváhagyott nyilvános hirdetései között kereshet. A végzettséget, az engedélyeket, a referenciákat és a garanciális feltételeket a megbízás előtt közvetlenül a választott szolgáltatóval egyeztesse.")
 .replace(/Minden elvégzett munkáról a lakásbiztosítók felé 100%-ban elszámolható[^.]*?\./gu,
  "Biztosítási ügyintézésnél előzetesen tisztázza a szükséges számlát és kárjegyzőkönyvet; az elszámolhatóságról és a térítésről a biztosító dönt.")
 .replace(/Mestereink milliméter pontos helyszíni szabással[^.]*?\./gu,
  "A helyszíni szabás, a szállítás és a beépítés vállalási feltételeit közvetlenül a kiválasztott üveges szolgáltatóval egyeztesse.")
 .replace(/Mestereink milliméter pontos durva és finom terepszintezéssel[^.]*?\./gu,
  "A terepszintezés, a látványtervezés, a sziklakertek és a kerti tavak kialakításának lehetőségeit a helyszíni adottságok alapján, a kiválasztott kertépítővel egyeztesse.")
 .replace(/– nálunk közvetlenül a legmegbízhatóbb, garanciát vállaló mesterekkel veheti fel a kapcsolatot\./gu,
  "– a munkavégzés feltételeit, az engedélyeket és az esetleges garanciát közvetlenül a választott szolgáltatóval kell tisztázni.");
}
function plain(value){return String(value||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/\s+/gu," ").trim();}
function correctPages(value,names,receipt=[]){
 const rows=correctLabels(value,receipt);
 if(!Array.isArray(rows))throw Error("Expected approved category page array");
 return rows.map(row=>{
  if(!row||typeof row.slug!=="string")throw Error("Invalid category page");
  const result={...row},name=names.get(row.slug)||row.name;
  if(typeof name!=="string"||!name.trim())return result;
  if(typeof result.description==="string")result.description=factualBody(result.description);
  result.metaTitle=name+" – szakmaleírás | Szakmester.hu";
  const prose=plain(result.description||result.shortDescription);
  let description=name+": "+prose;
  if(description.length>160){description=description.slice(0,157).replace(/\s+\S*$/u,"")+"…";}
  result.metaDescription=description;
  return result;
 });
}
module.exports={renames,canonicalBlock,canonicalHtaccess,correctLabels,correctReferences,correctPages,factualBody};
