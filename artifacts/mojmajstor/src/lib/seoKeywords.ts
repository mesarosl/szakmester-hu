/**
 * Szakmester.hu — Mélyfúrású SEO + Google Ads kulcsszó könyvtár
 * Minden szakmához 20-25 hosszú-farok kulcsszó, amit emberek ténylegesen keresnek.
 * Forrás: Google Ads Keyword Planner HU + saját piackutatás
 */

/* ── Szakma-specifikus kulcsszavak (slug → kulcsszó tömb) ──────── */
export const PROFESSION_KEYWORDS: Record<string, string[]> = {

  /* ═══════════════════════════════════════════════════════════════
     HÁZ & LAKÁS
  ═══════════════════════════════════════════════════════════════ */

  villanyszerelo: [
    "villanyszerelő", "elektromos szerelő", "áramszerelő",
    "villanyszerelés árajánlat", "villamos hiba elhárítás", "biztosíték leesett",
    "kismegszakító csere", "áramszünet oka keresés", "elektromos kábelezés",
    "aljzat csere villany", "kapcsolócsere villany", "villany bekötés",
    "fázis hiányzik", "rövidzárlat javítás", "elektromos mérőóra csere",
    "elektromos főtábla csere", "ipari villanyszerelő", "napelemrendszer bekötés",
    "EV töltő telepítés", "okos otthon bekötés", "LED világítás csere",
    "villanyszerelő hétvégén", "azonnali villanyszerelő", "sürgős villanyszerelő",
    "villanyszerelő garanciával",
  ],

  vizvezetekszerelo: [
    "vízvezetékszerelő", "vízszerelő", "csőtörés javítás",
    "duguláselhárítás", "wc dugulás elhárítás", "lefolyó dugulás",
    "csap csere víz", "mosdó csap cseréje", "bojler csere",
    "bojler javítás", "víznyomás gyenge", "csőrepedés javítás",
    "vízszivárgás keresés rejtett", "nedves fal oka víz", "vízóra csere",
    "zuhanykabinból szivárog", "wc öblítő javítás", "radiátor csere",
    "padlófűtés javítás", "mosdóváltás kád csere", "furáscsaptelépes csap",
    "vízvezetékszerelő azonnali", "vízszerelő hétvégén", "sürgős vízszerelő",
    "vízszerelő árajánlat",
  ],

  gazszerelo: [
    "gázszerelő", "gázkazán javítás", "cirkó javítás",
    "gázkazán csere", "gázvezeték fektetés", "gázmérő csere",
    "fűtésszerelő", "padlófűtés kiépítés", "padlófűtés javítás",
    "radiátor csere gáz", "kondenzációs kazán csere", "hőközpont szerelés",
    "termosztát csere gáz", "éves gázkazán karbantartás", "gázkészülék javítás",
    "gázszivárgás gyanú", "gázvezeték szagoltatás", "gáztűzhely csere",
    "gázórától bekötés", "gázkazán nem gyújt", "fűtés nem melegít",
    "gázszerelő sürgős", "gázszerelő hétvégén", "gázszerelő engedéllyel",
    "gázszerelő árajánlat",
  ],

  komuves: [
    "kőműves", "falazás tégla", "téglafal építés",
    "válaszfal bontás", "válaszfal építés", "beton alap öntés",
    "vasbeton oszlop", "nyílászáró beépítés falba", "homlokzat felújítás",
    "kőmű munkák ár", "aljzatbeton öntés", "épületfelújítás kőmű",
    "bontási munkák", "elbontom a falat kőmű", "régi ház felújítás",
    "garázs alapozás", "kerítés alap betonozás", "tégla pillér",
    "kőműves munkák árajánlat", "megbízható kőműves", "kőmű csapat",
    "kőműves Budapesten", "kőműves vidéken", "kőmű hétvégén",
    "gyors kőmű munka",
  ],

  vakolo: [
    "vakoló", "vakolás ár", "gépvakolás",
    "gépi vakolás belső", "homlokzat vakolás", "hőtechnikai vakolat",
    "dekoratív vakolat felvitel", "EPS hőszigetelés rendszer", "dryvit rendszer",
    "homlokzat szigetelés vakolat", "vékonyvakolat felhordás", "belső vakolás",
    "gipszvakolat felhordás", "vakolat javítás repedés", "nedves fal vakolás",
    "vakolás után festés előkészítés", "stukkó vakolat", "dekoratív homlokzat",
    "vakoló csapat ár", "vakolás hétvégén is", "vakolás árajánlat",
    "gépvakolás árajánlat", "vakoló mester", "homlokzati vakolat csere",
    "repedezett vakolat javítás",
  ],

  gipszkartonos: [
    "gipszkartonozó", "gipszkarton válaszfal", "gipszkarton álmennyezet",
    "szárazépítés", "gipszkarton szerelés ár", "akusztikus mennyezet",
    "gipszkarton fürdőszoba vízálló", "penészálló gipszkarton", "gk profil vágás",
    "gipszkarton kazetta mennyezet", "kazettás álmennyezet", "gipszkarton lámpa mélyedés",
    "körív kialakítás gipszkarton", "rejtett szekrény gipszkarton", "gipszkarton árajánlat",
    "gipszkarton hőszigetelés", "gipszkarton el kell festeni", "gipszkarton javítás",
    "repedés gipszkartonon", "gipszkarton leválik", "gipszkarton tűzálló",
    "hang szigetelés gipszkarton", "gipszkarton csapat", "gipszkarton szerelő mester",
    "gipszkarton ár négyzetméter",
  ],

  festo: [
    "szobafestő mázolás", "lakásfestés", "belső festés",
    "homlokzatfestés", "glettelés", "glett simítás",
    "diszperziós festés", "fehér beltéri festés", "dekoratív festés",
    "strukturált festék felhordás", "festékszórás", "tapétára festés",
    "ajtó ablak festés", "bútor festés lackozás", "fa festése beltéren",
    "festő előkészítés csiszolás", "festés előtt tapasz", "lakás festési ár",
    "szobafestő árajánlat", "festő hétvégén", "lakásfelújítás festő",
    "gyors lakásfestő", "festő Budapest", "bérelt lakás festése",
    "teljes lakás festés ár",
  ],

  tapetazo: [
    "tapétázó", "tapéta ragasztás", "tapéta eltávolítás",
    "régi tapéta leáztatás", "öntapadó tapéta", "vlies tapéta",
    "poszter tapéta felfüggesztés", "tapéta simítás légzárványok",
    "tapéta vágás", "tapétacsík illesztés mintás", "vinyl tapéta",
    "papír tapéta", "faros tapéta", "tapéta festéssel kombinálva",
    "tapétázó árajánlat", "tapéta segítség felragasztás", "tapétázás egy nap",
    "tapétázó Budapest", "tapéta javítás sarokszakadás", "tapéta nedvességtől",
    "tapéta penész alatta", "tapétázó mester díja", "tapétázó hétvégén",
    "tapétázás ára négyzetméter", "tapéta falon csere",
  ],

  burkolo: [
    "burkoló", "csempézés", "lapburkolás",
    "falicsempe lerakás", "padlóburkolás", "járólap lerakás",
    "természetes kő burkolás", "mozaik csempe", "terasz burkolás",
    "lépcsőburkolás", "zuhanytálca csere", "zuhanyzó csempézése",
    "fürdőszoba csempézés", "konyha csempézés", "csempe váltás",
    "régi csempe letörés", "csempe ragasztó fugázás", "epoxifuga",
    "burkoló ár négyzetméter", "burkoló Budapest", "burkoló árajánlat",
    "burkoló hétvégén is", "gőzölt burkolat", "padlócsempe",
    "burkoló mester olcsón",
  ],

  padlos: [
    "padlós parkettás", "parketta lerakás", "laminált padló lerakás",
    "parketta csiszolás lakkozás", "fa padló felújítás", "padló csiszolás",
    "régi parketta javítás", "parkettacsere", "vinyltábla padló",
    "SPC padló lerakás", "herringbone parketta", "tölgy parketta",
    "padló csiszolás után olaj", "padló égési nyom eltávolítás",
    "padló nyikorgás javítás", "leváló parketta szeg", "padló ragasztás",
    "uszodaipari PVC padló", "gyerekvédelmi padló", "parketta árajánlat",
    "parkettás ár négyzetméter", "padlófelújítás Budapest", "padlós mester",
    "parkettás olcsón", "padló csere komplett",
  ],

  acs: [
    "ács tetőfedő", "tetőszerkezet készítés", "szarufás tető",
    "gerendás tető", "favázas épület", "ács munka ár",
    "tetőtér beépítés", "tető megerősítés", "deszkazás",
    "szarufa csere", "ács gerendakeret", "favázas garázs",
    "fabház ács munkák", "terasz teteje fa", "pergola ács",
    "tetőszerkezet felújítás", "fedélszerkezet javítás", "tornác tető",
    "ács árajánlat", "tetőtér ács", "lapostető faszerkezet",
    "ács mester Budapest", "ács hétvégén is", "ács csapat",
    "favázas tető statika",
  ],

  tetofedo: [
    "tetőfedő", "tetőfelújítás", "tető csere",
    "cseréptető rakás", "palatető javítás", "bitumenes zsindely",
    "EPDM lapostető", "bádogos ereszcsatorna csere", "ereszcsatorna eltömődés",
    "tető vízszigetelés", "tető szivárog beázik", "tetőcserép eltört",
    "gerinc léccsere", "hócsúszásgátló felszerelés", "tetőablak beépítés",
    "VELUX tetőablak csere", "tető homlokzat bádogozás", "lemezfedő munkák",
    "lapostető felújítás", "tető hőszigetelés", "tetőfedő ár négyzetméter",
    "tetőfedő árajánlat", "tetőfedő Budapest", "gyors tetőfedő",
    "tető javítás sürgős",
  ],

  szigetelo: [
    "hőszigetelő", "hőszigetelés homlokzat", "EPS polisztirol szigetelés",
    "kőzetgyapot szigetelés", "poliuretán hab szigetelés", "lapostető szigetelés",
    "pince vízszigetelés", "padlástér hőszigetelés", "tető alulszigetelés",
    "hőhíd kiküszöbölés", "dryvit rendszer homlokzat", "külső szigetelés ár",
    "belső fal hőszigetelés", "falfűtés szigetelés", "nyílászáró körüli szigetelés",
    "szigetelés árajánlat", "páralecsapódás megszüntetés", "penész oka szigetelés",
    "szigetelő csapat", "hőszigetelés energiatakarékos", "szigetelő ár négyzetméter",
    "hőveszteség csökkentés", "faldúcolás szigetelés", "szigetelő mester",
    "hőszigetelés visszatérítés",
  ],

  asztalos: [
    "asztalos", "egyedi bútor készítés", "beépített szekrény rendelés",
    "konyhabútor méretre", "beépített gardrób", "egyedi polc",
    "ajtócsere belső ajtó", "bejárati fa ajtó", "ajtókeret javítás",
    "tömörfa lépcső", "fa padló asztalos", "fa ablak javítás",
    "ablak tömítés csere", "bútor javítás asztalos", "fiók javítás",
    "zsanér pántcsere", "bútor összerakás", "IKEA bútort összeszed",
    "egyedi fa asztal rendelés", "nappali szekrény méretre", "asztalos ár",
    "asztalos árajánlat", "asztalos Budapest", "megbízható asztalos",
    "asztalos hétvégén is",
  ],

  lakatos: [
    "lakatos", "fémszerkezet gyártás", "kapu szerelés",
    "kerítés készítés", "kerítés javítás", "rolló javítás",
    "zárcsere lakatos", "ajtónyitás lakatos", "biztonsági ajtó csere",
    "acél korlát hegesztés", "lépcső korlát lakatos", "kapu motor szerelés",
    "toló kapu szerelés", "lakatos acél szerkezet", "lemezalakítás",
    "vaskapu egyedi gyártás", "kapuzár csere", "dísz rács ablak",
    "köszörülés élesítés", "fémkovács munkák", "lakatos árajánlat",
    "lakatos Budapest", "lakatos hétvégén", "sürgős zárcsere",
    "ajtó kinyitás zárász",
  ],

  riaszto: [
    "riasztó telepítő", "riasztó rendszer kiépítés", "kamerarendszer telepítés",
    "CCTV kamera szerelés", "IP kamera beállítás", "mozgásérzékelő",
    "beléptető rendszer", "ajtónyitás kódos", "riasztó karbantartás",
    "riasztó nem működik", "riasztó élesítés hibás", "GSM riasztó",
    "otthoni biztonsági rendszer", "okos riasztó telepítés",
    "hő érzékelő füstérzékelő", "riasztó ár csomag", "riasztó bővítés",
    "riasztó hatóság engedélyezés", "riasztó szerviz", "riasztó árajánlat",
    "kamera beltéri kültéri", "kamera felvétel tárolás", "riasztó mester",
    "riasztó telepítő Budapest", "biztonságtechnika ár",
  ],

  klima: [
    "klímaszerelő", "klíma telepítés", "klíma beüzemelés",
    "klíma karbantartás", "klíma tisztítás szag", "klíma csepeg befelé",
    "klíma hűt rosszul", "inverteres klíma", "multi split klíma",
    "hőszivattyú telepítés", "levegő-víz hőszivattyú", "légkondicionáló csere",
    "klíma freon töltés", "klíma töltés ára", "klíma beltéri egység",
    "klíma kültéri egység csere", "légcsatorna tisztítás", "klíma zaj",
    "klímaszerelő ár", "klíma Budapest", "klímaszerelő árajánlat",
    "klíma szerviz", "gyors klímaszerelő", "klíma engedéllyel",
    "hőszivattyú árajánlat",
  ],

  napelem: [
    "napelem telepítő", "napelemrendszer", "fotovoltaikus panel",
    "napelem ár csomag", "napelem kW ár", "napelem visszatérítés állami",
    "napelem SZÉP kártya", "napelem hitel", "napelem karbantartás",
    "napelem teljesítmény csökkent", "inverter csere napelem", "napelem akkumulátor",
    "energiatároló rendszer", "háztartási napelem", "ipari napelem",
    "napelem tető tartószerkezet", "napelem bekötés villanyszerelő",
    "napelem szerviz", "napelem megtérülés", "napelem ár 2024",
    "napelem árajánlat", "napelem Budapest", "napelem vidéken",
    "megbízható napelem telepítő", "napelem csomag ár",
  ],

  medence: [
    "medenceépítő", "kertmedence építés", "úszómedence",
    "beásott medence készítés", "medence felújítás", "medencegépészet",
    "jacuzzi beépítés", "medence vízforgatós", "medence szűrő csere",
    "medence szivattyú javítás", "medence fólia csere", "medence csempe",
    "medence vegyszer adagolás", "medencetisztítás", "medence burkolás",
    "fitness medence", "gyerekmedence", "SPA jacuzzi medence",
    "medence fedő szerkezet", "medence építési engedély", "medence árajánlat",
    "medence Budapest kert", "medence téli leállás", "úszómedence méretre",
    "medence ár komplett",
  ],

  kutfuras: [
    "kútfúrás", "ártézi kút fúrás", "sekély kút",
    "kerti kút víz", "kút engedélyezés", "kút mélység",
    "vízóra csere", "vízóra bekötés engedéllyel", "kutacska mélyítés",
    "kút szivattyú csere", "kút szivattyú elromlott", "kút vizsgálat",
    "kút víz ivóvíz elemzés", "kút víz szennyezés", "kút védelme",
    "kút feletti akna", "búvárszivattyú csere", "nyomástartály csere",
    "kút fúrás ár méter", "kút fúrás engedély", "kút fúrás Budapest",
    "kút fúrás vidéken", "kútfúró mester", "megbízható kútfúrás",
    "kút árajánlat",
  ],

  beepitebutor: [
    "beépített bútor", "egyedi szekrény rendelés", "beépített gardrób méretre",
    "konyhabútor egyedi méretre", "beépített könyvespolc", "tetőtéri bútor",
    "lépcsőalji tároló beépített", "padlástér szekrény", "beépített ágykeret",
    "egyedi nappali faliszekrény", "fehér beépített szekrény", "tolóajtós szekrény",
    "beépített ruhásszekrény ár", "egyedi bútor Budapest", "bútorkészítő mester",
    "méretre gyártott bútor", "egyedi konyha tervezés", "beépített bútor ár",
    "beépített bútor árajánlat", "beépített bútoros asztalos",
    "gyerekszoba egyedi bútor", "irodabútor egyedi", "bútor látványterv",
    "beépített bútor tölgyfa", "beépített bútor mdf",
  ],

  garazskapu: [
    "garázskapu csere", "garázskapu motor szerelés", "szekcionált garázskapu",
    "billenő garázskapu", "garázskapu automata", "garázskapu távirányító",
    "garázskapu nyit nem", "garázskapu javítás", "kapu motor csere",
    "kapu rúgó csere", "kerítés kapu egyedi", "tolókapu motor",
    "kapunyitó szerviz", "kapu vezérlő csere", "kapu zár csere",
    "garázskapu ár csomag", "garázskapu árajánlat", "garázskapu Budapest",
    "kerítés kapu hegesztés", "kapu pillér kőmű", "kapu tábla rozsdamentes",
    "kapu biztonsági zárvédelemmel", "garázskapu szerviz", "kapu megrendelés",
    "kapu méret egyedi",
  ],

  ablakcsere: [
    "ablakcsere", "műanyag ablak csere", "fa ablak csere",
    "nyílászáró csere", "hőszigetelő ablak", "háromrétegű üveg ablak",
    "ablak párásodik belülről", "ablak vízre vár tömítés", "ablak tömítő csere",
    "tok cserés ablak", "tok nélküli ablak csere", "redőny szerelés",
    "redőny javítás", "redőny szíjcsere", "szúnyogháló ablakra",
    "ablak riasztó kontakt", "ablak biztonsági drót", "ablak fogantyú csere",
    "párkány aluminiumablak", "ablak ár négyzetméter", "ablakcsere árajánlat",
    "ablakcsere Budapest", "energiahatékony ablak", "ablak beépítés",
    "nyílászáró felújítás",
  ],

  lomtalanitasa: [
    "lomtalanítás", "bútor elvitel", "pince kiürítés",
    "padlás kiürítés", "garázs ürítés", "felesleges tárgy elvitel",
    "kukásautó hulladék", "nagy tárgy elvitel", "bontási törmelék elvitel",
    "nehéz bútor elvitel", "elhunyt lakás kiürítés", "albérlet ürítés",
    "ingatlankiürítés", "lomtalanítás ár", "lomtalanítás Budapest",
    "lomtalanítás vidéken", "lomtalanítás szállítással", "zöldhulladék elvitel",
    "szervi hulladék elvitel", "elektronikai hulladék elvitel",
    "olcsó lomtalanítás", "lomtalanítás árajánlat", "gyors lomtalanítás",
    "lomtalanítás házhoz jön", "lomtalanítás komplett",
  ],

  fakivagas: [
    "fakivágás", "fa döntés", "fa kivágás kertből",
    "fa metszés", "ág csonkolás", "tuskó maró",
    "tuskó eltávolítás", "veszélyes fa kivágás", "fa kitermelés",
    "fa aprítás", "szomszéd fa kivágás", "engedély nélkül kivágott fa",
    "favágó mester", "arborista fakivágás", "darus fakivágás",
    "fa csonkolás magasban", "gyökér marás", "tuskómaró gép bérlet",
    "fakivágás ár", "fakivágás árajánlat", "fakivágás Budapest",
    "fakivágás vidéken", "fa fűrészelés", "fakivágó mester",
    "veszélyes fa azonnali",
  ],

  tuzifa: [
    "tűzifa szállítás", "tűzifa rendelés", "házhozszállított tűzifa",
    "akác tűzifa", "tölgy tűzifa", "vegyes tűzifa",
    "száraz hasított tűzifa", "tűzifa ár köbméter", "tűzifa m3 ár",
    "bükk tűzifa", "gyertyán tűzifa", "pellet szállítás",
    "brikkett rendelés", "fatüzelés anyag", "téli tűzifa rendelés",
    "tűzifa Budapest", "tűzifa vidéken", "olcsó tűzifa",
    "tűzifa árajánlat", "tűzifa félszáraz", "tűzifa készlet",
    "tűzifa tonnára", "tűzifa kiszállítás", "tűzifa fajtái",
    "tűzifa megrendelés online",
  ],

  takaritas: [
    "takarítás", "nagytakarítás", "takarítószolgálat",
    "irodatakarítás", "lakástakarítás hetente", "takarítónő keresés",
    "takarítónő bízható", "ablaktisztítás külső", "szőnyegtisztítás",
    "kárpittisztítás kanapé", "folteltávolítás szőnyeg", "vízkőmentesítés",
    "takarítás után festés előtt", "portó takarítás", "lépcsőház takarítás",
    "mélynyomású mosás", "mosóporos takarítás", "takarítás rendszeresen",
    "takarítás ár óra", "takarítás Budapest", "takarítás árajánlat",
    "megbízható takarítónő", "takarítócég", "allergiamentes takarítás",
    "takarítás heti 1x",
  ],

  kertesz: [
    "kertész", "kertrendezés", "kerti munkák",
    "fűnyírás rendszeres", "sövény metszés", "fa bokor metszés",
    "kertépítés tervezés", "öntözőrendszer kiépítés", "automata öntöző",
    "gyepfelújítás vetés", "gyep felvetés", "gyeprács lerakás",
    "kerti tó kialakítás", "kert kövezés", "terasz kialakítás kert",
    "kertgondozás hetente", "kert tavaszi előkészítés", "kert őszi csomag",
    "növény ültetés tanácsadás", "kertész ár", "kertész árajánlat",
    "kertész Budapest", "kertész bérlet havi", "megbízható kertész",
    "kert rendbetétel",
  ],

  belsepitesz: [
    "belsőépítész", "lakberendező", "lakás tervezés",
    "belső tér tervezés", "lakás látványterv", "3D lakástervezés",
    "konyha tervezés", "fürdőszoba tervezés", "szín tanácsadás lakás",
    "lakás stílus tervezés", "otthon felújítás tervező", "bútor elrendezés",
    "új lakás berendezés", "kis lakás okos megoldások", "tér optimalizálás",
    "lakberendező ár", "lakberendező árajánlat", "lakberendező Budapest",
    "online lakberendező", "belsőépítész díja", "lakástervező mester",
    "felújítás előtt tervező", "lakásstílus konzultáció", "ingatlan értéknövelés",
    "lakás dekoráció tervező",
  ],

  vizzigeteles: [
    "vízszigetelés", "nedves fal vízszigetelés", "pince vízszigetelés",
    "tető vízszigetelés", "lapostető vízszigetelés", "terasz vízszigetelés",
    "erkély vízszigetelés", "fürdőszoba vízszigetelés", "csempe alá vízszigetelés",
    "páralecsapódás vízszigetelés", "penész oka nedvesség", "talplemez vízszigetelés",
    "injektálás nedves fal", "kapilláris vízszigetelés", "bitumenes vízszigetelés",
    "folyékony vízszigetelés", "kristályosodó vízszigetelés", "vízszigetelés ár",
    "vízszigetelés árajánlat", "vízszigetelés Budapest", "nedves fal javítás",
    "vizes pince megoldás", "vízszigetelő mester", "vízszigetelés garanciával",
    "pince szárazítás",
  ],

  /* ═══════════════════════════════════════════════════════════════
     AUTÓ & JÁRMŰ
  ═══════════════════════════════════════════════════════════════ */

  autoszerelo: [
    "autószerelő", "autójavítás", "motorjavítás",
    "fékjavítás", "olajcsere szerviz", "autószerelő olcsón",
    "autószerelő garanciával", "kuplung csere", "tengelycsukló csere",
    "fogasléc csere", "vezérszíj csere", "hűtő javítás tömítés",
    "hengerfej javítás", "turbó javítás", "EGR szelep tisztítás",
    "DPF filter regenerálás", "lambda szonda csere", "kipufogó csere",
    "autó nem indul meghibásodás", "autó megakad felmegy gőz",
    "autószerelő hétvégén", "autószerelő árajánlat", "autószerelő Budapest",
    "megbízható autószerelő", "autószerelő mobil házhozjön",
  ],

  autofenyezo: [
    "autófényező", "autófestés", "autólakatos fényező",
    "karosszéria festés", "fényszóró polírozás", "autó polírozás",
    "viaszolás", "nanokerámia bevonat", "lakk javítás karcolás",
    "lökhárító javítás festés", "horpadás javítás smart repair",
    "PDR horpadás javítás festék nélkül", "autó scratch eltávolítás",
    "tükör festése", "autó szín egyeztetés", "oldalléccsere festés",
    "autókarosszéria munkák ár", "autófestés ár", "autófényező Budapest",
    "autófényező árajánlat", "gyors autófényező", "autó kozmetika polír",
    "ajtó festés karcolás", "autófestés garancia", "autó festésvédő fólia",
  ],

  autokarpitos: [
    "autókárpitos", "ülés kárpitozás", "autóbelső felújítás",
    "kárpit javítás ülés", "bőr ülés csere", "ülés huzat csere",
    "mennyezet kárpit lelóg", "ajtókárpit javítás", "autóbelső tisztítás",
    "autóbelső bőr ápolás", "kulcstartó kárpit zsebes", "autóülés fűtés beépítés",
    "ülés fogantyú javítás", "csomagtér kárpit csere", "autó szőnyeg csere",
    "autókárpitos ár", "autókárpitos Budapest", "autókárpitos árajánlat",
    "kárpitos megbízható", "veterán autó kárpit", "motorbőr ülés",
    "autóbelső egyedi", "bőrszékletörés javítás", "kárpitos gyors",
    "autóbelső rendbehozás",
  ],

  gumis: [
    "gumiszerelő", "gumicsere", "kerékcsere",
    "defektjavítás", "téli gumi csere", "nyári gumi csere",
    "gumi centírozás", "futófelület jelzés", "keréknyomás beállítás",
    "gumipótlás", "tömlő javítás", "gumi javítás csavar",
    "futófelület kopás", "gumiszerelő hétvégén", "kerékcsere előjegyzés",
    "gumiszerelő ár", "gumiszerelő Budapest", "gumiszerelő árajánlat",
    "nyomásmérés ingyenes", "gumi tároló szerviz", "keréktárolás",
    "abroncs csere ár", "TPMS szenzor csere", "gumi egyensúlyozás",
    "defekt azonnali",
  ],

  keziauto: [
    "kézi autómosó", "kézmosás autó", "kézi autópolírozás",
    "autó kézi mosás ár", "beltér takarítás autó", "autószőnyeg mosás",
    "autóüveg tisztítás belül", "autó kézi viasz",
    "kézi autómosó Budapest", "kézi autómosó közelben",
    "kézi autómosó árak", "prémium autóápolás kézi",
    "részletes autómosás", "autó detailing", "paint correction",
    "autó kerámia bevonat kézi", "kézi mosás garanciával",
    "autó fényes mosás", "autó mélytisztítás", "kárpit samponozás mosással",
    "kézi autómosó heti", "autó mosás belső külső", "motor mosás kézi",
    "autómosó beltér fertőtlenítés", "kézi autómosó árajánlat",
  ],

  autobonto: [
    "autóbontó", "alkatrész autóbontóból", "bontott alkatrész",
    "olcsó alkatrész bontóból", "bontott motor eladó",
    "bontott váltó eladó", "bontott karosszéria alkatrész",
    "bontott ajtó eladó", "bontott lökhárító eladó",
    "bontott fényszóró eladó", "autóbontó árak", "autóbontó Budapest",
    "autóbontó közelben", "sérült autó felvásárlás", "totálkáros autó elvitel",
    "nem futó autó felvásárlás", "autó bontásra átvétel",
    "autóroncs elvitel", "bontott alkatrész garancia", "alkatrész keresés bontóból",
    "bontott alkatrész ár", "autóbontó értékbecslés", "bontott elektromos alkatrész",
    "bontott klíma kompresszor", "autóbontó nyitvatartás",
  ],

  autovillamos: [
    "autóvillamossági", "autóelektronika", "autóelektrika szerelő",
    "ECU javítás", "ECU programozás", "indítómotor csere",
    "alternátor csere", "akkumulátor csere", "akkumulátor töltés",
    "autó akkumulátor teszt", "fűtőrács javítás ablak", "ablaktörlő motor csere",
    "ablakemelő motor csere", "villanymotoros ablak javítás",
    "autóvilágítás LED csere", "fényszóró javítás villamossági",
    "autó nem indul elektromos", "érintkező hiba keresés",
    "autóvillamossági ár", "autóvillamossági Budapest", "autóvillamossági árajánlat",
    "elektromos diagnosztika autó", "autó riasztó villamos",
    "CAN busz hiba diagnosztika", "autóvillamossági mester",
  ],

  autouvegcsere: [
    "autóüveg csere", "szélvédő csere", "szélvédő repedés javítás",
    "szélvédő kőfelütés javítás", "szélvédő csere ár", "oldalsó ablak csere",
    "hátsó ablak csere", "panorámatető csere", "szélvédő kalibrálás",
    "szélvédő csere kamera kalibrálás", "szélvédő ragasztó csere",
    "autóüveg fólia", "napfólia autóra", "szélvédő homályos belül",
    "szélvédő csere biztosítóval", "autóüveg csere Budapest",
    "szélvédő csere házhozjön mobil", "szélvédő csere árajánlat",
    "szélvédő javítás gyanta", "eredeti autóüveg csere",
    "szélvédő csere garanciával", "gyors szélvédő csere",
    "autóüveg csere közelben", "szélvédő csere engedménnyel",
    "szélvédő csere fűtött ablak",
  ],

  klimatoltes: [
    "klímatöltés autó", "autó légkondicionáló töltés", "hűtőközeg töltés",
    "R134a töltés", "R1234yf töltés", "klíma nem hűt autóban",
    "autó klíma szag", "klíma kompresszor javítás", "klíma kompresszor csere",
    "klíma szűrő csere pollen", "klíma rendszer fertőtlenítés",
    "klímatöltés ára 2024", "klímatöltés Budapest", "autó klíma szerviz",
    "klímatöltés közelben", "klíma szivárgás keresés autó",
    "klíma nyomáspróba autó", "klíma bérlés", "autóklíma töltés ár",
    "gyors klímatöltés autó", "klímatöltés garanciával",
    "autóklíma karbantartás", "klíma felfüggesztő szíj csere",
    "klímatöltés árajánlat", "klíma kondenzátor csere",
  ],

  futomumunka: [
    "futómű javítás", "lengéscsillapító csere", "rugó csere",
    "felfüggesztés javítás", "kerékagy csapágy csere", "stabilizátor összekötő csere",
    "gömbcsukló csere", "kormányzás javítás", "kormánymű csere",
    "fogasléc csere futómű", "kerékbeállítás geometria", "kerékbeállítás ár",
    "lengéscsillapító teszt", "autó rángatózik futómű", "autó zörög futómű",
    "felfüggesztés kopott jelei", "futómű ár csere", "futómű Budapest",
    "futómű árajánlat", "futómű szerviz", "megbízható futómű szerelő",
    "futómű komplex csomag", "futómű diagnosztika", "shock absorber csere",
    "kerékelrendezés beállítás",
  ],

  vontas: [
    "vontatás", "autómentő", "autó elvontatás",
    "autómentő 24 óra", "éjszakai autómentő", "autómentő Budapest",
    "autó lemerült akkumulátor", "autó beindítás kábellel",
    "autó beindítás indítókábel segítség", "autó balesetből elvontatás",
    "meghibásodott autó elvitel", "kereketlen autó elvontatás",
    "autópálya segítség vontatás", "vontatás ár km", "vontatás Budapest",
    "vontatás árajánlat", "autómentő közelben", "autómentő gyors",
    "autómentő olcsón", "autómentő zár nélküli nyitás",
    "tolatóautó bérlet", "kamion vontatás", "motorkerékpár vontatás",
    "autómentő vidéken", "vontatás 0-24",
  ],

  autodiagnosztika: [
    "autódiagnosztika", "hibakód leolvasás", "OBD2 diagnosztika",
    "motor hibakód", "műszerfal lámpa miért gyulladt", "check engine lámpa",
    "ABS lámpa gyulladt", "légtömegramérő hiba", "DPF regenerálás kényszer",
    "adapterrel hibakód törlés", "EGR szelep hibakód", "lambda hiba diagnosztika",
    "turbó nyomás mérés", "befecskendezős hiba diagnosztika",
    "airbag lámpa diagnosztika", "diagnosztika ár", "diagnosztika Budapest",
    "diagnosztika árajánlat", "online diagnosztika autó", "mobil diagnosztika",
    "diagnosztika garanciával", "hibakód törlés ár", "diagnosztika szerviz",
    "autó szoftver frissítés", "autó ECU olvasás",
  ],

  muszakivizsga: [
    "műszaki vizsga", "műszaki vizsga segítség", "műszaki vizsga felkészítő",
    "műszaki vizsga előtt ellenőrzés", "műszaki vizsga bukás javítás",
    "hatósági vizsgára felkészítés", "hibapontok javítása vizsgára",
    "fékvizsgálat műszaki", "könnyűjármű vizsga", "nehézjármű vizsga",
    "műszaki vizsga időpont", "lejárt műszaki vizsga", "régi autó vizsga",
    "autó felkészítés vizsgára ár", "műszaki vizsga ár", "műszaki vizsga Budapest",
    "műszaki vizsga árajánlat", "megbízható műszaki ellenőrzés",
    "gyors vizsgára felkészítés", "műszaki vizsga csomag",
    "vizsga csomag alap ellenőrzés", "fékvizsgálat elvégzése", "autó átírás",
    "műszaki vizsga hosszabbítás", "vizsga kötelező csomag",
  ],

  teherauto: [
    "teherautó szerelő", "haszonjármű javítás", "kamion javítás",
    "adblue rendszer javítás", "kamion DPF javítás", "félpótkocsi javítás",
    "busz javítás", "tehergépjármű fékrendszer javítás", "kamion kuplung csere",
    "teherjármű váltójavítás", "kamion motor javítás", "kamion elektrika",
    "nehézgépjármű műszaki", "teherautó diagnosztika", "emelyő javítás",
    "targonca javítás", "emelőhíd szerviz", "kamion futómű",
    "teherautó gumi csere", "teherautó szerviz ár", "haszonjármű árajánlat",
    "teherautó szerelő Budapest", "megbízható kamion szerelő",
    "haszonjármű szerviz csomag", "kamion karbantartás ár",
  ],

  /* ═══════════════════════════════════════════════════════════════
     EGYÉB SZOLGÁLTATÁSOK
  ═══════════════════════════════════════════════════════════════ */

  fodrasz: [
    "fodrász", "hajvágás ár", "hajfestés fodrász",
    "ombre balayage", "keratinos kezelés haj", "hajegyenesítés",
    "töredezett hajvégek vágás", "hajfestés szőke", "hajfestés barna",
    "szőkítés hajfestés", "hajhosszabbítás", "frizura tervezés",
    "férfi hajvágás", "gyerek hajvágás", "esküvői frizura",
    "konty kialakítás alkalomra", "fejmasszázs fodrász",
    "fodrász otthon jön", "fodrász árajánlat", "fodrász Budapest",
    "fodrász közelben", "megbízható fodrász", "fodrász heti rendszeres",
    "fodrász hajápolás csomag", "fodrász online időpont",
  ],

  kormos: [
    "körmös", "műköröm", "géllakk köröm",
    "akril köröm", "zselé köröm", "köröm díszítés nail art",
    "köröm erősítés", "köröm javítás törött", "pedikűr",
    "gyógypedikűr", "talpbőr eltávolítás", "beékelt köröm kezelés",
    "manikűr csomag", "köröm eltávolítás", "köröm szín csere",
    "köröm hosszabbítás tip", "köröm ár", "körmös Budapest",
    "körmös árajánlat", "körmös házhozjön", "körmös hétvégén",
    "körmös időpont online", "körmös vizuális nail art",
    "köröm ballagásra esküvőre", "körmös megbízható",
  ],

  muszempilla: [
    "műszempilla", "szempilla hosszabbítás", "szempilla ragasztás",
    "klasszikus szempilla", "volumen szempilla", "méga volumen szempilla",
    "szempilla pótlás feltöltés", "szempilla eltávolítás",
    "szempillafestés", "lash lift szempilla", "brow lift szemöldök",
    "szemöldök festés rendezés", "lamináció szempilla",
    "mű szempilla tart meddig", "szempilla ár", "szempilla Budapest",
    "szempilla árajánlat", "szempilla házhozjön", "szempilla gyors",
    "szempilla esküvőre", "szempilla allergiatesztelés",
    "szempilla gondozás otthon", "szempilla vélemény", "szempilla időpont",
    "szempilla mester képzett",
  ],

  kozmetikus: [
    "kozmetikus", "arckezelés", "hidratáló arckezelés",
    "akné kezelés kozmetikus", "vörösödés kezelés", "pigmentfolt kezelés",
    "hámlasztás arc", "mikrodermabrázió", "kémiai hámlasztás",
    "arcbőr fiatalítás", "anti-aging kezelés", "ultrahang arc",
    "LED fényterápia arc", "hyaluron tű nélküli", "szempillafestés kozmetikus",
    "szemöldök szálazás", "bikinizon szőrtelenítés", "gyantázás szőrtelenítés",
    "IPL szőrtelenítés", "kozmetikus ár", "kozmetikus Budapest",
    "kozmetikus árajánlat", "kozmetikus házhozjön", "kozmetikus megbízható",
    "kozmetikus bőrápolás csomag",
  ],

  sminktetovalas: [
    "sminktetoválás", "tartós smink", "microblading szemöldök",
    "powder brows szemöldök", "ombre brows", "szemöldök tetoválás",
    "eyeliner tetoválás", "ajak tetoválás", "lip blush",
    "tartós ajak tetoválás", "tartós szemhéjvonal", "microshading",
    "nano brows", "szemöldök korrekció tetoválás", "sminktetoválás ár",
    "sminktetoválás Budapest", "sminktetoválás árajánlat",
    "tartós smink eltávolítás", "sminktetoválás feltöltés",
    "sminktetoválás garanciával", "sminktetoválás időpont",
    "tartós smink mester képzett", "sminktetoválás vélemény",
    "microblading tetoválás ár", "tartós smink frissítés",
  ],

  tetovalas: [
    "tetováló", "tetoválás", "tattoo studio",
    "egyedi tetoválás rajz", "mini tetoválás", "feliratos tetoválás",
    "fineline tetoválás", "realistic tetoválás portré", "japán stílus tetoválás",
    "tribal tetoválás", "cover up tetoválás", "tetoválás javítás",
    "tetoválás eltávolítás lézer", "tetoválás utáni ápolás",
    "tetoválás ár cm", "tetoválás Budapest", "tetoválás árajánlat",
    "tetoválás időpont", "tetoválás tű mentes", "tetoválás fehér tintával",
    "tetoválás kézen nyakon", "tetoválás mini diszkrét",
    "tetováló mester tapasztalt", "tetoválás fertőtlenített",
    "piercing tetováló",
  ],

  masszor: [
    "masszőr", "masszázs", "svédmasszázs",
    "relaxációs masszázs", "sportmasszázs", "nyirok masszázs",
    "anticellulit masszázs", "talpreflexológia", "aromamasszázs",
    "hot stone masszázs", "nyak váll masszázs", "hátmasszázs",
    "egész test masszázs", "masszázs otthon jön", "masszőr házhozjön",
    "masszőr ár óra", "masszőr Budapest", "masszőr árajánlat",
    "masszőr megbízható", "masszőr képzett diplomás",
    "masszázs bérlet havi", "masszázs csomag ajándék",
    "masszázs terheseknek", "masszázs időpont", "masszőr gyógymasszázs",
  ],

  szemelyi: [
    "személyi edző", "fitnesz edző", "edzésterv",
    "súlyvesztés edzés", "izomépítés edzés", "személyre szabott edzés",
    "otthoni edzés segítség", "online személyi edző", "edzőtermi személyi",
    "kondicionáló edzés", "funkcionális tréning", "crossfit edző",
    "HIIT edzés vezető", "táplálkozás tanácsadás edző", "makró számítás",
    "edző díja ár", "személyi edző Budapest", "személyi edző árajánlat",
    "edző kezdőknek", "edző fogyáshoz", "edző nőknek",
    "edző próbaóra ingyenes", "edző időpont", "megbízható személyi edző",
    "online edző csomag",
  ],

  joga: [
    "jóga oktató", "jóga óra", "jóga magánóra",
    "pilates oktató", "pilates privát", "hatha jóga",
    "vinyasa jóga", "yin jóga", "ashtanga jóga",
    "jóga kezdőknek", "jóga terheseknek", "jóga sérülésekre",
    "meditáció vezető", "légzőgyakorlat tanár", "online jóga",
    "jóga díja ár", "jóga Budapest", "jóga árajánlat",
    "jóga csoportos", "jóga egyéni óra", "jóga bérlet",
    "jóga studio magán", "jóga próbaóra", "pilates reformer privát",
    "jóga mester képzett",
  ],

  kutyaszalon: [
    "kutyaszalon", "kutyanyírás", "kutyaápolás",
    "kisállat grooming", "kutya fürdetés", "kutya szőr nyírás",
    "kutya köröm vágás", "kutya fül tisztítás", "kutya fogmosás",
    "cica nyírás", "macska grooming", "kutyaszalon árak",
    "kutyaszalon Budapest", "kutyaszalon közelben", "kutyaszalon házhozjön",
    "mobil kutyaszalon", "kutya kozmetika ár", "kutyaszalon időpont",
    "kutya szőrzet megjelenítés", "kutya kád fürdetés", "kutyaszalon havi bérlet",
    "kutyaszalon megbízható", "nyírás ár fajtánként", "kutyaszalon csomag",
    "kisállat ápoló mester",
  ],

  allatsetalas: [
    "kutyasétáltató", "állatsétáltatás", "kutya sétáltatás díja",
    "kutya gondozás napközben", "kutya taxi", "állatgondozás",
    "kutya felügyelet", "kutya ültetés", "kutya szitterszolgálat",
    "macska gondozás", "kisállat étkeztetés távollétre", "kisállat szitter",
    "kutya sétáltatás heti bérlet", "kutya sétáltató Budapest",
    "kutya sétáltató közelben", "kutya sétáltató ár",
    "kutya sétáltató árajánlat", "megbízható kutya sétáltató",
    "kutyasétáltató referencia", "kutya ellátás nyaralás alatt",
    "kisállat gondozó referencia", "kutya felügyelet éjszaka",
    "kisállat szitter ár", "kutyaszitter időpont", "kisállat taxi szállítás",
  ],

  babysitter: [
    "babysitter", "gyermekfelügyelet", "kisgyermek felügyelet",
    "gyermekgondozás otthon", "bébiszitter keresés", "bébiszitter megbízható",
    "gyerekfelügyelet Budapest", "bébiszitter ár óra", "bébiszitter árajánlat",
    "bébiszitter referencia", "bébiszitter diploma pedagógus",
    "bébiszitter este hétvégén", "babysitter heti rendszeres",
    "gyermek felügyelet csecsemőknek", "baba felügyelet szülő távolléte",
    "bébiszitter online szűrés", "gyermekgondozás ár", "babysitter csomag",
    "pedagógus bébiszitter", "babysitter időpont", "babysitting ajándék",
    "babysitter hosszú hétvégére", "bébiszitter heti bérlet",
    "gyermekfelügyelet iskolás korban", "bébiszitter tapasztalat",
  ],

  idosgondozo: [
    "idős gondozó", "házi ápolás", "otthoni betegápolás",
    "idős ember felügyelet", "gondozónő keresés", "idős szülő felügyelet",
    "házi segítségnyújtás", "idős emberek ellátása", "rokon gondozás",
    "ápoló diploma idős", "idős gondozás ár", "idős gondozás árajánlat",
    "idős gondozó Budapest", "idős gondozó közelben", "megbízható gondozó",
    "idős gondozás éjszakai is", "mozgássérült gondozás", "demens beteg gondozás",
    "nappali gondozás", "éjszakai gondozó", "idős gondozó bérlet havi",
    "otthoni segítség idős", "gondozás szociális", "idős ápolás csomag",
    "beteg házi ellátás ár",
  ],

  viraguzlet: [
    "virágüzlet", "virágkötő", "virágcsokor rendelés",
    "esküvői virágdíszítés", "esküvői csokor", "menyasszonyi csokor",
    "asztaldísz rendelés", "koszorú készítés", "síremlék virág",
    "gyászszertartás virág", "virág ajándék születésnapra",
    "virágküldés házhozszállítással", "virág házhozszállítás Budapest",
    "virágkötő árak", "virágüzlet Budapest közelben", "online virágrendelés",
    "virág előjegyzés esküvőre", "virág dekoráció rendezvényre",
    "szárított virág csokor", "cserépnövény ajándék", "virágkötő mester",
    "virág árajánlat", "esküvői virágdekorátor", "virágkötő tanfolyam",
    "virágüzlet nyitvatartás",
  ],

  szallitas: [
    "szállítás fuvarozás", "bútorvitel", "költöztetés",
    "lakás költöztetés", "iroda költöztetés", "bútor szállítás ár",
    "nehéz tárgy szállítás", "sörbástya szállítás", "pianó szállítás",
    "fehérárú szállítás", "hűtőszekrény szállítás", "mosógép szállítás",
    "szállítás Budapest", "szállítás vidéken", "szállítás árajánlat",
    "szállítás ár km", "szállítás hétvégén", "gyors szállítás",
    "szállítás csomagolással", "szállítás összeszereléssel",
    "szállítás teherautó kisbusz", "szállítás segédmunkásokkal",
    "kis szállítás ár", "megbízható fuvarozó", "szállítás online foglaló",
  ],

  szakacs: [
    "házi szakács", "catering rendelés", "home chef szolgáltatás",
    "privát szakács rendelés", "rendezvény catering", "esküvői catering",
    "születésnap catering", "céges étkeztetés", "vacsora csomag rendelés",
    "ételszállítás rendelés", "egyéni étrend főzés", "diétás ételszállítás",
    "vegán catering", "gluténmentes menü", "büfé rendelés rendezvényre",
    "palacsinta sütés rendezvény", "gulyás főzés terepen", "BBQ catering",
    "szakács ár", "catering árajánlat", "catering Budapest",
    "privát szakács árajánlat", "megbízható catering", "catering esküvő ár",
    "catering menü összeállítás",
  ],

  rendezveny: [
    "rendezvényszervező", "rendezvény szervezés", "party szervező",
    "céges rendezvény szervező", "születésnap szervező", "gyerekzsúr szervező",
    "tombola nyeremény szervezés", "gála szervező", "konferencia szervező",
    "csapatépítő szervező", "évzáró szervező", "karácsonyi buli szervező",
    "helyszín keresés rendezvény", "dekorátor rendezvényre",
    "rendezvény koordinátor", "rendezvény ár csomag", "rendezvény Budapest",
    "rendezvény árajánlat", "online rendezvény szervező", "rendezvény kisbüdzsé",
    "rendezvény meglepetés", "rendezvény 50 fő", "rendezvény program tervező",
    "rendezvényszervező referencia", "rendezvény garanciával",
  ],

  eskuvo: [
    "esküvőszervező", "esküvő szervezés", "esküvői koordinátor",
    "esküvői dekorátor", "esküvői helyszín keresés", "esküvői csomag",
    "esküvői meghívó tervező", "esküvői tortás", "esküvői zenekar",
    "esküvői fotós videós", "esküvői menyasszonyi ruha segítség",
    "esküvői catering szervező", "esküvői vőfély", "esküvői szertartás vezető",
    "esküvői ár csomag", "esküvő Budapest", "esküvői árajánlat",
    "intim esküvő szervező", "kis esküvő 30 fő", "nagy esküvő 200 fő",
    "esküvői referencia képek", "esküvő szervező vélemény", "esküvő 2025",
    "esküvő olcsón szervező", "esküvői all inclusive csomag",
  ],

  fotos: [
    "fotós videós", "esküvői fotós", "eseményfotózás",
    "portré fotózás", "termékkatalógus fotózás", "ingatlan fotózás",
    "drónfelvétel", "légifotó drón", "social media tartalom fotózás",
    "vállalati fotózás", "gyerek fotózás", "várandós fotózás",
    "újszülött fotózás", "keresztelő fotózás", "ballagás fotózás",
    "weboldal képek készítése", "videóklip készítés", "reklámfilm",
    "fotós ár csomag", "fotós Budapest", "fotós árajánlat",
    "fotós hétvégén", "esküvői fotós referencia", "megbízható fotós",
    "fotós csomag árlistával",
  ],

  zeneszmusikus: [
    "zenész", "dj", "live zene rendezvényre",
    "esküvői zenekar", "esküvői dj", "party dj",
    "céges rendezvény zene", "buli dj", "akusztikus zene rendezvény",
    "vonósnégyes esküvőre", "zongorista rendezvény", "gitáros rendezvény",
    "zene esküvőre árajánlat", "dj ár óra", "dj Budapest",
    "zenész árajánlat", "live band rendezvény", "disco dj",
    "dj felszerelés rendezvény", "hangosítás rendezvény dj",
    "karaoke gép bérlés dj", "dj hétvégén", "dj ajánló referencia",
    "zenész megbízható", "zenekar foglalás esküvőre",
  ],

  fordito: [
    "fordító", "tolmács", "szakmai fordítás",
    "okmány fordítás hitelesített", "hitelesített fordítás",
    "angol magyar fordítás", "német magyar fordítás", "orvosi fordítás",
    "jogi szöveg fordítás", "gazdasági fordítás", "műszaki fordítás",
    "szinkrontolmács konferencia", "kísérő tolmács", "telefonos tolmács",
    "fordítás ár szavak", "fordítás árajánlat", "fordítás Budapest",
    "gyors fordítás 24 óra", "megbízható fordító", "fordítás online",
    "fordítás hatósági elfogadott", "fordítás esküvői okmányhoz",
    "tolmács bírósági", "fordítás diploma oklevél", "fordítás bélyegzővel",
  ],

  konyvelő: [
    "könyvelő", "könyvelési szolgáltatás", "adótanácsadó",
    "bérszámfejtés", "éves zárás", "ÁFA bevallás",
    "SZJA bevallás segítség", "NAV ügyintézés", "cégalapítás könyvelés",
    "egyéni vállalkozó könyvelés", "bt kft könyvelés",
    "online könyvelés", "könyvelő online szoftver", "könyvelő ár havi",
    "könyvelő árajánlat", "könyvelő Budapest", "könyvelő vidéken",
    "megbízható könyvelő", "könyvelő audit vizsgálat",
    "könyvelő váltás könyvelők", "könyvelő kamarás bejegyzett",
    "könyvelő referencia", "könyvelő startup", "könyvelő e-számla",
    "számviteli tanácsadó",
  ],

  ugyved: [
    "ügyvéd", "jogi tanácsadás", "ügyvédi iroda",
    "ingatlan ügyvéd", "adásvételi szerződés ügyvéd", "bérleti szerződés",
    "válás ügyvéd", "gyermekelhelyezés jog", "bontóper ügyvéd",
    "munkajogi ügyvéd", "munkaügyi per", "büntetőjogi ügyvéd",
    "kártérítési per ügyvéd", "cégalapítás ügyvéd", "védjegybejegyzés",
    "örökség hagyaték ügyvéd", "végrendelet ügyvéd", "ügyvéd ár tanácsadás",
    "ügyvéd árajánlat", "ügyvéd Budapest", "ügyvéd vidéken",
    "ügyvéd online konzultáció", "megbízható ügyvéd referencia",
    "ügyvéd ingyenes első konzultáció", "ügyvédi díj óradíj",
  ],

  informatikus: [
    "informatikus", "számítógép javítás", "laptop javítás",
    "vírusirtás", "hálózatépítés", "wifi hálózat kiépítés",
    "szoftver telepítés", "Windows telepítés", "IT támogatás",
    "adatmentés adatvesztésből", "SSD csere laptop", "RAM bővítés",
    "laptop lassú javítás", "laptop nem indul", "laptop kijelző csere",
    "szerverbeállítás kisvállalkozás", "felhő migráció IT",
    "informatikai rendszergazda", "IT ár óra", "informatikus Budapest",
    "informatikus árajánlat", "IT kiszervezett szolgáltatás",
    "számítógép szerviz ár", "adathelyreállítás", "IT tanácsadás",
  ],

  kozossegiMedia: [
    "közösségi média kezelő", "social media menedzser", "Facebook kezelés",
    "Instagram kezelés", "TikTok tartalom készítés", "LinkedIn kezelés",
    "tartalom tervezés ütemezés", "posztírás social media", "hashtagstratégia",
    "social media reklám futtatás", "Facebook hirdetés beállítás",
    "Google Ads kampány", "Instagram reel készítés", "YouTube tartalom",
    "közösségi média ár havi", "social media árajánlat", "social media Budapest",
    "social media menedzser online", "megbízható social media szakember",
    "közösségi média riport", "social media stratégia", "brand building social",
    "közösségi média növekedés", "influencer marketing", "social media audit",
  ],

  varrono: [
    "varrónő", "szabó", "ruhavarrás",
    "egyedi ruha varrás", "ruha javítás rövidítés", "nadrág rövidítés",
    "ruha bővítés szűkítés", "cipzár csere", "gomb felvarrás",
    "esküvői ruha varrás", "alkalmi ruha varrás", "függöny varrás",
    "párnahuzat varrás", "baby ruha varrás", "jelmez varrás",
    "varrónő ár óra", "varrónő Budapest", "varrónő árajánlat",
    "varrónő házhozjön", "szabó méretre", "szabóság Budapest",
    "ruhajavítás gyors", "varrónő referencia", "varrónő megbízható",
    "varrónő mérés rendelés", "varroda komplett",
  ],

  nyelvtanar: [
    "nyelvtanár", "magántanár", "angol magántanár",
    "német magántanár", "spanyol magántanár", "francia magántanár",
    "nyelvtanulás privát", "online nyelvtanár", "Zoom nyelvóra",
    "gyerekeknek nyelvtanár", "felnőtteknek nyelvtanár",
    "nyelvvizsga felkészítés", "B2 C1 felkészítés", "konverzációs óra",
    "üzleti angol tanár", "állami nyelvvizsga előkészítő",
    "nyelvtanár ár óra", "nyelvtanár árajánlat", "nyelvtanár Budapest",
    "nyelvtanár közelben", "megbízható nyelvtanár", "próbaóra nyelvtanár",
    "csoportos nyelvóra", "intenzív tanfolyam", "IELTS felkészítő",
  ],

  pincer: [
    "pincér esemény személyzet", "rendezvény személyzet", "bérelt pincér",
    "esküvői pincér", "partiszervizoló", "felszolgáló csapat",
    "bár személyzet rendezvény", "koktélbár bérlés rendezvényre",
    "éttermi személyzet bérlés", "hostess rendezvény",
    "bárszervizes személyzet", "cateringes pincér", "pincér öltözet",
    "pincér csapat ár", "pincér árajánlat", "pincér Budapest",
    "rendezvényre személyzet olcsón", "megbízható pincér csapat",
    "esküvői felszolgáló", "rendezvény protokoll személyzet",
    "bárpultos bérlés", "pincér profi tapasztalt", "pincér időpont",
    "felszolgáló csapat ár", "rendezvény kiszolgáló",
  ],

  kisuzlet: [
    "kisüzlet üzemeltetés", "bolt nyitás segítség", "üzlet berendezés",
    "üzlet takarítás", "üzlet fenntartás", "bolt marketing helyi",
    "helyi üzlet hirdetés", "kisüzlet weboldal", "POS pénztárgép",
    "kasszarendszer kisvállalkozás", "raktárkezelés kis bolt",
    "bolt dekoráció felszerelés", "kirakatrendezés", "bolt biztonsági rendszer",
    "bolti riasztó", "kisüzlet könyvelés", "kisüzlet jogszabályok",
    "kisüzlet ár árajánlat", "kisüzlet Budapest", "vállalkozás indítás segítség",
    "bolt megnyitó kampány", "kisüzlet tanácsadó", "franchise üzlet",
    "bolt hely keresés", "kisüzlet online marketing",
  ],

  egyeb: [
    "egyéb szolgáltatás", "kézimunka szakember", "lokalni majstor",
    "házi feladatok szakember", "szakember keresés gyors", "megbízható helyi mester",
    "bármilyen munka szakember", "háztartási segítség", "kézifoglalatoskodás",
    "helyi vállalkozó", "önálló vállalkozó", "szabadúszó szakember",
    "szakember árajánlat", "szakember Budapest", "szakember vidéken",
    "Szakmester.hu szakember", "olcsó lokalni majstor", "garantált munka",
    "szakember referencia", "szakember értékelés", "szakmester keresés",
    "gyors szakember közelben", "megbízható vállalkozó", "szakember online",
    "egyedi feladatra szakember",
  ],
};

