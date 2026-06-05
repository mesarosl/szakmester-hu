export type RecipeCategory = "Klasszikus Palacsinta" | "Sós Palacsinta" | "Gourmet Palacsinta" | "Édes Palacsinta" | "Proteines Palacsinta";
export type Difficulty = "Könnyű" | "Közepes" | "Haladó";

export interface Recipe {
  id: string;
  title: string;
  slug: string;
  description: string;
  metaDescription: string;
  category: RecipeCategory;
  difficulty: Difficulty;
  time: string;
  servings: number;
  image: string;
  hasVideo: boolean;
  keywords: string[];
  ingredients: string[];
  steps: string[];
}

export const RECEPTEK: Recipe[] = [
  {
    id: "1",
    slug: "klasszikus-edes-palacsinta",
    title: "Klasszikus édes palacsinta",
    description: "A nagymama tökéletes, hajszálvékony palacsintája. Minden töltelékhez illik.",
    metaDescription: "Klasszikus magyar hajszálvékony édes palacsinta alaprecept.",
    category: "Klasszikus Palacsinta",
    difficulty: "Könnyű",
    time: "30 perc",
    servings: 10,
    image: "/images/palacsinta/klasszikus-edes-palacsinta.webp",
    hasVideo: false,
    keywords: ["alaprecept", "édes", "vékony", "hagyományos"],
    ingredients: ["20 dkg finomliszt", "2 db tojás", "3 dl tej", "2 dl szénsavas ásványvíz", "1 csipet só", "1 ek olaj", "1 ek cukor"],
    steps: [
      "A tojásokat egy tálban enyhén felverjük a cukorral és a sóval.",
      "Hozzáadjuk a liszt felét és egy kevés tejet, majd csomómentesre keverjük.",
      "Beleöntjük a maradék lisztet, tejet, vizet és az olajat, majd simára kidolgozzuk.",
      "A tésztát legalább 30 percig hűtőben pihentetjük.",
      "Forró, enyhén olajozott serpenyőben mindkét oldalát aranybarnára sütjük."
    ]
  },
  {
    id: "2",
    slug: "hortobagy-palacsinta",
    title: "Hortobágyi húsos palacsinta",
    description: "Gazdag, szaftos pörkölttel töltött sós palacsinta, paprikás-tejfölös szafttal nyakon öntve.",
    metaDescription: "Eredeti hortobágyi húsos palacsinta recept tejfölös szafttal.",
    category: "Sós Palacsinta",
    difficulty: "Közepes",
    time: "90 perc",
    servings: 4,
    image: "/images/palacsinta/hortobagy-palacsinta.webp",
    hasVideo: true,
    keywords: ["sós", "húsos", "főétel", "magyaros"],
    ingredients: ["Sós palacsintatészta (cukor nélkül)", "50 dkg darált sertés- vagy borjúhús", "1 fej hagyma", "2 gerezd fokhagyma", "Pirospaprika", "Só, bors", "2 dl tejföl", "1 ek liszt"],
    steps: [
      "A hagymát apróra vágjuk és kevés zsiradékon megdinszteljük.",
      "Hozzáadjuk a húst, fokhagymát, fűszereket, és pörköltet főzünk belőle.",
      "Ha kész, a húst leszűrjük a szaftjáról, és megtöltjük vele a sós palacsintákat.",
      "A szaftot a liszttel elkevert tejföllel behabarjuk, majd beforraljuk.",
      "A töltött palacsintákat tűzálló tálba tesszük, leöntjük a szafttal, és sütőben összemelegítjük."
    ]
  },
  {
    id: "3",
    slug: "gundel-palacsinta",
    title: "Eredeti Gundel palacsinta",
    description: "A magyar gasztronómia csúcsa: diókrémes töltelék gazdag csokoládéöntettel.",
    metaDescription: "Klasszikus Gundel palacsinta recept diós töltelékkel és csokiöntettel.",
    category: "Gourmet Palacsinta",
    difficulty: "Haladó",
    time: "60 perc",
    servings: 4,
    image: "/images/palacsinta/gundel-palacsinta.webp",
    hasVideo: false,
    keywords: ["diós", "csokis", "gourmet", "elegáns"],
    ingredients: ["Édes palacsinták", "15 dkg darált dió", "1 dl tejszín", "5 dkg cukor", "Mazsola, rum (ízlés szerint)", "10 dkg étcsokoládé", "3 tojássárgája", "3 dl tej", "5 dkg vaj", "Kakaópor"],
    steps: [
      "A tejszínt felforraljuk a cukorral, majd belekeverjük a diót, mazsolát és a rumot. Ezzel töltjük meg a palacsintákat.",
      "A csokiöntethez a tojássárgákat kikeverjük a cukorral és kevés tejjel.",
      "A maradék tejet felforraljuk, beletörjük a csokoládét, adunk hozzá kakaóport, majd lassan hozzácsurgatjuk a tojásos keveréket.",
      "Lassú tűzön besűrítjük (nem forraljuk!), végül belekeverjük a vajat.",
      "A palacsintákat háromszögre hajtjuk, és bőségesen nyakon öntjük a meleg csokoládéval."
    ]
  },
  {
    id: "4",
    slug: "turos-palacsinta",
    title: "Vaníliás túrós palacsinta",
    description: "Krémes, citromhéjas-mazsolás túróval töltött meleg palacsinta.",
    metaDescription: "Krémes, édes túrós palacsinta recept citromhéjjal.",
    category: "Édes Palacsinta",
    difficulty: "Könnyű",
    time: "40 perc",
    servings: 6,
    image: "/images/palacsinta/turos-palacsinta.webp",
    hasVideo: false,
    keywords: ["túrós", "vaníliás", "édes"],
    ingredients: ["Édes palacsinták", "25 dkg tehéntúró", "2 ek tejföl", "1 csomag vaníliás cukor", "2 ek porcukor", "Fél citrom reszelt héja", "Mazsola (opcionális)"],
    steps: [
      "A túrót áttörjük vagy villával alaposan összenyomkodjuk.",
      "Hozzáadjuk a tejfölt, a cukrokat és a citromhéjat.",
      "Ha szeretjük, rumban áztatott mazsolát is keverhetünk bele.",
      "A palacsintákat megkenjük a krémmel, és feltekerjük.",
      "Porcukorral meghintve tálaljuk."
    ]
  },
  {
    id: "5",
    slug: "almas-fahejas-palacsinta",
    title: "Almás-fahéjas palacsinta",
    description: "Őszi ízeket idéző, karamellizált almával és fahéjjal töltött finomság.",
    metaDescription: "Fahéjas, karamellizált almával töltött palacsinta recept.",
    category: "Édes Palacsinta",
    difficulty: "Könnyű",
    time: "45 perc",
    servings: 4,
    image: "/images/palacsinta/almas-fahejas-palacsinta.webp",
    hasVideo: false,
    keywords: ["almás", "fahéjas", "ősz"],
    ingredients: ["Édes palacsinták", "3 db alma", "2 ek vaj", "3 ek barna cukor", "1 tk fahéj"],
    steps: [
      "Az almákat meghámozzuk és apró kockákra vágjuk.",
      "A vajat egy serpenyőben felolvasztjuk, rászórjuk a cukrot.",
      "Hozzáadjuk az almát és a fahéjat, majd addig pároljuk, amíg megpuhul és enyhén karamellizálódik.",
      "A meleg almás töltelékkel megtöltjük a palacsintákat."
    ]
  },
  {
    id: "6",
    slug: "nutellas-palacsinta",
    title: "Nutellás-banános palacsinta",
    description: "A gyerekek (és felnőttek) abszolút kedvence gazdag mogyorókrémmel.",
    metaDescription: "A tökéletes nutellás palacsinta recept friss banánnal.",
    category: "Édes Palacsinta",
    difficulty: "Könnyű",
    time: "35 perc",
    servings: 4,
    image: "/images/palacsinta/nutellas-palacsinta.webp",
    hasVideo: false,
    keywords: ["nutellás", "csokis", "banános", "gyerekek kedvence"],
    ingredients: ["Édes palacsinták", "Mogyorókrém (Nutella)", "2 db banán", "Darált mogyoró a szóráshoz"],
    steps: [
      "A még meleg palacsintákat megkenjük a mogyorókrémmel.",
      "A banánokat vékony karikákra vágjuk, és a krémre fektetjük.",
      "Feltekerjük vagy háromszögre hajtjuk.",
      "Tetejét kevés darált mogyoróval vagy porcukorral díszítjük."
    ]
  },
  {
    id: "7",
    slug: "szilvas-lekvaro-palacsinta",
    title: "Szilvalekváros palacsinta",
    description: "Sűrű, sötét házi szilvalekvárral töltött igazi klasszikus.",
    metaDescription: "Hagyományos palacsinta vastag házi szilvalekvárral.",
    category: "Klasszikus Palacsinta",
    difficulty: "Könnyű",
    time: "30 perc",
    servings: 4,
    image: "/images/palacsinta/szilvas-lekvaro-palacsinta.webp",
    hasVideo: false,
    keywords: ["lekváros", "szilvás", "klasszikus", "egyszerű"],
    ingredients: ["Édes palacsinták", "Sűrű házi szilvalekvár", "Porcukor a szóráshoz"],
    steps: [
      "A frissen sült palacsintákat bőségesen megkenjük a szilvalekvárral.",
      "Szorosan feltekerjük őket.",
      "Bőven meghintjük porcukorral tálalás előtt."
    ]
  },
  {
    id: "8",
    slug: "palacsintatorta",
    title: "Lekváros-diós palacsintatorta",
    description: "Rétegezett palacsinta csoda, dióval, lekvárral és csokival a tetején.",
    metaDescription: "Mutatós és finom rakott palacsintatorta recept.",
    category: "Gourmet Palacsinta",
    difficulty: "Közepes",
    time: "60 perc",
    servings: 8,
    image: "/images/palacsinta/palacsintatorta.webp",
    hasVideo: false,
    keywords: ["torta", "rakott", "diós", "lekváros"],
    ingredients: ["15 db édes palacsinta", "Sárgabaracklekvár", "Cukrozott darált dió", "Kakaópor a szóráshoz"],
    steps: [
      "Egy tortatálra leteszünk egy palacsintát.",
      "Megkenjük vékonyan lekvárral, majd ráfektetünk egy újabb palacsintát.",
      "Ezt meghintjük cukrozott dióval.",
      "Ezt a rétegezést (lekvár, dió, kakaó) ismételjük, amíg el nem fogynak a palacsinták.",
      "Sütőben 10 perc alatt összesüthetjük, vagy hidegen is szeletelhetjük."
    ]
  },
  {
    id: "9",
    slug: "sajtos-sonkas-palacsinta",
    title: "Sajtos-sonkás rántott palacsinta",
    description: "Roppanós bundában sült, belül olvadt sajtos-sonkás csoda.",
    metaDescription: "Rántott sós palacsinta sajttal és sonkával töltve.",
    category: "Sós Palacsinta",
    difficulty: "Közepes",
    time: "60 perc",
    servings: 4,
    image: "/images/palacsinta/sajtos-sonkas-palacsinta.webp",
    hasVideo: false,
    keywords: ["sós", "rántott", "sajtos", "sonkás", "főétel"],
    ingredients: ["Sós palacsinták", "20 dkg gépsonka", "20 dkg reszelt trappista sajt", "Liszt, tojás, zsemlemorzsa a panírozáshoz", "Olaj a sütéshez"],
    steps: [
      "A palacsinták közepére helyezünk egy szelet sonkát és szórunk rá sajtot.",
      "A két szélét behajtjuk, majd feltekerjük, mintha töltött káposztát csinálnánk.",
      "Hagyományosan bepanírozzuk (liszt, felvert tojás, zsemlemorzsa).",
      "Forró, bő olajban aranybarnára sütjük.",
      "Tartármártással vagy tejföllel tálaljuk."
    ]
  },
  {
    id: "10",
    slug: "protein-palacsinta",
    title: "Zabos protein palacsinta",
    description: "Fitt, fehérjedús reggeli cukor és fehérliszt nélkül.",
    metaDescription: "Egészséges, diétás fehérjés palacsinta recept zabpehellyel.",
    category: "Proteines Palacsinta",
    difficulty: "Könnyű",
    time: "20 perc",
    servings: 2,
    image: "/images/palacsinta/protein-palacsinta.webp",
    hasVideo: false,
    keywords: ["fitt", "diétás", "protein", "zabos", "egészséges"],
    ingredients: ["5 dkg zabpehelyliszt", "1 adag (30g) vaníliás fehérjepor", "1 db tojás", "1 dl mandulatej", "Fél banán pürésítve"],
    steps: [
      "A hozzávalókat egy turmixgépben vagy botmixerrel simára keverjük.",
      "Ha túl sűrű, kevés vizet vagy növényi tejet adunk hozzá.",
      "Tapadásmentes serpenyőben, pici kókuszolajon vastagabb, amerikai típusú palacsintákat sütünk belőle.",
      "Friss bogyós gyümölcsökkel vagy cukormentes sziruppal tálaljuk."
    ]
  }
];

