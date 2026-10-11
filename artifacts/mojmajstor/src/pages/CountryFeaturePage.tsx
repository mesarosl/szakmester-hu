import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Boxes,
  CalendarDays,
  CarFront,
  ChevronRight,
  ClipboardList,
  Hammer,
  House,
  MapPin,
  Megaphone,
  Search,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import type { RegistrationRole } from "@/components/layout/CountryRoleRegistration";
import "./CountryFeaturePage.css";

type FeatureKind = "masterAds" | "shop" | "register";
type TopicId = "team" | "accommodation" | "events" | "tools";
type ProductGroupId = "home" | "auto" | "other";
type FeatureCopy = {
  section: string;
  lead: string;
  status: string;
  items: [string, string][];
  categoryAction: string;
  informationAction: string;
  all: string;
  search: string;
  filter: string;
  topics: string;
  topicsIntro: string;
  boardTitle: string;
  boardIntro: string;
  noAds: string;
  noAdsBody: string;
  noMatch: string;
  clear: string;
  posting: string;
  postingBody: string;
  readers: string;
  shopTitle: string;
  productGroups: string;
  subcategories: string;
  serviceGroup: string;
  independent: string;
  company: string;
  noCompany: string;
  companyHelp: string;
  assortment: string;
  preparing: string;
  noProducts: string;
  noProductsBody: string;
  contact: string;
  productsIntro: string;
  showcase: string;
  previewNote: string;
  serviceTitle: string;
  serviceBody: string;
  serviceTitle2: string;
  serviceBody2: string;
  roleHeading: string;
  topicsData: Array<{ id: TopicId; title: string; short: string; description: string }>;
  productGroupsData: Array<{ id: ProductGroupId; label: string; categories: string[] }>;
  serviceGroups: [string, string, string];
};

