"use strict";
// The owner-approved occupation names; never use this to seed master categories.
const groups = {
  haz: [
    "Ács", "Kőműves", "Állványozó", "Betonozó", "Vasaló / zsaluzó",
    "Szobafestő-mázoló", "Gipszkarton-szerelő", "Burkoló", "Parkettás", "Tapétázó",
    "Villanyszerelő", "Víz-, gáz-, fűtésszerelő", "Klímaszerelő", "Légtechnikai szerelő",
    "Csatornatisztító / duguláselhárító", "Tetőfedő", "Bádogos", "Tetőszigetelő",
    "Kéményseprő", "Asztalos", "Lakatos",
  ],
  auto: [
    "Autószerelő", "Karosszérialakatos", "Autólakatos", "Autófényező",
    "Motorkerékpár-szerelő", "Kamionszerelő", "Autódiagnoszta",
    "Autóvillamossági szerelő", "Chiptuning-programozó", "Autóklíma-szervizes",
    "Autócsomagoló / fóliázó", "PDR horpadásjavító", "Autókozmetikus / polírozó",
    "Autókárpitos", "Kamionsofőr", "Furgonsofőr", "Autómentős / laweta-kezelő",
    "Targoncavezető",
  ],
  egyeb: [
    "Szoftverfejlesztő / programozó", "Webdesigner", "UI/UX designer", "IT-rendszergazda",
    "Adatbázis-adminisztrátor", "QA-tesztelő", "Eperszedő", "Spárgaszedő",
    "Szőlőmunkás / szüretelő", "Zöldség- / gyümölcsszedő",
    "Mezőgazdasági gépkezelő / traktoros", "Telepi munkás / állatgondozó",
    "Kertészeti kisegítő", "Szakács", "Cukrász", "Pincér / felszolgáló",
    "Pultos / bármixer", "Szobalány", "Recepciós", "Konyhai kisegítő",
    "Raktári munkás", "Csomagoló / címkéző", "Gyári szalagmunkás", "Betanított munkás",
    "Könyvelő", "HR-toborzó", "Ügyvéd", "Értékesítő", "Fodrász", "Manikűrös",
    "Kozmetikus", "Vagyonőr", "Bébiszitter", "Idősgondozó",
  ],
};
function slug(name, lang="hu") {
  if(lang==="de")name=name.replace(/ä/gi,"ae").replace(/ö/gi,"oe").replace(/ü/gi,"ue").replace(/ß/g,"ss");
  return name.normalize("NFD").replace(/\p{M}/gu,"").replace(/ł/g,"l").replace(/Ł/g,"L")
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"");
}
const rows=Object.entries(groups).flatMap(([group,names])=>names.map(name=>({
  code:slug(name),group,name,
})));
const children=[
  ["burkolo","hidegburkolas","Hidegburkolás"],
  ["burkolo","melegburkolas","Melegburkolás"],
  ["szoftverfejleszto-programozo","full-stack-programozo","Full-stack"],
  ["szoftverfejleszto-programozo","frontend-programozo","Frontend"],
  ["szoftverfejleszto-programozo","backend-programozo","Backend"],
  ["asztalos","butorjavitas","Bútorjavítás"],
  ["asztalos","butorszereles","Bútorszerelés"],
  ["lakatos","zarszereles","Zárszerelés"],
  ["kamionsofor","c-e","C+E"],
  ["furgonsofor","nemzetkozi-futar","Nemzetközi futár"],
].map(([parent,code,name])=>({parent,code,name}));
module.exports={rows,children,slug};