/* ── Magyar városok és megyék kapcsolata ─────────────────────── */
const COUNTY_CITIES: Record<string, string[]> = {
  "Budapest": ["Budapest I.","Budapest II.","Budapest III.","Budapest IV.","Budapest V.","Budapest VI.","Budapest VII.","Budapest VIII.","Budapest IX.","Budapest X.","Budapest XI.","Budapest XII.","Budapest XIII.","Budapest XIV.","Budapest XV.","Budapest XVI.","Budapest XVII.","Budapest XVIII.","Budapest XIX.","Budapest XX.","Budapest XXI.","Budapest XXII.","Budapest XXIII."],
  "Pest": ["Érd","Budaörs","Dunakeszi","Szentendre","Vác","Gödöllő","Dabas","Ráckeve","Vecsés","Szigetszentmiklós","Cegléd","Nagykőrös","Gyál"],
  "Győr-Moson-Sopron": ["Győr","Sopron","Mosonmagyaróvár","Kapuvár","Csorna","Fertőd","Győrújbarát"],
  "Borsod-Abaúj-Zemplén": ["Miskolc","Kazincbarcika","Ózd","Tiszaújváros","Mezőkövesd","Szerencs","Sátoraljaújhely"],
  "Hajdú-Bihar": ["Debrecen","Hajdúböszörmény","Hajdúszoboszló","Berettyóújfalu","Balmazújváros","Püspökladány"],
  "Heves": ["Eger","Gyöngyös","Hatvan","Füzesabony","Heves"],
  "Szabolcs-Szatmár-Bereg": ["Nyíregyháza","Kisvárda","Nyírbátor","Vásárosnamény","Mátészalka","Fehérgyarmat"],
  "Csongrád-Csanád": ["Szeged","Hódmezővásárhely","Szentes","Makó","Csongrád"],
  "Baranya": ["Pécs","Komló","Mohács","Pécsvárad","Szigetvár","Siklós"],
  "Fejér": ["Székesfehérvár","Dunaújváros","Bicske","Ercsi","Mór","Gárdony"],
  "Jász-Nagykun-Szolnok": ["Szolnok","Jászberény","Karcag","Törökszentmiklós","Kunszentmárton"],
  "Bács-Kiskun": ["Kecskemét","Kalocsa","Kiskunfélegyháza","Kiskunhalas","Baja","Kiskőrös"],
  "Vas": ["Szombathely","Körmend","Sárvár","Kőszeg","Celldömölk"],
  "Veszprém": ["Veszprém","Ajka","Pápa","Tapolca","Balatonfüred","Balatonalmádi"],
  "Zala": ["Zalaegerszeg","Nagykanizsa","Keszthely","Lenti","Zalaszentgrót"],
  "Somogy": ["Kaposvár","Marcali","Siófok","Fonyód","Balatonlelle","Balatonboglár"],
  "Tolna": ["Szekszárd","Dombóvár","Paks","Bonyhád","Tamási"],
  "Komárom-Esztergom": ["Tatabánya","Esztergom","Komárom","Oroszlány","Dorog","Tata"],
  "Nógrád": ["Salgótarján","Balassagyarmat","Pásztó","Szécsény"],
  "Békés": ["Békéscsaba","Gyula","Orosháza","Szarvas","Békés","Mezőberény"],
};