const featureCopy: Record<CountryHomeLocale, FeatureCopy> = {
  si: {
    section:"Oglasna deska za mojstre",lead:"Raziskujte javne oglase, ki jih objavljajo mojstri za mojstre.",status:"Javni oglasi in oddaja novih vsebin v tem lokalnem predogledu niso aktivni.",items:[["Storitve","Prostor za opis področij dela in storitev."],["Lokalni imenik","Objavljeni profili so prikazani samo za izbrano državo."],["Informacije o objavi","Oglasi se prikažejo šele po preverjanju in odobritvi."]],categoryAction:"Raziščite kategorije",informationAction:"Več informacij",all:"Vse",search:"Iskanje oglasov",filter:"Filtriraj po temi",topics:"Teme na oglasni deski",topicsIntro:"Izberite področje, ki vas zanima. Oglasi se pojavijo šele, ko so preverjeni za to državo.",boardTitle:"Oglasi mojstrov",boardIntro:"Javne objave se prikazujejo po odobritvi; stik je mogoč samo prek podatkov, ki jih objavi oglaševalec.",noAds:"Tukaj še ni potrjenih oglasov.",noAdsBody:"Za ta trg v predogledu ni preverjenih lokalnih oglasov. Ne prikazujemo vzorčnih objav ali kontaktnih podatkov.",noMatch:"Za izbrani filter ni zadetkov.",clear:"Počisti filtre",posting:"Za mojstre",postingBody:"Objavljanje oglasov je omejeno na upravičene račune mojstrov in odobritev. Lokalno objavljanje trenutno ni na voljo.",readers:"Ta oglasna deska je namenjena strokovnim priložnostim mojstrov; opravila naročnikov so v ločeni delovni borzi.",shopTitle:"Trgovina",productGroups:"Skupine izdelkov",subcategories:"Podkategorije",serviceGroup:"Strokovna skupina",independent:"To je ločen filter in ne spreminja izbrane skupine izdelkov.",company:"Izberi podjetje",noCompany:"Podjetja še niso na voljo",companyHelp:"Izbor bo na voljo, ko bodo v trgovini objavljeni potrjeni ponudniki.",assortment:"Ponudba",preparing:"V pripravi",noProducts:"Trenutno ni prikazanih izdelkov.",noProductsBody:"V tem lokalnem predogledu ni potrjenih izdelkov ali podjetij. Kategorije si lahko ogledate, nakup in naročanje pa nista na voljo.",contact:"Imate vprašanje? Pišite nam",productsIntro:"Izberite skupino izdelkov in nato podkategorijo. Ponudba se prikaže samo, ko so objavljeni resnični in potrjeni izdelki.",showcase:"Kako so izdelki predstavljeni",previewNote:"Shematski prikaz postavitve, ne izdelek ali ponudba. V njem ni cene, podjetja ali kupne možnosti.",serviceTitle:"Izdelek in storitev sta različni stvari.",serviceBody:"Skupine Dom/stanovanje, Avto in Drugo urejajo samo izdelke v trgovini.",serviceTitle2:"Iskanje mojstrov ima svoje kategorije.",serviceBody2:"Imenik storitev uporablja neodvisne kategorije. Izbira strokovne skupine ne spremeni izbire izdelkov.",roleHeading:"Vsebina te strani",
    topicsData:[{id:"team",title:"Ekipa in delo",short:"Ekipa",description:"Iščete sodelavca, podizvajalca ali strokovnega partnerja?"},{id:"accommodation",title:"Prenočišče",short:"Prenočišče",description:"Ponujate ali iščete prenočišče za delo?"},{id:"events",title:"Dogodki",short:"Dogodki",description:"Objavite strokovno srečanje, usposabljanje ali dogodek."},{id:"tools",title:"Orodje",short:"Orodje",description:"Iščete ali ponujate orodje in stroje?"}],
    productGroupsData:[{id:"home",label:"Izdelki za dom/stanovanje",categories:["Gradbeni materiali","Inštalacijski material","Orodje in stroji","Dom in oprema","Barve in premazi"]},{id:"auto",label:"Avtomobilski izdelki",categories:["Avtomobilski deli","Avtomobilsko orodje","Nega in čiščenje","Avtomobilska oprema","Pnevmatike in platišča"]},{id:"other",label:"Drugi izdelki",categories:["Zaščitna oprema","Vrtni izdelki in oprema za zunaj","Industrijski material","Sezonski izdelki","Delovna oblačila"]}],
    serviceGroups:["Dom/Oprema","Avto/vozilo","Druge storitve"],
  },
  hr: {
    section:"Oglasna ploča za majstore",lead:"Pregledajte javne oglase koje majstori objavljuju za druge majstore.",status:"Javni oglasi i objava novih sadržaja nisu aktivni u ovom lokalnom pregledu.",items:[["Usluge","Prostor za opis područja rada i usluga."],["Lokalni imenik","Objavljeni profili prikazuju se samo za odabranu državu."],["Informacije o objavi","Oglasi se prikazuju tek nakon provjere i odobrenja."]],categoryAction:"Istražite kategorije",informationAction:"Više informacija",all:"Sve",search:"Pretražite oglase",filter:"Filtriraj prema temi",topics:"Teme na oglasnoj ploči",topicsIntro:"Odaberite područje koje vas zanima. Oglasi se prikazuju tek kad su provjereni za ovu državu.",boardTitle:"Oglasi majstora",boardIntro:"Javne objave prikazuju se nakon odobrenja; kontakt je moguć samo putem podataka koje objavi oglašivač.",noAds:"Ovdje još nema potvrđenih oglasa.",noAdsBody:"Za ovo tržište u pregledu nema provjerenih lokalnih oglasa. Ne prikazujemo ogledne objave ni kontaktne podatke.",noMatch:"Nema rezultata za odabrani filtar.",clear:"Poništi filtre",posting:"Za majstore",postingBody:"Objava oglasa ograničena je na prihvatljive majstorske račune i odobrenje. Lokalna objava trenutačno nije dostupna.",readers:"Ova oglasna ploča namijenjena je stručnim prilikama za majstore; zadaci naručitelja nalaze se na zasebnoj burzi rada.",shopTitle:"Internetska trgovina",productGroups:"Grupe proizvoda",subcategories:"Potkategorije",serviceGroup:"Stručna grupa",independent:"Ovo je zaseban filtar i ne mijenja odabranu grupu proizvoda.",company:"Odaberite tvrtku",noCompany:"Tvrtke još nisu dostupne",companyHelp:"Odabir će biti dostupan kada se u trgovini pojave provjereni ponuđači.",assortment:"Ponuda",preparing:"U pripremi",noProducts:"Trenutačno nema prikazanih proizvoda.",noProductsBody:"U ovom lokalnom pregledu nema potvrđenih proizvoda ni tvrtki. Kategorije možete pregledati, ali kupnja i naručivanje nisu dostupni.",contact:"Imate pitanje? Pišite nam",productsIntro:"Odaberite grupu proizvoda pa potkategoriju. Ponuda se prikazuje samo kada se objave stvarni i provjereni proizvodi.",showcase:"Kako su proizvodi predstavljeni",previewNote:"Shematski prikaz izgleda, nije proizvod ni ponuda. Ne sadrži cijenu, tvrtku ni mogućnost kupnje.",serviceTitle:"Proizvod i usluga nisu isto.",serviceBody:"Grupe Kuća/stan, Automobili i Ostalo služe samo za razvrstavanje proizvoda u trgovini.",serviceTitle2:"Imenik majstora ima svoje kategorije.",serviceBody2:"Imenik usluga koristi neovisne kategorije. Odabir stručne grupe ne mijenja odabir proizvoda.",roleHeading:"Sadržaj ove stranice",
    topicsData:[{id:"team",title:"Tim i posao",short:"Tim",description:"Tražite kolegu, podizvođača ili stručnog partnera?"},{id:"accommodation",title:"Smještaj",short:"Smještaj",description:"Nudite ili tražite smještaj za posao?"},{id:"events",title:"Događaji",short:"Događaji",description:"Objavite stručni susret, obuku ili događaj."},{id:"tools",title:"Alati",short:"Alati",description:"Tražite ili nudite alat i strojeve?"}],
    productGroupsData:[{id:"home",label:"Proizvodi za kuću/stan",categories:["Građevinski materijal","Instalacijski materijal","Alati i strojevi","Dom i opremanje","Boje i premazi"]},{id:"auto",label:"Proizvodi za automobile",categories:["Auto dijelovi","Auto alati","Njega i čišćenje","Auto oprema","Gume i naplatci"]},{id:"other",label:"Ostali proizvodi",categories:["Zaštitna oprema","Vrtni i vanjski proizvodi","Industrijski pribor","Sezonski proizvodi","Radna odjeća"]}],
    serviceGroups:["Kuća/Dom","Auto/Vozilo","Ostale usluge"],
  },
  ba: {
    section:"Oglasna ploča za majstore",lead:"Pregledajte javne oglase koje majstori objavljuju za druge majstore.",status:"Javni oglasi i objava novih sadržaja trenutno nisu aktivni u ovom lokalnom pregledu.",items:[["Usluge","Prostor za opis područja rada i usluga."],["Lokalni imenik","Objavljeni profili prikazuju se samo za odabranu državu."],["Informacije o objavi","Oglasi se prikazuju tek nakon provjere i odobrenja."]],categoryAction:"Istražite kategorije",informationAction:"Više informacija",all:"Sve",search:"Pretražite oglase",filter:"Filtriraj prema temi",topics:"Teme na oglasnoj ploči",topicsIntro:"Odaberite područje koje vas zanima. Oglasi se prikazuju tek kad su provjereni za ovu državu.",boardTitle:"Oglasi majstora",boardIntro:"Javne objave prikazuju se nakon odobrenja; kontakt je moguć samo putem podataka koje objavi oglašivač.",noAds:"Ovdje još nema potvrđenih oglasa.",noAdsBody:"Za ovo tržište u pregledu nema provjerenih lokalnih oglasa. Ne prikazujemo ogledne objave ni kontaktne podatke.",noMatch:"Nema rezultata za odabrani filter.",clear:"Poništi filtere",posting:"Za majstore",postingBody:"Objava oglasa ograničena je na odobrene majstorske račune i potvrdu. Lokalna objava trenutno nije dostupna.",readers:"Ova oglasna ploča namijenjena je stručnim prilikama za majstore; zadaci naručilaca nalaze se na zasebnoj burzi rada.",shopTitle:"Internet trgovina",productGroups:"Grupe proizvoda",subcategories:"Podkategorije",serviceGroup:"Stručna grupa",independent:"Ovo je zaseban filter i ne mijenja odabranu grupu proizvoda.",company:"Odaberite kompaniju",noCompany:"Kompanije još nisu dostupne",companyHelp:"Odabir će biti dostupan kada se u trgovini pojave provjereni ponuđači.",assortment:"Ponuda",preparing:"U pripremi",noProducts:"Trenutno nema prikazanih proizvoda.",noProductsBody:"U ovom lokalnom pregledu nema potvrđenih proizvoda ni kompanija. Kategorije možete pregledati, ali kupovina i naručivanje nisu dostupni.",contact:"Imate pitanje? Pišite nam",productsIntro:"Odaberite grupu proizvoda pa podkategoriju. Ponuda se prikazuje samo kada se objave stvarni i provjereni proizvodi.",showcase:"Kako su proizvodi predstavljeni",previewNote:"Shematski prikaz izgleda, nije proizvod ni ponuda. Ne sadrži cijenu, kompaniju ni mogućnost kupovine.",serviceTitle:"Proizvod i usluga nisu isto.",serviceBody:"Grupe Kuća/stan, Automobili i Ostalo služe samo za razvrstavanje proizvoda u trgovini.",serviceTitle2:"Imenik majstora ima svoje kategorije.",serviceBody2:"Imenik usluga koristi nezavisne kategorije. Odabir stručne grupe ne mijenja odabir proizvoda.",roleHeading:"Sadržaj ove stranice",
    topicsData:[{id:"team",title:"Tim i posao",short:"Tim",description:"Tražite kolegu, podizvođača ili stručnog partnera?"},{id:"accommodation",title:"Smještaj",short:"Smještaj",description:"Nudite ili tražite smještaj za posao?"},{id:"events",title:"Događaji",short:"Događaji",description:"Objavite stručni susret, obuku ili događaj."},{id:"tools",title:"Alati",short:"Alati",description:"Tražite ili nudite alat i mašine?"}],
    productGroupsData:[{id:"home",label:"Proizvodi za kuću/stan",categories:["Građevinski materijal","Instalacijski materijal","Alati i mašine","Dom i opremanje","Boje i premazi"]},{id:"auto",label:"Proizvodi za automobile",categories:["Auto dijelovi","Auto alati","Njega i čišćenje","Auto oprema","Gume i felge"]},{id:"other",label:"Ostali proizvodi",categories:["Zaštitna oprema","Vrtni i vanjski proizvodi","Industrijski pribor","Sezonski proizvodi","Radna odjeća"]}],
    serviceGroups:["Kuća/Dom","Auto/Vozilo","Ostale usluge"],
  },
  me: {
    section:"Oglasna ploča za majstore",lead:"Pregledajte javne oglase koje majstori objavljuju za druge majstore.",status:"Javni oglasi i objava novih sadržaja trenutno nijesu aktivni u ovom lokalnom pregledu.",items:[["Usluge","Prostor za opis područja rada i usluga."],["Lokalni imenik","Objavljeni profili prikazuju se samo za odabranu državu."],["Informacije o objavi","Oglasi se prikazuju tek nakon provjere i odobrenja."]],categoryAction:"Istražite kategorije",informationAction:"Više informacija",all:"Sve",search:"Pretražite oglase",filter:"Filtriraj prema temi",topics:"Teme na oglasnoj ploči",topicsIntro:"Odaberite područje koje vas zanima. Oglasi se prikazuju tek kada su provjereni za ovu državu.",boardTitle:"Oglasi majstora",boardIntro:"Javne objave prikazuju se nakon odobrenja; kontakt je moguć samo putem podataka koje objavi oglašivač.",noAds:"Ovdje još nema potvrđenih oglasa.",noAdsBody:"Za ovo tržište u pregledu nema provjerenih lokalnih oglasa. Ne prikazujemo ogledne objave ni kontaktne podatke.",noMatch:"Nema rezultata za odabrani filter.",clear:"Poništi filtere",posting:"Za majstore",postingBody:"Objava oglasa ograničena je na odobrene majstorske naloge i potvrdu. Lokalna objava trenutno nije dostupna.",readers:"Ova oglasna ploča namijenjena je stručnim prilikama za majstore; zadaci naručilaca nalaze se na zasebnoj berzi rada.",shopTitle:"Internet prodavnica",productGroups:"Grupe proizvoda",subcategories:"Podkategorije",serviceGroup:"Stručna grupa",independent:"Ovo je zaseban filter i ne mijenja odabranu grupu proizvoda.",company:"Odaberite kompaniju",noCompany:"Kompanije još nijesu dostupne",companyHelp:"Odabir će biti dostupan kada se u prodavnici pojave provjereni ponuđači.",assortment:"Ponuda",preparing:"U pripremi",noProducts:"Trenutno nema prikazanih proizvoda.",noProductsBody:"U ovom lokalnom pregledu nema potvrđenih proizvoda ni kompanija. Kategorije možete pregledati, ali kupovina i naručivanje nijesu dostupni.",contact:"Imate pitanje? Pišite nam",productsIntro:"Odaberite grupu proizvoda pa podkategoriju. Ponuda se prikazuje samo kada se objave stvarni i provjereni proizvodi.",showcase:"Kako su proizvodi predstavljeni",previewNote:"Shematski prikaz izgleda, nije proizvod ni ponuda. Ne sadrži cijenu, kompaniju ni mogućnost kupovine.",serviceTitle:"Proizvod i usluga nijesu isto.",serviceBody:"Grupe Kuća/stan, Automobili i Ostalo služe samo za razvrstavanje proizvoda u prodavnici.",serviceTitle2:"Imenik majstora ima svoje kategorije.",serviceBody2:"Imenik usluga koristi nezavisne kategorije. Odabir stručne grupe ne mijenja odabir proizvoda.",roleHeading:"Sadržaj ove stranice",
    topicsData:[{id:"team",title:"Tim i posao",short:"Tim",description:"Tražite kolegu, podizvođača ili stručnog partnera?"},{id:"accommodation",title:"Smještaj",short:"Smještaj",description:"Nudite ili tražite smještaj za posao?"},{id:"events",title:"Događaji",short:"Događaji",description:"Objavite stručni susret, obuku ili događaj."},{id:"tools",title:"Alati",short:"Alati",description:"Tražite ili nudite alat i mašine?"}],
    productGroupsData:[{id:"home",label:"Proizvodi za kuću/stan",categories:["Građevinski materijal","Instalacioni materijal","Alati i mašine","Dom i opremanje","Boje i premazi"]},{id:"auto",label:"Proizvodi za automobile",categories:["Auto-djelovi","Auto-alati","Njega i čišćenje","Auto-oprema","Gume i felne"]},{id:"other",label:"Ostali proizvodi",categories:["Zaštitna oprema","Baštenski i vanjski proizvodi","Industrijski pribor","Sezonski proizvodi","Radna odjeća"]}],
    serviceGroups:["Kuća/Dom","Auto/Vozilo","Ostale usluge"],
  },
  mk: {
    section:"Огласна табла за мајстори",lead:"Разгледајте јавни огласи што мајсторите ги објавуваат за други мајстори.",status:"Јавните огласи и објавувањето нови содржини не се активни во овој локален преглед.",items:[["Услуги","Простор за опис на областите на работа и услугите."],["Локален именик","Објавените профили се прикажуваат само за избраната земја."],["Информации за огласите","Огласите се прикажуваат по проверка и одобрување."]],categoryAction:"Истражете ги категориите",informationAction:"Повеќе информации",all:"Сите",search:"Пребарајте огласи",filter:"Филтрирај по тема",topics:"Теми на огласната табла",topicsIntro:"Изберете област што ве интересира. Огласите се прикажуваат откако ќе бидат проверени за оваа земја.",boardTitle:"Огласи од мајстори",boardIntro:"Јавните објави се прикажуваат по одобрување; контактот е достапен само преку податоци што ги објавил огласувачот.",noAds:"Сè уште нема потврдени огласи.",noAdsBody:"Во овој преглед нема проверени локални огласи за овој пазар. Не прикажуваме пример-огласи или контакт-податоци.",noMatch:"Нема резултати за избраниот филтер.",clear:"Исчисти филтри",posting:"За мајстори",postingBody:"Објавувањето е ограничено на подобни мајсторски сметки и одобрување. Локалното објавување моментално не е достапно.",readers:"Оваа огласна табла е за професионални можности на мајстори; задачите од нарачатели се во посебната берза за работа.",shopTitle:"Веб-продавница",productGroups:"Групи производи",subcategories:"Подкатегории",serviceGroup:"Стручна група",independent:"Ова е независен филтер и не ја менува избраната група производи.",company:"Изберете компанија",noCompany:"Сè уште нема достапни компании",companyHelp:"Изборот ќе биде достапен откако ќе се приклучат проверени понудувачи.",assortment:"Понуда",preparing:"Во подготовка",noProducts:"Моментално нема прикажани производи.",noProductsBody:"Во овој локален преглед нема потврдени производи или компании. Категориите може да се разгледуваат, но купување и нарачување не се достапни.",contact:"Имате прашање? Пишете ни",productsIntro:"Изберете група производи и поткатегорија. Понудата се прикажува само кога ќе бидат објавени вистински и проверени производи.",showcase:"Како се прикажуваат производите",previewNote:"Шематски приказ на распоред, не е производ или понуда. Нема цена, компанија или опција за купување.",serviceTitle:"Производот и услугата не се исто.",serviceBody:"Групите Дом/стан, Автомобили и Друго се користат само за подредување производи во продавницата.",serviceTitle2:"Именикот на мајстори има свои категории.",serviceBody2:"Именикот на услуги користи независни категории. Изборот на стручна група не го менува изборот на производи.",roleHeading:"Содржина на оваа страница",
    topicsData:[{id:"team",title:"Тим и работа",short:"Тим",description:"Барате колега, подизведувач или стручен партнер?"},{id:"accommodation",title:"Сместување",short:"Сместување",description:"Нудите или барате сместување за работа?"},{id:"events",title:"Настани",short:"Настани",description:"Објавете стручен состанок, обука или настан."},{id:"tools",title:"Алатки",short:"Алатки",description:"Барате или нудите алатки и машини?"}],
    productGroupsData:[{id:"home",label:"Производи за дом/стан",categories:["Градежни материјали","Инсталациски материјали","Алатки и машини","Дом и опремување","Бои и премази"]},{id:"auto",label:"Автомобилски производи",categories:["Автомобилски делови","Автомобилски алатки","Нега и чистење","Автомобилски додатоци","Гуми и бандажи"]},{id:"other",label:"Други производи",categories:["Заштитна опрема","Градинарски и надворешни производи","Индустриски материјали","Сезонски производи","Работна облека"]}],
    serviceGroups:["Дом/Домашни услуги","Автомобил/Возило","Други услуги"],
  },
  "rs-lat": {
    section:"Oglasna tabla za majstore",lead:"Pregledajte javne oglase koje majstori objavljuju za druge majstore.",status:"Javni oglasi i objavljivanje novih sadržaja nisu aktivni u ovom lokalnom pregledu.",items:[["Usluge","Prostor za opis oblasti rada i usluga."],["Lokalni imenik","Objavljeni profili prikazuju se samo za izabranu državu."],["Informacije o oglasima","Oglasi se prikazuju tek nakon provere i odobrenja."]],categoryAction:"Istražite kategorije",informationAction:"Više informacija",all:"Sve",search:"Pretražite oglase",filter:"Filtriraj prema temi",topics:"Teme na oglasnoj tabli",topicsIntro:"Izaberite oblast koja vas zanima. Oglasi se prikazuju tek kada su provereni za ovu državu.",boardTitle:"Oglasi majstora",boardIntro:"Javne objave prikazuju se nakon odobrenja; kontakt je moguć samo putem podataka koje objavi oglašivač.",noAds:"Ovde još nema potvrđenih oglasa.",noAdsBody:"Za ovo tržište u pregledu nema proverenih lokalnih oglasa. Ne prikazujemo ogledne objave ni kontakt podatke.",noMatch:"Nema rezultata za izabrani filter.",clear:"Poništi filtere",posting:"Za majstore",postingBody:"Objava oglasa ograničena je na odgovarajuće majstorske naloge i odobrenje. Lokalno objavljivanje trenutno nije dostupno.",readers:"Ova oglasna tabla namenjena je stručnim prilikama za majstore; zadaci naručilaca nalaze se na zasebnoj berzi rada.",shopTitle:"Veb-prodavnica",productGroups:"Grupe proizvoda",subcategories:"Potkategorije",serviceGroup:"Stručna grupa",independent:"Ovo je zaseban filter i ne menja izabranu grupu proizvoda.",company:"Izaberite kompaniju",noCompany:"Kompanije još nisu dostupne",companyHelp:"Izbor će biti dostupan kada se u prodavnici pojave provereni ponuđači.",assortment:"Ponuda",preparing:"U pripremi",noProducts:"Trenutno nema prikazanih proizvoda.",noProductsBody:"U ovom lokalnom pregledu nema potvrđenih proizvoda ni kompanija. Kategorije možete pregledati, ali kupovina i poručivanje nisu dostupni.",contact:"Imate pitanje? Pišite nam",productsIntro:"Izaberite grupu proizvoda, a zatim potkategoriju. Ponuda se prikazuje samo kada se objave stvarni i provereni proizvodi.",showcase:"Kako su proizvodi predstavljeni",previewNote:"Šematski prikaz izgleda, nije proizvod ni ponuda. Ne sadrži cenu, kompaniju ni mogućnost kupovine.",serviceTitle:"Proizvod i usluga nisu isto.",serviceBody:"Grupe Kuća/stan, Automobili i Ostalo služe samo za razvrstavanje proizvoda u prodavnici.",serviceTitle2:"Imenik majstora ima svoje kategorije.",serviceBody2:"Imenik usluga koristi nezavisne kategorije. Izbor stručne grupe ne menja izbor proizvoda.",roleHeading:"Sadržaj ove stranice",
    topicsData:[{id:"team",title:"Tim i posao",short:"Tim",description:"Tražite kolegu, podizvođača ili stručnog partnera?"},{id:"accommodation",title:"Smeštaj",short:"Smeštaj",description:"Nudite ili tražite smeštaj za posao?"},{id:"events",title:"Događaji",short:"Događaji",description:"Objavite stručni susret, obuku ili događaj."},{id:"tools",title:"Alati",short:"Alati",description:"Tražite ili nudite alat i mašine?"}],
    productGroupsData:[{id:"home",label:"Proizvodi za kuću/stan",categories:["Građevinski materijal","Instalacioni materijal","Alati i mašine","Dom i opremanje","Boje i premazi"]},{id:"auto",label:"Proizvodi za automobile",categories:["Auto-delovi","Auto-alati","Nega i čišćenje","Auto-oprema","Gume i felne"]},{id:"other",label:"Ostali proizvodi",categories:["Zaštitna oprema","Baštenski i spoljni proizvodi","Industrijski pribor","Sezonski proizvodi","Radna odeća"]}],
    serviceGroups:["Kuća/Dom","Auto/Vozilo","Ostale usluge"],
  },
  "rs-cyr": {
    section:"Огласна табла за мајсторе",lead:"Прегледајте јавне огласе које мајстори објављују за друге мајсторе.",status:"Јавни огласи и објављивање нових садржаја нису активни у овом локалном прегледу.",items:[["Услуге","Простор за опис области рада и услуга."],["Локални именик","Објављени профили приказују се само за изабрану државу."],["Информације о огласима","Огласи се приказују тек након провере и одобрења."]],categoryAction:"Истражите категорије",informationAction:"Више информација",all:"Све",search:"Претражите огласе",filter:"Филтрирај према теми",topics:"Теме на огласној табли",topicsIntro:"Изаберите област која вас занима. Огласи се приказују тек када су проверени за ову државу.",boardTitle:"Огласи мајстора",boardIntro:"Јавне објаве приказују се након одобрења; контакт је могућ само путем података које објави оглашивач.",noAds:"Овде још нема потврђених огласа.",noAdsBody:"За ово тржиште у прегледу нема проверених локалних огласа. Не приказујемо огледне објаве ни контакт податке.",noMatch:"Нема резултата за изабрани филтер.",clear:"Поништи филтере",posting:"За мајсторе",postingBody:"Објава огласа ограничена је на одговарајуће мајсторске налоге и одобрење. Локално објављивање тренутно није доступно.",readers:"Ова огласна табла намењена је стручним приликама за мајсторе; задаци наручилаца налазе се на засебној берзи рада.",shopTitle:"Веб-продавница",productGroups:"Групе производа",subcategories:"Поткатегорије",serviceGroup:"Стручна група",independent:"Ово је засебан филтер и не мења изабрану групу производа.",company:"Изаберите компанију",noCompany:"Компаније још нису доступне",companyHelp:"Избор ће бити доступан када се у продавници појаве проверени понуђачи.",assortment:"Понуда",preparing:"У припреми",noProducts:"Тренутно нема приказаних производа.",noProductsBody:"У овом локалном прегледу нема потврђених производа ни компанија. Категорије можете прегледати, али куповина и наручивање нису доступни.",contact:"Имате питање? Пишите нам",productsIntro:"Изаберите групу производа, а затим поткатегорију. Понуда се приказује само када се објаве стварни и проверени производи.",showcase:"Како су производи представљени",previewNote:"Шематски приказ изгледа, није производ ни понуда. Не садржи цену, компанију ни могућност куповине.",serviceTitle:"Производ и услуга нису исто.",serviceBody:"Групе Кућа/стан, Аутомобили и Остало служе само за разврставање производа у продавници.",serviceTitle2:"Именик мајстора има своје категорије.",serviceBody2:"Именик услуга користи независне категорије. Избор стручне групе не мења избор производа.",roleHeading:"Садржај ове странице",
    topicsData:[{id:"team",title:"Тим и посао",short:"Тим",description:"Тражите колегу, подизвођача или стручног партнера?"},{id:"accommodation",title:"Смештај",short:"Смештај",description:"Нудите или тражите смештај за посао?"},{id:"events",title:"Догађаји",short:"Догађаји",description:"Објавите стручни сусрет, обуку или догађај."},{id:"tools",title:"Алати",short:"Алати",description:"Тражите или нудите алат и машине?"}],
    productGroupsData:[{id:"home",label:"Производи за кућу/стан",categories:["Грађевински материјал","Инсталациони материјал","Алати и машине","Дом и опремање","Боје и премази"]},{id:"auto",label:"Производи за аутомобиле",categories:["Ауто-делови","Ауто-алати","Нега и чишћење","Ауто-опрема","Гуме и фелне"]},{id:"other",label:"Остали производи",categories:["Заштитна опрема","Баштенски и спољни производи","Индустријски прибор","Сезонски производи","Радна одећа"]}],
    serviceGroups:["Кућа/Дом","Ауто/Возило","Остале услуге"],
  },
};