export const FELTETEK = [
  {
    name: "Szilvalekvár",
    description: "Sűrű, savanykás-édes házi szilvalekvár.",
    origin: "Hagyományos magyar",
    pairings: ["Dió", "Fahéj", "Kakaó"],
    accentColor: "bg-purple-900"
  },
  {
    name: "Nutella",
    description: "Krémes csokoládé-mogyorókrém.",
    origin: "Olasz eredetű, világszerte kedvenc",
    pairings: ["Banán", "Eper", "Tejszínhab"],
    accentColor: "bg-amber-900"
  },
  {
    name: "Tejszínhab",
    description: "Lágy, frissen felvert édes tejszín.",
    origin: "Univerzális klasszikus",
    pairings: ["Csokoládéöntet", "Eper", "Nutella"],
    accentColor: "bg-gray-100"
  },
  {
    name: "Porcukor",
    description: "A legegyszerűbb, mégis tökéletes befejezés.",
    origin: "Minden háztartás alapja",
    pairings: ["Citromlé", "Kakaópor", "Lekvár"],
    accentColor: "bg-gray-200"
  },
  {
    name: "Méz",
    description: "Aranyló virágméz vagy akácméz.",
    origin: "Természetes édesítő",
    pairings: ["Dió", "Túró", "Alma"],
    accentColor: "bg-yellow-500"
  },
  {
    name: "Baracklekvár",
    description: "Napfényes sárgabarackból főzött lekvár.",
    origin: "Nagymama kamrája",
    pairings: ["Túró", "Porcukor", "Dió"],
    accentColor: "bg-orange-500"
  },
  {
    name: "Málnadzsem",
    description: "Illatos, aprómagvas málna.",
    origin: "Erdei ízek",
    pairings: ["Fehér csokoládé", "Tejszínhab", "Túró"],
    accentColor: "bg-red-600"
  },
  {
    name: "Diós töltelék",
    description: "Porcukorral elkevert frissen darált dió.",
    origin: "Hagyományos ünnepi",
    pairings: ["Baracklekvár", "Csokoládéöntet", "Rum"],
    accentColor: "bg-yellow-800"
  },
  {
    name: "Citromlé és porcukor",
    description: "A brit kedvenc, frissítő és édes-savanyú.",
    origin: "Nagy-Britannia",
    pairings: ["Vaj", "Vanília"],
    accentColor: "bg-yellow-300"
  },
  {
    name: "Eperdzsem",
    description: "Édes, darabos eperdzsem.",
    origin: "Klasszikus gyümölcs",
    pairings: ["Tejszínhab", "Túró", "Mentalevél"],
    accentColor: "bg-red-500"
  }
];

