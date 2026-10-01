import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "wouter";
import { CountryHome } from "@workspace/country-platform";
import type { CountryHomeProps } from "@workspace/country-platform";
import { CountryRegionMap } from "@/components/home/countryMaps";
import { useCountryPublicFeed, type MarketCountry } from "@/hooks/useCountryPublicFeed";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import { homeCopy, homeFeedCopy, makeCountryHomeContent } from "@/pages/CountryHomeCopy";
import "@workspace/country-platform/styles.css";
import "@/pages/CountryHomeAdapter.css";

type Paths = Record<"categories" | "masters" | "jobs" | "seeking" | "about" | "contact" | "pricing" | "info" | "masterAds" | "shop", string>;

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

const regionNames: Record<string, Partial<Record<CountryHomeLocale,string>>> = {
  "Grad Zagreb":{hr:"Grad Zagreb"},
  "Zagrebačka":{hr:"Zagrebačka županija"},
  "Krapinsko-zagorska":{hr:"Krapinsko-zagorska županija"},
  "Varaždinska":{hr:"Varaždinska županija"},
  "Koprivničko-križevačka":{hr:"Koprivničko-križevačka županija"},
  "Međimurska":{hr:"Međimurska županija"},
  "Bjelovarsko-bilogorska":{hr:"Bjelovarsko-bilogorska županija"},
  "Virovitičko-podravska":{hr:"Virovitičko-podravska županija"},
  "Požeško-slavonska":{hr:"Požeško-slavonska županija"},
  "Brodsko-posavska":{hr:"Brodsko-posavska županija"},
  "Osječko-baranjska":{hr:"Osječko-baranjska županija"},
  "Vukovarsko-srijemska":{hr:"Vukovarsko-srijemska županija"},
  "Sisačko-moslavačka":{hr:"Sisačko-moslavačka županija"},
  "Karlovačka":{hr:"Karlovačka županija"},
  "Ličko-senjska":{hr:"Ličko-senjska županija"},
  "Zadarska":{hr:"Zadarska županija"},
  "Šibensko-kninska":{hr:"Šibensko-kninska županija"},
  "Splitsko-dalmatinska":{hr:"Splitsko-dalmatinska županija"},
  "Dubrovačko-neretvanska":{hr:"Dubrovačko-neretvanska županija"},
  "Primorsko-goranska":{hr:"Primorsko-goranska županija"},
  "Istarska":{hr:"Istarska županija"},
  Pomurska:{si:"Pomurska"},Podravska:{si:"Podravska"},Koroška:{si:"Koroška"},Savinjska:{si:"Savinjska"},Zasavska:{si:"Zasavska"},Posavska:{si:"Posavska"},
  "Jugovzhodna Slovenija":{si:"Jugovzhodna Slovenija"},"Primorsko-notranjska":{si:"Primorsko-notranjska"},"Osrednjeslovenska":{si:"Osrednjeslovenska"},Gorenjska:{si:"Gorenjska"},Goriška:{si:"Goriška"},"Obalno-kraška":{si:"Obalno-kraška"},
  "Una-sanska":{ba:"Unsko-sanski kanton"},"Posavska kanton":{ba:"Posavski kanton"},Tuzlanski:{ba:"Tuzlanski kanton"},"Zeničko-dobojski":{ba:"Zeničko-dobojski kanton"},"Bosansko-podrinjski":{ba:"Bosansko-podrinjski kanton"},Srednjobosanski:{ba:"Srednjobosanski kanton"},"Herceg-bosanski":{ba:"Kanton 10"},Sarajevski:{ba:"Kanton Sarajevo"},"Republika Srpska":{ba:"Republika Srpska"},Brčko:{ba:"Brčko distrikt"},
  Sjeverni:{me:"Sjeverna regija"},Centralni:{me:"Centralna regija"},Primorski:{me:"Primorska regija"},Južni:{me:"Južna regija"},
  Vojvodina:{"rs-lat":"Vojvodina","rs-cyr":"Војводина"},Beograd:{"rs-lat":"Beograd","rs-cyr":"Београд"},
  "Šumadija i Zapadna Srbija":{"rs-lat":"Šumadija i Zapadna Srbija","rs-cyr":"Шумадија и Западна Србија"},
  "Južna i Istočna Srbija":{"rs-lat":"Južna i Istočna Srbija","rs-cyr":"Јужна и Источна Србија"},
  Kosovo:{"rs-lat":"Kosovo","rs-cyr":"Косово"},
  Vardar:{mk:"Вардарски"},Istočen:{mk:"Источен"},Jugozapaden:{mk:"Југозападен"},Jugoistočen:{mk:"Југоисточен"},Pelagonija:{mk:"Пелагониски"},Polog:{mk:"Полошки"},Severoistochen:{mk:"Североисточен"},Skopje:{mk:"Скопски"},
};

function formatCountryRegion(code:string, locale:CountryHomeLocale, region:string) {
  const translated=regionNames[region]?.[locale];
  if(translated) return translated;
  if(code==="rs"&&locale==="rs-cyr") return region;
  return region;
}