const registerItems: Record<CountryHomeLocale, [string, string][]> = {
  si:[["Mojster","Za mojstre, ki želijo predstaviti svoje delo."],["Iskalec dela","Za ljudi, ki iščejo lokalne delovne priložnosti."],["Naročnik","Za ljudi, ki potrebujejo pomoč pri opravilu."]],
  hr:[["Majstor","Za majstore koji žele predstaviti svoj rad."],["Tražitelj posla","Za osobe koje traže lokalne poslovne prilike."],["Naručitelj","Za osobe koje traže pomoć za određeni posao."]],
  ba:[["Majstor","Za majstore koji žele predstaviti svoj rad."],["Osoba koja traži posao","Za osobe koje traže lokalne poslovne prilike."],["Naručilac","Za osobe koje traže pomoć za određeni posao."]],
  me:[["Majstor","Za majstore koji žele predstaviti svoj rad."],["Osoba koja traži posao","Za osobe koje traže lokalne poslovne prilike."],["Naručilac","Za osobe koje traže pomoć za određeni posao."]],
  mk:[["Мајстор","За мајстори што сакаат да ја претстават својата работа."],["Барател на работа","За лица што бараат локални работни можности."],["Нарачател","За лица што бараат помош за конкретна работа."]],
  "rs-lat":[["Majstor","Za majstore koji žele da predstave svoj rad."],["Osoba koja traži posao","Za osobe koje traže lokalne poslovne prilike."],["Naručilac","Za osobe koje traže pomoć za određeni posao."]],
  "rs-cyr":[["Мајстор","За мајсторе који желе да представе свој рад."],["Особа која тражи посао","За особе које траже локалне пословне прилике."],["Наручилац","За особе које траже помоћ за одређени посао."]],
};
const pageStructureHeading: Record<CountryHomeLocale, string> = {
  si:"Vsebina te strani",hr:"Sadržaj ove stranice",ba:"Sadržaj ove stranice",me:"Sadržaj ove stranice",mk:"Содржина на оваа страница","rs-lat":"Sadržaj ove stranice","rs-cyr":"Садржај ове странице",
};
const topicIcons = { team: UsersRound, accommodation: MapPin, events: CalendarDays, tools: Hammer };
const productIcons = { home: House, auto: CarFront, other: Boxes };
const masterBoardState: Record<CountryHomeLocale, { status: string; intro: string; posting: string }> = {
  si:{status:"Za ta trg v tem predogledu še ni potrjenih lokalnih oglasov.",intro:"Tukaj bi se prikazali odobreni oglasi. Kontaktni podatki niso prikazani anonimnim obiskovalcem.",posting:"Objava je predvidena samo za mojstre s paketom Maximalista in po odobritvi administratorja. Lokalna oddaja oglasov in registracija sta trenutno onemogočeni."},
  hr:{status:"Za ovo tržište u ovom pregledu još nema potvrđenih lokalnih oglasa.",intro:"Ovdje bi se prikazivali odobreni oglasi. Kontaktni podaci nisu prikazani anonimnim posjetiteljima.",posting:"Objavljivati mogu samo majstori s paketom Maximalista, nakon odobrenja administratora. Lokalna predaja oglasa i registracija trenutačno su onemogućene."},
  ba:{status:"Za ovo tržište u ovom pregledu još nema potvrđenih lokalnih oglasa.",intro:"Ovdje bi se prikazivali odobreni oglasi. Kontaktni podaci nisu prikazani anonimnim posjetiocima.",posting:"Objavljivati mogu samo majstori s paketom Maximalista, nakon odobrenja administratora. Lokalno slanje oglasa i registracija trenutno su onemogućeni."},
  me:{status:"Za ovo tržište u ovom pregledu još nema potvrđenih lokalnih oglasa.",intro:"Ovdje bi se prikazivali odobreni oglasi. Kontaktni podaci nijesu prikazani anonimnim posjetiocima.",posting:"Objavljivati mogu samo majstori s paketom Maximalista, nakon odobrenja administratora. Lokalno slanje oglasa i registracija trenutno su onemogućeni."},
  mk:{status:"За овој пазар во овој преглед сè уште нема потврдени локални огласи.",intro:"Тука би се прикажувале одобрените огласи. Контакт-податоците не им се прикажуваат на анонимни посетители.",posting:"Можат да објавуваат само мајстори со пакетот Maximalista и по одобрение од администратор. Локалното испраќање огласи и регистрацијата моментално се оневозможени."},
  "rs-lat":{status:"Za ovo tržište u ovom pregledu još nema potvrđenih lokalnih oglasa.",intro:"Ovde bi se prikazivali odobreni oglasi. Kontakt podaci nisu prikazani anonimnim posetiocima.",posting:"Objavljivati mogu samo majstori sa paketom Maximalista, nakon odobrenja administratora. Lokalno slanje oglasa i registracija trenutno su onemogućeni."},
  "rs-cyr":{status:"За ово тржиште у овом прегледу још нема потврђених локалних огласа.",intro:"Овде би се приказивали одобрени огласи. Контакт подаци нису приказани анонимним посетиоцима.",posting:"Објављивати могу само мајстори са пакетом Maximalista, након одобрења администратора. Локално слање огласа и регистрација тренутно су онемогућени."},
};

