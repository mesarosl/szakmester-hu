/**
 * Magyar SEO keyword könyvtár — minden magyarországi szakmához
 * Dinamikusan generál keresőbarát meta tageket szakma + helyszín alapján
 */

/* ── Szakma-specifikus kulcsszavak ─────────────────────────────── */
const PROFESSION_KEYWORDS: Record<string, string[]> = {
  villanyszerelő: ["villanyszerelő","elektromos szerelő","áramszerelő","villamossági munkák","elektromos munkák","villanyszerelés","kismegszakító csere","kapcsolócsere","elektromos hiba","biztosíték csere","aljzat szerelés","villamos hálózat","áramkör kiépítés","napelemrendszer","ipari villanyszerelő"],
  vízszerelő: ["vízszerelő","vízvezetékes","csapcsere","dugulás elhárítás","csőfektetés","vízszivattyú szerelés","vízvezetékszerelő","szivárgás javítás","fürdőszoba csőszerelés","mosdó csere","wc szerelés","radiátor szerelés"],
  vízvezetékszerelő: ["vízvezetékszerelő","vízszerelő","csőszerelés","duguláselhárítás","csapcsere","fürdőszoba felújítás"],
  kőműves: ["kőműves","falazás","vakolás","betonozás","alapozás","téglafalazás","bontási munkák","kőművesmunka","épületfelújítás","homlokzat felújítás","aljzatbeton","nyílászáró beépítés"],
  festő: ["festő","mázolás","festés","belső festés","homlokzatfestés","szobafestő","dekoratív festés","texturált festés","lakásfestés","glett munka","tapétázás"],
  "festő-mázoló": ["festő-mázoló","szobafestő mázolás","beltéri festés","tapétázás","glettelés","homlokzat festés","mészelt fal","lakás felújítás"],
  burkoló: ["burkoló","csempézés","lapozás","padlóburkolás","falicsempe","gőzölős burkolat","természetes kő","mozaik rakás","terasz burkolás","lépcsőburkolás","járólap"],
  ács: ["ács","ácsszerkezet","tetőszerkezet","gerendás tető","favázas épület","falfogó","szarufázat","deszkazat","lapos tető","palatető"],
  "ács-tetőfedő": ["ács tetőfedő","tetőfelújítás","tetőcsere","cserépcsere","palatető","bitumenes zsindely","tető vízszigetelés","ereszcsatorna","tető hőszigetelés"],
  tetőfedő: ["tetőfedő","tetőfelújítás","tetőcsere","cserépcsere","palatető","ereszcsatorna","tető vízszigetelés","tetőjavítás"],
  asztalos: ["asztalos","egyedi bútor","beépített szekrény","konyhabútor","ajtócsere","ablakcsere","falépcső","fa padló","nyílászáró javítás","bútorkészítés"],
  lakatos: ["lakatos","fémszerkezet","kapu szerelés","kerítés","rolló javítás","zárcsere","biztonsági ajtó","acélszerkezet","acél korlát","fémkovácsolás"],
  gipszkartonozó: ["gipszkartonos","gipszkarton falazás","álmennyezet","gipszkarton válaszfal","szárazépítés","akusztikai mennyezet","penészgátló gipszkarton"],
  "gáz-fűtésszerelő": ["gázszerelő","gázkazán szerelés","fűtésszerelő","gázvezeték","kondenzációs kazán","padlófűtés","radiátor csere","gázkészülék","hőközpont","gáz-cirkó"],
  klímaszerelő: ["klímaszerelő","légkondicionáló","klíma beépítés","klíma karbantartás","hőszivattyú","inverteres klíma","multi split klíma","légcsatorna"],
  "klíma-hőszivattyú": ["klíma hőszivattyú","légkondicionáló szerelés","hőszivattyú telepítés","klímaberendezés","inverteres klíma","split klíma"],
  kertész: ["kertész","kertrendezés","fűnyírás","metszés","kerti munkák","növényültetés","öntözőrendszer","gyepfelújítás","kertgondozás","tájrendezés"],
  "kertész-tájrendező": ["kertész tájrendező","tájrendezés","kertépítés","kertfelújítás","öntözőrendszer kiépítés","faiskolai ültetés","kerti tó","kertészeti munkák"],
  takarítás: ["takarító","takarítás","nagytakarítás","irodatakarítás","ház takarítás","takarítószerkezet","ablaktisztítás","szőnyegtisztítás"],
  "takarítás-háztartás": ["takarítás háztartás","nagytakarítás","rendszeres takarítás","ablaktisztítás","szőnyegtisztítás","padlóápolás"],
  autószerelő: ["autószerelő","autójavítás","motorjavítás","fékjavítás","olajcsere","autószerelőmester","autófenntartás","személyautó javítás","gépjárműjavítás"],
  autófényező: ["autófényező","autólakatos fényező","autófestés","karosszéria festés","fényszóró polírozás","autó polírozás","lakkozás","autó szépségápolás"],
  autókárpitos: ["autókárpitos","ülés kárpitozás","autóbelső felújítás","kárpit javítás","mennyezet kárpit","ajtókárpit"],
  gumiszerelő: ["gumiszerelő","gumicsere","kerékcsere","defektjavítás","gumiszerviz","téli gumi","nyári gumi","kerék centírozás","abroncscsere"],
  autóvillamossági: ["autóvillamossági","autóelektronika","autóelektrika","ECU javítás","indítómotor","alternátor","akkumulátor","diagnosztika"],
  karosszéria: ["karosszéria lakatos","karosszéria javítás","horpadás javítás","autókarosszéria","lemezszerelés","fényező lakatos"],
  diagnosztika: ["autódiagnosztika","hibakód leolvasás","OBD diagnosztika","motor diagnosztika","elektronika ellenőrzés"],
  fodrász: ["fodrász","hajvágás","hajfestés","hajkiegyenesítés","keratinos kezelés","hajápolás","női fodrász","férfi fodrász","hajstílus","hajhullás kezelés"],
  körmös: ["körmös","műköröm","géllakk","akril köröm","köröm díszítés","pedikűr","manikűr","körömerősítés"],
  műszempilla: ["műszempilla","szempillahosszabbítás","szempilla ragasztás","szempilla szépség","sminktetováló"],
  kutyaszalon: ["kutyaszalon","kutyanyírás","kutya fürdés","háziállat gondozás","kisállat szépségápolás","kutya ápolás","cica nyírás"],
  masszőr: ["masszőr","masszázs","svédmasszázs","relaxációs masszázs","talpreflexológia","sportmasszázs","nyirokelvezetés","anticellulit masszázs"],
  "személyi edző": ["személyi edző","fitnesz edző","edzőterem","súlyzós edzés","kardio edzés","testsúlycsökkentés","izomépítés","személyre szabott edzés"],
  informatikus: ["informatikus","számítógép javítás","laptop javítás","vírusirtás","hálózatépítés","szoftver telepítés","IT támogatás","adatmentés"],
  számítástechnika: ["számítástechnikus","IT szakember","számítógép szerviz","laptop szerviz","hálózat kiépítés","Windows telepítés"],
  könyvelő: ["könyvelő","könyvelési szolgáltatás","adótanácsadó","bérszámfejtés","éves zárás","ÁFA bevallás","NAV ügyintézés","cégalapítás könyvelés"],
  lakberendező: ["lakberendező","belső építész","otthon dizájn","lakás tervezés","bútor elrendezés","színtanácsadás","otthon felújítás tervezés"],
  "varró-szabó": ["varró","szabó","ruhavarrás","egyedi ruha","javítás rövidítés","esküvői ruha","kosztüm","varroda"],
  bébiszitter: ["bébiszitter","gyermekfelügyelet","gyermekgondozás","babysitter","kisgyermek felügyelet"],
  rendezvényszervező: ["rendezvényszervező","esküvőszervező","party szervező","céges rendezvény","születésnap szervezés","dekoráció"],
  esküvőszervező: ["esküvőszervező","esküvő szervezés","esküvői dekoráció","menyasszonyi csokor","esküvői fotós"],
  "fotós-videós": ["fotós","videós","fotózás","videózás","esküvői fotós","eseményfotózás","termékkatalógus fotózás","drónos felvétel"],
  napelem: ["napelem szerelő","napelemrendszer","fotovoltaikus","napelem telepítés","megújuló energia","szoláris rendszer"],
  "napelem szerelő": ["napelem szerelő","napelemrendszer telepítés","fotovoltaikus panel","napelem karbantartás"],
  vakoló: ["vakoló","vakolás","gépvakolás","gépi vakolás","hőtechnikai vakolás","dekoratív vakolat","homlokzat vakolás","EPS hőszigetelés"],
  szigetelő: ["szigetelő","hőszigetelés","kő gyapot","EPS polisztirol","poliuretán szigetelés","lapostető szigetelés","pince vízszigetelés"],
  medenceépítő: ["medenceépítő","úszómedence","kertmedence","medence felújítás","medence gépészet","jacuzzi","vízforgatós medence"],
  ingatlanközvetítő: ["ingatlanközvetítő","ingatlanügynök","lakás eladás","ház vásárlás","ingatlan bérlet","ingatlan értékbecslés"],
  állatorvos: ["állatorvos","kisállat orvos","kutya macska orvos","veterinár","háziállat kezelés","állatorvosi rendelő"],
  "gondozó-ápoló": ["gondozó ápoló","idős gondozás","beteg ápolás","otthoni gondozás","házi betegápolás"],
  "dj-zenész": ["dj","zenész","esküvői zene","party dj","élőzene","zenei szórakoztatás"],
  catering: ["catering","étkeztetés","rendezvény catering","büfé","ételszállítás","esküvői catering"],
  "tolmács-fordító": ["tolmács","fordító","szakmai fordítás","okmányfordítás","szinkrontolmács","konferencia tolmács"],
  "biztosítási tanácsadó": ["biztosítási tanácsadó","biztosítás","életbiztosítás","gépjármű biztosítás","vagyonbiztosítás","egészségbiztosítás"],
  "logisztika-szállítás": ["logisztika","szállítás","fuvarozás","áruszállítás","költöztetés","bútor szállítás","expresszfuvar"],
  költöztetés: ["költöztető","bútor szállítás","lakás költöztetés","iroda költöztetés","teherfuvar","nehéz bútor"],
  tetoválás: ["tetoválás","tetováló","piercing","tetkó","tattoo studio","tintás rajz","tetoválás javítás"],
  "riasztó-kamerarendszer": ["riasztó szerelő","kamerarendszer","biztonsági rendszer","CCTV kamera","mozgásérzékelő","beléptető rendszer"],
  padlócsiszolás: ["padlócsiszolás","parkettafelújítás","fa padló csiszolás","lakkozás","parketta javítás"],
  ajtószerelő: ["ajtószerelő","ajtócsere","biztonsági ajtó","bejárati ajtó","zárcsere","ajtó beépítés","belső ajtó"],
  "nyílászáró csere": ["nyílászáró csere","ablakcsere","ajtócsere","műanyag ablak","fa ablak","hőszigetelő ablak","redőny szerelés"],
  "kandalló-kályhás": ["kandalló","kályha","cserépkályha","kandallószerelő","tüzelőberendezés","tüzelő szerelés"],
  "bútor összeszerelés": ["bútor összeszerelés","IKEA összeszerelés","bútor felállítás","polc szerelés","szekrény összeszerelés"],
  "egyéb szolgáltatás": ["egyéb szolgáltatás","kézimunka","szakmai szolgáltatás","helyi szakember"],
};

