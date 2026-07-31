/**
 * seed-platform-regions.ts
 * Seeds platform_countries + platform_regions tables for all sister platforms.
 * Run: pnpm --filter @workspace/scripts run seed:regions
 *
 * Countries: HU, HR, RS, ME, SI, BA, AT, DE
 */
import { db } from "@workspace/db";
import { platformCountriesTable, platformRegionsTable } from "@workspace/db";

// ── Country definitions ───────────────────────────────────────────────────────
const COUNTRIES = [
  { code: "hu", nameLocal: "Magyarország", nameHu: "Magyarország", nameEn: "Hungary",        flagEmoji: "🇭🇺", script: "latin",    platform: "szakmester",  urlPath: "/",   isActive: true,  sortOrder: 1 },
  { code: "at", nameLocal: "Österreich",   nameHu: "Ausztria",     nameEn: "Austria",         flagEmoji: "🇦🇹", script: "latin",    platform: "fachmeister", urlPath: "/at", isActive: false, sortOrder: 2 },
  { code: "de", nameLocal: "Deutschland",  nameHu: "Németország",  nameEn: "Germany",         flagEmoji: "🇩🇪", script: "latin",    platform: "fachmeister", urlPath: "/de", isActive: false, sortOrder: 3 },
  { code: "hr", nameLocal: "Hrvatska",     nameHu: "Horvátország", nameEn: "Croatia",         flagEmoji: "🇭🇷", script: "latin",    platform: "mojmajstor",  urlPath: "/hr", isActive: false, sortOrder: 4 },
  { code: "rs", nameLocal: "Srbija",       nameHu: "Szerbia",      nameEn: "Serbia",          flagEmoji: "🇷🇸", script: "both",     platform: "mojmajstor",  urlPath: "/rs", isActive: false, sortOrder: 5 },
  { code: "si", nameLocal: "Slovenija",    nameHu: "Szlovénia",    nameEn: "Slovenia",        flagEmoji: "🇸🇮", script: "latin",    platform: "mojmajstor",  urlPath: "/si", isActive: false, sortOrder: 6 },
  { code: "ba", nameLocal: "Bosna i Hercegovina", nameHu: "Bosznia-Hercegovina", nameEn: "Bosnia and Herzegovina", flagEmoji: "🇧🇦", script: "latin", platform: "mojmajstor", urlPath: "/ba", isActive: false, sortOrder: 7 },
  { code: "me", nameLocal: "Crna Gora",   nameHu: "Montenegró",   nameEn: "Montenegro",      flagEmoji: "🇲🇪", script: "latin",    platform: "mojmajstor",  urlPath: "/me", isActive: false, sortOrder: 8 },
  { code: "mk", nameLocal: "Македонија",  nameHu: "Macedónia",    nameEn: "North Macedonia", flagEmoji: "🇲🇰", script: "cyrillic", platform: "mojmajstor",  urlPath: "/mk", isActive: false, sortOrder: 9 },
  { code: "nl", nameLocal: "Nederland",   nameHu: "Hollandia",    nameEn: "Netherlands",     flagEmoji: "🇳🇱", script: "latin",    platform: "werkbijons",  urlPath: "/",   isActive: false, sortOrder: 10 },
];

// ── Region definitions ────────────────────────────────────────────────────────
type Region = { countryCode: string; code: string; nameLocal: string; nameHu?: string; nameEn?: string; nameDe?: string; regionType: string; sortOrder: number };