export function CountryFeaturePage({ locale, kind, title, detail, country, categoriesHref, informationHref, role, roleLinks, relatedHref, relatedLabel }: {
  locale: CountryHomeLocale; kind: FeatureKind; title: string; detail: string; country: string;
  categoriesHref: string; informationHref: string; role?: RegistrationRole;
  roleLinks?: { role: RegistrationRole; label: string; href: string }[];
  relatedHref?: string; relatedLabel?: string;
}) {
  const copy = {
    ...featureCopy[locale],
    shopTitle: locale === "hr"
      ? "Online tržište i najam"
      : locale === "rs-lat"
        ? "Online pijaca i iznajmljivanje"
        : locale === "rs-cyr"
          ? "Онлајн пијаца и изнајмљивање"
          : featureCopy[locale].shopTitle,
  };
  if (kind === "shop") return <ShopPage locale={locale} title={title} country={country} informationHref={informationHref} />;
  if (kind === "masterAds") return <MasterAdsPage locale={locale} title={title} country={country} categoriesHref={categoriesHref} informationHref={informationHref} relatedHref={relatedHref} relatedLabel={relatedLabel} />;

  const selectedRoleIndex = role === "master" ? 0 : role === "worker" ? 1 : role === "customer" ? 2 : -1;
  return <section className="country-feature-page" aria-labelledby="country-feature-title">
    <header className="country-feature-page__hero">
      <span className="country-feature-page__eyebrow">{country} · {copy.section}</span>
      <h1 id="country-feature-title">{title}</h1>
      <p>{detail}</p>
      <div className="country-feature-page__pause" role="status"><UsersRound aria-hidden="true"/><span><strong>{copy.status}</strong><small>{detail}</small></span></div>
    </header>
    <div className="country-feature-page__details">
      <div className="country-feature-page__heading"><span>{copy.section}</span><h2>{pageStructureHeading[locale]}</h2></div>
      <div className="country-feature-page__steps">{registerItems[locale].map(([itemTitle, description], index) => <article key={itemTitle} className={index === selectedRoleIndex ? "is-selected" : undefined}><b>0{index + 1}</b><h3>{itemTitle}</h3><p>{description}</p></article>)}</div>
      {roleLinks && <nav className="country-feature-page__roles" aria-label={copy.roleHeading}><strong>{copy.roleHeading}</strong><div>{roleLinks.map(item => <Link key={item.role} href={item.href} aria-current={item.role === role ? "page" : undefined}>{item.label}<ArrowUpRight aria-hidden="true"/></Link>)}</div></nav>}
      <nav className="country-feature-page__actions" aria-label={copy.section}><Link href={categoriesHref} className="country-feature-page__primary"><ClipboardList aria-hidden="true"/>{copy.categoryAction}<ArrowUpRight aria-hidden="true"/></Link><Link href={informationHref} className="country-feature-page__secondary">{copy.informationAction}<ArrowUpRight aria-hidden="true"/></Link></nav>
    </div>
  </section>;
}

