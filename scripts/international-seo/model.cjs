"use strict";
const {execFileSync}=require("node:child_process");
const fs=require("node:fs");
const {markets}=require("../daily-tips/markets.cjs");
const families=["home","categories","masters","jobs","seeking","tips","about","contact","pricing","legal","terms","privacy","cookies","webshop","masterAds"];
const single={
 hu:["","szakember-kategoria-mester-kategoriak-mestersegek-leirasai","szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester","munkaborze","munkat-keresok","tippek-trukkok","rolunk","kontakt","arjegyzek","impresszum","aszf","adatvedelem","cookie-kezeles","webshop","mesterek-hirdetesei"],
 nl:["","categorieen","vakmensen","klussenmarkt","werkzoekenden","tips","over-ons","contact","tarieven","impressum","voorwaarden","privacy","cookiebeleid","webshop","advertenties"],
 ro:["","categorii","mesteri","bursa-de-lucrari","caut-loc-de-munca","sfaturi","despre-noi","contact","pachete","informatii-legale","termeni-si-conditii","confidentialitate","cookie-uri","magazin","anunturi-meseriasi"],
 pl:["","kategorie","fachowcy","gielda-zlecen","szukam-pracy","porady","o-nas","kontakt","cennik","informacje-prawne","regulamin","polityka-prywatnosci","pliki-cookie","sklep","ogloszenia-fachowcow"]
};
const huTitles=["Szakmesterek és szolgáltatások","Szakmakategóriák és szakmaleírások","Szakemberkereső","Munkabörze","Munkát keresők","Tippek és trükkök","Rólunk","Kapcsolat","Csomagok és díjak","Impresszum","Általános szerződési feltételek","Adatvédelem","Sütikezelés","Online piac és bérlés","Mesterek hirdetései"];
const nativeTitles={
 nl:["Vakmensen en diensten","Vakgebieden en beroepen","Vakmensen zoeken","Klussenmarkt","Werkzoekenden","Tips en trucs","Over ons","Contact","Pakketten en tarieven","Colofon","Algemene voorwaarden","Privacy","Cookiebeleid","Online marktplaats en verhuur","Advertenties"],
 ro:["Meseriași și servicii","Categorii de meserii și servicii","Căutare meseriași","Bursa de lucrări","Persoane în căutarea unui loc de muncă","Sfaturi practice","Despre noi","Contact","Pachete și tarife","Informații legale","Termeni și condiții","Confidențialitate","Politica privind cookie-urile","Piață online și închirieri","Anunțurile meseriașilor"],
 pl:["Fachowcy i usługi","Kategorie zawodów i usług","Wyszukiwanie fachowców","Giełda zleceń","Osoby szukające pracy","Porady i wskazówki","O nas","Kontakt","Pakiety i cennik","Informacje prawne","Regulamin","Polityka prywatności","Polityka plików cookie","Rynek internetowy i wynajem","Ogłoszenia fachowców"]
};
const nativeDescriptions={
 nl:["Vakgebieden, vakmensen, klussen en praktische informatie over diensten in Nederland.","Ontdek beroepen, vakgebieden en subcategorieën van diensten in Nederland.","Zoek vakmensen in Nederland op vakgebied en locatie en bekijk openbaar beschikbare profielen.","Informatie over klussen, opdrachten en het contact tussen opdrachtgevers en vakmensen in Nederland.","Informatie voor werkzoekenden en openbaar beschikbare kennismakingen in Nederland.","Praktische tips voor huis en tuin, schoonmaak, plantenverzorging en onderhoud in Nederland.","Lees over WerkBijOns, de doelstellingen en de werking van het platform in Nederland.","Contactgegevens en informatie voor vragen aan WerkBijOns in Nederland.","Informatie over pakketten, tarieven en de voorwaarden voor profielen op WerkBijOns in Nederland.","Juridische en bedrijfsinformatie over WerkBijOns in Nederland.","Voorwaarden voor het gebruik van WerkBijOns in Nederland.","Informatie over privacy en de verwerking van persoonsgegevens op WerkBijOns in Nederland.","Informatie over cookies en cookie-instellingen op WerkBijOns in Nederland.","Informatie over de online marktplaats en verhuurmogelijkheden van WerkBijOns in Nederland.","Informatie over advertenties en de voorwaarden voor plaatsing op WerkBijOns in Nederland."],
 ro:["Categorii de meserii, meseriași, lucrări și informații practice despre servicii în România.","Descoperiți meseriile, categoriile de servicii și subcategoriile disponibile în România.","Căutați meseriași în România după meserie și localitate și consultați profilurile disponibile public.","Informații despre lucrări, solicitări și legătura dintre clienți și meseriași în România.","Informații pentru persoanele care caută un loc de muncă și prezentări disponibile public în România.","Sfaturi practice pentru casă și grădină, curățenie, îngrijirea plantelor și întreținere în România.","Aflați mai multe despre Masterbun.ro, obiectivele și funcționarea platformei din România.","Date de contact și informații pentru întrebările adresate Masterbun.ro în România.","Informații despre pachete, tarife și condițiile de afișare a profilurilor pe Masterbun.ro în România.","Informații juridice și date despre operatorul Masterbun.ro în România.","Termenii și condițiile de utilizare a platformei Masterbun.ro în România.","Informații despre confidențialitate și prelucrarea datelor personale pe Masterbun.ro în România.","Informații despre cookie-uri și setările acestora pe Masterbun.ro în România.","Informații despre piața online și posibilitățile de închiriere pe Masterbun.ro în România.","Informații despre anunțurile meseriașilor și condițiile de publicare pe Masterbun.ro în România."],
 pl:["Kategorie zawodów, fachowcy, zlecenia i praktyczne informacje o usługach w Polsce.","Poznaj zawody, kategorie usług i podkategorie dostępne w Polsce.","Szukaj fachowców w Polsce według zawodu i miejscowości oraz przeglądaj publicznie dostępne profile.","Informacje o zleceniach, pracach i kontakcie między zleceniodawcami a fachowcami w Polsce.","Informacje dla osób szukających pracy i publicznie dostępne prezentacje w Polsce.","Praktyczne porady dotyczące domu, ogrodu, sprzątania, pielęgnacji roślin i konserwacji w Polsce.","Poznaj DobryMistrz.pl, cele i zasady działania platformy w Polsce.","Dane kontaktowe i informacje dotyczące pytań do DobryMistrz.pl w Polsce.","Informacje o pakietach, cenach i warunkach prezentacji profili na DobryMistrz.pl w Polsce.","Informacje prawne i dane operatora DobryMistrz.pl w Polsce.","Regulamin korzystania z platformy DobryMistrz.pl w Polsce.","Informacje o prywatności i przetwarzaniu danych osobowych na DobryMistrz.pl w Polsce.","Informacje o plikach cookie i ich ustawieniach na DobryMistrz.pl w Polsce.","Informacje o rynku internetowym i możliwościach wynajmu na DobryMistrz.pl w Polsce.","Informacje o ogłoszeniach fachowców i warunkach publikacji na DobryMistrz.pl w Polsce."]
};
const huDescriptions=[
 "Magyarországi szakmakategóriák, szakemberkereső, munkabörze és gyakorlati útmutatók a szakmester.hu oldalon.",
 "Magyarországi szakmák és alkategóriák részletes leírásai. Ismerje meg a szolgáltatásokat, és válassza ki a munkájához illő szakmakategóriát.",
 "Szakemberkereső Magyarországon: válasszon szakmát és helyszínt, majd tekintse meg a nyilvánosan elérhető mester-adatlapokat.",
 "Tájékoztató a magyarországi munkabörzéről, a feladatok megadásáról és a mesterek jelentkezéséről.",
 "Magyarországi munkakeresői információk, nyilvános bemutatkozások és útmutatók az álláskereséshez.",
 "Gyakorlati tippek és trükkök otthonra, kertbe és felújításhoz. Magyar nyelvű tisztítási, növényápolási és karbantartási útmutatók.",
 "Ismerje meg a szakmester.hu magyarországi platformját, céljait és működését.",
 "A szakmester.hu magyarországi kapcsolati oldala és elérhetőségei.",
 "A szakmester.hu magyarországi csomagjai, díjai és a mester-adatlapok megjelenési feltételei.",
 "A szakmester.hu magyarországi impresszuma és üzemeltetői adatai.",
 "A szakmester.hu magyarországi használatának általános szerződési feltételei.",
 "A szakmester.hu magyarországi adatvédelmi tájékoztatója és az adatkezelés feltételei.",
 "Tájékoztató a szakmester.hu magyarországi oldalán használt sütikről és beállításaikról.",
 "Tájékoztató a szakmester.hu magyarországi online piacteréről és bérlési lehetőségeiről.",
 "A szakmester.hu magyarországi mesterhirdetései és megjelenési feltételei."
];
function head(html){
 const decode=s=>s.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#0?39;|&apos;/g,"'");
 const t=html.match(/<title[^>]*>(.*?)<\/title>/is);
 const tag=(html.match(/<meta\b[^>]*>/gi)||[]).find(x=>/\bname\s*=\s*(["'])description\1/i.test(x));
 const d=tag?.match(/\bcontent\s*=\s*(["'])(.*?)\1/is);
 return {title:decode(t?.[1]||""),description:decode(d?.[2]||"")};
}
function build(baseline){
 const rows=[],all=[...markets,{...markets.find(m=>m.country==="rs"),language:"sr-Cyrl-RS",cyrl:true,name:"Србија"}];
 for(const m of all){
  const s=baseline.find(s=>s.site===m.site);
  for(let i=0;i<families.length;i++){
   const family=families[i];let path,title,description;
   if(single[m.country]){
    path="/"+single[m.country][i]+(m.country!=="hu"&&i!==0?"/":"");
    const file=single[m.country][i]?single[m.country][i]+"/index.html":"index.html";
    const html=s.files[file]?.content||s.pages?.[path]||(m.country==="hu"?s.files["index.html"].content:null);
    // Never publish a guessed counterpart that has no existing entry document.
    if(!html&&family!=="home")continue;
    ({title,description}=head(html||s.files["index.html"].content));
    if(m.country==="hu"){title=huTitles[i]+" — Magyarország | szakmester.hu";description=huDescriptions[i];}
    else if(nativeTitles[m.country]){title=nativeTitles[m.country][i]+" — "+m.name+" | "+m.domain;description=nativeDescriptions[m.country][i];}
   }else{
    const prefix=m.route.split("/")[0],key=m.site==="fachmeister"?({masters:"masters-search",seeking:"worker-search",pricing:"pricing",masterAds:"meisteranzeigen"}[family]||family):
     (family==="masterAds"?(m.country==="si"?"oglasi-za-mojstre":m.country==="mk"?"oglasi-za-majstori":"oglasi-majstora"):family);
    const uri="/"+prefix+(family==="home"?"":"/"+key)+(m.cyrl?"?script=cyr":"");
    const file="artifacts/"+m.site+"/public/php/country-category-seo.php";
    const code='require $argv[1]; $_SERVER["REQUEST_URI"]=$argv[2]; echo json_encode(country_category_seo_country_section(explode("/",trim(parse_url($argv[2],PHP_URL_PATH),"/")),$argv[2]),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);';
    const page=JSON.parse(execFileSync("php",["-r",code,file,uri],{encoding:"utf8"}));
    if(!page?.canonical)continue;
    const u=new URL(page.canonical);path=u.pathname+u.search;title=page.title;description=page.description;
   }
   // A combined legal page must not masquerade as three separate equivalents.
   if(rows.some(r=>r.site===m.site&&r.language===m.language&&r.path===path))continue;
   if(!title||!description)throw Error("SEO_METADATA_MISSING "+m.country+" "+family);
   if(!title.includes(m.name))title+=" — "+m.name;
   if(!description.includes(m.name))description+=" — "+m.name+".";
   rows.push({site:m.site,domain:m.domain,country:m.country,language:m.language,name:m.name,family,path,title,description});
  }
 }
 // Only pages belonging to the same verified family form a language cluster.
 for(const r of rows)r.alternates=rows.filter(x=>x.family===r.family).map(x=>({language:x.language,url:"https://www."+x.domain+x.path}));
 return {version:1,markets,rows};
}
module.exports={build,head};
if(require.main===module){
 const model=build(JSON.parse(fs.readFileSync("generated-artifacts/international-seo/baseline.json")));
 fs.writeFileSync("generated-artifacts/international-seo/network.json",JSON.stringify(model));
 console.log("SEO model",model.rows.length,"verified existing page mappings",new Set(model.rows.map(x=>x.language)).size,"locales");
}