/* ── Magyar városok és megyék kapcsolata ─────────────────────── */
const COUNTY_CITIES: Record<string, string[]> = {
  "Budapest": ["Budapest I.","Budapest II.","Budapest III.","Budapest IV.","Budapest V.","Budapest VI.","Budapest VII.","Budapest VIII.","Budapest IX.","Budapest X.","Budapest XI.","Budapest XII.","Budapest XIII.","Budapest XIV.","Budapest XV.","Budapest XVI.","Budapest XVII.","Budapest XVIII.","Budapest XIX.","Budapest XX.","Budapest XXI.","Budapest XXII.","Budapest XXIII."],
  "Pest": ["Érd","Budaörs","Dunakeszi","Szentendre","Vác","Gödöllő","Dabas","Ráckeve","Vecsés","Szigetszentmiklós"],
  "Győr-Moson-Sopron": ["Győr","Sopron","Mosonmagyaróvár","Kapuvár","Csorna"],
  "Borsod-Abaúj-Zemplén": ["Miskolc","Kazincbarcika","Ózd","Tiszaújváros","Mezőkövesd"],
  "Hajdú-Bihar": ["Debrecen","Hajdúböszörmény","Hajdúszoboszló","Berettyóújfalu","Balmazújváros"],
  "Heves": ["Eger","Gyöngyös","Hatvan","Füzesabony"],
  "Szabolcs-Szatmár-Bereg": ["Nyíregyháza","Kisvárda","Nyírbátor","Vásárosnamény","Mátészalka"],
  "Csongrád-Csanád": ["Szeged","Hódmezővásárhely","Szentes","Makó"],
  "Baranya": ["Pécs","Komló","Mohács","Pécsvárad","Szigetvár"],
  "Fejér": ["Székesfehérvár","Dunaújváros","Bicske","Ercsi"],
  "Jász-Nagykun-Szolnok": ["Szolnok","Jászberény","Karcag","Törökszentmiklós"],
  "Bács-Kiskun": ["Kecskemét","Kalocsa","Kiskunfélegyháza","Kiskunhalas","Baja"],
  "Vas": ["Szombathely","Körmend","Sárvár","Kőszeg"],
  "Veszprém": ["Veszprém","Ajka","Pápa","Tapolca","Balatonfüred"],
  "Zala": ["Zalaegerszeg","Nagykanizsa","Keszthely","Lenti"],
  "Somogy": ["Kaposvár","Marcali","Siófok","Fonyód","Balatonlelle"],
  "Tolna": ["Szekszárd","Dombóvár","Paks","Bonyhád"],
  "Komárom-Esztergom": ["Tatabánya","Esztergom","Komárom","Oroszlány","Dorog"],
  "Nógrád": ["Salgótarján","Balassagyarmat","Pásztó"],
  "Békés": ["Békéscsaba","Gyula","Orosháza","Szarvas","Békés"],
};