function MasterAdsPage({ locale, title, country, categoriesHref, informationHref, relatedHref, relatedLabel }: { locale: CountryHomeLocale; title: string; country: string; categoriesHref: string; informationHref: string; relatedHref?: string; relatedLabel?: string }) {
  const copy = featureCopy[locale];
  const [activeTopic, setActiveTopic] = useState<TopicId | "all">("all");
  const [search, setSearch] = useState("");
  const hasFilters = activeTopic !== "all" || search.trim().length > 0;
  const scrollToBoard = () => document.getElementById("country-master-ad-board")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const chooseTopic = (topic: TopicId | "all") => { setActiveTopic(topic); setSearch(""); };
  return <main className="country-feature-page country-master-ads" aria-labelledby="country-feature-title">
    <header className="feature-hero feature-hero--ads">
      <div className="feature-hero__copy">
        <span className="country-feature-page__eyebrow">{country} · {copy.section}</span>
        <h1 id="country-feature-title">{title}</h1>
        <p>{copy.lead}</p>
        <div className="country-feature-page__pause" role="status"><Megaphone aria-hidden="true"/><span><strong>{masterBoardState[locale].status}</strong><small>{copy.readers}</small></span></div>
        <button type="button" className="feature-button-primary" onClick={scrollToBoard}>{copy.topics}<ArrowRight aria-hidden="true"/></button>
        <Link href={informationHref} className="feature-button-secondary">{copy.informationAction}<ArrowUpRight aria-hidden="true"/></Link>
      </div>
      <div className="feature-hero__art" aria-hidden="true"><div className="feature-hero__pin">MojMajstor · {country}</div><div className="feature-hero__paper"><span>01 / {copy.section}</span><strong>{copy.topics}</strong></div><div className="feature-hero__seal"><Megaphone aria-hidden="true"/></div></div>
    </header>
    <section className="feature-section" aria-labelledby="feature-topics-title">
      <div className="feature-section__heading"><div><span>{copy.section} / 01</span><h2 id="feature-topics-title">{copy.topics}</h2></div><p>{copy.topicsIntro}</p></div>
      <div className="feature-topics">
        {copy.topicsData.map((topic, index) => { const Icon = topicIcons[topic.id]; return <button type="button" key={topic.id} className={`feature-topic feature-topic--${topic.id}`} onClick={() => { chooseTopic(topic.id); scrollToBoard(); }}><span className="feature-topic__number">0{index + 1} / {copy.section}</span><Icon aria-hidden="true"/><strong>{topic.title}</strong><p>{topic.description}</p><span className="feature-topic__action">{copy.boardTitle}<ArrowUpRight aria-hidden="true"/></span></button>; })}
      </div>
    </section>
    <section id="country-master-ad-board" className="feature-section feature-board" aria-labelledby="feature-board-title">
      <header className="feature-section__heading"><div><span>{copy.section} / 02</span><h2 id="feature-board-title">{copy.boardTitle}</h2></div><p>{masterBoardState[locale].intro}</p></header>
      <div className="feature-filter-bar">
        <div className="feature-filter-tabs" role="group" aria-label={copy.filter}>
          <button type="button" aria-pressed={activeTopic === "all"} onClick={() => setActiveTopic("all")}>{copy.all}</button>
          {copy.topicsData.map(topic => <button type="button" key={topic.id} aria-pressed={activeTopic === topic.id} onClick={() => setActiveTopic(topic.id)}>{topic.short}</button>)}
        </div>
        <label className="feature-search"><Search aria-hidden="true"/><span className="sr-only">{copy.search}</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={copy.search}/></label>
      </div>
      <div className="feature-empty feature-empty--ads" role="status">
        <div className="feature-empty__mark"><Megaphone aria-hidden="true"/></div>
        <div><span className="feature-empty__eyebrow">{country} · {copy.section}</span><h3>{hasFilters ? copy.noMatch : copy.noAds}</h3><p>{hasFilters ? copy.noMatch : copy.noAdsBody}</p>
          {hasFilters ? <button type="button" className="feature-button-primary" onClick={() => chooseTopic("all")}>{copy.clear}<ArrowRight aria-hidden="true"/></button> : <Link href={categoriesHref} className="feature-button-primary">{copy.categoryAction}<ArrowRight aria-hidden="true"/></Link>}
        </div>
      </div>
      <div className="feature-board-foot"><ShieldCheck aria-hidden="true"/><p>{copy.readers}</p></div>
    </section>
    <section className="feature-note-band"><div><span>{copy.posting}</span><h2>{masterBoardState[locale].status}</h2><p>{masterBoardState[locale].posting}</p></div><Link href={informationHref}>{copy.informationAction}<ArrowUpRight aria-hidden="true"/></Link></section>
    {relatedHref && <section className="feature-related" aria-label={copy.readers}><div><span>{copy.section} / {relatedLabel}</span><p>{copy.readers}</p></div><Link href={relatedHref}>{relatedLabel}<ArrowRight aria-hidden="true"/></Link></section>}
  </main>;
}

