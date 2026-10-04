import { ArrowUpRight, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { CountryHomeCategoryBrowser } from "@/pages/CountryHomeCategoryBrowser";
import type { CountryCategory, CountryLocale } from "@/lib/country-catalogue";
import { CountryHome } from "@workspace/country-platform";
import type { CountryHomeProps } from "@workspace/country-platform";
import { CountryRegionMap } from "@/components/home/countryMaps";
import { formatCountryRegion } from "@/lib/country-regions";
import { useCountryPublicFeed, type MarketCountry } from "@/hooks/useCountryPublicFeed";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import { homeCopy, homeFeedCopy, makeCountryHomeContent } from "@/pages/CountryHomeCopy";
import { jobGuideLabels, jobGuideSteps } from "@/pages/CountryJobGuideCopy";
import "@workspace/country-platform/styles.css";
import "@/pages/CountryHomeAdapter.css";

type Paths = Record<"categories" | "masters" | "jobs" | "seeking" | "about" | "contact" | "pricing" | "info" | "tips" | "masterAds" | "shop", string>;

const featureCopy: Record<CountryHomeLocale, {
  promoEyebrow:string; promoTitle:string; promoDescription:string; promoStatus:string; promoAlt:string; promoAction:string;
  priceEyebrow:string; priceTitle:string; priceDescription:string; priceStatus:string; priceAction:string;
  insuranceEyebrow:string; insuranceTitle:string; insuranceDescription:string; insuranceStatus:string; insuranceAction:string;
}> = {
  si:{promoEyebrow:"Za mojstre",promoTitle:"Prostor za predstavitev mojstrov",promoDescription:"Informativni pregled prostora za oglase. Pogoji in aktivne ponudbe za to državo niso potrjeni.",promoStatus:"Informativni pregled · brez potrjenih kampanj",promoAlt:"Ilustracija mojstrskega dela, ne prikazuje registriranega profila.",promoAction:"Informacije za mojstre",
    priceEyebrow:"Cenik",priceTitle:"Javne cene še niso objavljene",priceDescription:"V tem informativnem pregledu ni potrjenega cenika ali ponudbe plačljivih paketov.",priceStatus:"Informativni pregled · brez objavljenih cen",priceAction:"Informacije o ceniku",
    insuranceEyebrow:"Zavarovanje",insuranceTitle:"Brez aktivne zavarovalne ponudbe",insuranceDescription:"Na tej lokalni strani ni objavljene zavarovalne ponudbe ali potrjenih partnerskih produktov.",insuranceStatus:"Informacije se pripravljajo · brez potrjenih partnerjev",insuranceAction:"Informacije"},
  hr:{promoEyebrow:"Za majstore",promoTitle:"Prostor za predstavljanje majstora",promoDescription:"Informativni pregled prostora za oglašavanje. Uvjeti i aktivne ponude za ovu državu nisu potvrđeni.",promoStatus:"Informativni pregled · bez potvrđenih kampanja",promoAlt:"Ilustracija rada majstora; nije prikazan registrirani profil.",promoAction:"Informacije za majstore",
    priceEyebrow:"Cjenik",priceTitle:"Javne cijene još nisu objavljene",priceDescription:"Ovaj informativni pregled ne sadrži potvrđen cjenik ni ponudu plaćenih paketa.",priceStatus:"Informativni pregled · bez objavljenih cijena",priceAction:"Informacije o cjeniku",
    insuranceEyebrow:"Osiguranje",insuranceTitle:"Nema aktivne ponude osiguranja",insuranceDescription:"Na ovoj lokalnoj stranici nije objavljena ponuda osiguranja niti potvrđeni partnerski proizvodi.",insuranceStatus:"Informacije se pripremaju · bez potvrđenih partnera",insuranceAction:"Informacije"},
  ba:{promoEyebrow:"Za majstore",promoTitle:"Prostor za predstavljanje majstora",promoDescription:"Informativni pregled oglasnog prostora. Uslovi i aktivne ponude za ovu državu nisu potvrđeni.",promoStatus:"Informativni pregled · bez potvrđenih kampanja",promoAlt:"Ilustracija rada majstora; ne prikazuje registrovani profil.",promoAction:"Informacije za majstore",
    priceEyebrow:"Cjenik",priceTitle:"Javne cijene još nisu objavljene",priceDescription:"Ovaj informativni pregled ne sadrži potvrđen cjenik niti ponudu plaćenih paketa.",priceStatus:"Informativni pregled · bez objavljenih cijena",priceAction:"Informacije o cjeniku",
    insuranceEyebrow:"Osiguranje",insuranceTitle:"Nema aktivne ponude osiguranja",insuranceDescription:"Na ovoj lokalnoj stranici nije objavljena ponuda osiguranja ni potvrđeni partnerski proizvodi.",insuranceStatus:"Informacije se pripremaju · bez potvrđenih partnera",insuranceAction:"Informacije"},
  me:{promoEyebrow:"Za majstore",promoTitle:"Prostor za predstavljanje majstora",promoDescription:"Informativni pregled oglasnog prostora. Uslovi i aktivne ponude za ovu državu nijesu potvrđeni.",promoStatus:"Informativni pregled · bez potvrđenih kampanja",promoAlt:"Ilustracija rada majstora; ne prikazuje registrovani profil.",promoAction:"Informacije za majstore",
    priceEyebrow:"Cjenovnik",priceTitle:"Javne cijene još nijesu objavljene",priceDescription:"Ovaj informativni pregled ne sadrži potvrđen cjenovnik ni ponudu plaćenih paketa.",priceStatus:"Informativni pregled · bez objavljenih cijena",priceAction:"Informacije o cjenovniku",
    insuranceEyebrow:"Osiguranje",insuranceTitle:"Nema aktivne ponude osiguranja",insuranceDescription:"Na ovoj lokalnoj stranici nije objavljena ponuda osiguranja niti potvrđeni partnerski proizvodi.",insuranceStatus:"Informacije se pripremaju · bez potvrđenih partnera",insuranceAction:"Informacije"},
  mk:{promoEyebrow:"За мајстори",promoTitle:"Простор за претставување на мајстори",promoDescription:"Информативен преглед на просторот за огласување. Условите и активните понуди за оваа земја не се потврдени.",promoStatus:"Информативен преглед · нема потврдени кампањи",promoAlt:"Илустрација на мајсторска работа; не прикажува регистриран профил.",promoAction:"Информации за мајстори",
    priceEyebrow:"Ценовник",priceTitle:"Јавните цени сè уште не се објавени",priceDescription:"Овој информативен преглед не содржи потврден ценовник или понуда за платени пакети.",priceStatus:"Информативен преглед · без објавени цени",priceAction:"Информации за ценовникот",
    insuranceEyebrow:"Осигурување",insuranceTitle:"Нема активна понуда за осигурување",insuranceDescription:"На оваа локална страница нема објавена понуда за осигурување ниту потврдени партнерски производи.",insuranceStatus:"Информациите се подготвуваат · нема потврдени партнери",insuranceAction:"Информации"},
  "rs-lat":{promoEyebrow:"Za majstore",promoTitle:"Prostor za predstavljanje majstora",promoDescription:"Informativni pregled prostora za oglašavanje. Uslovi i aktivne ponude za ovu državu nisu potvrđeni.",promoStatus:"Informativni pregled · bez potvrđenih kampanja",promoAlt:"Ilustracija majstorskog rada; ne prikazuje registrovani profil.",promoAction:"Informacije za majstore",
    priceEyebrow:"Cenovnik",priceTitle:"Javne cene još nisu objavljene",priceDescription:"Ovaj informativni pregled ne sadrži potvrđen cenovnik niti ponudu plaćenih paketa.",priceStatus:"Informativni pregled · bez objavljenih cena",priceAction:"Informacije o cenovniku",
    insuranceEyebrow:"Osiguranje",insuranceTitle:"Nema aktivne ponude osiguranja",insuranceDescription:"Na ovoj lokalnoj stranici nije objavljena ponuda osiguranja niti potvrđeni partnerski proizvodi.",insuranceStatus:"Informacije se pripremaju · bez potvrđenih partnera",insuranceAction:"Informacije"},
  "rs-cyr":{promoEyebrow:"За мајсторе",promoTitle:"Простор за представљање мајстора",promoDescription:"Информативни преглед простора за оглашавање. Услови и активне понуде за ову државу нису потврђени.",promoStatus:"Информативни преглед · без потврђених кампања",promoAlt:"Илустрација мајсторског рада; не приказује регистровани профил.",promoAction:"Информације за мајсторе",
    priceEyebrow:"Ценовник",priceTitle:"Јавне цене још нису објављене",priceDescription:"Овај информативни преглед не садржи потврђен ценовник нити понуду плаћених пакета.",priceStatus:"Информативни преглед · без објављених цена",priceAction:"Информације о ценовнику",
    insuranceEyebrow:"Осигурање",insuranceTitle:"Нема активне понуде осигурања",insuranceDescription:"На овој локалној страници није објављена понуда осигурања нити потврђени партнерски производи.",insuranceStatus:"Информације се припремају · без потврђених партнера",insuranceAction:"Информације"},
};

const localStatus: Record<CountryHomeLocale, {unavailable:string;map:string;masters:string;note:string;heading:string}> = {
  si:{unavailable:"Še ni na voljo",map:"Regije",masters:"Mojstri",note:"Zemljevid prikazuje regije; število mojstrov ni potrjeno.",heading:"Izberite svojo regijo"},
  hr:{unavailable:"Još nije dostupno",map:"Županije",masters:"Majstori",note:"Karta prikazuje županije; broj majstora nije potvrđen.",heading:"Odaberite županiju"},
  ba:{unavailable:"Još nije dostupno",map:"Regije",masters:"Majstori",note:"Karta prikazuje regije; broj majstora nije potvrđen.",heading:"Odaberite regiju"},
  me:{unavailable:"Još nije dostupno",map:"Regije",masters:"Majstori",note:"Karta prikazuje regije; broj majstora nije potvrđen.",heading:"Odaberite regiju"},
  mk:{unavailable:"Сè уште не е достапно",map:"Региони",masters:"Мајстори",note:"Картата ги прикажува регионите; бројот на мајстори не е потврден.",heading:"Изберете регион"},
  "rs-lat":{unavailable:"Još nije dostupno",map:"Regioni",masters:"Majstori",note:"Mapa prikazuje regione; broj majstora nije potvrđen.",heading:"Izaberite region"},
  "rs-cyr":{unavailable:"Још није доступно",map:"Региони",masters:"Мајстори",note:"Мапа приказује регионе; број мајстора није потврђен.",heading:"Изаберите регион"},
};

const mapText: Record<CountryHomeLocale, { legend:string; hover:string; selected:string; chooseRegion:string; unavailable:(code:string)=>string }> = {
  si:{legend:"Regija",hover:"Pod kazalcem",selected:"Izbrano",chooseRegion:"Izberite regijo",unavailable:(code)=>`Zemljevid za ${code.toUpperCase()} še ni na voljo — izberite regijo.`},
  hr:{legend:"Županije",hover:"Pokazivač miša",selected:"Odabrano",chooseRegion:"Odaberite županiju",unavailable:(code)=>`Karta za ${code.toUpperCase()} još nije dostupna — odaberite regiju.`},
  ba:{legend:"Regije",hover:"Pokazivač miša",selected:"Odabrano",chooseRegion:"Odaberite regiju",unavailable:(code)=>`Karta za ${code.toUpperCase()} još nije dostupna — odaberite regiju.`},
  me:{legend:"Regije",hover:"Pokazivač miša",selected:"Odabrano",chooseRegion:"Odaberite regiju",unavailable:(code)=>`Karta za ${code.toUpperCase()} još nije dostupna — odaberite regiju.`},
  mk:{legend:"Регион",hover:"Под покажувачот",selected:"Избрано",chooseRegion:"Изберете регион",unavailable:(code)=>`Картата за ${code.toUpperCase()} сè уште не е достапна — изберете регион.`},
  "rs-lat":{legend:"Region",hover:"Pokazivač miša",selected:"Izabrano",chooseRegion:"Izaberite region",unavailable:(code)=>`Mapa za ${code.toUpperCase()} još nije dostupna — izaberite region.`},
  "rs-cyr":{legend:"Регион",hover:"Показивач миша",selected:"Изабрано",chooseRegion:"Изаберите регион",unavailable:(code)=>`Мапа за ${code.toUpperCase()} још није доступна — изаберите регион.`},
};

const tipsPromoCopy:Record<CountryHomeLocale,{label:string;title:string;description:string;action:string}> = {
  si:{label:"Nasveti in vodniki",title:"Preden se lotite dela",description:"Praktične informacije za orientacijo pri izbiri storitve in razumevanju posameznih obrti.",action:"Preberite nasvete"},
  hr:{label:"Savjeti i vodiči",title:"Prije nego što posao počne",description:"Praktične informacije za lakši odabir usluge i bolje razumijevanje pojedinih zanata.",action:"Pročitajte savjete"},
  ba:{label:"Savjeti i vodiči",title:"Prije nego što posao počne",description:"Praktične informacije za lakši odabir usluge i bolje razumijevanje pojedinih zanata.",action:"Pročitajte savjete"},
  me:{label:"Savjeti i vodiči",title:"Prije nego što posao počne",description:"Praktične informacije za lakši odabir usluge i bolje razumijevanje pojedinih zanata.",action:"Pročitajte savjete"},
  mk:{label:"Совети и водичи",title:"Пред да започне работата",description:"Практични информации за полесен избор на услуга и разбирање на различните занаети.",action:"Прочитајте ги советите"},
  "rs-lat":{label:"Saveti i vodiči",title:"Pre nego što posao počne",description:"Praktične informacije za lakši izbor usluge i bolje razumevanje pojedinih zanata.",action:"Pročitajte savete"},
  "rs-cyr":{label:"Савети и водичи",title:"Пре него што посао почне",description:"Практичне информације за лакши избор услуге и боље разумевање појединих заната.",action:"Прочитајте савете"},
};
const reassuranceCopy:Record<CountryHomeLocale,[{title:string;description:string},{title:string;description:string},{title:string;description:string}]> = {
  si:[{title:"Kategorije so na voljo za ogled",description:"Brskajte po storitvah in lokalnih skupinah."},{title:"Nove objave so začasno ustavljene",description:"Obstoječa oddaja oglasov in registracije ostajajo zaprte."},{title:"Lokalni partnerji niso potrjeni",description:"Platforma trenutno ne predstavlja zavarovalnih ali drugih lokalnih partnerjev."}],
  hr:[{title:"Kategorije možete pregledavati",description:"Istražite usluge i lokalne skupine."},{title:"Nove objave su privremeno pauzirane",description:"Predaja oglasa i registracije trenutačno nisu otvorene."},{title:"Lokalni partneri nisu potvrđeni",description:"Platforma trenutačno ne predstavlja lokalne osiguravatelje ni druge partnere."}],
  ba:[{title:"Kategorije možete pregledati",description:"Istražite usluge i lokalne grupe."},{title:"Nove objave su privremeno pauzirane",description:"Predaja oglasa i registracije trenutno nisu otvorene."},{title:"Lokalni partneri nisu potvrđeni",description:"Platforma trenutno ne predstavlja lokalne osiguravatelje ni druge partnere."}],
  me:[{title:"Kategorije možete pregledati",description:"Istražite usluge i lokalne grupe."},{title:"Nove objave su privremeno pauzirane",description:"Predaja oglasa i registracije trenutno nijesu otvorene."},{title:"Lokalni partneri nijesu potvrđeni",description:"Platforma trenutno ne predstavlja lokalne osiguravače ni druge partnere."}],
  mk:[{title:"Категориите се достапни за преглед",description:"Разгледајте ги услугите и локалните групи."},{title:"Новите објави се привремено паузирани",description:"Објавувањето огласи и регистрациите моментално не се отворени."},{title:"Локалните партнери не се потврдени",description:"Платформата моментално не претставува локални осигурители или други партнери."}],
  "rs-lat":[{title:"Kategorije možete pregledati",description:"Istražite usluge i lokalne grupe."},{title:"Nove objave su privremeno pauzirane",description:"Predaja oglasa i registracije trenutno nisu otvorene."},{title:"Lokalni partneri nisu potvrđeni",description:"Platforma trenutno ne predstavlja lokalne osiguravače ni druge partnere."}],
  "rs-cyr":[{title:"Категорије можете прегледати",description:"Истражите услуге и локалне групе."},{title:"Нове објаве су привремено паузиране",description:"Предаја огласа и регистрације тренутно нису отворене."},{title:"Локални партнери нису потврђени",description:"Платформа тренутно не представља локалне осигураваче ни друге партнере."}],
};
const placement3Copy:Record<CountryHomeLocale,{title:string;description:string}> = {
  si:{title:"Informativni prostor",description:"Aktivna lokalna vsebina za ta prostor ni potrjena."},
  hr:{title:"Informativni prostor",description:"Aktivan lokalni sadržaj za ovaj prostor nije potvrđen."},
  ba:{title:"Informativni prostor",description:"Aktivan lokalni sadržaj za ovaj prostor nije potvrđen."},
  me:{title:"Informativni prostor",description:"Aktivan lokalni sadržaj za ovaj prostor nije potvrđen."},
  mk:{title:"Информативен простор",description:"Нема потврдена активна локална содржина за овој простор."},
  "rs-lat":{title:"Informativni prostor",description:"Aktivan lokalni sadržaj za ovaj prostor nije potvrđen."},
  "rs-cyr":{title:"Информативни простор",description:"Активан локални садржај за овај простор није потврђен."},
};

export function CountryRegionSlot({ code, locale, href, selectedRegion, onRegionSelect, groups, categories, categoryIndexHref }: {
  code:string;
  locale:CountryHomeLocale;
  href:string;
  selectedRegion:string|null;
  onRegionSelect:(region:string)=>void;
  groups:string[];
  categories:{category:CountryCategory;href:string;shortDescription?:string;children:{id:number;name:string;href:string;shortDescription?:string}[]}[];
  categoryIndexHref:string;
}) {
  const status = localStatus[locale];
  const labels = mapText[locale];
  const formatRegion = (region:string) => formatCountryRegion(locale,region);
  return <section className="country-home-map-slot" aria-label={`${status.map} and service categories`}>
    <div className="country-home-map-panel">
      <div className="country-home-map-copy">
        <span className="country-home-kicker"><MapPin size={14}/>{status.map}</span>
        <h2 id="country-map-heading">{status.heading}</h2>
        <p>{status.note}</p>
        {selectedRegion && <p className="country-home-map-selected">{formatRegion(selectedRegion)} · {status.unavailable}</p>}
        <Link className="country-home-map-link" href={href}>{status.masters}<ArrowUpRight size={16}/></Link>
      </div>
      <div className="country-home-map"><CountryRegionMap countryCode={code} selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} formatRegion={formatRegion} labels={{legend:labels.legend,hover:labels.hover,selected:labels.selected,chooseRegion:labels.chooseRegion,mapUnavailable:labels.unavailable}}/></div>
    </div>
    <CountryHomeCategoryBrowser locale={locale as CountryLocale} groups={groups} categories={categories} indexHref={categoryIndexHref} mastersHref={href} selectedRegion={selectedRegion}/>
  </section>;
}