const REGIONS: Region[] = [

  // ── Austria (Bundesländer) ──────────────────────────────────────────────────
  { countryCode:"at", code:"at-w",  nameLocal:"Wien",               nameHu:"Bécs",              nameEn:"Vienna",            nameDe:"Wien",               regionType:"bundesland", sortOrder:1  },
  { countryCode:"at", code:"at-noe",nameLocal:"Niederösterreich",   nameHu:"Alsó-Ausztria",     nameEn:"Lower Austria",     nameDe:"Niederösterreich",   regionType:"bundesland", sortOrder:2  },
  { countryCode:"at", code:"at-ooe",nameLocal:"Oberösterreich",     nameHu:"Felső-Ausztria",    nameEn:"Upper Austria",     nameDe:"Oberösterreich",     regionType:"bundesland", sortOrder:3  },
  { countryCode:"at", code:"at-st", nameLocal:"Steiermark",         nameHu:"Stájerország",      nameEn:"Styria",            nameDe:"Steiermark",         regionType:"bundesland", sortOrder:4  },
  { countryCode:"at", code:"at-t",  nameLocal:"Tirol",              nameHu:"Tirol",             nameEn:"Tyrol",             nameDe:"Tirol",              regionType:"bundesland", sortOrder:5  },
  { countryCode:"at", code:"at-s",  nameLocal:"Salzburg",           nameHu:"Salzburg",          nameEn:"Salzburg",          nameDe:"Salzburg",           regionType:"bundesland", sortOrder:6  },
  { countryCode:"at", code:"at-k",  nameLocal:"Kärnten",            nameHu:"Karintia",          nameEn:"Carinthia",         nameDe:"Kärnten",            regionType:"bundesland", sortOrder:7  },
  { countryCode:"at", code:"at-v",  nameLocal:"Vorarlberg",         nameHu:"Vorarlberg",        nameEn:"Vorarlberg",        nameDe:"Vorarlberg",         regionType:"bundesland", sortOrder:8  },
  { countryCode:"at", code:"at-b",  nameLocal:"Burgenland",         nameHu:"Burgenland",        nameEn:"Burgenland",        nameDe:"Burgenland",         regionType:"bundesland", sortOrder:9  },

  // ── Germany (Bundesländer) ──────────────────────────────────────────────────
  { countryCode:"de", code:"de-by", nameLocal:"Bayern",                     nameHu:"Bajorország",           nameEn:"Bavaria",                   nameDe:"Bayern",                   regionType:"bundesland", sortOrder:1  },
  { countryCode:"de", code:"de-bw", nameLocal:"Baden-Württemberg",          nameHu:"Baden-Württemberg",     nameEn:"Baden-Württemberg",         nameDe:"Baden-Württemberg",        regionType:"bundesland", sortOrder:2  },
  { countryCode:"de", code:"de-nw", nameLocal:"Nordrhein-Westfalen",        nameHu:"Észak-Rajna-Vesztfália",nameEn:"North Rhine-Westphalia",    nameDe:"Nordrhein-Westfalen",      regionType:"bundesland", sortOrder:3  },
  { countryCode:"de", code:"de-he", nameLocal:"Hessen",                     nameHu:"Hessen",                nameEn:"Hesse",                     nameDe:"Hessen",                   regionType:"bundesland", sortOrder:4  },
  { countryCode:"de", code:"de-ni", nameLocal:"Niedersachsen",              nameHu:"Alsó-Szászország",      nameEn:"Lower Saxony",              nameDe:"Niedersachsen",            regionType:"bundesland", sortOrder:5  },
  { countryCode:"de", code:"de-rp", nameLocal:"Rheinland-Pfalz",            nameHu:"Rajna-vidék-Pfalz",     nameEn:"Rhineland-Palatinate",      nameDe:"Rheinland-Pfalz",          regionType:"bundesland", sortOrder:6  },
  { countryCode:"de", code:"de-sn", nameLocal:"Sachsen",                    nameHu:"Szászország",           nameEn:"Saxony",                    nameDe:"Sachsen",                  regionType:"bundesland", sortOrder:7  },
  { countryCode:"de", code:"de-be", nameLocal:"Berlin",                     nameHu:"Berlin",                nameEn:"Berlin",                    nameDe:"Berlin",                   regionType:"bundesland", sortOrder:8  },
  { countryCode:"de", code:"de-th", nameLocal:"Thüringen",                  nameHu:"Türingia",              nameEn:"Thuringia",                 nameDe:"Thüringen",                regionType:"bundesland", sortOrder:9  },
  { countryCode:"de", code:"de-bb", nameLocal:"Brandenburg",                nameHu:"Brandenburg",           nameEn:"Brandenburg",               nameDe:"Brandenburg",              regionType:"bundesland", sortOrder:10 },
  { countryCode:"de", code:"de-st", nameLocal:"Sachsen-Anhalt",             nameHu:"Szász-Anhalt",          nameEn:"Saxony-Anhalt",             nameDe:"Sachsen-Anhalt",           regionType:"bundesland", sortOrder:11 },
  { countryCode:"de", code:"de-mv", nameLocal:"Mecklenburg-Vorpommern",     nameHu:"Mecklenburg-Elő-Pomeránia", nameEn:"Mecklenburg-Vorpommern", nameDe:"Mecklenburg-Vorpommern",  regionType:"bundesland", sortOrder:12 },
  { countryCode:"de", code:"de-hh", nameLocal:"Hamburg",                    nameHu:"Hamburg",               nameEn:"Hamburg",                   nameDe:"Hamburg",                  regionType:"bundesland", sortOrder:13 },
  { countryCode:"de", code:"de-sh", nameLocal:"Schleswig-Holstein",         nameHu:"Schleswig-Holstein",    nameEn:"Schleswig-Holstein",        nameDe:"Schleswig-Holstein",       regionType:"bundesland", sortOrder:14 },
  { countryCode:"de", code:"de-sl", nameLocal:"Saarland",                   nameHu:"Saar-vidék",            nameEn:"Saarland",                  nameDe:"Saarland",                 regionType:"bundesland", sortOrder:15 },
  { countryCode:"de", code:"de-hb", nameLocal:"Bremen",                     nameHu:"Bréma",                 nameEn:"Bremen",                    nameDe:"Bremen",                   regionType:"bundesland", sortOrder:16 },

  // ── Croatia (Županije) ──────────────────────────────────────────────────────
  { countryCode:"hr", code:"hr-01", nameLocal:"Zagrebačka županija",          nameHu:"Zágráb megye",       nameEn:"Zagreb County",               regionType:"county", sortOrder:1  },
  { countryCode:"hr", code:"hr-02", nameLocal:"Krapinsko-zagorska županija",  nameHu:"Krapina-Zagorje",    nameEn:"Krapina-Zagorje County",      regionType:"county", sortOrder:2  },
  { countryCode:"hr", code:"hr-03", nameLocal:"Sisačko-moslavačka županija",  nameHu:"Sziszak-Moszlavina", nameEn:"Sisak-Moslavina County",      regionType:"county", sortOrder:3  },
  { countryCode:"hr", code:"hr-04", nameLocal:"Karlovačka županija",          nameHu:"Károlyváros megye",  nameEn:"Karlovac County",             regionType:"county", sortOrder:4  },
  { countryCode:"hr", code:"hr-05", nameLocal:"Varaždinska županija",         nameHu:"Varasd megye",       nameEn:"Varaždin County",             regionType:"county", sortOrder:5  },
  { countryCode:"hr", code:"hr-06", nameLocal:"Koprivničko-križevačka župan.",nameHu:"Kapronca-Körös",     nameEn:"Koprivnica-Križevci County",  regionType:"county", sortOrder:6  },
  { countryCode:"hr", code:"hr-07", nameLocal:"Bjelovarsko-bilogorska župan.",nameHu:"Belovár-Bilogora",   nameEn:"Bjelovar-Bilogora County",    regionType:"county", sortOrder:7  },
  { countryCode:"hr", code:"hr-08", nameLocal:"Primorsko-goranska županija",  nameHu:"Tengermelléki-hegyvidék", nameEn:"Primorje-Gorski Kotar",  regionType:"county", sortOrder:8  },
  { countryCode:"hr", code:"hr-09", nameLocal:"Ličko-senjska županija",       nameHu:"Lika-Zengg",         nameEn:"Lika-Senj County",            regionType:"county", sortOrder:9  },
  { countryCode:"hr", code:"hr-10", nameLocal:"Virovitičko-podravska župan.", nameHu:"Virovitica-Drávamente", nameEn:"Virovitica-Podravina County", regionType:"county", sortOrder:10 },
  { countryCode:"hr", code:"hr-11", nameLocal:"Požeško-slavonska županija",   nameHu:"Pozsega-Szlavónia",  nameEn:"Požega-Slavonia County",      regionType:"county", sortOrder:11 },
  { countryCode:"hr", code:"hr-12", nameLocal:"Brodsko-posavska županija",    nameHu:"Bród-Száva-mente",   nameEn:"Brod-Posavina County",        regionType:"county", sortOrder:12 },
  { countryCode:"hr", code:"hr-13", nameLocal:"Zadarska županija",            nameHu:"Zára megye",         nameEn:"Zadar County",                regionType:"county", sortOrder:13 },
  { countryCode:"hr", code:"hr-14", nameLocal:"Osječko-baranjska županija",   nameHu:"Eszék-Baranya",      nameEn:"Osijek-Baranja County",       regionType:"county", sortOrder:14 },
  { countryCode:"hr", code:"hr-15", nameLocal:"Šibensko-kninska županija",    nameHu:"Šibenik-Knin",       nameEn:"Šibenik-Knin County",         regionType:"county", sortOrder:15 },
  { countryCode:"hr", code:"hr-16", nameLocal:"Vukovarsko-srijemska župan.",  nameHu:"Vukovár-Szerém",     nameEn:"Vukovar-Syrmia County",       regionType:"county", sortOrder:16 },
  { countryCode:"hr", code:"hr-17", nameLocal:"Splitsko-dalmatinska župan.",  nameHu:"Split-Dalmácia",     nameEn:"Split-Dalmatia County",       regionType:"county", sortOrder:17 },
  { countryCode:"hr", code:"hr-18", nameLocal:"Istarska županija",            nameHu:"Isztria megye",      nameEn:"Istria County",               regionType:"county", sortOrder:18 },
  { countryCode:"hr", code:"hr-19", nameLocal:"Dubrovačko-neretvanska župan.",nameHu:"Dubrovnik-Neretva",  nameEn:"Dubrovnik-Neretva County",    regionType:"county", sortOrder:19 },
  { countryCode:"hr", code:"hr-20", nameLocal:"Međimurska županija",          nameHu:"Muraköz megye",      nameEn:"Međimurje County",            regionType:"county", sortOrder:20 },
  { countryCode:"hr", code:"hr-21", nameLocal:"Grad Zagreb",                  nameHu:"Zágráb főváros",     nameEn:"City of Zagreb",              regionType:"county", sortOrder:21 },

  // ── Serbia (Okruzi / Districts) ─────────────────────────────────────────────
  { countryCode:"rs", code:"rs-bg", nameLocal:"Beogradski okrug",           nameHu:"Belgrád",          nameEn:"Belgrade",                    regionType:"okrug", sortOrder:1  },
  { countryCode:"rs", code:"rs-vo", nameLocal:"Autonomna pokrajina Vojvodina", nameHu:"Vajdaság",      nameEn:"Vojvodina",                   regionType:"okrug", sortOrder:2  },
  { countryCode:"rs", code:"rs-ma", nameLocal:"Mačvanski okrug",             nameHu:"Macsvai körzet",  nameEn:"Mačva District",              regionType:"okrug", sortOrder:3  },
  { countryCode:"rs", code:"rs-ko", nameLocal:"Kolubarski okrug",            nameHu:"Kolubara körzet", nameEn:"Kolubara District",           regionType:"okrug", sortOrder:4  },
  { countryCode:"rs", code:"rs-po", nameLocal:"Podunavski okrug",            nameHu:"Podunavlje",      nameEn:"Podunavlje District",         regionType:"okrug", sortOrder:5  },
  { countryCode:"rs", code:"rs-br", nameLocal:"Braničevski okrug",           nameHu:"Braničevo",       nameEn:"Braničevo District",          regionType:"okrug", sortOrder:6  },
  { countryCode:"rs", code:"rs-su", nameLocal:"Šumadijski okrug",            nameHu:"Šumadija",        nameEn:"Šumadija District",           regionType:"okrug", sortOrder:7  },
  { countryCode:"rs", code:"rs-po2",nameLocal:"Pomoravski okrug",            nameHu:"Pomoravlje",      nameEn:"Pomoravlje District",         regionType:"okrug", sortOrder:8  },
  { countryCode:"rs", code:"rs-bo", nameLocal:"Borski okrug",                nameHu:"Bor körzet",      nameEn:"Bor District",                regionType:"okrug", sortOrder:9  },
  { countryCode:"rs", code:"rs-za", nameLocal:"Zaječarski okrug",            nameHu:"Zaječar",         nameEn:"Zaječar District",            regionType:"okrug", sortOrder:10 },
  { countryCode:"rs", code:"rs-zl", nameLocal:"Zlatiborski okrug",           nameHu:"Zlatibor",        nameEn:"Zlatibor District",           regionType:"okrug", sortOrder:11 },
  { countryCode:"rs", code:"rs-mo", nameLocal:"Moravički okrug",             nameHu:"Moravica",        nameEn:"Moravica District",           regionType:"okrug", sortOrder:12 },
  { countryCode:"rs", code:"rs-ra", nameLocal:"Raški okrug",                 nameHu:"Raška",           nameEn:"Raška District",              regionType:"okrug", sortOrder:13 },
  { countryCode:"rs", code:"rs-ra2",nameLocal:"Rasinski okrug",              nameHu:"Rasina",          nameEn:"Rasina District",             regionType:"okrug", sortOrder:14 },
  { countryCode:"rs", code:"rs-ni", nameLocal:"Nišavski okrug",              nameHu:"Nišava",          nameEn:"Nišava District",             regionType:"okrug", sortOrder:15 },
  { countryCode:"rs", code:"rs-to", nameLocal:"Toplički okrug",              nameHu:"Toplica",         nameEn:"Toplica District",            regionType:"okrug", sortOrder:16 },
  { countryCode:"rs", code:"rs-pi", nameLocal:"Pirotski okrug",              nameHu:"Pirot",           nameEn:"Pirot District",              regionType:"okrug", sortOrder:17 },
  { countryCode:"rs", code:"rs-ja", nameLocal:"Jablanički okrug",            nameHu:"Jablanica",       nameEn:"Jablanica District",          regionType:"okrug", sortOrder:18 },
  { countryCode:"rs", code:"rs-pc", nameLocal:"Pčinjski okrug",              nameHu:"Pčinja",          nameEn:"Pčinja District",             regionType:"okrug", sortOrder:19 },

  // ── Slovenia (Statistične regije) ───────────────────────────────────────────
  { countryCode:"si", code:"si-pm", nameLocal:"Pomurska",              nameHu:"Muramente",          nameEn:"Mura",             regionType:"county", sortOrder:1  },
  { countryCode:"si", code:"si-pd", nameLocal:"Podravska",             nameHu:"Drávamente",         nameEn:"Drava",            regionType:"county", sortOrder:2  },
  { countryCode:"si", code:"si-ko", nameLocal:"Koroška",               nameHu:"Karintia",           nameEn:"Carinthia",        regionType:"county", sortOrder:3  },
  { countryCode:"si", code:"si-sa", nameLocal:"Savinjska",             nameHu:"Szavinja",           nameEn:"Savinja",          regionType:"county", sortOrder:4  },
  { countryCode:"si", code:"si-za", nameLocal:"Zasavska",              nameHu:"Zasavje",            nameEn:"Zasavje",          regionType:"county", sortOrder:5  },
  { countryCode:"si", code:"si-ps", nameLocal:"Posavska",              nameHu:"Szávamente",         nameEn:"Sava",             regionType:"county", sortOrder:6  },
  { countryCode:"si", code:"si-jv", nameLocal:"Jugovzhodna Slovenija", nameHu:"Délkelet-Szlovénia", nameEn:"Southeast Slovenia",regionType:"county", sortOrder:7  },
  { countryCode:"si", code:"si-pn", nameLocal:"Primorsko-notranjska",  nameHu:"Tengermelléki-belső",nameEn:"Littoral-Inner Carniola",regionType:"county", sortOrder:8 },
  { countryCode:"si", code:"si-os", nameLocal:"Osrednjeslovenska",     nameHu:"Közép-Szlovénia",   nameEn:"Central Slovenia", regionType:"county", sortOrder:9  },
  { countryCode:"si", code:"si-go", nameLocal:"Gorenjska",             nameHu:"Felső-Krajna",       nameEn:"Upper Carniola",   regionType:"county", sortOrder:10 },
  { countryCode:"si", code:"si-gr", nameLocal:"Goriška",               nameHu:"Goriška",            nameEn:"Gorizia",          regionType:"county", sortOrder:11 },
  { countryCode:"si", code:"si-ob", nameLocal:"Obalno-kraška",         nameHu:"Tengerpart-Karszt",  nameEn:"Coastal-Karst",    regionType:"county", sortOrder:12 },

  // ── Bosnia & Herzegovina (Kantoni + entitások) ──────────────────────────────
  { countryCode:"ba", code:"ba-01", nameLocal:"Unsko-sanski kanton",        nameHu:"Una-Szana kanton",       nameEn:"Una-Sana Canton",         regionType:"canton", sortOrder:1  },
  { countryCode:"ba", code:"ba-02", nameLocal:"Posavski kanton",            nameHu:"Szávamelléki kanton",    nameEn:"Posavina Canton",         regionType:"canton", sortOrder:2  },
  { countryCode:"ba", code:"ba-03", nameLocal:"Tuzlanski kanton",           nameHu:"Tuzlai kanton",          nameEn:"Tuzla Canton",            regionType:"canton", sortOrder:3  },
  { countryCode:"ba", code:"ba-04", nameLocal:"Zeničko-dobojski kanton",    nameHu:"Zenica-Doboj kanton",    nameEn:"Zenica-Doboj Canton",     regionType:"canton", sortOrder:4  },
  { countryCode:"ba", code:"ba-05", nameLocal:"Bosansko-podrinjski kanton", nameHu:"Boszna-Drina kanton",    nameEn:"Bosnian-Podrinje Canton", regionType:"canton", sortOrder:5  },
  { countryCode:"ba", code:"ba-06", nameLocal:"Srednjobosanski kanton",     nameHu:"Közép-Bosznia kanton",   nameEn:"Central Bosnia Canton",   regionType:"canton", sortOrder:6  },
  { countryCode:"ba", code:"ba-07", nameLocal:"Hercegovačko-neretvanski k.",nameHu:"Hercegovina-Neretva",    nameEn:"Herzegovina-Neretva Canton", regionType:"canton", sortOrder:7 },
  { countryCode:"ba", code:"ba-08", nameLocal:"Zapadnohercegovački kanton", nameHu:"Nyugat-Hercegovina",     nameEn:"West Herzegovina Canton", regionType:"canton", sortOrder:8  },
  { countryCode:"ba", code:"ba-09", nameLocal:"Kanton Sarajevo",            nameHu:"Szarajevói kanton",      nameEn:"Sarajevo Canton",         regionType:"canton", sortOrder:9  },
  { countryCode:"ba", code:"ba-10", nameLocal:"Kanton 10 (Livno)",          nameHu:"10-es kanton (Livno)",   nameEn:"Canton 10 (Livno)",       regionType:"canton", sortOrder:10 },
  { countryCode:"ba", code:"ba-rs", nameLocal:"Republika Srpska",           nameHu:"Szerb Köztársaság",      nameEn:"Republika Srpska",        regionType:"entity", sortOrder:11 },
  { countryCode:"ba", code:"ba-bd", nameLocal:"Brčko distrikt",             nameHu:"Brčko körzet",           nameEn:"Brčko District",          regionType:"entity", sortOrder:12 },

  // ── Montenegro (Opštine / Municipalities) ───────────────────────────────────
  { countryCode:"me", code:"me-pg", nameLocal:"Podgorica",    nameHu:"Podgorica",   nameEn:"Podgorica",    regionType:"municipality", sortOrder:1  },
  { countryCode:"me", code:"me-ba", nameLocal:"Bar",          nameHu:"Bar",         nameEn:"Bar",          regionType:"municipality", sortOrder:2  },
  { countryCode:"me", code:"me-bd", nameLocal:"Budva",        nameHu:"Budva",       nameEn:"Budva",        regionType:"municipality", sortOrder:3  },
  { countryCode:"me", code:"me-hn", nameLocal:"Herceg Novi",  nameHu:"Herceg Novi", nameEn:"Herceg Novi",  regionType:"municipality", sortOrder:4  },
  { countryCode:"me", code:"me-ko", nameLocal:"Kotor",        nameHu:"Kotor",       nameEn:"Kotor",        regionType:"municipality", sortOrder:5  },
  { countryCode:"me", code:"me-tv", nameLocal:"Tivat",        nameHu:"Tivat",       nameEn:"Tivat",        regionType:"municipality", sortOrder:6  },
  { countryCode:"me", code:"me-ni", nameLocal:"Nikšić",       nameHu:"Nikšić",      nameEn:"Nikšić",       regionType:"municipality", sortOrder:7  },
  { countryCode:"me", code:"me-bp", nameLocal:"Bijelo Polje", nameHu:"Bijelo Polje",nameEn:"Bijelo Polje", regionType:"municipality", sortOrder:8  },
  { countryCode:"me", code:"me-be", nameLocal:"Berane",       nameHu:"Berane",      nameEn:"Berane",       regionType:"municipality", sortOrder:9  },
  { countryCode:"me", code:"me-ce", nameLocal:"Cetinje",      nameHu:"Cetinje",     nameEn:"Cetinje",      regionType:"municipality", sortOrder:10 },
  { countryCode:"me", code:"me-pl", nameLocal:"Pljevlja",     nameHu:"Pljevlja",    nameEn:"Pljevlja",     regionType:"municipality", sortOrder:11 },
  { countryCode:"me", code:"me-ul", nameLocal:"Ulcinj",       nameHu:"Ulcinj",      nameEn:"Ulcinj",       regionType:"municipality", sortOrder:12 },
  { countryCode:"me", code:"me-ro", nameLocal:"Rožaje",       nameHu:"Rožaje",      nameEn:"Rožaje",       regionType:"municipality", sortOrder:13 },
  { countryCode:"me", code:"me-ko2",nameLocal:"Kolašin",      nameHu:"Kolašin",     nameEn:"Kolašin",      regionType:"municipality", sortOrder:14 },
  { countryCode:"me", code:"me-za", nameLocal:"Žabljak",      nameHu:"Žabljak",     nameEn:"Žabljak",      regionType:"municipality", sortOrder:15 },
  { countryCode:"me", code:"me-mo", nameLocal:"Mojkovac",     nameHu:"Mojkovac",    nameEn:"Mojkovac",     regionType:"municipality", sortOrder:16 },
  { countryCode:"me", code:"me-pv", nameLocal:"Plav",         nameHu:"Plav",        nameEn:"Plav",         regionType:"municipality", sortOrder:17 },
  { countryCode:"me", code:"me-an", nameLocal:"Andrijevica",  nameHu:"Andrijevica", nameEn:"Andrijevica",  regionType:"municipality", sortOrder:18 },
  { countryCode:"me", code:"me-pe", nameLocal:"Petnjica",     nameHu:"Petnjica",    nameEn:"Petnjica",     regionType:"municipality", sortOrder:19 },
  { countryCode:"me", code:"me-da", nameLocal:"Danilovgrad",  nameHu:"Danilovgrad", nameEn:"Danilovgrad",  regionType:"municipality", sortOrder:20 },
  { countryCode:"me", code:"me-sa", nameLocal:"Šavnik",       nameHu:"Šavnik",      nameEn:"Šavnik",       regionType:"municipality", sortOrder:21 },
  { countryCode:"me", code:"me-pu", nameLocal:"Plužine",      nameHu:"Plužine",     nameEn:"Plužine",      regionType:"municipality", sortOrder:22 },
  { countryCode:"me", code:"me-gu", nameLocal:"Gusinje",      nameHu:"Gusinje",     nameEn:"Gusinje",      regionType:"municipality", sortOrder:23 },
  { countryCode:"me", code:"me-tu", nameLocal:"Tuzi",         nameHu:"Tuzi",        nameEn:"Tuzi",         regionType:"municipality", sortOrder:24 },
  { countryCode:"me", code:"me-ze", nameLocal:"Zeta",         nameHu:"Zeta",        nameEn:"Zeta",         regionType:"municipality", sortOrder:25 },

  // ── Netherlands (Provincies) ────────────────────────────────────────────────
  { countryCode:"nl", code:"nl-gr", nameLocal:"Groningen",     nameHu:"Groningen",     nameEn:"Groningen",     regionType:"province", sortOrder:1  },
  { countryCode:"nl", code:"nl-fr", nameLocal:"Friesland",     nameHu:"Friesland",     nameEn:"Friesland",     regionType:"province", sortOrder:2  },
  { countryCode:"nl", code:"nl-dr", nameLocal:"Drenthe",       nameHu:"Drenthe",       nameEn:"Drenthe",       regionType:"province", sortOrder:3  },
  { countryCode:"nl", code:"nl-ov", nameLocal:"Overijssel",    nameHu:"Overijssel",    nameEn:"Overijssel",    regionType:"province", sortOrder:4  },
  { countryCode:"nl", code:"nl-fl", nameLocal:"Flevoland",     nameHu:"Flevoland",     nameEn:"Flevoland",     regionType:"province", sortOrder:5  },
  { countryCode:"nl", code:"nl-ge", nameLocal:"Gelderland",    nameHu:"Gelderland",    nameEn:"Gelderland",    regionType:"province", sortOrder:6  },
  { countryCode:"nl", code:"nl-ut", nameLocal:"Utrecht",       nameHu:"Utrecht",       nameEn:"Utrecht",       regionType:"province", sortOrder:7  },
  { countryCode:"nl", code:"nl-nh", nameLocal:"Noord-Holland", nameHu:"Észak-Holland", nameEn:"North Holland", regionType:"province", sortOrder:8  },
  { countryCode:"nl", code:"nl-zh", nameLocal:"Zuid-Holland",  nameHu:"Dél-Holland",   nameEn:"South Holland", regionType:"province", sortOrder:9  },
  { countryCode:"nl", code:"nl-ze", nameLocal:"Zeeland",       nameHu:"Zeeland",       nameEn:"Zeeland",       regionType:"province", sortOrder:10 },
  { countryCode:"nl", code:"nl-nb", nameLocal:"Noord-Brabant", nameHu:"Észak-Brabant", nameEn:"North Brabant", regionType:"province", sortOrder:11 },
  { countryCode:"nl", code:"nl-li", nameLocal:"Limburg",       nameHu:"Limburg",       nameEn:"Limburg",       regionType:"province", sortOrder:12 },

  // ── North Macedonia (Statistički regioni) ────────────────────────────────────
  { countryCode:"mk", code:"mk-sk", nameLocal:"Скопски регион",       nameHu:"Szkopjei régió",         nameEn:"Skopje Region",          regionType:"county", sortOrder:1 },
  { countryCode:"mk", code:"mk-pe", nameLocal:"Пелагониски регион",   nameHu:"Pelagoniai régió",       nameEn:"Pelagonia Region",       regionType:"county", sortOrder:2 },
  { countryCode:"mk", code:"mk-va", nameLocal:"Вардарски регион",     nameHu:"Vardar régió",           nameEn:"Vardar Region",          regionType:"county", sortOrder:3 },
  { countryCode:"mk", code:"mk-se", nameLocal:"Североисточен регион", nameHu:"Északkelet régió",       nameEn:"Northeast Region",       regionType:"county", sortOrder:4 },
  { countryCode:"mk", code:"mk-so", nameLocal:"Источен регион",       nameHu:"Keleti régió",           nameEn:"East Region",            regionType:"county", sortOrder:5 },
  { countryCode:"mk", code:"mk-jz", nameLocal:"Југозападен регион",   nameHu:"Délnyugati régió",       nameEn:"Southwest Region",       regionType:"county", sortOrder:6 },
  { countryCode:"mk", code:"mk-ji", nameLocal:"Југоисточен регион",   nameHu:"Délkeleti régió",        nameEn:"Southeast Region",       regionType:"county", sortOrder:7 },
  { countryCode:"mk", code:"mk-po", nameLocal:"Полошки регион",       nameHu:"Pollog régió",           nameEn:"Polog Region",           regionType:"county", sortOrder:8 },
];

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("🌍 Platform régiók seedelése...\n");

  // 1. Countries — upsert by code
  console.log("📋 Országok...");
  for (const c of COUNTRIES) {
    await db.insert(platformCountriesTable)
      .values(c)
      .onConflictDoUpdate({ target: platformCountriesTable.code, set: {
        nameLocal: c.nameLocal, nameHu: c.nameHu, nameEn: c.nameEn,
        flagEmoji: c.flagEmoji, script: c.script, platform: c.platform,
        urlPath: c.urlPath, sortOrder: c.sortOrder,
      }});
    console.log(`  ✅ ${c.flagEmoji} ${c.nameLocal} (${c.code})`);
  }

  // 2. Regions — upsert by code
  console.log("\n📍 Régiók/megyék...");
  const byCountry: Record<string, number> = {};
  for (const r of REGIONS) {
    await db.insert(platformRegionsTable)
      .values(r)
      .onConflictDoUpdate({ target: platformRegionsTable.code, set: {
        nameLocal: r.nameLocal, nameHu: r.nameHu, nameEn: r.nameEn,
        nameDe: r.nameDe, regionType: r.regionType, sortOrder: r.sortOrder,
      }});
    byCountry[r.countryCode] = (byCountry[r.countryCode] ?? 0) + 1;
  }
  for (const [cc, n] of Object.entries(byCountry)) {
    console.log(`  ✅ ${cc.toUpperCase()}: ${n} régió`);
  }

  console.log(`\n✅ Kész! ${COUNTRIES.length} ország, ${REGIONS.length} régió/megye betöltve.`);
  process.exit(0);
}

main().catch(e => { console.error("❌ Hiba:", e); process.exit(1); });
