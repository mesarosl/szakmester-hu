import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, BriefcaseBusiness, Check, ChevronDown, ClipboardList, Globe2, Mail, Menu, Search, UsersRound, Wrench, X } from "lucide-react";
import NotFound from "@/pages/not-found";
import { COUNTRY_CATEGORIES, type CountryCategory, type CountryLocale } from "@/lib/country-catalogue";
import { resolveCategoryCopy } from "@/lib/country-category-content";
import { COUNTRY_INFO_CONTENT, type CountryInfoPage, type CountryInfoPageKey, type MojMajstorCountryInfo, type MojMajstorInfoLocale } from "@/lib/country-info-content";
import { CountryPublicFeedError, useCountryPublicFeed, type CountryPublicFeed, type CountryPublicListing, type MarketFeedType } from "@/hooks/useCountryPublicFeed";
import { countrySearchParams, normalizeCountryFilter, parseCountryQuery, updateCountryQuery, type CountryQueryUpdate } from "@/lib/country-query";
import { CountrySearchControls, type CountryListingFilters } from "@/components/country/CountrySearchControls";
import { isMarketCountryCode, readCountryListingFilters, shouldReplaceListingHistory, type MarketCountryCode } from "@/lib/country-listing-filters";
import { CountryInternationalSections } from "@/components/layout/CountryInternationalSections";
import { CountryPortalFooter } from "@/components/layout/CountryPortalFooter";
import { CountryRoleRegistration, getCountryRoleCopy, getCountryRolePageCopy, REGISTRATION_ROLES, type RegistrationRole } from "@/components/layout/CountryRoleRegistration";
import { getCountryRegions } from "@/lib/country-regions";
import { countryFilterCopy, localizedCountryNames } from "@/lib/country-filter-copy";
import { useSeo } from "@/hooks/useSeo";
import { CountryHomeAdapter } from "@/pages/CountryHomeAdapter";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CountryFeaturePage } from "@/pages/CountryFeaturePage";
import { CountryCategoryJourneys } from "@/pages/CountryCategoryJourneys";
import { CountryPricingPage } from "@/pages/CountryPricingPage";
import { CountryTipsPage, countryTipTitles } from "@/pages/CountryTipsPage";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import "./CountryPage.css";

type CountryCode = MarketCountryCode;
type Locale = CountryLocale;
type Category = CountryCategory;
const categoryRows: Category[] = COUNTRY_CATEGORIES;