/* ── Top 10 kulcsszó kiemelés Google Ads-hez ─────────────────── */
export function getTopAdKeywords(slug: string): string[] {
  const kws = PROFESSION_KEYWORDS[slug];
  if (!kws) return [];
  return kws.slice(0, 10);
}

/* ── Összes kulcsszó egy kategóriához ────────────────────────── */
export function getAllAdKeywords(slug: string): string[] {
  return PROFESSION_KEYWORDS[slug] ?? [];
}

/* ── Kulcsszó generátor (slug + opcionális helyszín) ─────────── */
export function getCategoryKeywords(
  categoryOrSlug: string,
  city?: string,
  county?: string,
): string {
  const lc = categoryOrSlug.toLowerCase().trim();

  // Közvetlen slug találat
  let base: string[] | undefined = PROFESSION_KEYWORDS[lc];

  // Ha nincs, próbálj részleges egyezést keresni
  if (!base) {
    const match = Object.keys(PROFESSION_KEYWORDS).find(
      (k) => lc.includes(k) || k.includes(lc) || lc.replace(/[-\s]/g, "") === k.replace(/[-\s]/g, ""),
    );
    base = match ? PROFESSION_KEYWORDS[match] : undefined;
  }

  const keywords = base ?? [categoryOrSlug, `${categoryOrSlug} szakember`, `${categoryOrSlug} mester`];

  const geo: string[] = [];
  if (city) {
    geo.push(
      `${categoryOrSlug} ${city}`,
      `${categoryOrSlug} ${city}ban`,
      `${categoryOrSlug} ${city}ben`,
      `${categoryOrSlug} ${city}on`,
    );
    const nearbyCounty = Object.entries(COUNTY_CITIES).find(([, cities]) =>
      cities.some((c) => c.startsWith(city)),
    );
    if (nearbyCounty) {
      nearbyCounty[1].slice(0, 3).forEach((c) => {
        if (c !== city) geo.push(`${categoryOrSlug} ${c}`);
      });
    }
  }
  if (county) {
    geo.push(`${categoryOrSlug} ${county}`, `${categoryOrSlug} ${county} megye`);
  }

  const universal = [
    `megbízható ${categoryOrSlug}`,
    `olcsó ${categoryOrSlug}`,
    `helyi ${categoryOrSlug}`,
    `${categoryOrSlug} árajánlat`,
    `${categoryOrSlug} keresés`,
    `${categoryOrSlug} szakember`,
    `${categoryOrSlug} mester`,
    "mojmajstor.eu",
    "traženje majstora Hrvatska",
  ];

  return [...new Set([...keywords, ...geo, ...universal])].join(", ");
}

