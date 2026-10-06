"use strict";
// Reviewed construction vocabulary: avoid literal "car packing" and swapped carpenters.
const fixes={
  de:{acs:"Zimmerer",asztalos:"Tischler","autocsomagolo-foliazo":"Fahrzeugfolierer",burkolo:"Boden- und Wandbelagsleger",hidegburkolas:"Fliesen- und Natursteinverlegung",melegburkolas:"Verlegung von Holz-, Laminat- und elastischen Bodenbelägen"},
  pl:{"vasalo-zsaluzo":"Zbrojarz / cieśla szalunkowy","autocsomagolo-foliazo":"Oklejacz samochodowy",burkolo:"Monter okładzin podłogowych i ściennych",hidegburkolas:"Układanie płytek i kamienia",melegburkolas:"Układanie podłóg drewnianych, paneli i wykładzin"},
  nl:{acs:"Dakconstructietimmerman",asztalos:"Meubelmaker","autocsomagolo-foliazo":"Autofoliespecialist",burkolo:"Vloer- en wandafwerker",hidegburkolas:"Tegel- en natuursteenwerk",melegburkolas:"Parket, laminaat en zachte vloerbedekking"},
  ro:{acs:"Dulgher",asztalos:"Tâmplar","autocsomagolo-foliazo":"Colantator auto",burkolo:"Montator de pardoseli și placări",hidegburkolas:"Montaj gresie, faianță și piatră",melegburkolas:"Montaj parchet, laminat și pardoseli elastice"},
  it:{acs:"Carpentiere in legno",asztalos:"Falegname","autocsomagolo-foliazo":"Applicatore di pellicole per auto",autolakatos:"Carrozziere addetto alle lavorazioni di lamiera",hidegburkolas:"Posa di piastrelle e pietra",melegburkolas:"Posa di parquet, laminati e pavimenti resilienti"},
  hr:{"autocsomagolo-foliazo":"Postavljač folija za vozila",burkolo:"Postavljač podnih i zidnih obloga",hidegburkolas:"Polaganje keramike i kamena",melegburkolas:"Polaganje parketa, laminata i elastičnih podova"},
  bs:{"autocsomagolo-foliazo":"Postavljač folija za vozila",autolakatos:"Autolimar za limarske radove na vozilima",burkolo:"Postavljač podnih i zidnih obloga",hidegburkolas:"Polaganje keramike i kamena",melegburkolas:"Polaganje parketa, laminata i elastičnih podova"},
  sl:{acs:"Tesar",asztalos:"Mizar","autocsomagolo-foliazo":"Monter folij za vozila",burkolo:"Polagalec talnih in stenskih oblog",hidegburkolas:"Polaganje keramike in kamna",melegburkolas:"Polaganje parketa, laminata in prožnih talnih oblog"},
  "sr-Latn":{"autocsomagolo-foliazo":"Postavljač folija za vozila",burkolo:"Postavljač podnih i zidnih obloga",hidegburkolas:"Postavljanje keramike i kamena",melegburkolas:"Postavljanje parketa, laminata i elastičnih podova"},
  "sr-Cyrl":{"autocsomagolo-foliazo":"Постављач фолија за возила",burkolo:"Постављач подних и зидних облога",hidegburkolas:"Постављање керамике и камена",melegburkolas:"Постављање паркета, ламината и еластичних подова"},
  me:{acs:"Tesar",asztalos:"Stolar","autocsomagolo-foliazo":"Postavljač folija za vozila",burkolo:"Postavljač podnih i zidnih obloga",hidegburkolas:"Postavljanje keramike i kamena",melegburkolas:"Postavljanje parketa, laminata i elastičnih podova"},
  mk:{acs:"Тесар",asztalos:"Столар","autocsomagolo-foliazo":"Поставувач на фолии за возила",burkolo:"Поставувач на подни и ѕидни облоги",hidegburkolas:"Поставување керамички плочки и камен",melegburkolas:"Поставување паркет, ламинат и еластични подови"},
};
function reviewed(data){
  return Object.fromEntries(Object.entries(data).map(([lang,words])=>[lang,{...words,...fixes[lang]}]));
}
module.exports={reviewed};