export function CountryHomeAdapter({
  code, locale, countryName, paths, groups, categoryCount, selectedRegion, onRegionSelect, categoryLinks,
}: {
  code:MarketCountry; locale:CountryHomeLocale; countryName:string; paths:Paths;
  groups:string[];
  categoryCount: number;
  selectedRegion:string|null; onRegionSelect:(region:string)=>void;
  categoryLinks:{category:CountryCategory;href:string;shortDescription?:string;children:{id:number;name:string;href:string;shortDescription?:string}[]}[];
}) {
  const masterFeed = useCountryPublicFeed(code, "masters", undefined, true);
  const jobsFeed = useCountryPublicFeed(code, "jobs", undefined, true);
  const masterState = masterFeed.isLoading ? "loading" : masterFeed.error ? "error" : "ready";
  const jobsState = jobsFeed.isLoading ? "loading" : jobsFeed.error ? "error" : "ready";
  const feedCopy = homeFeedCopy[locale];
  const masterTotal = masterState === "ready" ? masterFeed.data?.total ?? 0 : 0;
  const jobsTotal = jobsState === "ready" ? jobsFeed.data?.total ?? 0 : 0;
  const content = makeCountryHomeContent(locale, paths, groups);
  const copy = {
    ...homeCopy[locale],
    profilesEmpty:masterState === "ready" && masterTotal === 0 ? homeCopy[locale].profilesEmpty : "",
  };
  const features = featureCopy[locale];
  const publicFeeds: NonNullable<CountryHomeProps["publicFeeds"]> = {
    profiles:{
      state:masterState,
      total:masterTotal,
      retry:()=>{void masterFeed.refetch();},
    },
    jobs:{
      state:jobsState,
      total:jobsTotal,
      retry:()=>{void jobsFeed.refetch();},
    },
    copy:feedCopy,
  };
  const masterStat = masterState === "loading" ? "…" : masterState === "error" ? "—" : masterTotal;
  const jobsStat = jobsState === "loading" ? "…" : jobsState === "error" ? "—" : jobsTotal;
   const insuranceTopics:Record<CountryHomeLocale,string[]> = {
     si:["Dom in stanovanje","Premoženje","Vozila","Droni","Življenjsko zavarovanje","Zdravje"],
     hr:["Kuća i stan","Imovina","Vozila","Dronovi","Životno osiguranje","Zdravlje"],
     ba:["Kuća i stan","Imovina","Vozila","Dronovi","Životno osiguranje","Zdravlje"],
     me:["Kuća i dom","Imovina","Vozila","Dronovi","Životno osiguranje","Zdravlje"],
     mk:["Дом и стан","Имот","Возила","Дронови","Животно осигурување","Здравје"],
     "rs-lat":["Kuća i stan","Imovina","Vozila","Dronovi","Životno osiguranje","Zdravlje"],
     "rs-cyr":["Кућа и стан","Имовина","Возила","Дронови","Животно осигурање","Здравље"],
   };
   const insuranceSteps:Record<CountryHomeLocale,[string,string,string][]> = {
     si:[["01","Preverite lokalno ponudbo","Trenutno ni potrjenega lokalnega zavarovalnega partnerja."],["02","Brez oddaje povpraševanja","Na tej strani ne zbiramo osebnih ali kontaktnih podatkov."],["03","Informacije bodo posodobljene","Morebitna lokalna ponudba bo objavljena po preverjanju."],],
     hr:[["01","Provjerite lokalnu ponudu","Trenutačno nije potvrđen lokalni partner za osiguranje."],["02","Bez slanja upita","Ova stranica ne prikuplja osobne ni kontaktne podatke."],["03","Informacije će biti ažurirane","Lokalna ponuda bit će objavljena nakon provjere."],],
     ba:[["01","Provjerite lokalnu ponudu","Trenutno nije potvrđen lokalni partner za osiguranje."],["02","Bez slanja upita","Ova stranica ne prikuplja lične ni kontaktne podatke."],["03","Informacije će biti ažurirane","Lokalna ponuda bit će objavljena nakon provjere."],],
     me:[["01","Provjerite lokalnu ponudu","Trenutno nije potvrđen lokalni partner za osiguranje."],["02","Bez slanja upita","Ova stranica ne prikuplja lične ni kontaktne podatke."],["03","Informacije će biti ažurirane","Lokalna ponuda biće objavljena nakon provjere."],],
     mk:[["01","Проверете ја локалната понуда","Моментално нема потврден локален партнер за осигурување."],["02","Без испраќање барање","Оваа страница не собира лични или контакт-податоци."],["03","Информациите ќе се ажурираат","Локалната понуда ќе биде објавена по проверка."],],
     "rs-lat":[["01","Proverite lokalnu ponudu","Trenutno nije potvrđen lokalni partner za osiguranje."],["02","Bez slanja upita","Ova stranica ne prikuplja lične ni kontakt podatke."],["03","Informacije će biti ažurirane","Lokalna ponuda biće objavljena nakon provere."],],
     "rs-cyr":[["01","Проверите локалну понуду","Тренутно није потврђен локални партнер за осигурање."],["02","Без слања упита","Ова страница не прикупља личне ни контакт податке."],["03","Информације ће бити ажуриране","Локална понуда биће објављена након провере."],],
   };
   const insuranceHeadings:Record<CountryHomeLocale,{badge:string;form:string;formSub:string;action:string}> = {
     si:{badge:"Zavarovalni partner",form:"Lokalna ponudba še ni na voljo",formSub:"V tej državi ni potrjenega zavarovalnega partnerja.",action:"Informacije o platformi"},
     hr:{badge:"Partner za osiguranje",form:"Lokalna ponuda još nije dostupna",formSub:"U ovoj državi nije potvrđen partner za osiguranje.",action:"Informacije o platformi"},
     ba:{badge:"Partner za osiguranje",form:"Lokalna ponuda još nije dostupna",formSub:"U ovoj državi nije potvrđen partner za osiguranje.",action:"Informacije o platformi"},
     me:{badge:"Partner za osiguranje",form:"Lokalna ponuda još nije dostupna",formSub:"U ovoj državi nije potvrđen partner za osiguranje.",action:"Informacije o platformi"},
     mk:{badge:"Партнер за осигурување",form:"Локалната понуда сè уште не е достапна",formSub:"Во оваа земја нема потврден партнер за осигурување.",action:"Информации за платформата"},
     "rs-lat":{badge:"Partner za osiguranje",form:"Lokalna ponuda još nije dostupna",formSub:"U ovoj državi nije potvrđen partner za osiguranje.",action:"Informacije o platformi"},
     "rs-cyr":{badge:"Партнер за осигурање",form:"Локална понуда још није доступна",formSub:"У овој држави није потврђен партнер за осигурање.",action:"Информације о платформи"},
   };
   const insurance = insuranceHeadings[locale];
    const insuranceSection = <section className="country-home-insurance" aria-labelledby="country-insurance-heading">
     <div className="country-home-insurance__inner">
       <div className="country-home-insurance__badge"><ShieldCheck aria-hidden="true"/>{insurance.badge}</div>
       <div className="country-home-insurance__grid">
         <div className="country-home-insurance__copy">
           <h2 id="country-insurance-heading">{features.insuranceTitle}</h2>
           <p>{features.insuranceDescription}</p>
           <div className="country-home-insurance__steps">
             {insuranceSteps[locale].map(([number,title,description])=><article key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}
           </div>
           <div className="country-home-insurance__topics">{insuranceTopics[locale].map(topic=><span key={topic}>{topic}</span>)}</div>
         </div>
          <aside className="country-home-insurance__status" aria-label={insurance.form}>
           <span className="country-home-insurance__status-pill">{features.insuranceStatus}</span>
            <h3>{insurance.form}</h3><p>{insurance.formSub}</p>
            <fieldset disabled aria-describedby="country-insurance-disabled">
              <label>{locale==="mk"?"Име и презиме":locale==="rs-cyr"?"Име и презиме":"Ime i prezime"}<input type="text" placeholder="—"/></label>
              <label>{locale==="mk"?"Телефон":locale==="rs-cyr"?"Телефон":"Telefon"}<input type="tel" placeholder="—"/></label>
              <label>{locale==="mk"?"Е-пошта":locale==="rs-cyr"?"Е-пошта":"E-pošta"}<input type="email" placeholder="—"/></label>
              <label>{locale==="mk"?"Вид осигурување":locale==="rs-cyr"?"Врста осигурања":"Vrsta osiguranja"}<select defaultValue=""><option value="">{locale==="mk"?"Не е достапно":locale==="rs-cyr"?"Није доступно":"Nije dostupno"}</option></select></label>
              <label className="country-home-insurance__consent"><input type="checkbox" disabled/><span>{locale==="mk"?"Барањата не се собираат во оваа земја.":locale==="rs-cyr"?"У овојој земљи се не прикупљају захтеви.":"Upiti se ne prikupljaju u ovoj državi."}</span></label>
              <button type="button" disabled>{locale==="mk"?"Не е достапно":locale==="rs-cyr"?"Није доступно":"Nije dostupno"}<ArrowUpRight size={16}/></button>
            </fieldset>
            <p id="country-insurance-disabled" className="country-home-insurance__disabled-note">{insurance.formSub}</p>
            <Link href={paths.info}>{insurance.action}<ArrowUpRight size={16}/></Link>
         </aside>
       </div>
     </div>
   </section>;
    const referralSection = <section className="country-home-referral" aria-labelledby="country-referral-heading">
      <div><span className="country-home-kicker">{copy.infoTitle}</span><h2 id="country-referral-heading">{copy.pauseTitle}</h2><p>{copy.pauseDescription}</p></div>
      <fieldset disabled aria-describedby="country-referral-disabled">
        <label>{locale==="mk"?"Име и презиме":locale==="rs-cyr"?"Име и презиме":"Ime i prezime"}<input type="text" placeholder="—"/></label>
        <label>{locale==="mk"?"Е-пошта":locale==="rs-cyr"?"Е-пошта":"E-pošta"}<input type="email" placeholder="—"/></label>
        <label className="country-home-referral__wide">{locale==="mk"?"Порака":locale==="rs-cyr"?"Порука":"Poruka"}<textarea rows={3} placeholder="—"/></label>
        <p id="country-referral-disabled" className="country-home-referral__disabled">{copy.pauseTitle}</p>
        <button type="button" disabled>{locale==="mk"?"Не е достапно":locale==="rs-cyr"?"Није доступно":"Nije dostupno"}<ArrowUpRight size={16}/></button>
      </fieldset>
    </section>;
    const placement3 = <aside className="country-home-placement" aria-label={placement3Copy[locale].title}><span>{placement3Copy[locale].title}</span><p>{placement3Copy[locale].description}</p></aside>;
  const props: CountryHomeProps = {
    brand:"MojMajstor.eu",
    countryName,
    copy: { ...copy, workflowTitle: jobGuideLabels[locale].title, workflowSteps: jobGuideSteps[locale] },
    workflowLabels: { ...jobGuideLabels[locale], illustration: features.promoAlt },
    directions:content.directions,
      introImage:"country-hero-masters.jpg",
    profileImage:"prof-villanyszerelo.png",
    jobsHref:paths.jobs,
     jobsAction:locale==="si" ? "Oglejte si oglase" : locale==="mk" ? "Погледнете ги огласите" : locale==="rs-cyr" ? "Погледајте огласе" : "Pogledajte oglase",
    audienceCards:content.audiences,
    categoryCards:content.categories,
    infoCards:content.info,
     statistics:[
        {label:copy.categoriesTitle,value:categoryCount},
       {label:locale==="si"?"Skupine kategorij":locale==="mk"?"Групи на категории":locale==="rs-cyr"?"Групе категорија":"Grupe kategorija",value:groups.length},
        {label:locale==="si"?"Javni profili mojstrov":locale==="mk"?"Јавни профили на мајстори":locale==="rs-cyr"?"Јавни профили мајстора":"Javni profili majstora",value:masterStat},
        {label:locale==="si"?"Javni oglasi za delo":locale==="mk"?"Јавни огласи за работа":locale==="rs-cyr"?"Јавни огласи за посао":"Javni oglasi za posao",value:jobsStat},
     ],
     regionSlot:<CountryRegionSlot code={code} locale={locale} href={paths.masters} selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} groups={groups} categories={categoryLinks} categoryIndexHref={paths.categories}/>,
      guideLinks:[
        {label:locale==="si"?"Brskajte po poklicih":locale==="mk"?"Прегледајте ги категориите":locale==="rs-cyr"?"Прегледајте категорије":"Pregledajte kategorije",href:paths.categories},
        {label:locale==="si"?"Nasveti in vodniki":locale==="mk"?"Совети и водичи":locale==="rs-cyr"?"Савети и водичи":"Savjeti i vodiči",href:paths.tips},
        {label:locale==="si"?"Kontakt":locale==="mk"?"Контакт":locale==="rs-cyr"?"Контакт":"Kontakt",href:paths.contact},
      ],
     publicFeeds,
     reassuranceCards:reassuranceCopy[locale],
    extraSections:<>
      <section className="country-home-visibility" aria-labelledby="country-visibility-heading">
        <span className="country-home-kicker">{copy.audienceTitle}</span><h2 id="country-visibility-heading">{copy.profilesTitle}</h2><p>{copy.profilesEmpty}</p>
        <div>{content.audiences.map((card, index) => <article key={card.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{card.title}</h3><p>{card.description}</p><Link href={card.href}>{card.action}<ArrowUpRight size={16}/></Link></article>)}</div>
        <p>{copy.pauseDescription}</p>
      </section>
      {referralSection}{placement3}{insuranceSection}
    </>,
      middleBanner:<>
        <section className="country-tips-promo" aria-labelledby="country-tips-promo-title">
          <div><span>{tipsPromoCopy[locale].label}</span><h2 id="country-tips-promo-title">{tipsPromoCopy[locale].title}</h2><p>{tipsPromoCopy[locale].description}</p></div>
          <Link href={paths.tips}>{tipsPromoCopy[locale].action}<ArrowUpRight size={17}/></Link>
        </section>
        <section className="country-category-group-links" aria-label={copy.categoriesTitle}>
          <span>{copy.categoriesTitle}</span>
          <div>{content.categories.map(card => <Link key={card.title} href={card.href}><strong>{card.title}</strong><span>{card.action}<ArrowUpRight size={16}/></span></Link>)}</div>
        </section>
      </>,
  };
      return <div className="country-home-adapter" lang={locale==="si"?"sl":locale==="hr"?"hr":locale==="ba"?"bs":locale==="mk"?"mk":locale==="rs-cyr"?"sr-Cyrl":"sr-Latn"}><CountryHome {...props}/></div>;
}