export const TIPPEK = [
  { id: "1", category: "Alap technika", title: "A tészta pihentetése kötelező", content: "Sose süssük azonnal a tésztát! Legalább 30-60 percet pihentessük hűtőben, hogy a lisztszemcsék megduzzadjanak. Így nem fog szakadni." },
  { id: "2", category: "Hozzávalók", title: "Szénsavas víz a könnyű palacsintáért", content: "A tej mellé mindig adjunk szénsavas ásványvizet vagy szódát. A buborékoktól lesz a tészta hajszálvékony és légies." },
  { id: "3", category: "Hibakeresés", title: "Miért ragad a palacsinta?", content: "Általában vagy nem elég forró a serpenyő, vagy hiányzik a pici olaj a tésztából. Mindig várjuk meg, míg a serpenyő teljesen felmelegszik!" },
  { id: "4", category: "Alap technika", title: "Sütővas vs. teflon serpenyő", content: "Bár a teflon kényelmes, az igazi, pöttyösre sült magyar palacsintához egy jó minőségű öntöttvas vagy nehéz acél serpenyő a legjobb." },
  { id: "5", category: "Tárolás és előkészítés", title: "Hogyan tárold a kész palacsintát?", content: "Hogy ne száradjon ki, a kisült palacsintákat rakjuk egymásra, és fedjük le egy mélytányérral vagy fóliával." },
  { id: "6", category: "Hozzávalók", title: "Cukor a tésztában: barát vagy ellenség?", content: "Csak nagyon kevés cukrot tegyünk a tésztába, mert különben könnyen leég és letapad a serpenyőhöz." },
  { id: "7", category: "Variációk", title: "Só a sós palacsintához", content: "Ha hortobágyi vagy más sós palacsintát készítünk, teljesen hagyjuk ki a cukrot, és picit emeljük meg a só mennyiségét." },
  { id: "8", category: "Hibakeresés", title: "Csomós a tészta?", content: "A titok: először csak a liszt felét keverjük el a tojással és kevés folyadékkal sűrű pépessé, majd utána hígítsuk fel a maradékkal." },
  { id: "9", category: "Alap technika", title: "Az első palacsinta szabálya", content: "Ne csüggedj el! Az első palacsinta szinte mindig elszakad vagy vastag lesz, mert a serpenyő hőmérséklete még nem egyenletes." },
  { id: "10", category: "Variációk", title: "Színes palacsinták", content: "Természetes színezékekkel (cékla, spenótpor, kakaó) izgalmas, színes palacsintákat készíthetünk a gyerekeknek." },
  { id: "11", category: "Hozzávalók", title: "Olaj helyett olvasztott vaj", content: "A tésztába kevert olvasztott vaj sokkal gazdagabb ízt ad a palacsintának, mint a hagyományos napraforgóolaj." },
  { id: "12", category: "Tárolás és előkészítés", title: "Fagyasztás", content: "A sima, töltetlen palacsinták kiválóan fagyaszthatók. Tegyünk közéjük sütőpapírt, így könnyen leválaszthatók később." },
  { id: "13", category: "Alap technika", title: "A tökéletes fordítás", content: "Akkor kell megfordítani, amikor a széle már kezd barnulni és elválik a serpenyőtől, a közepe pedig már nem folyós." },
  { id: "14", category: "Variációk", title: "Alkohol a tésztában", content: "Egy evőkanál rum a tésztában nem csak jó ízt ad, de megakadályozza, hogy túl sok zsiradékot szívjon magába sütéskor." },
  { id: "15", category: "Hibakeresés", title: "Szakad a tészta fordításkor", content: "Túl kevés a tojás vagy túl híg a tészta. Adjunk hozzá még egy kevés lisztet, és pihentessük újra 10 percig." }
];

export const COUNTIES = [
  "Bács-Kiskun",
  "Baranya",
  "Békés",
  "Borsod-Abaúj-Zemplén",
  "Budapest",
  "Csongrád-Csanád",
  "Fejér",
  "Győr-Moson-Sopron",
  "Hajdú-Bihar",
  "Heves",
  "Jász-Nagykun-Szolnok",
  "Komárom-Esztergom",
  "Nógrád",
  "Pest",
  "Somogy",
  "Szabolcs-Szatmár-Bereg",
  "Tolna",
  "Vas",
  "Veszprém",
  "Zala"
];