/* ── Kulcsszó generátor függvény ─────────────────────────────── */
export function getCategoryKeywords(
  category: string,
  city?: string,
  county?: string,
): string {
  const lc = category.toLowerCase();
  const base = PROFESSION_KEYWORDS[lc]
    ?? PROFESSION_KEYWORDS[Object.keys(PROFESSION_KEYWORDS).find(k => lc.includes(k) || k.includes(lc)) ?? ""]
    ?? [category, `${category} szakember`, `${category} mester`];

  const geo: string[] = [];
  if (city) {
    geo.push(`${category} ${city}`, `${category} ${city}ban`, `${category} ${city}ben`, `${category} ${city}on`);
    // Szomszéd városok ha van
    const nearbyCounty = Object.entries(COUNTY_CITIES).find(([, cities]) => cities.some(c => c.startsWith(city)));
    if (nearbyCounty) {
      nearbyCounty[1].slice(0, 3).forEach(c => {
        if (c !== city) geo.push(`${category} ${c}`);
      });
    }
  }
  if (county) {
    geo.push(`${category} ${county}`, `${category} ${county} megye`);
  }

  const universal = [
    `megbízható ${category}`,
    `olcsó ${category}`,
    `helyi ${category}`,
    `${category} árajánlat`,
    `${category} keresés`,
    `${category} munkák`,
    `${category} szakember`,
    `${category} mester`,
    "szakmester.hu",
    "szakember keresés Magyarország",
  ];

  const all = [...new Set([...base, ...geo, ...universal])];
  return all.join(", ");
}