function ShopPage({ locale, title, country, informationHref }: { locale: CountryHomeLocale; title: string; country: string; informationHref: string }) {
  const copy = featureCopy[locale];
  const [selectedGroup, setSelectedGroup] = useState<ProductGroupId>("home");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedServiceGroup, setSelectedServiceGroup] = useState<number | null>(null);
  const group = copy.productGroupsData.find(item => item.id === selectedGroup)!;
  const serviceValue = selectedServiceGroup === null ? copy.all : copy.serviceGroups[selectedServiceGroup];
  return <main className="country-feature-page country-shop" aria-labelledby="country-feature-title">
    <header className="feature-hero feature-hero--shop">
      <div className="feature-hero__copy"><span className="country-feature-page__eyebrow">{country} · {copy.shopTitle}</span><h1 id="country-feature-title">{title}</h1><p>{copy.productsIntro}</p><div className="country-feature-page__pause" role="status"><ShieldCheck aria-hidden="true"/><span><strong>{copy.status}</strong><small>{copy.noProductsBody}</small></span></div></div>
      <div className="feature-hero__art feature-hero__art--shop" aria-hidden="true"><div className="feature-hero__pin">{copy.shopTitle} · 01</div><div className="shop-art__box"><span></span><span></span><span></span></div><span className="shop-art__stamp">{copy.preparing}</span></div>
    </header>
    <section className="feature-section feature-shop-browse" aria-labelledby="shop-browse-title">
      <div className="feature-section__heading"><div><span>{copy.shopTitle} / 01</span><h2 id="shop-browse-title">{copy.shopTitle}</h2></div><p>{copy.productsIntro}</p></div>
      <div className="shop-workspace">
        <aside className="shop-filters" aria-label={copy.productGroups}>
          <div className="shop-filters__head"><span>{copy.section}</span><strong>{copy.productGroups}</strong></div>
          <div className="shop-group-list" role="group" aria-label={copy.productGroups}>
            {copy.productGroupsData.map(item => { const Icon = productIcons[item.id]; return <button type="button" key={item.id} aria-pressed={selectedGroup === item.id} onClick={() => { setSelectedGroup(item.id); setSelectedCategory(null); }}><Icon aria-hidden="true"/><span>{item.label}</span><ChevronRight aria-hidden="true"/></button>; })}
          </div>
          <div className="shop-subhead"><span>{copy.subcategories} / {group.label}</span></div>
          <div className="shop-sub-list" role="group" aria-label={`${group.label} · ${copy.subcategories}`}>
            <button type="button" aria-pressed={selectedCategory === null} onClick={() => setSelectedCategory(null)}>{copy.all}<ChevronRight aria-hidden="true"/></button>
            {group.categories.map(category => <button type="button" key={category} aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>{category}<ChevronRight aria-hidden="true"/></button>)}
          </div>
          <div className="shop-service-filter"><span>{copy.serviceGroup}</span><strong>{copy.serviceGroup}</strong><p>{copy.independent}</p><div role="group" aria-label={copy.serviceGroup}><button type="button" aria-pressed={selectedServiceGroup === null} onClick={() => setSelectedServiceGroup(null)}>{copy.all}</button>{copy.serviceGroups.map((item, index) => <button key={item} type="button" aria-pressed={selectedServiceGroup === index} onClick={() => setSelectedServiceGroup(index)}>{item}</button>)}</div></div>
          <div className="shop-company-filter"><span>{copy.company}</span><label htmlFor="shop-company">{copy.company}</label><select id="shop-company" disabled value="none" aria-describedby="shop-company-help"><option value="none">{copy.noCompany}</option></select><p id="shop-company-help">{copy.companyHelp}</p></div>
        </aside>
        <div className="shop-results">
          <div className="shop-results__top"><strong>{copy.assortment}</strong><span>{copy.preparing}</span></div>
          <div className="shop-results__context"><span>{copy.shopTitle} /</span><strong>{group.label}</strong>{selectedCategory&&<><span>/</span><strong>{selectedCategory}</strong></>}</div>
          <div className="shop-results__context shop-results__context--service"><span>{copy.serviceGroup}:</span><strong>{serviceValue}</strong><span>· {copy.independent}</span></div>
          <div className="shop-empty" role="status"><div className="shop-empty__visual" aria-hidden="true"><span></span><i></i></div><span>{copy.shopTitle} · {country}</span><h3>{copy.noProducts}</h3><p>{copy.noProductsBody}</p><Link href={informationHref}>{copy.contact}<ArrowUpRight aria-hidden="true"/></Link></div>
        </div>
      </div>
    </section>
    <section className="feature-section shop-preview" aria-labelledby="shop-preview-title">
      <div className="feature-section__heading"><div><span>{copy.shopTitle} / 02</span><h2 id="shop-preview-title">{copy.showcase}</h2></div><p>{copy.previewNote}</p></div>
      <div className="shop-preview-card" role="note"><div className="shop-preview-card__image"><div aria-hidden="true"><span></span><i></i></div><strong>{copy.previewNote}</strong></div><div className="shop-preview-card__copy"><span>{copy.shopTitle} · {copy.preparing}</span><h3>{copy.noProducts}</h3><p>{copy.previewNote}</p><div><ShieldCheck aria-hidden="true"/>{copy.noProductsBody}</div></div></div>
    </section>
    <section className="shop-explainer"><article><span>{copy.serviceGroup} / 01</span><h2>{copy.serviceTitle}</h2><p>{copy.serviceBody}</p></article><article><span>{copy.section} / 02</span><h2>{copy.serviceTitle2}</h2><p>{copy.serviceBody2}</p></article></section>
  </main>;
}