/* ── Leírás generátor mester profilhoz ─────────────────────── */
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

/* ── Leírás generátor álláshoz / munkabörze hirdetéshez ─────── */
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

/* ── Kép alt szöveg generátor ─────────────────────────────── */
export function getImageAlt(
  type: "master" | "job" | "category",
  name: string,
  category?: string,
  city?: string,
): string {
  if (type === "master") return `${name} ${category ?? ""} majstor fotografija – ${city ?? "Hrvatska"} | MojMajstor.eu`.trim();
  if (type === "job") return `${name} oglas za posao fotografija – ${category ?? ""} ${city ?? ""} | MojMajstor.eu`.trim();
  return `${name} kategorija ikona – MojMajstor.eu`;
}

/* ── Munkabörze SEO kulcsszavak (rotáló nagy lista) ─────────── */
const MUNKABORZE_KW_POOL = [
  "munkabörze szakember","munkalehetőség szakembereknek","villanyszerelő megbízás","kőműves megbízás","festő munka","vízszerelő megbízás","ács munka","burkoló munka","gipszkartonos megbízás","kertész megbízás","takarítás munka","autószerelő megbízás","gumiszerelő munka","klímaszerelő megbízás","informatikus munka",
  "ingyenes munkahirdetés szakember","szakmunka Magyarország","lokalni majstor megbízás","felújítási munka hirdetés","építési munka hirdetés","asztalos munkahirdetés","lakatos megbízás","tetőfedő munka hirdetés","gázszerelő megbízás","napelem szerelő munka",
  "munkabörze Budapest","munkabörze Debrecen","munkabörze Miskolc","munkabörze Pécs","munkabörze Győr","munkabörze Szeged","munkabörze Nyíregyháza","munkabörze Kecskemét","munkabörze Eger","munkabörze Szombathely","munkabörze Veszprém","munkabörze Székesfehérvár","munkabörze Kaposvár","munkabörze Szolnok",
  "szakember munka keresés","megbízás szakmunkás","elvégzendő munka","munkaajánlat helyi","szakmester munkabörze","ingyenes hirdetés felújítás","munkabörze 2025",
];

export function getMunkaborzeKeywords(): string {
  return MUNKABORZE_KW_POOL.join(", ");
}

/* ── Szakmesterek kereső SEO ─────────────────────────────── */
export function getSzakmesterekKeywords(activeCategory?: string, activeCity?: string): string {
  const base = [
    "szakmester kereső","traženje majstora Hrvatska","pouzdani majstor","lokalni majstor","mojmajstor.eu",
    "villanyszerelő kereső","vízszerelő kereső","kőműves kereső","festő kereső","asztalos kereső",
    "burkoló kereső","gázszerelő kereső","tetőfedő kereső","klímaszerelő kereső","autószerelő kereső",
    "fodrász kereső","körmös kereső","masszőr kereső","könyvelő kereső","fordító kereső",
    "szakember Budapest","szakember Debrecen","szakember Miskolc","szakember Pécs","szakember Győr","szakember Szeged",
    "ingyenes szakember keresés","szakmunkás keresés","helyi mester kereső","74 szakma kategória",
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