export function CountryRegionSlot({ code, locale, href, selectedRegion, onRegionSelect }: { code:string; locale:CountryHomeLocale; href:string; selectedRegion:string|null; onRegionSelect:(region:string)=>void }) {
  const status = localStatus[locale];
  const labels = mapText[locale];
  const formatRegion = (region:string) => formatCountryRegion(code,locale,region);
  return <section className="country-home-map-slot" aria-labelledby="country-map-heading">
    <div className="country-home-map-copy">
      <span className="country-home-kicker"><MapPin size={14}/>{status.map}</span>
       <h2 id="country-map-heading">{status.heading}</h2>
      <p>{status.note}</p>
      <Link className="country-home-map-link" href={href}>{status.masters}<ArrowUpRight size={16}/></Link>
      {selectedRegion && <p className="country-home-map-selected">{formatRegion(selectedRegion)} · {status.unavailable}</p>}
    </div>
    <div className="country-home-map"><CountryRegionMap countryCode={code} selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} formatRegion={formatRegion} labels={{legend:labels.legend,hover:labels.hover,selected:labels.selected,chooseRegion:labels.chooseRegion,mapUnavailable:labels.unavailable}}/></div>
  </section>;
}

export function CountryHomeAdapter({
  code, locale, countryName, paths, groups, banner, selectedRegion, onRegionSelect,
}: {
  code:MarketCountry; locale:CountryHomeLocale; countryName:string; paths:Paths;
  groups:string[]; banner?:CountryHomeProps["topBanner"];
  selectedRegion:string|null; onRegionSelect:(region:string)=>void;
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
  const extraSections = <section className="country-home-extra" aria-label={`${features.priceEyebrow} · ${features.insuranceEyebrow}`}>
    <article className="country-home-feature">
      <span className="country-home-feature__eyebrow">{features.priceEyebrow}</span>
      <h2>{features.priceTitle}</h2>
      <p>{features.priceDescription}</p>
      <span className="country-home-feature__status">{features.priceStatus}</span>
      <Link href={paths.pricing} className="country-home-feature__link">{features.priceAction}<ArrowUpRight size={16}/></Link>
    </article>
    <article className="country-home-feature">
      <span className="country-home-feature__eyebrow">{features.insuranceEyebrow}</span>
      <h2>{features.insuranceTitle}</h2>
      <p>{features.insuranceDescription}</p>
      <span className="country-home-feature__status">{features.insuranceStatus}</span>
      <Link href={paths.info} className="country-home-feature__link">{features.insuranceAction}<ArrowUpRight size={16}/></Link>
    </article>
  </section>;
  const props: CountryHomeProps = {
    brand:"MojMajstor.eu",
    countryName,
    copy,
    directions:content.directions,
    introImage:"country-hero-masters.jpg",
    profileImage:"prof-villanyszerelo.png",
    jobsHref:paths.jobs,
     jobsAction:locale==="si" ? "Oglejte si oglase" : locale==="mk" ? "Погледнете ги огласите" : locale==="rs-cyr" ? "Погледајте огласе" : "Pogledajte oglase",
    audienceCards:content.audiences,
    categoryCards:content.categories,
    infoCards:content.info,
     statistics:[
       {label:locale==="si"?"Kategorije storitev":locale==="mk"?"Категории на услуги":locale==="rs-cyr"?"Категорије услуга":"Kategorije usluga",value:142},
       {label:locale==="si"?"Skupine kategorij":locale==="mk"?"Групи на категории":locale==="rs-cyr"?"Групе категорија":"Grupe kategorija",value:groups.length},
        {label:locale==="si"?"Javni profili mojstrov":locale==="mk"?"Јавни профили на мајстори":locale==="rs-cyr"?"Јавни профили мајстора":"Javni profili majstora",value:masterStat},
        {label:locale==="si"?"Javni oglasi za delo":locale==="mk"?"Јавни огласи за работа":locale==="rs-cyr"?"Јавни огласи за посао":"Javni oglasi za posao",value:jobsStat},
     ],
    regionSlot:<CountryRegionSlot code={code} locale={locale} href={paths.masters} selectedRegion={selectedRegion} onRegionSelect={onRegionSelect}/>,
     publicFeeds,
    extraSections,
    topBanner:banner,
    promotionContent:{
      eyebrow:features.promoEyebrow,
      title:features.promoTitle,
      description:features.promoDescription,
      status:features.promoStatus,
      image:"country-hero-masters.jpg",
      imageAlt:features.promoAlt,
      href:paths.masterAds,
      action:features.promoAction,
    },
  };
  return <div className="country-home-adapter" lang={locale==="si"?"sl":locale==="hr"?"hr":locale==="ba"?"bs":locale==="mk"?"mk":locale==="rs-cyr"?"sr-Cyrl":"sr-Latn"}><CountryHome {...props}/></div>;
}