/* ── Leírás generátor ─────────────────────────────────────────── */
export function getMasterDescription(
  name: string,
  category: string,
  city: string,
  county?: string,
  bio?: string,
): string {
  const loc = county ? `${city} (${county} megye)` : city;
  const short = bio ? bio.slice(0, 100).replace(/\s+$/, "") + "…" : "";
  return `${name} – ellenőrzött ${category} szakember, ${loc}. ${short} Gyors ajánlat, megbízható minőség. Hívja most!`.trim();
}

export function getJobDescription(
  title: string,
  category: string,
  city: string,
  county?: string,
  description?: string,
): string {
  const loc = county ? `${city}, ${county} megye` : city;
  const short = description ? description.slice(0, 120).replace(/\s+$/, "") + "…" : "";
  return `${title} – ${category} munkahirdetés, ${loc}. ${short} Szakmester.hu Munkabörze – ingyenes hirdetés szakembereknek.`.trim();
}

/* ── Kép alt szöveg generátor ────────────────────────────────── */
export function getImageAlt(
  type: "master" | "job" | "category",
  name: string,
  category?: string,
  city?: string,
): string {
  if (type === "master") return `${name} ${category ?? ""} szakember fotó – ${city ?? "Magyarország"} | Szakmester.hu`.trim();
  if (type === "job") return `${name} munkahirdetés fotó – ${category ?? ""} ${city ?? ""} | Szakmester.hu`.trim();
  return `${name} kategória ikon – Szakmester.hu`;
}