const copy: Record<Locale, {country:string; slogan:string; nav:string[]; groups:string[]; title:string; intro:string; browse:string; notice:string; noticeDetail:string; inactive:string; learn:string; search:string; explore:string; family:string; switch:string; footer:string; homeLead:string; homeSub:string; categoryIntro:string}> = {
si:{country:"Slovenija",slogan:"Poiščite mojstra za svoj dom",nav:["Domov","Kategorije","Mojstri","Oglasi za delo","Iščem delo","Nasveti","O nas","Kontakt"],groups:["Dom in vrt","Vozila","Ostale storitve"],title:"Mojstri, ki jih iščete.",intro:"Preglejte področja storitev in spoznajte MojMajstor v Sloveniji.",browse:"Raziščite storitve",notice:"Slovenska platforma je v pripravi",noticeDetail:"Javni profili, oglasi in oddaja povpraševanj še niso na voljo. To je informativni predogled.",inactive:"Še ni na voljo",learn:"Informacije",search:"Iščite storitev",explore:"Vse kategorije",family:"Javne storitve",switch:"Jezik",footer:"Informativna različica · funkcije še niso aktivirane",homeLead:"Poiščite pravega mojstra za naslednji korak.",homeSub:"Kategorije storitev so na voljo za ogled. Profili in oddaje se bodo odprli po lokalnem zagonu.",categoryIntro:"Prebrskajte pregled storitev. Podrobni opisi in prijave bodo dodani po uredniškem pregledu."},
hr:{country:"Hrvatska",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Burza rada","Tražim posao","Savjeti","O nama","Kontakt"],groups:["Dom i vrt","Vozila","Ostale usluge"],title:"Pronađite majstora.",intro:"Pregledajte usluge i upoznajte MojMajstor u Hrvatskoj.",browse:"Istražite usluge",notice:"Hrvatska platforma je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Pismo",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Pouzdan pregled usluga za vaš sljedeći projekt.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita bit će dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju urednički pregled."},
ba:{country:"Bosna i Hercegovina",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Oglasi za posao","Tražim posao","Savjeti","O nama","Kontakt"],groups:["Kuća i stan","Vozila","Ostale usluge"],title:"Pronađite pravog majstora.",intro:"Pregledajte usluge i upoznajte MojMajstor u Bosni i Hercegovini.",browse:"Istražite usluge",notice:"Platforma za Bosnu i Hercegovinu je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Jezik",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Pregled usluga za dom, vozila i svakodnevne potrebe.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita bit će dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju urednički pregled."},
me:{country:"Crna Gora",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Oglasi za posao","Tražim posao","Savjeti","O nama","Kontakt"],groups:["Kuća i dom","Vozila","Ostale usluge"],title:"Pronađite majstora.",intro:"Pregledajte usluge MojMajstor u Crnoj Gori.",browse:"Istražite usluge",notice:"Platforma za Crnu Goru je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Jezik",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Upoznajte usluge za svoj dom i svakodnevne potrebe.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita bit će dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju urednički pregled."},
mk:{country:"Македонија",slogan:"Најдете мајстор за вашиот дом",nav:["Почетна","Категории","Мајстори","Огласи за работа","Барам работа","Совети","За нас","Контакт"],groups:["Дом и градина","Возила","Други услуги"],title:"Најдете го вистинскиот мајстор.",intro:"Прегледајте услуги на MojMajstor во Македонија.",browse:"Истражете услуги",notice:"Платформата за Македонија се подготвува",noticeDetail:"Јавните профили, огласите и барањата сè уште не се достапни. Ова е информативен преглед.",inactive:"Сè уште не е достапно",learn:"Информации",search:"Пребарајте услуга",explore:"Сите категории",family:"Јавни услуги",switch:"Јазик",footer:"Информативна верзија · функциите сè уште не се активирани",homeLead:"Преглед на услуги за вашиот дом и секојдневие.",homeSub:"Категориите се достапни за разгледување. Профилите и барањата ќе се отворат по локалното пуштање.",categoryIntro:"Разгледајте ги услугите. Деталните описи и пријавите чекаат уредничка проверка."},
"rs-lat":{country:"Srbija",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Oglasi za posao","Tražim posao","Saveti","O nama","Kontakt"],groups:["Kuća i dom","Vozila","Ostale usluge"],title:"Pronađite majstora.",intro:"Pregledajte usluge i upoznajte MojMajstor u Srbiji.",browse:"Istražite usluge",notice:"Platforma za Srbiju je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Pismo",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Pronađite uslugu za svoj dom, vozilo ili svakodnevne potrebe.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita biće dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju uredničku proveru."},
"rs-cyr":{country:"Србија",slogan:"Пронађите мајстора за свој дом",nav:["Почетна","Категорије","Мајстори","Огласи за посао","Тражим посао","Савети","О нама","Контакт"],groups:["Кућа и дом","Возила","Остале услуге"],title:"Пронађите мајстора.",intro:"Прегледајте услуге и упознајте MojMajstor у Србији.",browse:"Истражите услуге",notice:"Платформа за Србију је у припреми",noticeDetail:"Јавни профили, огласи и слање упита још нису доступни. Ово је информативни преглед.",inactive:"Још није доступно",learn:"Информације",search:"Претражите услугу",explore:"Све категорије",family:"Јавне услуге",switch:"Писмо",footer:"Информативна верзија · функције још нису активиране",homeLead:"Пронађите услугу за свој дом, возило или свакодневне потребе.",homeSub:"Категорије можете прегледати. Профили и слање упита биће доступни након локалног покретања.",categoryIntro:"Прегледајте области услуга. Детаљни описи и пријаве чекају уредничку проверу."}
};
copy.si.nav[5] = "Nasveti in triki";
copy.hr.nav[5] = "Savjeti i trikovi";
copy.ba.nav[5] = "Savjeti i trikovi";
copy.me.nav[5] = "Savjeti i trikovi";
copy.mk.nav[5] = "Совети и трикови";
copy["rs-lat"].nav[5] = "Saveti i trikovi";
copy["rs-cyr"].nav[5] = "Савети и трикови";
const pageUiLabels:Record<Locale,{mainNav:string;countryNav:string;infoNav:string;openMenu:string;closeMenu:string;clearSearch:string;scriptSwitch:string}> = {
  si:{mainNav:"Glavna navigacija",countryNav:"Države",infoNav:"Informacije",openMenu:"Odpri meni",closeMenu:"Zapri meni",clearSearch:"Počisti iskanje",scriptSwitch:"Zamenjaj pisavo"},
  hr:{mainNav:"Glavna navigacija",countryNav:"Države",infoNav:"Informacije",openMenu:"Otvori izbornik",closeMenu:"Zatvori izbornik",clearSearch:"Obriši pretragu",scriptSwitch:"Promijeni pismo"},
  ba:{mainNav:"Glavna navigacija",countryNav:"Države",infoNav:"Informacije",openMenu:"Otvori meni",closeMenu:"Zatvori meni",clearSearch:"Obriši pretragu",scriptSwitch:"Promijeni pismo"},
  me:{mainNav:"Glavna navigacija",countryNav:"Države",infoNav:"Informacije",openMenu:"Otvori meni",closeMenu:"Zatvori meni",clearSearch:"Očisti pretragu",scriptSwitch:"Promijeni pismo"},
  mk:{mainNav:"Главна навигација",countryNav:"Земји",infoNav:"Информации",openMenu:"Отвори мени",closeMenu:"Затвори мени",clearSearch:"Исчисти пребарување",scriptSwitch:"Промени го писмото"},
  "rs-lat":{mainNav:"Glavna navigacija",countryNav:"Države",infoNav:"Informacije",openMenu:"Otvori meni",closeMenu:"Zatvori meni",clearSearch:"Obriši pretragu",scriptSwitch:"Promenite pismo"},
  "rs-cyr":{mainNav:"Главна навигација",countryNav:"Државе",infoNav:"Информације",openMenu:"Отвори мени",closeMenu:"Затвори мени",clearSearch:"Обриши претрагу",scriptSwitch:"Промените писмо"},
};
const portalEmptyCopy: Record<Locale, {masters:string; seekers:string; jobs:string; noProfiles:string; noSeekers:string; noJobs:string; listingsUnavailable:string}> = {
  si: {masters:"Javni profili mojstrov še niso objavljeni.",seekers:"Javni profili iskalcev dela še niso objavljeni.",jobs:"Delovni oglasi za Slovenijo še niso objavljeni.",noProfiles:"V tem predogledu ni lokalnega imenika mojstrov, zato iskanja ne izvajamo in ne prikazujemo podatkov iz drugih držav.",noSeekers:"V tem predogledu še ni lokalnih javnih profilov iskalcev dela. Ko bodo objavljeni, bodo prikazani tukaj.",noJobs:"Trenutno ni lokalno objavljenih oglasov za delo. Oglasov iz drugih držav ne prikazujemo.",listingsUnavailable:"Javni oglasi"},
  hr: {masters:"Javni profili majstora još nisu objavljeni.",seekers:"Javni profili tražitelja posla još nisu objavljeni.",jobs:"Oglasi za posao u Hrvatskoj još nisu objavljeni.",noProfiles:"Ovaj pregled još nema lokalni imenik majstora, pa ne pokrećemo pretragu niti prikazujemo podatke iz drugih država.",noSeekers:"U ovom pregledu još nema lokalnih javnih profila tražitelja posla. Prikazat ćemo ih ovdje kada budu objavljeni.",noJobs:"Trenutačno nema lokalno objavljenih oglasa za posao. Oglase iz drugih država ne prikazujemo.",listingsUnavailable:"Javni oglasi"},
  ba: {masters:"Javni profili majstora još nisu objavljeni.",seekers:"Javni profili osoba koje traže posao još nisu objavljeni.",jobs:"Oglasi za posao u Bosni i Hercegovini još nisu objavljeni.",noProfiles:"Ovaj pregled još nema lokalni imenik majstora, pa ne pokrećemo pretragu niti prikazujemo podatke iz drugih država.",noSeekers:"U ovom pregledu još nema lokalnih javnih profila osoba koje traže posao. Prikazat ćemo ih ovdje kada budu objavljeni.",noJobs:"Trenutno nema lokalno objavljenih oglasa za posao. Oglase iz drugih država ne prikazujemo.",listingsUnavailable:"Javni oglasi"},
  me: {masters:"Javni profili majstora još nisu objavljeni.",seekers:"Javni profili osoba koje traže posao još nisu objavljeni.",jobs:"Oglasi za posao u Crnoj Gori još nisu objavljeni.",noProfiles:"Ovaj pregled još nema lokalni imenik majstora, pa ne pokrećemo pretragu niti prikazujemo podatke iz drugih država.",noSeekers:"U ovom pregledu još nema lokalnih javnih profila osoba koje traže posao. Prikazat ćemo ih ovdje kada budu objavljeni.",noJobs:"Trenutno nema lokalno objavljenih oglasa za posao. Oglase iz drugih država ne prikazujemo.",listingsUnavailable:"Javni oglasi"},
  mk: {masters:"Јавните профили на мајстори сè уште не се објавени.",seekers:"Јавните профили на барателите на работа сè уште не се објавени.",jobs:"Огласите за работа во Македонија сè уште не се објавени.",noProfiles:"Во овој преглед сè уште нема локален именик на мајстори, па не пребаруваме и не прикажуваме податоци од други земји.",noSeekers:"Во овој преглед сè уште нема локални јавни профили на баратели на работа. Ќе се прикажат тука кога ќе бидат објавени.",noJobs:"Во моментов нема локално објавени огласи за работа. Не прикажуваме огласи од други земји.",listingsUnavailable:"Јавни огласи"},
  "rs-lat": {masters:"Javni profili majstora još nisu objavljeni.",seekers:"Javni profili osoba koje traže posao još nisu objavljeni.",jobs:"Oglasi za posao u Srbiji još nisu objavljeni.",noProfiles:"Ovaj pregled još nema lokalni imenik majstora, pa ne pokrećemo pretragu niti prikazujemo podatke iz drugih država.",noSeekers:"U ovom pregledu još nema lokalnih javnih profila osoba koje traže posao. Prikazaćemo ih ovde kada budu objavljeni.",noJobs:"Trenutno nema lokalno objavljenih oglasa za posao. Oglase iz drugih država ne prikazujemo.",listingsUnavailable:"Javni oglasi"},
  "rs-cyr": {masters:"Јавни профили мајстора још нису објављени.",seekers:"Јавни профили особа које траже посао још нису објављени.",jobs:"Огласи за посао у Србији још нису објављени.",noProfiles:"Овај преглед још нема локални именик мајстора, па не покрећемо претрагу нити приказујемо податке из других држава.",noSeekers:"У овом прегледу још нема локалних јавних профила особа које траже посао. Приказаћемо их овде када буду објављени.",noJobs:"Тренутно нема локално објављених огласа за посао. Огласе из других држава не приказујемо.",listingsUnavailable:"Јавни огласи"},
};
const contactEmailNote:Record<Locale,string> = {
  si:"Dostava tega e-poštnega naslova ni bila neodvisno preverjena. Telefonska številka in poštni naslov nista navedena.",
  hr:"Dostava ove adrese e-pošte nije neovisno provjerena. Telefonski broj i poštanska adresa nisu navedeni.",
  ba:"Dostava ove e-mail adrese nije nezavisno provjerena. Broj telefona i poštanska adresa nisu navedeni.",
  me:"Dostava ove e-mail adrese nije nezavisno provjerena. Broj telefona i poštanska adresa nisu navedeni.",
  mk:"Испораката на оваа е-пошта не е независно проверена. Телефонски број и поштенска адреса не се наведени.",
  "rs-lat":"Isporuka ove e-mail adrese nije nezavisno proverena. Broj telefona i poštanska adresa nisu navedeni.",
  "rs-cyr":"Испорука ове е-поште није независно проверена. Број телефона и поштанска адреса нису наведени.",
};
const feedUiCopy:Record<Locale,{search:string;searchHint:string;retry:string;loading:string;loadingDetail:string;errorTitle:string;serviceError:string;requestError:string;noMatch:string;notFound:string;back:string;open:string;paused:string;resultCount:string;category:string;location:string;skills:string;workType:string;workerStatus:string}> = {
  si:{search:"Filtrirajte objavljene zapise",searchHint:"Poklic, kraj ali opis",retry:"Poskusite znova",loading:"Nalaganje lokalnih javnih podatkov",loadingDetail:"Pridobivamo odobrene zapise za to državo.",errorTitle:"Javnega vira trenutno ni mogoče prebrati",serviceError:"Lokalni vir je začasno nedosegljiv (503). Podatkov ne nadomeščamo z drugimi državami.",requestError:"Zahteva ni uspela ali vir ni vrnil veljavnih podatkov. Poskusite znova.",noMatch:"Ni zapisov, ki bi ustrezali temu filtru.",notFound:"Ta javni zapis ni na voljo.",back:"Nazaj na seznam",open:"Odpri podrobnosti",paused:"Oddaja novih vsebin je začasno ustavljena.",resultCount:"zapisov",category:"Področje",location:"Lokacija",skills:"Znanja",workType:"Vrsta dela",workerStatus:"Status"},
  hr:{search:"Filtrirajte objavljene zapise",searchHint:"Zanimanje, mjesto ili opis",retry:"Pokušajte ponovno",loading:"Učitavanje lokalnih javnih podataka",loadingDetail:"Dohvaćamo odobrene zapise za ovu državu.",errorTitle:"Javni izvor trenutačno nije dostupan",serviceError:"Lokalni izvor privremeno nije dostupan (503). Ne prikazujemo podatke iz drugih država.",requestError:"Zahtjev nije uspio ili izvor nije vratio valjane podatke. Pokušajte ponovno.",noMatch:"Nema zapisa koji odgovaraju ovom filtru.",notFound:"Ovaj javni zapis nije dostupan.",back:"Natrag na popis",open:"Otvori pojedinosti",paused:"Slanje novih sadržaja privremeno je pauzirano.",resultCount:"zapisa",category:"Područje",location:"Lokacija",skills:"Vještine",workType:"Vrsta rada",workerStatus:"Status"},
  ba:{search:"Filtrirajte objavljene zapise",searchHint:"Zanimanje, mjesto ili opis",retry:"Pokušajte ponovo",loading:"Učitavanje lokalnih javnih podataka",loadingDetail:"Preuzimamo odobrene zapise za ovu državu.",errorTitle:"Javni izvor trenutno nije dostupan",serviceError:"Lokalni izvor je privremeno nedostupan (503). Ne prikazujemo podatke iz drugih država.",requestError:"Zahtjev nije uspio ili izvor nije vratio valjane podatke. Pokušajte ponovo.",noMatch:"Nema zapisa koji odgovaraju ovom filteru.",notFound:"Ovaj javni zapis nije dostupan.",back:"Nazad na spisak",open:"Otvori detalje",paused:"Slanje novih sadržaja je privremeno pauzirano.",resultCount:"zapisa",category:"Područje",location:"Lokacija",skills:"Vještine",workType:"Vrsta rada",workerStatus:"Status"},
  me:{search:"Filtrirajte objavljene zapise",searchHint:"Zanimanje, mjesto ili opis",retry:"Pokušajte ponovo",loading:"Učitavanje lokalnih javnih podataka",loadingDetail:"Preuzimamo odobrene zapise za ovu državu.",errorTitle:"Javni izvor trenutno nije dostupan",serviceError:"Lokalni izvor je privremeno nedostupan (503). Ne prikazujemo podatke iz drugih država.",requestError:"Zahtjev nije uspio ili izvor nije vratio valjane podatke. Pokušajte ponovo.",noMatch:"Nema zapisa koji odgovaraju ovom filteru.",notFound:"Ovaj javni zapis nije dostupan.",back:"Nazad na spisak",open:"Otvori detalje",paused:"Slanje novih sadržaja je privremeno pauzirano.",resultCount:"zapisa",category:"Područje",location:"Lokacija",skills:"Vještine",workType:"Vrsta rada",workerStatus:"Status"},
  mk:{search:"Филтрирајте објавени записи",searchHint:"Занимање, место или опис",retry:"Обидете се повторно",loading:"Се вчитуваат локалните јавни податоци",loadingDetail:"Ги преземаме одобрените записи за оваа држава.",errorTitle:"Јавниот извор моментално не е достапен",serviceError:"Локалниот извор привремено не е достапен (503). Не прикажуваме податоци од други држави.",requestError:"Барањето не успеа или изворот не врати валидни податоци. Обидете се повторно.",noMatch:"Нема записи што одговараат на овој филтер.",notFound:"Овој јавен запис не е достапен.",back:"Назад на списокот",open:"Отвори детали",paused:"Испраќањето нови содржини е привремено паузирано.",resultCount:"записи",category:"Област",location:"Локација",skills:"Вештини",workType:"Вид работа",workerStatus:"Статус"},
  "rs-lat":{search:"Filtrirajte objavljene zapise",searchHint:"Zanimanje, mesto ili opis",retry:"Pokušajte ponovo",loading:"Učitavanje lokalnih javnih podataka",loadingDetail:"Preuzimamo odobrene zapise za ovu državu.",errorTitle:"Javni izvor trenutno nije dostupan",serviceError:"Lokalni izvor je privremeno nedostupan (503). Ne prikazujemo podatke iz drugih država.",requestError:"Zahtev nije uspeo ili izvor nije vratio ispravne podatke. Pokušajte ponovo.",noMatch:"Nema zapisa koji odgovaraju ovom filteru.",notFound:"Ovaj javni zapis nije dostupan.",back:"Nazad na spisak",open:"Otvori detalje",paused:"Slanje novih sadržaja je privremeno pauzirano.",resultCount:"zapisa",category:"Oblast",location:"Lokacija",skills:"Veštine",workType:"Vrsta rada",workerStatus:"Status"},
  "rs-cyr":{search:"Филтрирајте објављене записе",searchHint:"Занимање, место или опис",retry:"Покушајте поново",loading:"Учитавање локалних јавних података",loadingDetail:"Преузимамо одобрене записе за ову државу.",errorTitle:"Јавни извор тренутно није доступан",serviceError:"Локални извор је привремено недоступан (503). Не приказујемо податке из других држава.",requestError:"Захтев није успео или извор није вратио исправне податке. Покушајте поново.",noMatch:"Нема записа који одговарају овом филтеру.",notFound:"Овај јавни запис није доступан.",back:"Назад на списак",open:"Отвори детаље",paused:"Слање нових садржаја је привремено паузирано.",resultCount:"записа",category:"Област",location:"Локација",skills:"Вештине",workType:"Врста рада",workerStatus:"Статус"},
};
const clearFeedFilter:Record<Locale,string> = {si:"Počisti filter",hr:"Očisti filtar",ba:"Očisti filter",me:"Očisti filter",mk:"Исчисти филтер","rs-lat":"Očisti filter","rs-cyr":"Очисти филтер"};
const marketEnumCopy:Record<Locale,{workType:Record<string,string>;workerStatus:Record<string,string>}> = {
  si:{workType:{full:"Polni delovni čas",part:"Skrajšani delovni čas",occasional:"Občasno delo",side:"Dodatno delo"},workerStatus:{other:"Drugo",student:"Študent",retired:"Upokojenec"}},
  hr:{workType:{full:"Puno radno vrijeme",part:"Nepuno radno vrijeme",occasional:"Povremeni angažman",side:"Dodatni posao"},workerStatus:{other:"Ostalo",student:"Student",retired:"Umirovljenik"}},
  ba:{workType:{full:"Puno radno vrijeme",part:"Nepuno radno vrijeme",occasional:"Povremeni angažman",side:"Dodatni posao"},workerStatus:{other:"Ostalo",student:"Student",retired:"Penzioner"}},
  me:{workType:{full:"Puno radno vrijeme",part:"Nepuno radno vrijeme",occasional:"Povremeni angažman",side:"Dodatni posao"},workerStatus:{other:"Ostalo",student:"Student",retired:"Penzioner"}},
  mk:{workType:{full:"Полно работно време",part:"Неполно работно време",occasional:"Повремена работа",side:"Дополнителна работа"},workerStatus:{other:"Друго",student:"Студент",retired:"Пензионер"}},
  "rs-lat":{workType:{full:"Puno radno vreme",part:"Nepuno radno vreme",occasional:"Povremeni angažman",side:"Dodatni posao"},workerStatus:{other:"Ostalo",student:"Student",retired:"Penzioner"}},
  "rs-cyr":{workType:{full:"Пуно радно време",part:"Непуно радно време",occasional:"Повремени ангажман",side:"Додатни посао"},workerStatus:{other:"Остало",student:"Студент",retired:"Пензионер"}},
};
const publicFeedEmptyCopy:Record<Locale,{masters:string;workers:string;jobs:string}> = {
  si:{masters:"V lokalnem javnem imeniku trenutno ni objavljenih profilov mojstrov.",workers:"V lokalnem javnem imeniku trenutno ni objavljenih profilov iskalcev dela.",jobs:"Trenutno ni objavljenih oglasov za delo v Sloveniji. Oglasov iz drugih držav ne prikazujemo."},
  hr:{masters:"U lokalnom javnom imeniku trenutačno nema objavljenih profila majstora.",workers:"U lokalnom javnom imeniku trenutačno nema objavljenih profila osoba koje traže posao.",jobs:"Trenutačno nema objavljenih oglasa za posao u Hrvatskoj. Oglase iz drugih država ne prikazujemo."},
  ba:{masters:"U lokalnom javnom imeniku trenutno nema objavljenih profila majstora.",workers:"U lokalnom javnom imeniku trenutno nema objavljenih profila osoba koje traže posao.",jobs:"Trenutno nema objavljenih oglasa za posao u Bosni i Hercegovini. Oglase iz drugih država ne prikazujemo."},
  me:{masters:"U lokalnom javnom imeniku trenutno nema objavljenih profila majstora.",workers:"U lokalnom javnom imeniku trenutno nema objavljenih profila osoba koje traže posao.",jobs:"Trenutno nema objavljenih oglasa za posao u Crnoj Gori. Oglase iz drugih država ne prikazujemo."},
  mk:{masters:"Во локалниот јавен именик моментално нема објавени профили на мајстори.",workers:"Во локалниот јавен именик моментално нема објавени профили на баратели на работа.",jobs:"Моментално нема објавени огласи за работа во Македонија. Не прикажуваме огласи од други земји."},
  "rs-lat":{masters:"U lokalnom javnom imeniku trenutno nema objavljenih profila majstora.",workers:"U lokalnom javnom imeniku trenutno nema objavljenih profila osoba koje traže posao.",jobs:"Trenutno nema objavljenih oglasa za posao u Srbiji. Oglase iz drugih država ne prikazujemo."},
  "rs-cyr":{masters:"У локалном јавном именику тренутно нема објављених профила мајстора.",workers:"У локалном јавном именику тренутно нема објављених профила особа које траже посао.",jobs:"Тренутно нема објављених огласа за посао у Србији. Огласе из других држава не приказујемо."},
};
const countries: Record<string, CountryCode> = { slovenija:"si",si:"si", hr:"hr",hrvatska:"hr", srbija:"rs",rs:"rs", bosna:"ba",ba:"ba", bosnaihercegovina:"ba", crnagora:"me",me:"me", makedonija:"mk",mk:"mk" };
const countrySlugs: Record<CountryCode,string> = {si:"slovenija",hr:"hrvatska",rs:"srbija",ba:"bosna",me:"crna-gora",mk:"makedonija"};
function getLocale(code:CountryCode, latin:boolean):Locale { return code==="rs" ? (latin?"rs-lat":"rs-cyr") : code==="si"?"si":code==="hr"?"hr":code==="ba"?"ba":code==="me"?"me":"mk"; }
type SectionKey = "categories" | "masters" | "jobs" | "seeking" | "tips" | "about" | "contact" | "pricing" | "info" | "ads" | "legal" | "terms" | "privacy" | "cookies" | "rules" | "impressum" | "login" | "register" | "post" | "masterAds" | "shop";
const sectionPaths: Record<CountryCode, Record<SectionKey, string>> = {
  si: {categories:"kategorije",masters:"mojstri",jobs:"prosta-delovna-mesta",seeking:"iscem-delo",tips:"nasveti",about:"o-nas",contact:"kontakt",pricing:"cenik",info:"informacije",ads:"oglasavanje",legal:"pravne-informacije",terms:"pogoji-uporabe",privacy:"zasebnost",cookies:"piskotki",rules:"pravila",impressum:"impresum",login:"prijava",register:"registracija",post:"objavi-oglas",masterAds:"oglasi-za-mojstre",shop:"spletna-trgovina"},
  hr: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cjenik",info:"informacije",ads:"reklamni-materijali",legal:"pravne-informacije",terms:"uvjeti-koristenja",privacy:"privatnost",cookies:"kolacici",rules:"pravila",impressum:"impresum",login:"prijava",register:"registracija",post:"objavi-oglas",masterAds:"oglasi-majstora",shop:"webshop"},
  rs: {categories:"kategorije",masters:"majstori",jobs:"oglasi-za-posao",seeking:"trazim-posao",tips:"saveti",about:"o-nama",contact:"kontakt",pricing:"cenovnik",info:"informacije",ads:"reklamni-materijali",legal:"pravne-informacije",terms:"uslovi-koriscenja",privacy:"privatnost",cookies:"kolacici",rules:"pravila",impressum:"impresum",login:"prijava",register:"registracija",post:"objavi-oglas",masterAds:"oglasi-majstora",shop:"webshop"},
  ba: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cjenik",info:"informacije",ads:"reklamni-materijali",legal:"pravne-informacije",terms:"uslovi-koristenja",privacy:"privatnost",cookies:"kolacici",rules:"pravila",impressum:"impresum",login:"prijava",register:"registracija",post:"objavi-oglas",masterAds:"oglasi-majstora",shop:"webshop"},
  me: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cenovnik",info:"informacije",ads:"reklamni-materijali",legal:"pravne-informacije",terms:"uslovi-koriscenja",privacy:"privatnost",cookies:"kolacici",rules:"pravila",impressum:"impresum",login:"prijava",register:"registracija",post:"objavi-oglas",masterAds:"oglasi-majstora",shop:"webshop"},
  mk: {categories:"zanati",masters:"majstori",jobs:"oglasi-za-rabota",seeking:"baram-rabota",tips:"soveti",about:"za-nas",contact:"kontakt",pricing:"cenovnik",info:"informacii",ads:"reklamni-materijali",legal:"pravni-informacii",terms:"uslovi-za-koristenje",privacy:"privatnost",cookies:"kolacinja",rules:"pravila",impressum:"impresum",login:"prijava",register:"registracija",post:"objavi-oglas",masterAds:"oglasi-za-majstori",shop:"veb-prodavnica"},
};
const countryExtraNavigation: Record<Locale, Array<{section:"masterAds"|"shop";label:string}>> = {
  si:[{section:"masterAds",label:"Oglasi za mojstre"},{section:"shop",label:"Spletna trgovina"}],
  hr:[{section:"masterAds",label:"Oglasi za majstore"},{section:"shop",label:"Online tržište i najam"}],
  ba:[{section:"masterAds",label:"Oglasi za majstore"},{section:"shop",label:"Internet trgovina"}],
  me:[{section:"masterAds",label:"Oglasi za majstore"},{section:"shop",label:"Internet prodavnica"}],
  mk:[{section:"masterAds",label:"Огласи за мајстори"},{section:"shop",label:"Веб-продавница"}],
  "rs-lat":[{section:"masterAds",label:"Oglasi za majstore"},{section:"shop",label:"Online pijaca i iznajmljivanje"}],
  "rs-cyr":[{section:"masterAds",label:"Огласи за мајсторе"},{section:"shop",label:"Онлајн пијаца и изнајмљивање"}],
};
function resolveSection(code:CountryCode, section:string):SectionKey | null {
  const aliases:Record<string,SectionKey> = {
    zanati:"categories",kategorije:"categories",mojstri:"masters",majstori:"masters",
    masters:"masters",jobs:"jobs",workers:"seeking",seeking:"seeking",categories:"categories",
    "burza-rada":"jobs","prosta-delovna-mesta":"jobs","oglasi-za-posao":"jobs",
    "trazim-posao":"seeking","iscem-delo":"seeking","baram-rabota":"seeking",savjeti:"tips",saveti:"tips",nasveti:"tips",soveti:"tips",
    "o-nama":"about","o-nas":"about",kontakt:"contact",prijava:"login",registracija:"register",
    about:"about",contact:"contact",tips:"tips",
    "objavi-oglas":"post",cjenik:"pricing",cenik:"pricing",cenovnik:"pricing",
    informacije:"info",informacii:"info",info:"info","pravne-informacije":"legal","pravni-informacii":"legal",
    "reklamni-materijali":"ads",oglasavanje:"ads",oglasi:"ads",ads:"ads",
    "uvjeti-koristenja":"terms","uslovi-koriscenja":"terms","uslovi-koristenja":"terms","uslovi-za-koristenje":"terms","pogoji-uporabe":"terms","aszf":"terms",
    privatnost:"privacy",zasebnost:"privacy",adatvedelem:"privacy",privacy:"privacy",terms:"terms",legal:"legal",
    kolacici:"cookies",kolacinja:"cookies",piskotki:"cookies","cookie-kezeles":"cookies",cookies:"cookies",
    pravila:"rules",impresum:"impressum",impressum:"impressum",
  };
  const localized = Object.entries(sectionPaths[code]).find(([, path]) => path === section)?.[0] as SectionKey | undefined;
  return localized ?? aliases[section] ?? null;
}
const cyrillicToLatin: Record<string,string> = {
  а:"a",б:"b",в:"v",г:"g",д:"d",ђ:"dj",е:"e",ж:"z",з:"z",и:"i",ј:"j",к:"k",л:"l",љ:"lj",
  м:"m",н:"n",њ:"nj",о:"o",п:"p",р:"r",с:"s",т:"t",ћ:"c",у:"u",ф:"f",х:"h",ц:"c",ч:"c",џ:"dz",ш:"s",
  ѓ:"gj",ѕ:"dz",ќ:"kj",
};
function urlSlug(value:string) {
  return [...value.toLocaleLowerCase()].map(char=>cyrillicToLatin[char]??char)
    .join("").replace(/đ/g,"d").replace(/æ/g,"ae").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
type SlugRecord = {id:number;slug:string;names:Record<Locale,string>};
function localRouteSlug(item:SlugRecord, siblings:SlugRecord[], locale:Locale) {
  const candidate=urlSlug(item.names[locale]) || "usluga";
  const collision=siblings.some(other=>other.slug===candidate || (other.id!==item.id && urlSlug(other.names[locale])===candidate));
  return collision ? `${candidate}-${item.id}` : candidate;
}
const localeCountry:Record<Locale,CountryCode> = {si:"si",hr:"hr",ba:"ba","rs-lat":"rs","rs-cyr":"rs",me:"me",mk:"mk"};
function countryInfoLocale(locale:Locale):MojMajstorInfoLocale {
  if(locale==="rs-lat") return "rs-Latn";
  if(locale==="rs-cyr") return "rs-Cyrl";
  return locale;
}
function withLocaleScript(href:string,locale:Locale):string {
  if(locale!=="rs-lat"&&locale!=="rs-cyr") return href;
  const [path,query=""]=href.split("?");
  const params=new URLSearchParams(query);
  params.set("script",locale==="rs-cyr"?"cyr":"lat");
  return `${path}?${params.toString()}`;
}
function countryInfoPageKey(section:SectionKey|null):CountryInfoPageKey|undefined {
  switch(section) {
    case "info":
    case "pricing": return "information";
    case "tips": return "howItWorks";
    case "about": return "about";
    case "contact": return "contact";
    case "ads": return "advertising";
    case "privacy": return "privacy";
    case "cookies": return "cookies";
    case "terms":
    case "legal":
    case "rules": return "terms";
    case "impressum": return "imprint";
    default: return undefined;
  }
}
function communityRulesTitle(locale:Locale) {
  return locale==="si"?"Pravila skupnosti"
    : locale==="mk"?"Правила на заедницата"
      : locale==="rs-cyr"?"Правила заједнице"
        : "Pravila zajednice";
}
function categorySection(locale:Locale) { return sectionPaths[localeCountry[locale]].categories; }
function categoryHref(base:string, locale:Locale, category:Category) {
  return `${base}/${categorySection(locale)}/${localRouteSlug(category,categoryRows,locale)}`;
}
function childHref(base:string, parent:Category, child:Category["children"][number], locale:Locale) {
  return `${base}/${categorySection(locale)}/${localRouteSlug(parent,categoryRows,locale)}/${localRouteSlug(child,parent.children,locale)}`;
}
function readSerbianScriptChoice() {
  if (typeof window === "undefined") return true;
  try { return window.localStorage.getItem("mojmajstor:serbian-script") !== "cyr"; } catch { return true; }
}
function CountryMark({ title, href }: { title:string; href:string }) {
  return <Link href={href} className="country-brand" aria-label={`MojMajstor — ${title}`}><span className="brand-script">moj</span><span className="brand-word">MAJSTOR</span><span className="brand-domain">.eu</span></Link>;
}

export function CountryPage({ params }: { params?: { country?:string; section?:string; slug?:string; subslug?:string } }) {
  const [location, setLocation] = useLocation();
  const browserSearch = useSearch();
  const hashLocation = typeof window === "undefined" ? "" : window.location.hash;
  const countryParams = useMemo(() => countrySearchParams(browserSearch,hashLocation),[browserSearch,hashLocation]);
  const permalink = useMemo(() => parseCountryQuery(browserSearch,hashLocation),[browserSearch,hashLocation]);
  const [menuOpen,setMenuOpen] = useState(false);
  const [query,setQuery] = useState(()=>parseCountryQuery(browserSearch,hashLocation).q ?? "");
  const [storedLatin,setStoredLatin] = useState(readSerbianScriptChoice);
  const path = location.split("?")[0].replace(/\/$/,"");
  const pieces = path.split("/").filter(Boolean);
  const key = (params?.country || pieces[0] || "").toLowerCase().replace(/[^a-z]/g,"");
  const code = countries[key] || "hr";
  const listingFilters = useMemo(()=>readCountryListingFilters(countryParams,code,categoryRows),[countryParams,code]);
  const preferredScript = code==="rs" ? (permalink.script ?? (storedLatin?"lat":"cyr")) : null;
  const latin = code==="rs" ? preferredScript==="lat" : true;
  const base = `/${countrySlugs[code]}`;
  const section = params?.section || pieces[1] || "";
  const slug = params?.slug || pieces[2] || "";
  const subslug = params?.subslug || pieces[3] || "";
  const locale = getLocale(code,latin);
  const registrationRole = REGISTRATION_ROLES.find(role=>role===countryParams.get("role"));
  const roleCopy = getCountryRoleCopy(locale);
  const marketRegions = useMemo(()=>getCountryRegions(code,locale),[code,locale]);
  const localizedFilterCopy = countryFilterCopy[locale];
  const documentLang = locale==="si"?"sl":locale==="mk"?"mk":locale==="rs-lat"?"sr-Latn":locale==="rs-cyr"?"sr-Cyrl":locale==="hr"?"hr":locale==="me"?"sr-Latn-ME":"bs";
  useEffect(() => {
    if (typeof document === "undefined") return;
    const previousLang = document.documentElement.lang;
    document.documentElement.lang = documentLang;
    return () => { document.documentElement.lang = previousLang; };
  }, [documentLang]);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);
  const routeSection = resolveSection(code, section);
  const text = copy[locale];
  const rolePageCopy = registrationRole
    ? getCountryRolePageCopy(locale, registrationRole, text.noticeDetail, text.explore)
    : null;
  const policyLocale = countryInfoLocale(locale);
  const countryInfo = COUNTRY_INFO_CONTENT[policyLocale];
  const policyKey = countryInfoPageKey(routeSection);
  const sourcePolicyPage = policyKey ? countryInfo.pages[policyKey] : undefined;
  const policyPage = routeSection === "rules" && sourcePolicyPage
    ? {
      ...sourcePolicyPage,
      title: communityRulesTitle(locale),
      sections: sourcePolicyPage.sections.slice(1, 2),
    }
    : sourcePolicyPage;
  const isPortalList = ["masters","jobs","seeking"].includes(routeSection || "");
  const feedType:MarketFeedType = routeSection==="jobs" ? "jobs" : routeSection==="seeking" ? "workers" : "masters";
  const pathListingId = slug && /^[1-9]\d*$/.test(slug) ? slug : undefined;
  const queryListingId = permalink.id;
  const listingId = queryListingId && /^[1-9]\d*$/.test(queryListingId) ? queryListingId : pathListingId;
  const invalidListingRoute = isPortalList && (
    Boolean(subslug) ||
    (Boolean(slug) && !pathListingId) ||
    (queryListingId !== null && !/^[1-9]\d*$/.test(queryListingId))
  );
  const countryFeed = useCountryPublicFeed(code,feedType,listingId,isPortalList && !invalidListingRoute && Boolean(countries[key]));
  useEffect(() => {
    if (!isPortalList) return;
    const invalidCategory = (countryParams.get("category") ?? "") !== listingFilters.category;
    const invalidSubcategory = (countryParams.get("subcategory") ?? "") !== listingFilters.subcategory;
    if (!invalidCategory && !invalidSubcategory) return;
    setLocation(updateCountryQuery(path,browserSearch,hashLocation,{
      category:listingFilters.category || null,
      subcategory:listingFilters.subcategory || null,
    }),{replace:true});
  },[isPortalList,countryParams,listingFilters.category,listingFilters.subcategory,path,browserSearch,hashLocation,setLocation]);
  const feedRegion = permalink.region;
  const countryMastersPath = `${base}/${sectionPaths[code].masters}`;
  const homeMastersHref = updateCountryQuery(countryMastersPath,"","",{
    region:feedRegion || null,
    script:code==="rs"?preferredScript:null,
  });
  const selectHomeRegion = (region:string) => setLocation(updateCountryQuery(path,browserSearch,hashLocation,{
    q:null,
    id:null,
    region:feedRegion===region?null:region,
    script:code==="rs"?preferredScript:null,
  }));
  const updatePermalink = (updates:CountryQueryUpdate, replace=false) => {
    setLocation(updateCountryQuery(path,browserSearch,hashLocation,{
      ...updates,
      ...(preferredScript?{script:preferredScript}:{}),
    }),{replace});
  };
  const updateListingFilters = (values:Partial<CountryListingFilters>) => {
    const updates:CountryQueryUpdate = {};
    Object.entries(values).forEach(([key,value])=>{
      const serialized=Array.isArray(value)?value.join(","):value;
      updates[key as keyof CountryQueryUpdate]=serialized||null;
    });
    updatePermalink(updates,shouldReplaceListingHistory(values));
  };
  const selectWorkerMarket = (targetCode:CountryCode) => {
    if(!isMarketCountryCode(targetCode)) return;
    if(targetCode===code) {
      if(countryParams.has("country")) updatePermalink({country:null});
      return;
    }
    const targetLocale=getLocale(targetCode,targetCode==="rs"?storedLatin:true);
    const destination=`/${countrySlugs[targetCode]}/${sectionPaths[targetCode].seeking}`;
    const href=updateCountryQuery(destination,browserSearch,hashLocation,{
      region:null,
      category:listingFilters.category||null,
      subcategory:listingFilters.subcategory||null,
      q:listingFilters.q||null,
      order:listingFilters.order||null,
      postalCode:listingFilters.postalCode||null,
      street:listingFilters.street||null,
      city:listingFilters.city||null,
      workTypes:listingFilters.workTypes.join(",")||null,
      workerStatus:listingFilters.workerStatus||null,
      country:targetCode,
      id:null,
      script:targetLocale==="rs-lat"?"lat":targetLocale==="rs-cyr"?"cyr":null,
    });
    setLocation(href);
  };
  const registrationRoleHref=(role:RegistrationRole)=>updateCountryQuery(`${base}/${sectionPaths[code].register}`,browserSearch,hashLocation,{
    role,
    script:code==="rs"?preferredScript:null,
  });
  const clearListingFilters=()=>{
    updatePermalink({
      q:null,region:null,category:null,subcategory:null,postalCode:null,street:null,
      city:null,order:null,country:null,workTypes:null,workerStatus:null,
    });
  };
  const navPaths = [
    base,
    `${base}/${sectionPaths[code].categories}`,
    `${base}/${sectionPaths[code].masters}`,
    `${base}/${sectionPaths[code].jobs}`,
    `${base}/${sectionPaths[code].seeking}`,
    `${base}/${sectionPaths[code].tips}`,
    `${base}/${sectionPaths[code].about}`,
    `${base}/${sectionPaths[code].contact}`,
  ];
  const chosenCategory = categoryRows.find(row => row.slug===slug || localRouteSlug(row,categoryRows,locale)===slug);
  const chosenSubcategory = chosenCategory?.children.find(child=>child.slug===subslug || localRouteSlug(child,chosenCategory.children,locale)===subslug);
  const detailTitle = chosenSubcategory?.names[locale] || chosenCategory?.names[locale];
  const detailCopy = chosenSubcategory
    ? resolveCategoryCopy(locale, "child", chosenSubcategory.id)
    : chosenCategory
      ? resolveCategoryCopy(locale, "parent", chosenCategory.id)
      : undefined;
  const filtered = useMemo(()=>{
    const needle=query.toLocaleLowerCase();
    return categoryRows.filter(row=>row.names[locale].toLocaleLowerCase().includes(needle)||row.children.some(child=>child.names[locale].toLocaleLowerCase().includes(needle)));
  },[query,locale]);
  useEffect(() => {
    if (code==="rs"&&permalink.script) {
      setStoredLatin(permalink.script === "lat");
      if (typeof window !== "undefined") {
        try { window.localStorage.setItem("mojmajstor:serbian-script", permalink.script); } catch { /* Storage may be unavailable in private contexts. */ }
      }
    }
  }, [code,location,browserSearch,hashLocation,permalink.script]);
  useEffect(() => {
    if (routeSection==="categories") setQuery(permalink.q ?? "");
  }, [routeSection,permalink.q]);
  const updateCategorySearch = (value:string) => {
    setQuery(value);
    setLocation(updateCountryQuery(path,browserSearch,hashLocation,{
      q:value || null,
      ...(preferredScript?{script:preferredScript}:{}),
    }),{replace:value.length > 0});
  };
  if (!countries[key]) return <NotFound />;
  const isCategories = routeSection==="categories";
  const isUnavailable = ["login","register","post","masterAds","shop"].includes(routeSection || "");
  const isInfo = ["tips","contact","about","pricing","info","ads","legal","terms","privacy","cookies","rules","impressum"].includes(routeSection || "");
  const listingDetail = listingId ? countryFeed.data?.items.find(item=>item.id===listingId) : undefined;
  const titleLocale=locale==="si"?"sl":locale==="hr"?"hr":locale==="ba"?"bs":locale==="mk"?"mk":locale==="rs-cyr"?"sr-Cyrl":"sr-Latn";
  const visibleListings=useMemo(()=>{
    if(listingFilters.postalCode||listingFilters.street) return [];
    const category=listingFilters.category?categoryRows.find(row=>String(row.id)===listingFilters.category):undefined;
    const selectedChild=category?.children.find(child=>String(child.id)===listingFilters.subcategory);
    const search=normalizeCountryFilter(listingFilters.q);
    const selectedRegion=marketRegions.find(item=>item.value===listingFilters.region||normalizeCountryFilter(item.label)===normalizeCountryFilter(listingFilters.region));
    const regionValues=selectedRegion
      ? [normalizeCountryFilter(selectedRegion.value),normalizeCountryFilter(selectedRegion.label)]
      : [normalizeCountryFilter(listingFilters.region)];
    const region=regionValues.filter(Boolean);
    const city=normalizeCountryFilter(listingFilters.city);
    const workTypes=new Set(listingFilters.workTypes);
    const matching=(countryFeed.data?.items??[]).filter(item=>{
      const normalizedCategory=normalizeCountryFilter(item.category??"");
      const normalizedSubcategory=normalizeCountryFilter(item.subcategory??"");
      const categoryMatches=!listingFilters.category||Boolean(category&&(
        normalizedCategory===normalizeCountryFilter(category.names[locale])
        ||normalizedCategory===normalizeCountryFilter(category.slug)
        ||normalizedCategory===String(category.id)
      ));
      const childMatches=!listingFilters.subcategory||Boolean(selectedChild&&(
        normalizedSubcategory===normalizeCountryFilter(selectedChild.names[locale])
        ||normalizedSubcategory===normalizeCountryFilter(selectedChild.slug)
        ||normalizedSubcategory===String(selectedChild.id)
      ));
      const regionMatches=!region.length||[item.city,item.county].some(value=>typeof value==="string"&&region.includes(normalizeCountryFilter(value)));
      const cityMatches=!city||typeof item.city==="string"&&normalizeCountryFilter(item.city).includes(city);
      const typeMatches=!workTypes.size||workTypes.has((item.workType??"").trim().toLocaleLowerCase());
      const statusMatches=!listingFilters.workerStatus||listingFilters.workerStatus===(item.workerStatus??"").trim().toLocaleLowerCase();
      const skills=Array.isArray(item.skills)?item.skills.join(" "):item.skills;
      const searchMatches=!search||[
        item.title,item.category,item.subcategory,item.city,item.county,item.shortDescription,skills,
        localizeMarketEnum(locale,"workType",item.workType),localizeMarketEnum(locale,"workerStatus",item.workerStatus),
      ].some(value=>typeof value==="string"&&normalizeCountryFilter(value).includes(search));
      return categoryMatches&&childMatches&&regionMatches&&cityMatches&&typeMatches&&statusMatches&&searchMatches;
    });
    return matching.sort((left,right)=>{
      const alpha=left.title.localeCompare(right.title,titleLocale);
      const order=listingFilters.order==="desc"?-alpha:alpha;
      return order||Number(left.id)-Number(right.id);
    });
  },[countryFeed.data?.items,listingFilters,locale,marketRegions,titleLocale]);
  const pricingPageTitle=locale==="si"?"Cenik in ponudba":locale==="hr"?"Cjenik i ponuda":locale==="ba"?"Cjenovnik i ponuda":locale==="me"?"Cjenovnik i ponuda":locale==="mk"?"Ценовник и понуда":locale==="rs-cyr"?"Ценовник и понуда":"Cenovnik i ponuda";
  const unavailableTitle = routeSection==="masters" ? text.nav[2] : routeSection==="jobs" ? text.nav[3] : routeSection==="seeking" ? text.nav[4] : routeSection==="masterAds" || routeSection==="shop" ? countryExtraNavigation[locale].find(item=>item.section===routeSection)?.label ?? text.notice : routeSection==="post" ? (locale==="si"?"Oddaj oglas":locale==="mk"?"Објави оглас":locale==="rs-cyr"?"Објави оглас":"Objavi oglas") : routeSection==="login" ? (locale==="si"?"Prijava":locale==="mk"?"Најава":locale==="rs-cyr"?"Пријава":"Prijava") : routeSection==="register" ? rolePageCopy?.heading ?? roleCopy.register : text.notice;
  const infoTitle = routeSection==="pricing" ? pricingPageTitle : policyPage?.title || (
    routeSection==="tips" ? text.nav[5] :
      routeSection==="about" ? text.nav[6] :
        routeSection==="contact" ? text.nav[7] : text.notice
  );
  const sectionLabel = isPortalList
    ? routeSection==="masters" ? text.nav[2] : routeSection==="jobs" ? text.nav[3] : text.nav[4]
    : routeSection==="categories" ? text.nav[1]
      : routeSection==="tips" ? text.nav[5]
        : routeSection==="about" ? text.nav[6]
          : routeSection==="contact" ? text.nav[7]
            : routeSection==="pricing" ? pricingPageTitle
            : countryExtraNavigation[locale].find(item=>item.section===routeSection)?.label
              ?? policyPage?.title
              ?? unavailableTitle;
  const breadcrumbTitle = routeSection==="tips"&&slug&&countryTipTitles[locale as CountryHomeLocale][slug] ? countryTipTitles[locale as CountryHomeLocale][slug]
    : isPortalList && listingDetail ? listingDetail.title
    : isCategories && chosenSubcategory ? chosenSubcategory.names[locale]
      : isCategories && chosenCategory ? chosenCategory.names[locale]
        : sectionLabel;
  const detailCanonical = chosenCategory
    ? chosenSubcategory
      ? childHref(base, chosenCategory, chosenSubcategory, locale)
      : categoryHref(base, locale, chosenCategory)
    : routeSection
      ? `${base}/${sectionPaths[code][routeSection]}${isPortalList&&listingId?`/${listingId}`:""}`
      : base;
  useSeo({
    title: listingDetail?.title || detailCopy?.seoTitle || detailTitle || policyPage?.title || (routeSection==="categories" ? text.browse : routeSection ? (unavailableTitle===text.notice ? infoTitle : unavailableTitle) : text.homeLead),
    description: listingDetail?.shortDescription || detailCopy?.seoDescription || detailCopy?.description || policyPage?.lead || (routeSection==="categories" ? text.categoryIntro : text.intro),
    keywords: detailCopy?.keywords,
    ogLocale: locale==="si"?"sl_SI":locale==="hr"?"hr_HR":locale==="ba"?"bs_BA":locale.startsWith("rs")?"sr_RS":locale==="me"?"sr_ME":"mk_MK",
    canonical: detailCanonical,
    noindex: !countries[key] || Boolean(section && (!routeSection || (isCategories && slug && !chosenCategory) || invalidListingRoute)),
  });
  if (section && !isCategories && !isUnavailable && !isInfo && !isPortalList) return <NotFound />;
  if (invalidListingRoute) return <NotFound />;
  const toggleSerbianScript = () => {
    const nextLatin = !latin;
    setStoredLatin(nextLatin);
    try { window.localStorage.setItem("mojmajstor:serbian-script", nextLatin ? "lat" : "cyr"); } catch { /* Storage may be unavailable in private contexts. */ }
    let pathname = path;
    if (code === "rs" && isCategories && chosenCategory) {
      const nextLocale = getLocale("rs", nextLatin);
      pathname = `${base}/${sectionPaths.rs.categories}/${localRouteSlug(chosenCategory,categoryRows,nextLocale)}`;
      if (chosenSubcategory) pathname += `/${localRouteSlug(chosenSubcategory,chosenCategory.children,nextLocale)}`;
    }
    setLocation(updateCountryQuery(pathname,browserSearch,hashLocation,{script:nextLatin?"lat":"cyr"}));
  };
  const countryNames=localizedCountryNames[locale];
  const countrySwitch = [
    ["slovenija",countryNames.si],["hrvatska",countryNames.hr],["srbija",countryNames.rs],
    ["bosna",countryNames.ba],["crna-gora",countryNames.me],["makedonija",countryNames.mk],
  ];
  const countryCodeBySlug=Object.fromEntries(Object.entries(countrySlugs).map(([countryCode,countrySlug])=>[countrySlug,countryCode])) as Record<string,CountryCode>;
  const countryHref=(countrySlug:string)=>{
    const targetCode=countryCodeBySlug[countrySlug]??"hr";
    return withLocaleScript(`/${countrySlug}`,getLocale(targetCode,targetCode==="rs"?storedLatin:true));
  };
  const countryHrefForCode=(targetCode:CountryCode)=>countryHref(countrySlugs[targetCode]);
  const pageHref=(target:SectionKey)=>withLocaleScript(`${base}/${sectionPaths[code][target]}`,locale);
  const loginLabel=locale==="si"?"Prijava":locale==="mk"?"Најава":locale==="rs-cyr"?"Пријава":"Prijava";
  const footerNavigation=[
    ...text.nav.map((label,index)=>({label,href:withLocaleScript(navPaths[index],locale)})),
    ...countryExtraNavigation[locale].map(item=>({label:item.label,href:pageHref(item.section)})),
  ];
  const informationLinks={
    information:pageHref("info"),
    privacy:pageHref("privacy"),
    cookies:pageHref("cookies"),
    terms:pageHref("terms"),
    about:pageHref("about"),
    contact:pageHref("contact"),
    howItWorks:pageHref("tips"),
    advertising:pageHref("ads"),
    imprint:pageHref("impressum"),
    pricing:pageHref("pricing"),
    rules:pageHref("rules"),
  };
  const informationLabels={
    ...countryInfo.labels.pages,
    pricing:pricingPageTitle,
    rules:communityRulesTitle(locale),
  };
  const relatedInfoKeys:CountryInfoPageKey[]=policyKey&&["privacy","cookies","terms","imprint"].includes(policyKey)
    ? ["privacy","cookies","terms","imprint"].filter(key=>key!==policyKey) as CountryInfoPageKey[]
    : ["information","howItWorks","advertising"].filter(key=>key!==policyKey) as CountryInfoPageKey[];
  const relatedInfoTitle=locale==="si"?"Povezane informacije":locale==="mk"?"Поврзани информации":locale==="rs-cyr"?"Повезане информације":"Povezane informacije";
  const relatedInfoLinks=relatedInfoKeys.slice(0,3).map(key=>({label:countryInfo.labels.pages[key],href:informationLinks[key]}));
  const relatedListingSection:SectionKey=routeSection==="masters"?"jobs":routeSection==="jobs"?"seeking":"masters";
  const relatedListingLabel=relatedListingSection==="jobs"?text.nav[3]:relatedListingSection==="seeking"?text.nav[4]:text.nav[2];
  const ContentContainer = section ? "main" : "div";
  return <div className="country-page" lang={documentLang}>
    <header className="country-header">
      <div className="country-topbar">
        <CountryMark title={text.country} href={base}/>
        <p className="country-slogan">{{si:"Delajmo skupaj!",hr:"Radimo zajedno!",ba:"Radimo zajedno!",me:"Radimo zajedno!","rs-lat":"Radimo zajedno!","rs-cyr":"Радимо заједно!",mk:"Да работиме заедно!"}[locale]}</p>
        <div className="country-actions">
          <label className="country-switch" aria-label={text.switch}><Globe2 size={15}/><img className="country-switch-flag" src={`${import.meta.env.BASE_URL}flags/${code}.svg`} alt="" aria-hidden="true"/><select value={code} onChange={event=>{const targetCode=event.target.value as CountryCode;setLocation(withLocaleScript(`/${countrySlugs[targetCode]}`,getLocale(targetCode,targetCode==="rs"?storedLatin:true)));}} aria-label={text.switch}>{countrySwitch.map(([slug,name])=><option key={slug} value={countryCodeBySlug[slug]}>{name}</option>)}</select><ChevronDown size={13}/></label>
          {code==="rs" && <button className="script-switch" onClick={toggleSerbianScript} aria-label={pageUiLabels[locale].scriptSwitch}>{latin?"Ćirilica":"Латиница"}</button>}
          <Link href={withLocaleScript(`${base}/${sectionPaths[code].login}`,locale)} className="country-login">{locale==="si"?"Prijava":locale==="mk"?"Најава":locale==="rs-cyr"?"Пријава":"Prijava"}</Link>
          <CountryRoleRegistration
            locale={locale}
            hrefForRole={registrationRoleHref}
            ariaLabel={roleCopy.register}
          />
          <button type="button" className="country-menu-toggle" aria-label={menuOpen?pageUiLabels[locale].closeMenu:pageUiLabels[locale].openMenu} aria-expanded={menuOpen} aria-controls="country-main-nav" onClick={()=>setMenuOpen(value=>!value)}>{menuOpen?<X aria-hidden="true"/>:<Menu aria-hidden="true"/>}</button>
        </div>
      </div>
      <nav id="country-main-nav" className={`country-nav ${menuOpen?"is-open":""}`} aria-label={pageUiLabels[locale].mainNav}>
        {text.nav.map((item,index)=><Link key={item} href={withLocaleScript(navPaths[index],locale)} onClick={()=>setMenuOpen(false)} aria-current={path===navPaths[index]?"page":undefined}>{item}</Link>)}
        {countryExtraNavigation[locale].map(item=>{
          const href=`${base}/${sectionPaths[code][item.section]}`;
          return <Link key={item.section} href={withLocaleScript(href,locale)} onClick={()=>setMenuOpen(false)} aria-current={path===href?"page":undefined}>{item.label}</Link>;
        })}
      </nav>
    </header>
    <ContentContainer>
      {routeSection && <CountryBreadcrumbs locale={locale} homeHref={withLocaleScript(base,locale)} homeLabel={text.nav[0]} title={breadcrumbTitle} sectionLabel={sectionLabel} categoryHref={withLocaleScript(`${base}/${categorySection(locale)}`,locale)} categoryLabel={text.nav[1]} categoryName={isCategories&&chosenCategory?chosenCategory.names[locale]:undefined} categoryDetailHref={isCategories&&chosenCategory?withLocaleScript(categoryHref(base,locale,chosenCategory),locale):undefined} categoryParentName={isCategories&&chosenCategory&&chosenSubcategory?chosenCategory.names[locale]:undefined} categoryParentHref={isCategories&&chosenCategory&&chosenSubcategory?withLocaleScript(categoryHref(base,locale,chosenCategory),locale):undefined} detail={Boolean(isPortalList&&listingDetail)} listHref={isPortalList&&listingDetail?pageHref(routeSection as "masters"|"jobs"|"seeking"):undefined}/>}
      {(!section || section==="") && <CountryHomeAdapter
        code={code}
        locale={locale as CountryHomeLocale}
        countryName={text.country}
        categoryCount={categoryRows.length}
        groups={text.groups}
        categoryLinks={categoryRows.map(category=>({
          category,
          href:withLocaleScript(categoryHref(base,locale,category),locale),
          shortDescription:resolveCategoryCopy(locale,"parent",category.id)?.shortDescription,
          children:category.children.map(child=>({
            id:child.id,
            name:child.names[locale],
            href:withLocaleScript(childHref(base,category,child,locale),locale),
            shortDescription:resolveCategoryCopy(locale,"child",child.id)?.shortDescription,
          })),
        }))}
        selectedRegion={feedRegion || null}
        onRegionSelect={selectHomeRegion}
        paths={{
          categories:withLocaleScript(`${base}/${sectionPaths[code].categories}`,locale),
          masters:homeMastersHref,
          jobs:withLocaleScript(`${base}/${sectionPaths[code].jobs}`,locale),
          seeking:withLocaleScript(`${base}/${sectionPaths[code].seeking}`,locale),
          about:withLocaleScript(`${base}/${sectionPaths[code].about}`,locale),
          contact:withLocaleScript(`${base}/${sectionPaths[code].contact}`,locale),
          pricing:withLocaleScript(`${base}/${sectionPaths[code].pricing}`,locale),
          info:withLocaleScript(`${base}/${sectionPaths[code].info}`,locale),
          masterAds:withLocaleScript(`${base}/${sectionPaths[code].masterAds}`,locale),
          shop:withLocaleScript(`${base}/${sectionPaths[code].shop}`,locale),
          tips:withLocaleScript(`${base}/${sectionPaths[code].tips}`,locale),
        }}
      />}
        {isCategories && !slug && <section className="country-content"><div className="content-heading"><p className="eyebrow">{text.country} · {text.family}</p><h1>{text.browse}</h1><p>{text.categoryIntro}</p></div><label className="category-search"><Search size={18}/><input value={query} onChange={event=>updateCategorySearch(event.target.value)} placeholder={text.search} aria-label={text.search}/>{query&&<button onClick={()=>updateCategorySearch("")} aria-label={pageUiLabels[locale].clearSearch}><X size={15}/></button>}</label>{query&&<p className="search-count">{filtered.length} {locale==="si"?"rezultatov":locale==="mk"?"резултати":"rezultata"}</p>}<CategoryGroups locale={locale} base={base} data={filtered}/><CountryCategoryJourneys locale={locale as CountryHomeLocale} mastersHref={homeMastersHref} jobsHref={pageHref("jobs")} seekingHref={pageHref("seeking")}/></section>}
        {isCategories && slug && chosenCategory && <section className="country-content detail-content"><Link href={withLocaleScript(`${base}/${categorySection(locale)}`,locale)} className="back-link">← {text.explore}</Link><div className="category-detail-hero"><CategoryArtwork id={chosenCategory.id} hero/><div><p className="eyebrow">{text.groups[chosenCategory.group==="haz"?0:chosenCategory.group==="auto"?1:2]}{chosenSubcategory&&` / ${chosenCategory.names[locale]}`}</p><h1>{detailTitle}</h1><p>{detailCopy?.shortDescription || text.categoryIntro}</p></div></div>{detailCopy?.description&&<div className="category-editorial-copy">{detailCopy.description.split(/\n{2,}/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>}{!chosenSubcategory&&chosenCategory.children.length>0&&<div className="subcategories"><h2>{locale==="si"?"Področja storitev":locale==="mk"?"Подрачја на услуги":locale==="rs-cyr"?"Области услуга":"Područja usluga"}</h2>{chosenCategory.children.map(child=>{const childCopy=resolveCategoryCopy(locale,"child",child.id);return <Link key={child.id} href={withLocaleScript(childHref(base,chosenCategory,child,locale),locale)} className="subcategory-row"><span className="subcategory-copy"><span>{child.names[locale]}</span>{childCopy?.shortDescription&&<span className="subcategory-description">{childCopy.shortDescription}</span>}</span><span className="subcategory-inactive">{text.inactive}</span></Link>;})}</div>}<CountryCategoryJourneys locale={locale as CountryHomeLocale} profession={detailTitle} categoryId={String(chosenCategory.id)} mastersHref={homeMastersHref} jobsHref={pageHref("jobs")} seekingHref={pageHref("seeking")}/><CountryNotice text={text}/></section>}
       {isCategories && slug && !chosenCategory && <section className="country-content"><h1>{text.browse}</h1><p>{text.categoryIntro}</p><Link href={withLocaleScript(`${base}/${categorySection(locale)}`,locale)} className="button-primary">{text.explore}</Link></section>}
       {isUnavailable && (routeSection==="masterAds"||routeSection==="shop"||routeSection==="register") && <CountryFeaturePage
         locale={locale as CountryHomeLocale}
         kind={routeSection}
         title={routeSection==="register"&&rolePageCopy ? rolePageCopy.heading : unavailableTitle}
         detail={routeSection==="register"&&rolePageCopy ? rolePageCopy.body : text.noticeDetail}
         country={text.country}
         role={registrationRole}
         roleLinks={routeSection==="register"?REGISTRATION_ROLES.map(role=>({role,label:roleCopy.roles[role].label,href:registrationRoleHref(role)})):undefined}
         categoriesHref={withLocaleScript(`${base}/${sectionPaths[code].categories}`,locale)}
         informationHref={withLocaleScript(`${base}/${sectionPaths[code].info}`,locale)}
          relatedHref={routeSection==="masterAds"?pageHref("jobs"):undefined}
          relatedLabel={routeSection==="masterAds"?text.nav[3]:undefined}
       />}
       {isUnavailable && routeSection!=="masterAds"&&routeSection!=="shop"&&routeSection!=="register" && <section className="status-page">
          <div className="status-symbol"><Wrench size={28}/></div>
          <p className="eyebrow">{text.country} · {text.family}</p>
          <h1>{unavailableTitle}</h1>
          <div className="status-panel">
            <span className="status-pill">{text.inactive}</span>
            <h2>{text.notice}</h2>
            <p>{text.noticeDetail}</p>
            <Link href={withLocaleScript(`${base}/${categorySection(locale)}`,locale)} className="button-primary">{text.explore}<ArrowRight size={16}/></Link>
          </div>
        </section>}
       {routeSection==="pricing" && <CountryPricingPage locale={locale as CountryHomeLocale} country={text.country} title={infoTitle} contactHref={pageHref("contact")}/>}
       {routeSection==="tips" && <CountryTipsPage locale={locale as CountryHomeLocale} slug={slug} href={pageHref("tips")} categoriesHref={withLocaleScript(`${base}/${categorySection(locale)}`,locale)}/>}
       {isInfo && routeSection!=="pricing"&&routeSection!=="tips" && policyPage && policyKey && <CountryEditorialPage page={policyPage} country={countryInfo} pageKey={policyKey} emailNote={routeSection==="contact"?contactEmailNote[locale]:undefined} relatedTitle={relatedInfoTitle} relatedLinks={relatedInfoLinks}/>}
        {isPortalList && <CountryListingsPage
          title={routeSection==="masters"?text.nav[2]:routeSection==="seeking"?text.nav[4]:text.nav[3]}
          emptyTitle={routeSection==="masters"?portalEmptyCopy[locale].masters:routeSection==="seeking"?portalEmptyCopy[locale].seekers:portalEmptyCopy[locale].jobs}
          emptyMessage={routeSection==="masters"?publicFeedEmptyCopy[locale].masters:routeSection==="seeking"?publicFeedEmptyCopy[locale].workers:publicFeedEmptyCopy[locale].jobs}
          icon={routeSection==="masters"?UsersRound:routeSection==="seeking"?BriefcaseBusiness:ClipboardList}
          feedType={feedType}
          feed={countryFeed}
           country={code}
           listingId={listingId}
          items={visibleListings}
          detail={listingDetail}
           filters={listingFilters}
           categories={categoryRows}
           regions={marketRegions}
           countryNames={countryNames}
           filterLabels={localizedFilterCopy}
           workTypeOptions={Object.keys(marketEnumCopy[locale].workType).map(value=>({value,label:marketEnumCopy[locale].workType[value]}))}
           workerStatusOptions={Object.keys(marketEnumCopy[locale].workerStatus).map(value=>({value,label:marketEnumCopy[locale].workerStatus[value]}))}
           onFilterChange={updateListingFilters}
           onCountryChange={selectWorkerMarket}
           onClearFilters={clearListingFilters}
          onRetry={()=>{void countryFeed.refetch();}}
          routePath={`${base}/${sectionPaths[code][routeSection as "masters"|"jobs"|"seeking"]}`}
           queryString={countryParams.toString()}
           locale={locale}
          text={feedUiCopy[locale]}
          clearFilter={clearFeedFilter[locale]}
          action={text.explore}
           categoriesHref={withLocaleScript(`${base}/${categorySection(locale)}`,locale)}
            categoryLabel={text.nav[1]}
            relatedHref={pageHref(relatedListingSection)}
            relatedLabel={relatedListingLabel}
            tipsHref={pageHref("tips")}
            tipsLabel={text.nav[5]}
        />}
    </ContentContainer>
     <CountryInternationalSections locale={locale as CountryHomeLocale}/>
     <CountryPortalFooter
       locale={locale}
       country={text.country}
       countryNames={countryNames}
       brandHref={base}
       homeLabel={text.footer}
       pausedLabel={text.footer}
       loginHref={pageHref("login")}
       loginLabel={loginLabel}
       navigationLinks={footerNavigation}
       informationLabels={informationLabels}
       informationLinks={informationLinks}
       countryHref={countryHrefForCode}
       roleHref={registrationRoleHref}
     />
  </div>;
}

function CategoryGroups({locale,base,data=categoryRows,limit}:{locale:Locale;base:string;data?:Category[];limit?:number}) {
  const text=copy[locale]; const grouped:Category[][]=[data.filter(item=>item.group==="haz"),data.filter(item=>item.group==="auto"),data.filter(item=>item.group==="egyeb")];
  return <div className="category-groups">{grouped.map((rows,index)=>{const shown=limit?rows.slice(0, index===0?limit-3:3):rows;return <section className="category-group" key={text.groups[index]}><h3><span>0{index+1}</span>{text.groups[index]}</h3><div className="category-list">{shown.map(row=>{const parentCopy=resolveCategoryCopy(locale,"parent",row.id);return <Link key={row.id} href={withLocaleScript(categoryHref(base,locale,row),locale)} className="category-item"><CategoryArtwork id={row.id}/><span className="category-item-copy"><span>{row.names[locale]}</span>{parentCopy?.shortDescription&&<span className="category-item-description">{parentCopy.shortDescription}</span>}</span><ArrowRight size={15}/></Link>})}</div></section>})}</div>
}
function CategoryArtwork({id,hero=false}:{id:number;hero?:boolean}) {
  return <span className={`category-icon${hero?" category-detail-image-fallback":""}`} aria-hidden="true"><CategoryIcon id={id} size={hero?54:20} stroke="#13244a" strokeWidth={1.55}/></span>;
}
function listingSkills(item:CountryPublicListing):string[] {
  if(Array.isArray(item.skills)) return item.skills.filter(skill=>skill.trim().length>0);
  return typeof item.skills==="string"&&item.skills.trim()? [item.skills.trim()] : [];
}
function localizeMarketEnum(locale:Locale,field:"workType"|"workerStatus",value:string|null|undefined):string|undefined {
  if(!value) return undefined;
  return marketEnumCopy[locale][field][value.trim().toLocaleLowerCase()];
}
function safeListingImageUrl(value:string|null|undefined):string|undefined {
  if(!value?.trim()) return undefined;
  try {
    const url=new URL(value,typeof window==="undefined"?"https://www.mojmajstor.eu":window.location.origin);
    const sameOrigin=typeof window!=="undefined"&&url.origin===window.location.origin;
    return url.protocol==="https:"||sameOrigin ? url.href : undefined;
  } catch { return undefined; }
}
const listingContextCopy:Record<Locale,{eyebrow:string;heading:string;intro:string;descriptions:[string,string,string];action:string}>={
  si:{eyebrow:"Sorodne vsebine",heading:"Nadaljujte z raziskovanjem",intro:"Povezane strani imajo ločene namene; javne objave so prikazane samo, če so na voljo za ta trg.",descriptions:["Brskajte po storitvenih področjih in izberite kategorijo.","Odprite drugo vrsto lokalnega javnega imenika.","Preberite kontrolne točke za načrtovanje opravila."],action:"Odpri stran"},
  hr:{eyebrow:"Povezani sadržaj",heading:"Nastavite istraživanje",intro:"Povezane stranice imaju različite namjene; javne objave prikazuju se samo ako su dostupne za ovo tržište.",descriptions:["Pregledajte područja usluga i odaberite kategoriju.","Otvorite drugu vrstu lokalnog javnog imenika.","Pročitajte kontrolne točke za planiranje zadatka."],action:"Otvori stranicu"},
  ba:{eyebrow:"Povezani sadržaj",heading:"Nastavite istraživanje",intro:"Povezane stranice imaju različite namjene; javne objave prikazuju se samo ako su dostupne za ovo tržište.",descriptions:["Pregledajte područja usluga i odaberite kategoriju.","Otvorite drugu vrstu lokalnog javnog imenika.","Pročitajte kontrolne tačke za planiranje zadatka."],action:"Otvori stranicu"},
  me:{eyebrow:"Povezani sadržaj",heading:"Nastavite istraživanje",intro:"Povezane stranice imaju različite namjene; javne objave prikazuju se samo ako su dostupne za ovo tržište.",descriptions:["Pregledajte područja usluga i odaberite kategoriju.","Otvorite drugu vrstu lokalnog javnog imenika.","Pročitajte kontrolne tačke za planiranje zadatka."],action:"Otvori stranicu"},
  mk:{eyebrow:"Поврзани содржини",heading:"Продолжете со истражување",intro:"Поврзаните страници имаат различна намена; јавните објави се прикажуваат само ако се достапни за овој пазар.",descriptions:["Разгледајте ги областите на услуги и изберете категорија.","Отворете друг вид локален јавен именик.","Прочитајте контролни точки за планирање на задачата."],action:"Отвори страница"},
  "rs-lat":{eyebrow:"Povezani sadržaj",heading:"Nastavite istraživanje",intro:"Povezane stranice imaju različite namene; javne objave prikazuju se samo ako su dostupne za ovo tržište.",descriptions:["Pregledajte oblasti usluga i izaberite kategoriju.","Otvorite drugu vrstu lokalnog javnog imenika.","Pročitajte kontrolne tačke za planiranje zadatka."],action:"Otvori stranicu"},
  "rs-cyr":{eyebrow:"Повезани садржај",heading:"Наставите истраживање",intro:"Повезане странице имају различите намене; јавне објаве приказују се само ако су доступне за ово тржиште.",descriptions:["Прегледајте области услуга и изаберите категорију.","Отворите другу врсту локалног јавног именика.","Прочитајте контролне тачке за планирање задатка."],action:"Отвори страницу"},
};
function CountryListingContext({locale,categoryHref,categoryLabel,relatedHref,relatedLabel,tipsHref,tipsLabel}:{locale:Locale;categoryHref:string;categoryLabel:string;relatedHref:string;relatedLabel:string;tipsHref:string;tipsLabel:string}) {
  const text=listingContextCopy[locale];const destinations=[[categoryLabel,categoryHref],[relatedLabel,relatedHref],[tipsLabel,tipsHref]] as const;
  return <aside className="market-context" aria-labelledby="market-context-title"><header><p>{text.eyebrow}</p><h2 id="market-context-title">{text.heading}</h2><span>{text.intro}</span></header><div>{destinations.map(([label,href],index)=><article key={href}><b>0{index+1}</b><h3>{label}</h3><p>{text.descriptions[index]}</p><Link href={href}>{text.action}<ArrowRight aria-hidden="true"/></Link></article>)}</div></aside>;
}
function CountryListingsPage({
  title,
  emptyTitle,
  emptyMessage,
  icon:Icon,
  feedType,
  feed,
  items,
  detail,
  listingId,
  country,
  filters,
  categories,
  regions,
  countryNames,
  filterLabels,
  workTypeOptions,
  workerStatusOptions,
  onFilterChange,
  onCountryChange,
  onClearFilters,
  onRetry,
  routePath,
  queryString,
  locale,
  text,
  clearFilter,
  action,
  categoriesHref,
  categoryLabel,
  relatedHref,
  relatedLabel,
  tipsHref,
  tipsLabel,
}:{
  title:string;
  emptyTitle:string;
  emptyMessage:string;
  icon:typeof UsersRound;
  feedType:MarketFeedType;
  feed:{data?:CountryPublicFeed;isLoading:boolean;error:Error|null};
  items:CountryPublicListing[];
  detail?:CountryPublicListing;
  listingId?:string;
  country:CountryCode;
  filters:CountryListingFilters;
  categories:Category[];
  regions:Array<{value:string;label:string}>;
  countryNames:Record<CountryCode,string>;
  filterLabels:typeof countryFilterCopy[Locale];
  workTypeOptions:Array<{value:string;label:string}>;
  workerStatusOptions:Array<{value:string;label:string}>;
  onFilterChange:(values:Partial<CountryListingFilters>)=>void;
  onCountryChange:(country:CountryCode)=>void;
  onClearFilters:()=>void;
  onRetry:()=>void;
  routePath:string;
  queryString:string;
  locale:Locale;
  text:typeof feedUiCopy[Locale];
  clearFilter:string;
  action:string;
  categoriesHref:string;
  categoryLabel:string;
  relatedHref:string;
  relatedLabel:string;
  tipsHref:string;
  tipsLabel:string;
}) {
  const isServiceUnavailable=feed.error instanceof CountryPublicFeedError&&feed.error.status===503;
  const inconsistent=!!feed.data&&feed.data.total>0&&feed.data.items.length===0;
  const feedError=!!feed.error||inconsistent;
  const originalEmpty=!!feed.data&&feed.data.items.length===0&&feed.data.total===0;
  const count=feed.data?.total??0;
  const listHref=updateCountryQuery(routePath,queryString,"",{id:null});

  return <section className="country-content market-page">
    <header className="market-heading">
      <p className="eyebrow">{title} · mojmajstor.eu</p>
      {!listingId&&<h1>{title}</h1>}
      {listingId&&!detail&&<h1>{feed.isLoading?title:text.notFound}</h1>}
    </header>
    {feed.isLoading&&<div className="market-loading" role="status" aria-busy="true"><p>{text.loading}</p><span>{text.loadingDetail}</span><div className="market-skeletons"><i/><i/><i/></div></div>}
    {feedError&&<div className="market-error" role="alert"><span className="market-state-icon"><Icon size={25}/></span><div><span className="status-pill">{isServiceUnavailable?"503":text.errorTitle}</span><h2>{text.errorTitle}</h2><p>{isServiceUnavailable?text.serviceError:text.requestError}</p><button className="button-primary" type="button" onClick={onRetry}>{text.retry}<ArrowRight size={16}/></button></div></div>}
    {!feed.isLoading&&!feedError&&feed.data&&listingId&&!detail&&<div className="market-empty market-detail-missing" role="status"><span className="market-state-icon"><Icon size={25}/></span><div><span className="status-pill">{text.notFound}</span><h2>{text.notFound}</h2><Link href={withLocaleScript(listHref,locale)} className="button-primary">{text.back}<ArrowRight size={16}/></Link></div></div>}
    {!feed.isLoading&&!feedError&&feed.data&&listingId&&detail&&<MarketListingDetail item={detail} icon={Icon} text={text} locale={locale} backHref={withLocaleScript(listHref,locale)}/>}
    {!feed.isLoading&&!feedError&&feed.data&&!listingId&&<>
      <div className="market-feed-status"><span className="status-dot"/><p>{text.paused}</p><span>{count} {text.resultCount}</span></div>
      <CountrySearchControls
        filters={filters}
        locale={locale}
        country={country}
        feedType={feedType}
        categories={categories}
        regions={regions}
        countryNames={countryNames}
        workTypeOptions={workTypeOptions}
        workerStatusOptions={workerStatusOptions}
        labels={filterLabels}
        clearLabel={clearFilter}
        onChange={onFilterChange}
        onCountryChange={onCountryChange}
        onClear={onClearFilters}
      />
      <p className="market-result-count" aria-live="polite">{items.length} / {count} {text.resultCount}</p>
      {originalEmpty&&<div className="market-empty" role="status"><span className="market-state-icon"><Icon size={25}/></span><div><span className="status-pill">0 {text.resultCount}</span><h2>{emptyTitle}</h2><p>{emptyMessage}</p><Link href={categoriesHref} className="button-primary">{action}<ArrowRight size={16}/></Link></div></div>}
      {!originalEmpty&&items.length===0&&<div className="market-no-match" role="status"><p>{filters.postalCode||filters.street?filterLabels.addressFieldsUnavailable:text.noMatch}</p><button type="button" onClick={onClearFilters}>{clearFilter}</button></div>}
      {items.length>0&&<div className="market-listings">{items.map(item=><MarketListingCard key={item.id} item={item} icon={Icon} href={withLocaleScript(updateCountryQuery(routePath,queryString,"",{id:item.id}),locale)} text={text} locale={locale}/>)}</div>}
    </>}
     {!listingId&&<CountryListingContext locale={locale} categoryHref={categoriesHref} categoryLabel={categoryLabel} relatedHref={relatedHref} relatedLabel={relatedLabel} tipsHref={tipsHref} tipsLabel={tipsLabel}/>}
   </section>;
}
function MarketListingCard({item,icon:Icon,href,text,locale}:{item:CountryPublicListing;icon:typeof UsersRound;href:string;text:typeof feedUiCopy[Locale];locale:Locale}) {
  const location=[item.city,item.county].filter((part):part is string=>typeof part==="string"&&part.trim().length>0).join(", ");
  const skills=listingSkills(item).slice(0,3);
  const workType=localizeMarketEnum(locale,"workType",item.workType);
  const workerStatus=localizeMarketEnum(locale,"workerStatus",item.workerStatus);
  return <Link href={href} className="market-listing-card" aria-label={`${text.open}: ${item.title}`}>
    <MarketListingArtwork src={item.imageUrl} icon={Icon}/>
    <div className="market-card-copy">
      <p className="market-card-kicker">{[item.category,item.subcategory].filter((part):part is string=>typeof part==="string"&&part.trim().length>0).join(" · ")||text.category}</p>
      <h2>{item.title}</h2>
      {location&&<p className="market-card-location">{location}</p>}
      {item.shortDescription&&<p className="market-card-description">{item.shortDescription}</p>}
      {(workType||workerStatus)&&<div className="market-card-tags">{workType&&<span>{workType}</span>}{workerStatus&&<span>{workerStatus}</span>}</div>}
      {skills.length>0&&<div className="market-card-tags">{skills.map((skill,index)=><span key={`${skill}-${index}`}>{skill}</span>)}</div>}
    </div>
    <ArrowRight className="market-card-arrow" size={18}/>
  </Link>;
}
function MarketListingArtwork({src,icon:Icon}:{src:string|null|undefined;icon:typeof UsersRound}) {
  const [failed,setFailed]=useState(false);
  const safeSrc=safeListingImageUrl(src);
  return safeSrc&&!failed
    ? <img className="market-listing-art" src={safeSrc} alt="" loading="lazy" onError={()=>setFailed(true)}/>
    : <span className="market-listing-art market-listing-art-fallback" aria-hidden="true"><Icon size={27}/></span>;
}
function MarketListingDetail({item,icon:Icon,text,locale,backHref}:{item:CountryPublicListing;icon:typeof UsersRound;text:typeof feedUiCopy[Locale];locale:Locale;backHref:string}) {
  const location=[item.city,item.county].filter((part):part is string=>typeof part==="string"&&part.trim().length>0).join(", ");
  const category=[item.category,item.subcategory].filter((part):part is string=>typeof part==="string"&&part.trim().length>0).join(" · ");
  const skills=listingSkills(item);
  const workType=localizeMarketEnum(locale,"workType",item.workType);
  const workerStatus=localizeMarketEnum(locale,"workerStatus",item.workerStatus);
  return <article className="market-detail">
    <Link href={backHref} className="back-link">← {text.back}</Link>
    <header className="market-detail-header">
      <MarketListingArtwork src={item.imageUrl} icon={Icon}/>
      <div><p className="eyebrow">{category||text.category}</p><h1 className="market-detail-title">{item.title}</h1>{location&&<p className="market-detail-location">{location}</p>}</div>
    </header>
    {item.shortDescription&&<p className="market-detail-description">{item.shortDescription}</p>}
    <div className="market-detail-fields">
      {category&&<div><span>{text.category}</span><strong>{category}</strong></div>}
      {location&&<div><span>{text.location}</span><strong>{location}</strong></div>}
      {workType&&<div><span>{text.workType}</span><strong>{workType}</strong></div>}
      {workerStatus&&<div><span>{text.workerStatus}</span><strong>{workerStatus}</strong></div>}
    </div>
    {skills.length>0&&<section className="market-detail-skills"><h3>{text.skills}</h3><div className="market-card-tags">{skills.map((skill,index)=><span key={`${skill}-${index}`}>{skill}</span>)}</div></section>}
    <p className="market-private-note">{text.paused}</p>
  </article>;
}
function CountryBreadcrumbs({locale,homeHref,homeLabel,title,sectionLabel,categoryHref,categoryLabel,categoryName,categoryDetailHref,categoryParentName,categoryParentHref,detail,listHref}:{
  locale:Locale;homeHref:string;homeLabel:string;title:string;sectionLabel:string;categoryHref:string;categoryLabel:string;
  categoryName?:string;categoryDetailHref?:string;categoryParentName?:string;categoryParentHref?:string;detail?:boolean;listHref?:string;
}) {
  const label=locale==="si"?"Drobtinice":locale==="mk"?"Патека на страницата":locale==="rs-cyr"?"Путања странице":"Putanja stranice";
  return <nav className="country-breadcrumbs" aria-label={label}>
    <Link href={homeHref}>{homeLabel}</Link><span aria-hidden="true">/</span>
    {categoryName&&categoryDetailHref
      ? <><Link href={categoryHref}>{categoryLabel}</Link><span aria-hidden="true">/</span>{categoryParentName&&categoryParentHref?<><Link href={categoryParentHref}>{categoryParentName}</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></>:<span aria-current="page">{title}</span>}</>
      : detail&&listHref
        ? <><Link href={listHref}>{sectionLabel}</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></>
        : <span aria-current="page">{title}</span>}
  </nav>;
}
function CountryEditorialPage({page,country,pageKey,emailNote,relatedTitle,relatedLinks}:{page:CountryInfoPage;country:MojMajstorCountryInfo;pageKey:CountryInfoPageKey;emailNote?:string;relatedTitle:string;relatedLinks:{label:string;href:string}[]}) {
  return <article className="country-content country-editorial">
    <header className="editorial-heading">
      <p className="eyebrow">{country.labels.country} · {country.labels.pages[pageKey]}</p>
      <h1>{page.title}</h1>
      <p>{page.lead}</p>
    </header>
    {emailNote && <aside className="editorial-contact">
      <span className="editorial-contact-icon"><Mail size={20}/></span>
      <div><strong>{country.labels.pages.contact}</strong><a href={`mailto:${country.contact.publicEmail}`}>{country.contact.publicEmail}</a><p>{emailNote}</p></div>
    </aside>}
    <div className="editorial-sections">
      {page.sections.map((section,index)=><section key={`${section.title}-${index}`} className="editorial-section">
        <span className="editorial-section-index">{String(index+1).padStart(2,"0")}</span>
        <div><h2>{section.title}</h2>{section.paragraphs.map((paragraph,paragraphIndex)=><p key={paragraphIndex}>{paragraph}</p>)}</div>
      </section>)}
    </div>
    <nav className="editorial-related" aria-label={relatedTitle}><h2>{relatedTitle}</h2><div>{relatedLinks.map(link=><Link key={link.href} href={link.href}>{link.label}<ArrowRight aria-hidden="true"/></Link>)}</div></nav>
  </article>;
}
function CountryNotice({text}:{text:typeof copy[Locale]}) { return <aside className="country-notice" role="status"><span className="status-dot"/><div><strong>{text.notice}</strong><p>{text.noticeDetail}</p></div><Check size={18}/></aside>; }