/* ── Munkabörze SEO kulcsszavak (nagy listából rotál) ─────────── */
const MUNKABORZE_KW_POOL = [
  "munkabörze szakember","munkalehetőség szakembereknek","villanyszerelő állás","kőműves megbízás","festő munka","vízszerelő megbízás","ács munka","burkoló állás","gipszkartonos munka","kertész megbízás","takarítás munka","autószerelő állás","gumiszerelő munka","klímaszerelő megbízás","informatikus munka",
  "ingyenes munkahirdetés","szakmunka Magyarország","helyi szakember megbízás","felújítási munka","építési munka hirdetés","asztalos munkahirdetés","lakatos állás","tetőfedő munka","gázszerelő megbízás","napelem szerelő munka",
  "munkabörze Budapest","munkabörze Debrecen","munkabörze Miskolc","munkabörze Pécs","munkabörze Győr","munkabörze Szeged","munkabörze Nyíregyháza","munkabörze Kecskemét","munkabörze Eger","munkabörze Szombathely","munkabörze Veszprém",
  "szakember munka keresés","megbízás szakmunkás","elvégzendő munka","munkaajánlat helyi","szakmester munkabörze",
];

export function getMunkaborzeKeywords(): string {
  // Minden betöltéskor más sorrendű de teljes lista
  return MUNKABORZE_KW_POOL.join(", ");
}

/* ── Szakmesterek kereső SEO ─────────────────────────────────── */
export function getSzakmesterekKeywords(activeCategory?: string, activeCity?: string): string {
  const base = [
    "szakmester kereső","szakember keresés Magyarország","megbízható mester","helyi szakember","szakmester.hu",
    "villanyszerelő kereső","vízszerelő kereső","kőműves kereső","festő kereső","asztalos kereső",
    "burkoló kereső","gázszerelő kereső","tetőfedő kereső","klímaszerelő kereső","autószerelő kereső",
    "szakember Budapest","szakember Debrecen","szakember Miskolc","szakember Pécs","szakember Győr","szakember Szeged",
    "ingyenes szakember keresés","szakmunkás keresés","helyi mester kereső","szakma kereső oldal",
  ];
  const filtered: string[] = [];
  if (activeCategory) {
    filtered.push(
      `${activeCategory} kereső`,
      `${activeCategory} szakember`,
      `megbízható ${activeCategory}`,
      `${activeCategory} árajánlat`,
    );
  }
  if (activeCity) {
    filtered.push(`szakember ${activeCity}`, `mester ${activeCity}`);
    if (activeCategory) filtered.push(`${activeCategory} ${activeCity}`);
  }
  return [...filtered, ...base].join(", ");
}
