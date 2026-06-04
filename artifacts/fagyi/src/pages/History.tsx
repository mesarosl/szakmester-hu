import { motion } from "framer-motion";
import { PageHeroSlider } from "@/components/shared/PageHeroSlider";

const IMG = "/images/fagylalt_receptek_jegkrem_fagyi/";

const ENCIKLOPEDIA_SLIDES = [
  {
    image: `${IMG}aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.webp`,
    tag: "Fagylalt Enciklopédia",
    title: "A Fagylalt Teljes Története",
    subtitle: "Kínai császároktól az olasz gelato forradalmon át a 97 milliárd dolláros globális iparig",
    accent: "#d97706",
  },
  {
    image: `${IMG}gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp`,
    tag: "1565 · Firenze",
    title: "Bernardo Buontalenti — Az első Gelato",
    subtitle: "A Mediciek udvari cukrásza teremtette meg a világ első valódi gelatóját a reneszánsz Firenzében",
    accent: "#16a34a",
  },
  {
    image: `${IMG}espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.webp`,
    tag: "Olasz Hagyomány",
    title: "39\u00a0000 Gelateria Olaszországban",
    subtitle: "Alacsonyabb levegő, intenzívebb íz — az olasz gelato millenniumos mestersége és 0 kompromisszum",
    accent: "#1c1917",
  },
  {
    image: `${IMG}vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "1843 · Amerika",
    title: "A Fagylaltgép Születése",
    subtitle: "Nancy M. Johnson szabadalma egyszer s mindenkorra forradalmasította az otthoni fagylaltkészítést",
    accent: "#f59e0b",
  },
  {
    image: `${IMG}hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp`,
    tag: "Ma",
    title: "97 Milliárd Dolláros Ipar",
    subtitle: "Globális piac, helyi ízek — Magyarország 3\u00a0500 fagyizója és 999 házi recept vár rád",
    accent: "#b45309",
  },
];
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import {
  Globe, MapPin, TrendingUp, Award, Users, Star,
  Clock, BookOpen, ChevronRight, BarChart2, Flame, IceCream
} from "lucide-react";

const historyJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "A fagylalt teljes története – Kínától Magyarországig",
  description: "A fagylalt több ezer éves története: az első leírástól az olasz gelato forradalmán át a magyar fagyizókultúráig. Statisztikák, személyek, ízek és rekordok.",
  author: { "@type": "Organization", name: "fagyi.com" },
  publisher: { "@type": "Organization", name: "fagyi.com" },
  datePublished: "2026-01-01",
  dateModified: "2026-06-04",
  mainEntityOfPage: { "@type": "WebPage", "@id": "https://fagyi.com/tortenet" },
};

const timeline = [
  {
    year: "618–907",
    era: "Tang-dinasztia, Kína",
    emoji: "🇨🇳",
    title: "Az első jégdesszert",
    text: "Kínai krónikák szerint Tang Tajcung császár udvarában 94 fajta, tejjel és tejjégből készített hűsítőt szolgáltak fel. Ez az első ismert írásos forrás hideg édesség fogyasztásáról a történelemben.",
  },
  {
    year: "1295",
    era: "Velence, Olaszország",
    emoji: "🇮🇹",
    title: "Marco Polo és az ázsiái titkos recept",
    text: "A legenda szerint Marco Polo hazatérve Kínából hozott magával fagylalthoz hasonló receptet. A történészek ugyan ezt vitatják, de a mítosz megteremtette az olasz–kínai kapcsolatot a fagylalt eredetében.",
  },
  {
    year: "1533",
    era: "Firenze → Párizs",
    emoji: "👑",
    title: "Medici Katalin és a krémes forradalom",
    text: "Medici Katalin, amikor II. Henrik francia király felesége lett, magával hozta firenzei cukrászait Párizsba. Az udvarban megjelent a granita és a sorbetto — ezzel az olasz fagylaltmesterség meghódította Európát.",
  },
  {
    year: "1660",
    era: "Párizs, Franciaország",
    emoji: "🍦",
    title: "Az első nyilvános fagyizó Európában",
    text: "Procopio dei Coltelli szicíliai cukrász megnyitotta a Café de Procope-ot Párizsban — Európa első nyilvános fagyizóját. Voltaire, Rousseau és Benjamin Franklin is rendszeres látogatói közé tartozott.",
  },
  {
    year: "1718",
    era: "London, Egyesült Királyság",
    emoji: "🇬🇧",
    title: "Első angol fagylalt recept",
    text: 'Mrs. Mary Eales udvari cukrász publikálta az első angol nyelvű fagylalt receptet. A recept fagylaltgép nélkül, sóval és jéggel kombinált módszerrel készítette a \u201ecream ice\u201d-t.',
  },
  {
    year: "1843",
    era: "Philadelphia, USA",
    emoji: "🇺🇸",
    title: "A fagylaltgép feltalálása",
    text: "Nancy M. Johnson feltalálta a kézi hajtású fagylaltgépet, amelyet 1843-ban szabadalmaztatott. Ez a találmány tette lehetővé, hogy a fagylalt otthon is elkészíthető legyen — és ezzel megnyílt az út a tömeges elterjedés előtt.",
  },
  {
    year: "1904",
    era: "St. Louis, USA (Világkiállítás)",
    emoji: "🍦",
    title: "A tölcsér születése",
    text: "Az 1904-es St. Louis-i Világkiállításon Ernest Hamwi szíriai ostya-árus összetekerte az ostyát, amikor szomszédja, egy fagylaltos kifogyott a tányérokból. Így jött létre véletlenszerűen a fagylaltos tölcsér.",
  },
  {
    year: "1920-as évek",
    era: "Magyarország",
    emoji: "🇭🇺",
    title: "A horvát fagyisok megérkezése",
    text: 'Dalmáciai és isztriai horvát bevándorlók tömegesen érkeztek Magyarországra a két világháború között, és megalapozták a hazai fagyis kultúrát. Nevüket máig megőrzi a köznyelv: a \u201efagyis\u201d szó eredeti viselői jobbára horvát ajkú mesterek voltak.',
  },
  {
    year: "1939",
    era: "USA",
    emoji: "🎉",
    title: "Az ipari jégkrém robbanása",
    text: "A Dairy Queen és a Howard Johnson's lánc elterjedésével a jégkrém az amerikai kultúra szerves részévé vált. A háborús évek után az amerikaiak jégkrém fogyasztása az egekbe szökött — a tábori adagok miatt a katonák hozzászoktak a napi fogyasztáshoz.",
  },
  {
    year: "1960–1980",
    era: "Olaszország",
    emoji: "🇮🇹",
    title: "A gelateria aranykor",
    text: "A háború utáni olasz gazdasági csoda idején az igazi kézműves gelateriák elterjedtek egész Európában. Az olasz fagylalt — a gelato — Európa-szerte az ízlés mércéjévé vált: kevesebb tejszín, több tej, kevesebb levegő, intenzívebb íz.",
  },
  {
    year: "2020-as évek",
    era: "Globális",
    emoji: "🌍",
    title: "A fagylalt-ipar 97 milliárd dolláros óriás",
    text: "A globális fagylalt piac értéke 2024-ben meghaladja a 97 milliárd dollárt, és évente 4–5%-kal nő. Az ázsiai piacok — különösen Kína, India és Dél-Korea — a leggyorsabb növekedést mutatják.",
  },
];

const countryTypes = [
  {
    country: "Olaszország 🇮🇹",
    type: "Gelato",
    color: "from-green-50 to-emerald-50 border-green-200",
    badge: "bg-green-600",
    icon: "🍨",
    characteristics: [
      "Kevesebb tejszín (10–15%), több teljes tej",
      "Alacsonyabb levegőtartalom (overrun: 20–30%)",
      "Magasabb tálalási hőmérséklet (−11 °C vs −18 °C)",
      "Intenzívebb, koncentráltabb ízek",
      "Nincs mesterséges szín vagy tartósítószer",
    ],
    history: "Az olasz gelato gyökerei a firenzei Reneszánszba nyúlnak vissza. Bernardo Buontalenti, Medici udvari cukrász fejlesztette ki az első sima, krémes gelato technikát 1565 körül. Az 1800-as évek végén Catania és Palermo utcáin már minden sarkon gelato-árus volt. Ma Olaszországban több mint 39 000 gelateria működik — ez Európa legsűrűbb fagylalthálózata.",
    famousFor: "Pisztácia (Bronte, Szicília), Nocciola (Piemonte), Stracciatella (Bergamo)",
  },
  {
    country: "Magyar 🇭🇺",
    type: "Fagylalt",
    color: "from-red-50 to-rose-50 border-red-200",
    badge: "bg-red-600",
    icon: "🍦",
    characteristics: [
      "Jellemzően tejszín-tej keverék alap",
      "Friss, szezonális gyümölcs betöltések",
      "Háromgombócos tölcséres tálalás a klasszikus",
      "Tejfölös-gyümölcsös ízek dominálnak",
      "Sok helyen házi vafli tölcsér",
    ],
    history: 'A magyar fagylalt kultúra horvát gyökerű. Az 1920–30-as években dalmáciai mesterek — főként Zadarból és Splitből — ezrével telepedtek le Magyarországon és nyitottak fagyizókat. A szocializmus idején az állami fagylaltozók jellegzetes kép volt — a 3 forintos gombóc az ország büszkesége volt. A rendszerváltás után megjelentek az olasz jellegű prémium gélateria-k, de az igazi \u201emagyar fagyi\u201d élménye a klasszikus utcai stand ma is él.',
    famousFor: "Mézes-dió, meggy, eper, gesztenye, túrós",
  },
  {
    country: "Horvát 🇭🇷",
    type: "Sladoled",
    color: "from-blue-50 to-cyan-50 border-blue-200",
    badge: "bg-blue-600",
    icon: "🌊",
    characteristics: [
      "Adriai stílus: friss citrus és bogyós gyümölcsök",
      "Könnyű, kevésbé zsíros alaprecept",
      "Sok vizitartalmú sorbet-variáns",
      "Tölcséres és poháros egyaránt jellemző",
      "Nyáron a turizmus mozgatóereje",
    ],
    history: "A horvát sladoled (fagylalt) a mediterrán kultúra szerves része. A dalmáciai fagyisok — akik a 20. század elején Magyarországra és Ausztriába vándoroltak — vitték szét az olasz technikát a térségben. Ma Dubrovnik és Split strandján akár 50 stand is sorjázik egymás után. A horvát fagyisok jellegzetessége, hogy nyáron a turistáknak, télen Közép-Európa nagyvárosaiban árulnak.",
    famousFor: "Limun (citrom), jagoda (eper), dinja (dinnye), višnja (meggy)",
  },
  {
    country: "Amerikai 🇺🇸",
    type: "Ice Cream",
    color: "from-blue-50 to-indigo-50 border-indigo-200",
    badge: "bg-indigo-600",
    icon: "🍨",
    characteristics: [
      "Magas tejszíntartalom (legalább 10% tejzsír)",
      "Nagy overrun: 50–100% levegő-beütés",
      "Nagyon édes, gazdag ízek",
      "Számos mix-in: cookie, brownie, candy",
      "Hatalmas adagok — tipikusan 3–4 gombóc",
    ],
    history: "Az USA az ice cream hazája tömeggyártás tekintetében. Thomas Jefferson a Monticello-ban tartott banqueteken szervált 18-féle fagylaltot már 1784-ben. Dolley Madison, az első elnök felesége az 1813-as beiktatáson eperpartéval emlékezetes lett. Az 1920-as évektől az ipari hűtéstechnika forradalmasította az ipart: a Good Humor ice cream truck, a Dairy Queen, a Baskin-Robbins mind ebből az időszakból nőtt ki. Ma az USA a világ legnagyobb jégkrém-fogyasztó országa per capita szinten.",
    famousFor: "Sundae, banana split, milkshake, mint chip, Rocky Road",
  },
  {
    country: "Osztrák 🇦🇹",
    type: "Eis / Eissalon",
    color: "from-slate-50 to-zinc-50 border-slate-200",
    badge: "bg-slate-600",
    icon: "☕",
    characteristics: [
      "Bécsi kávéházi hagyomány: Eiskaffe és Eissplitter",
      "Elegáns, pohárban tálalt sundae-variánsok",
      "Itáliai hatás erős (sok olasz eissalon Bécsben)",
      "Schlagobers (tejszínhab) kötelező kísérő",
      "Mértéktartóbb édesség, kifinomultabb tálalás",
    ],
    history: 'Bécs és az osztrák fagylalt kultúra szorosan összefonódott a kávéházi élettel. Az 1800-as évek végén olasz vándorárulók — főként trieszti és velencei mesterek — hozták az igazi fagylalt-tradíciót. A bécsi Eissalon-ok jellegzetessége, hogy olasz módra, üvegvitrinből tálalnak, de az Eiskaffe — jégkrém espresso-val és tejszínhabbal — tisztán osztrák találmány. Ma Bécsben több mint 400 fagyizó üzemel, és az \u201eEis essen gehen\u201d a nyár elmaradhatatlan rituálé.',
    famousFor: "Eiskaffe (kávéfagylalt), Marilleneis (sárgabarack), Schlagobers",
  },
];

const stats = [
  { label: "Globális jégkrém piac (2024)", value: "$97 Mrd", icon: "💰", source: "Statista" },
  { label: "Éves növekedési ráta (CAGR)", value: "4,8%", icon: "📈", source: "Grand View Research" },
  { label: "Olaszország gelateriái", value: "39 000+", icon: "🇮🇹", source: "Associazione Gelatieri" },
  { label: "USA jégkrém fogyasztás / fő", value: "22,4 liter/év", icon: "🇺🇸", source: "IDFA" },
  { label: "Magyarország ismert fagyizói", value: "~3 500", icon: "🇭🇺", source: "GKI Gazdaságkutató" },
  { label: "Kína jégkrém piaca", value: "$15 Mrd", icon: "🇨🇳", source: "Euromonitor" },
  { label: "Világ legdrágább fagylaltja", value: "$1 000 / gombóc", icon: "👑", source: "Guinness" },
  { label: "Átlagos fagylalt kalória / gombóc", value: "137 kcal", icon: "🔥", source: "USDA" },
];

const topCountries = [
  { country: "USA", value: 22.4, color: "bg-blue-500", flag: "🇺🇸" },
  { country: "Ausztrália", value: 18.0, color: "bg-yellow-500", flag: "🇦🇺" },
  { country: "Norvégia", value: 17.2, color: "bg-red-500", flag: "🇳🇴" },
  { country: "Svédország", value: 16.5, color: "bg-blue-400", flag: "🇸🇪" },
  { country: "Svájc", value: 15.8, color: "bg-red-400", flag: "🇨🇭" },
  { country: "Finnország", value: 14.5, color: "bg-blue-300", flag: "🇫🇮" },
  { country: "Olaszország", value: 12.4, color: "bg-green-500", flag: "🇮🇹" },
  { country: "Magyarország", value: 8.2, color: "bg-rose-500", flag: "🇭🇺" },
  { country: "Kína", value: 5.3, color: "bg-red-600", flag: "🇨🇳" },
  { country: "India", value: 2.1, color: "bg-orange-500", flag: "🇮🇳" },
];

const maxVal = topCountries[0].value;

const masters = [
  {
    name: "Bernardo Buontalenti",
    years: "1531–1608",
    country: "Firenze, Olaszország",
    emoji: "🎨",
    title: "A gelato atyja",
    gradient: "from-amber-400 to-orange-500",
    bg: "bg-amber-50",
    text: "A firenzei Mediciek udvari cukrásza és tervező-géniusza. Ő fejlesztette ki az első sima, krémes fagylalt-alapot, amelyet a fejedelmek banquetjein tálalt. Nevéhez fűződik a „crema alla Buontalenti\" — egy vaníliás-tojásos gelato, amelyet Firenzében ma is készítenek.",
  },
  {
    name: "Procopio dei Coltelli",
    years: "1651–1727",
    country: "Szicília → Párizs",
    emoji: "☕",
    title: "Az első nyilvános fagyizó alapítója",
    gradient: "from-stone-500 to-stone-700",
    bg: "bg-stone-50",
    text: "Szicíliai születésű vándorcukrász, aki 1686-ban Párizsban megnyitotta a Café de Procope-ot — Európa leghíresebb fagyizóját. Az üzlet ma is létezik Párizsban, és a világ legrégebben működő vendéglátóhelyei között tartják számon.",
  },
  {
    name: "Nancy M. Johnson",
    years: "1794–1890",
    country: "Philadelphia, USA",
    emoji: "⚙️",
    title: "A fagylaltgép feltalálója",
    gradient: "from-blue-400 to-indigo-600",
    bg: "bg-blue-50",
    text: "Az egyszerű háziasszony, aki 1843-ban szabadalmaztatta a kézi hajtású fagylaltgépet, forradalmasította az ipart. Találmánya előtt a fagylalt napokig tartó munkával készült, utána bárki elkészíthette otthon néhány óra alatt.",
  },
  {
    name: "Ernest Hamwi",
    years: "1876–1943",
    country: "Szíria → USA",
    emoji: "🍦",
    title: "A fagylalttölcsér feltalálója",
    gradient: "from-yellow-400 to-amber-500",
    bg: "bg-yellow-50",
    text: "Az 1904-es St. Louis-i világkiállításon Hamwi zseniális rögtönzéssel tekerte össze az ostya-lapját, hogy segítse elfogyott tányéros szomszédját. Ez a véletlen pillanat szülte a világ első fagylaltos tölcsérét — ma már elképzelhetetlen nélküle a nyár.",
  },
  {
    name: "Tom Carvel",
    years: "1906–1990",
    country: "Görögország → USA",
    emoji: "🏪",
    title: "A soft-serve fagylalt mestere",
    gradient: "from-pink-400 to-rose-600",
    bg: "bg-pink-50",
    text: "Görög bevándorló, aki 1934-ben autopech miatt megállíttatta teherautóját és egy hétvégi nyaralótelepen eladta az olvadó fagylaltját. A sikeren felbuzdulva kitalálta a soft-serve technológiát és megalapította a Carvel Ice Cream láncolatot.",
  },
  {
    name: "Irvine Robbins & Burton Baskin",
    years: "1917–2008 / 1913–1967",
    country: "USA",
    emoji: "🍨",
    title: "A 31 íz legendái",
    gradient: "from-violet-500 to-purple-700",
    bg: "bg-violet-50",
    text: 'Sógorok, akik 1945-ben alapítottak egy kis fagyizót azzal a mottóval: minden hónapban legalább egy új ízt. A Baskin-Robbins ma 7 500+ üzlettel 50+ országban jelen van, és összesen több mint 1 000 különböző ízt hozott létre — az eredeti \u201e31 íz havonként egy próbálhatónak\u201d koncepcióból.',
  },
];

const italyDebate = [
  {
    pro: true,
    point: "Kevesebb levegő = intenzívebb íz",
    detail: "Az olasz gelato overrun-ja 20–35%, míg az ipari jégkrémé elérheti a 100%-ot. Ez azt jelenti, hogy grammra kétszer annyi valódi anyag van egy gombóc gelatóban.",
  },
  {
    pro: true,
    point: "Friss, napi alapanyagok",
    detail: "A hagyományos gelateria naponként friss anyagból készíti az adagokat. Nincs tartósítószer, nincs stabilizátor — csak tej, tojás, gyümölcs és cukor.",
  },
  {
    pro: true,
    point: "Magasabb tálalási hőmérséklet",
    detail: "−11 °C helyett −7–9 °C körül tárolják, ami krémesebbé teszi, könnyebben felszabadítja az aromaanyagokat és ideálisabb élményt nyújt.",
  },
  {
    pro: false,
    point: 'A \u201egelato\u201d márkanév elterjedt',
    detail: 'Sokan minden fagylaltot \u201egelatónak\u201d neveznek, ami marketingfogás. Az olasz módszer nem automatikusan jobb — sok közepes gelateria is van Olaszországban.',
  },
  {
    pro: false,
    point: "A helyi gyümölcsöt nem veri az olasz",
    detail: "Egy Magyarországon, helyi szamócával és házi tejjel frissen készített eper-sorbet sokszor finomabb, mint az importból készült \u201eolasz stílusú\u201d változat.",
  },
  {
    pro: false,
    point: "Az ízlés szubjektív",
    detail: "Az észak-európai és amerikai kutatások szerint az emberek 58%-a preferálja az édesebb, levegősebb ice cream-t a sűrűbb gelatóval szemben. Egyik sem jobb — más az ízlés.",
  },
];

export default function History() {
  return (
    <>
      <SEOHead
        title="A Fagylalt Története – Kínától Magyarországig | Teljes Kalauz"
        description="A fagylalt több ezer éves teljes története: az első kínai jégdesszerttől az olasz gelato forradalmán át a magyar fagyizó kultúráig. Statisztikák, mesterek, ízek és rekordok."
        keywords="fagylalt története, jégkrém történelem, gelato eredete, magyar fagylalt kultúra, horvát fagyis, olasz fagylalt, fagyizók száma, legjobb fagylalt ország, fagylalt statisztika"
        canonical="/tortenet"
        jsonLd={historyJsonLd}
      />

      <div className="min-h-screen bg-white">

        <PageHeroSlider slides={ENCIKLOPEDIA_SLIDES} />

        <div className="container mx-auto px-4 py-16 max-w-5xl">

          <AdZone type="leaderboard" />

          {/* ── Bevezetés ──────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-6">
              🍦 Mikor és hol ették az első fagylaltot?
            </h2>
            <p className="text-muted-foreground leading-relaxed text-lg mb-4">
              A fagylalt és a jégdesszert nem modern találmány. Az ember ösztönösen kereste a hűsítő élményt, amióta tudja, hogy a hó és a gyümölcslé kombinálható. Az első írott forrás a <strong>Tang-dinasztia korából</strong> (618–907 Kr.u.) származik, ahol a kínai udvar 94-féle, tejből és jégből készített hűsítőt tartott nyilván. Ez nem volt pontosan az a fagylalt, amit ma ismerünk — inkább jégsörbet stílusú desszert volt —, de az alapgondolat azonos: hideg, édes, élvezetes.
            </p>
            <p className="text-muted-foreground leading-relaxed text-lg mb-4">
              Az arab kultúrában a <strong>sarbat</strong> (amelyből a „sörbet" szavunk ered) már a 9. századtól ismert. Bagdadban és Kairóban cukorsziruppal hűtött jeges italokat árusítottak az utcákon — ez volt a modern sorbet közvetlen elődje. A kereskedők útján ez az ízlés és technika az Oszmán Birodalmon át eljutott az itáliai városállamokba, ahol aztán forradalmasodott.
            </p>
            <p className="text-muted-foreground leading-relaxed text-lg mb-4">
              <strong>Olaszországban</strong> a 16. századi Firenzében következett be a valódi áttörés. Bernardo Buontalenti, a Medici-ek udvarában dolgozó cukrász-zseni volt az, aki először kombinálta a tojást, a tejszínt, a cukrot és a jeget olyan módon, amely a mai gelato alapját adja. Amikor Medici Katalin 1533-ban Párizsba ment, magával vitte a firenzei cukrászmestereket — és így kezdte meghódítani a fagylalt egész Európát.
            </p>
          </motion.section>

          {/* ── Idősor ─────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-10 flex items-center gap-3">
              <Clock className="text-primary w-8 h-8" />
              A fagylalt idővonala
            </h2>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-accent to-primary/20 hidden md:block" />
              <div className="space-y-6">
                {timeline.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.04 }}
                    className="md:pl-16 relative"
                  >
                    <div className="hidden md:flex absolute left-0 top-1 w-12 h-12 rounded-full bg-primary/10 border-2 border-primary items-center justify-center text-xl">
                      {item.emoji}
                    </div>
                    <div className="bg-white border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                          {item.year}
                        </span>
                        <span className="text-xs text-muted-foreground font-medium">{item.era}</span>
                        <span className="md:hidden text-xl">{item.emoji}</span>
                      </div>
                      <h3 className="text-lg font-sans font-bold text-foreground mb-2">{item.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{item.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* ── YouTube video ──────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-4 flex items-center gap-3">
              <BookOpen className="text-primary w-8 h-8" />
              A fagylalt rövid dokumentumfilm-összefoglalója
            </h2>
            <p className="text-muted-foreground mb-6">
              Nézd meg ezt a rövid, könnyen érthető áttekintőt arról, hogyan lett a kínai jégdesszertből a ma ismert globális édesség.
            </p>
            <a
              href="https://www.youtube.com/watch?v=AYc2gEIflwA"
              target="_blank"
              rel="noopener noreferrer"
              className="block relative aspect-video rounded-2xl overflow-hidden shadow-xl border border-border group"
            >
              <img
                src="/images/fagylalt_receptek_jegkrem_fagyi/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp"
                alt="A fagylalt teljes története — videó"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-4">
                <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300">
                  <svg viewBox="0 0 24 24" className="w-10 h-10 text-red-600 fill-current ml-1">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
                <p className="text-white font-bold text-lg drop-shadow">Megtekintés YouTube-on →</p>
              </div>
            </a>
          </motion.section>

          <AdZone type="leaderboard" />

          {/* ── Magyar történet ────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-6 flex items-center gap-3">
              <MapPin className="text-primary w-8 h-8" />
              🇭🇺 Magyarország és a fagylalt — különleges kapcsolat
            </h2>
            <div className="grid md:grid-cols-2 gap-8 mb-10">
              <div>
                <img
                  src="/images/fagylalt_receptek_jegkrem_fagyi/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp"
                  alt="Kézműves gelato fagyizó vitrin — gombócok sorban"
                  loading="lazy"
                  width={600}
                  height={256}
                  className="w-full h-64 object-cover rounded-2xl shadow-lg"
                />
              </div>
              <div className="flex flex-col justify-center">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { num: "~3 500", label: "Ismert fagyizó Magyarországon" },
                    { num: "1920-as", label: "Évek: a horvát hullám" },
                    { num: "3 Ft", label: "Volt egy gombóc ára 1970-ben" },
                    { num: "8,2 liter", label: "Átlagos éves fogyasztás/fő" },
                  ].map((s) => (
                    <div key={s.label} className="bg-primary/5 rounded-2xl p-4 text-center">
                      <div className="text-2xl font-bold text-primary">{s.num}</div>
                      <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-4 text-muted-foreground text-lg leading-relaxed">
              <p>
                Magyarország és a fagylalt kapcsolata egyedi Közép-Európában. A 20. század elején <strong>dalmáciai és isztriai horvát mesterek</strong> tömegével vándoroltak be, és alapozták meg a hazai fagyizókultúrát. Ezek a mesterek a velencei és dalmát sorbetto-hagyományt hozták magukkal, amelyet a magyaros alapanyagokhoz — meggy, őszibarack, dió — igazítottak.
              </p>
              <p>
                A <strong>szocializmus</strong> idején a fagyizók állami kézbe kerültek. A három gombócos tölcsér 3 forintért ikonikus szimbólummá vált — soha nem volt jobb üzlet. Az 1970-es évek Magyar Fagylaltozó Vállalata standardizálta az ízeket és az adagokat, de paradox módon ezzel egy tömegesen elérhető, mégis szeretett kultúrát teremtett.
              </p>
              <p>
                A <strong>rendszerváltás után</strong> az olasz stílusú gelaterik jelentek meg — főként Budapesten. Ma a legismertebb prémium fagyizók (Mókus, Fragola, Gelarto Rosa) stílusban versenyeznek az olasz originálisokkal. A hagyományos utcai fagyisstand azonban nem tűnt el: Balaton, Tisza-tó, Hajdúszoboszló partján ma is sorban állnak a nyaralók a háromgombócos tölcsérért.
              </p>
              <p>
                Becslések szerint Magyarországon <strong>3 000–4 000 fagyizóhely</strong> működik — beleértve az utcai standokat, a strandos büféket, az üzletlánc-kirendeltségeket és a kézműves gelateriákat. Ez a szám minden nyáron nő, és a kereslet egyértelműen a prémium, kézműves irányba tolódik.
              </p>
            </div>
          </motion.section>

          {/* ── Ország típusok ──────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-4 flex items-center gap-3">
              <Globe className="text-primary w-8 h-8" />
              Fagylalt típusok országonként
            </h2>
            <p className="text-muted-foreground text-lg mb-10">
              Magyar, horvát, olasz, amerikai, osztrák — mind más alapanyagot, más technikát és más kultúrát képvisel. Egy összehasonlítás.
            </p>
            <div className="space-y-6">
              {countryTypes.map((ct, i) => (
                <motion.div
                  key={ct.country}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className={`border rounded-2xl p-6 bg-gradient-to-r ${ct.color}`}
                >
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="text-3xl">{ct.icon}</span>
                    <h3 className="text-xl font-sans font-bold text-foreground">{ct.country}</h3>
                    <span className={`text-white text-xs font-bold px-3 py-1 rounded-full ${ct.badge}`}>
                      {ct.type}
                    </span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">Jellemzők</p>
                      <ul className="space-y-1">
                        {ct.characteristics.map((c) => (
                          <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <ChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">Történet</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{ct.history}</p>
                      <p className="text-xs font-medium text-primary mt-3">
                        🌟 Legismertebb: {ct.famousFor}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ── Statisztikák ────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-4 flex items-center gap-3">
              <BarChart2 className="text-primary w-8 h-8" />
              Fagylalt statisztikák a világ tíz legmegbízhatóbb forrásából
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Számok, amelyek megmutatják, milyen óriási ipar áll a kedvenc nyári édességed mögött.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
              {stats.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-white border border-border rounded-2xl p-5 text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className="text-2xl font-bold text-primary mb-1">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                  <div className="text-[10px] text-muted-foreground/60 mt-1">Forrás: {s.source}</div>
                </motion.div>
              ))}
            </div>

            {/* Bar chart */}
            <h3 className="text-xl font-sans font-bold text-foreground mb-4">
              🏆 Fagylalt fogyasztás fejenként (liter/év) — Top 10 ország
            </h3>
            <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-3">
              {topCountries.map((c, i) => (
                <div key={c.country} className="flex items-center gap-3">
                  <span className="text-xl w-6 text-center">{c.flag}</span>
                  <span className="w-24 text-sm font-medium text-foreground text-right">{c.country}</span>
                  <div className="flex-1 bg-muted rounded-full h-5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(c.value / maxVal) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.06, duration: 0.7 }}
                      className={`h-full rounded-full ${c.color}`}
                    />
                  </div>
                  <span className="text-sm font-bold text-foreground w-14 text-right">{c.value} l</span>
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground pt-2">
                Forrás: IDFA (International Dairy Foods Association), Statista 2024. Az adatok a teljes jégkrém kategóriára vonatkoznak, beleértve a gépi és ipari termékeket.
              </p>
            </div>
          </motion.section>

          {/* ── Ahol nem szeretik ────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20 bg-slate-50 rounded-3xl p-8 border border-slate-200"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-6 flex items-center gap-3">
              <Flame className="text-orange-500 w-8 h-8" />
              Ahol a fagylalt nem hódított — és miért
            </h2>
            <div className="grid md:grid-cols-2 gap-6 text-muted-foreground text-base leading-relaxed">
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🌏 Dél-Ázsia és Délkelet-Ázsia egy része</h3>
                <p>
                  India, Banglades és részben Indonézia tradicionális édesség kultúrájában a hideg desszert nem volt elterjedt. Ennek részben technikai oka van: a hűtési infrastruktúra a vidéki területeken sokáig hiányzott. Emellett a tejészékenység aránya egyes dél-ázsiai populációkban magasabb, mint az európaiaknál. Ugyanakkor Indiában mára virágzó jégkrém ipar alakult ki — a Kwality és a Amul márkák százmilliókhoz jutnak el.
                </p>
              </div>
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🥛 Laktóz-érzékenység és kultúra</h3>
                <p>
                  Kelet-Ázsia egyes részein — főként Kínában és Japánban — a felnőtt laktózintolerancia aránya eléri a 90%-ot. Ez sokáig gátolta a hagyományos tejalapú fagylalt elterjedését. Japánban azonban növényi tejalapú és gyümölcssorbetek révén kialakult egy egyedi fagylaltkultúra: a mochi ice cream, a matcha-fagylalt és a taiyaki töltött ostya a világ legkreatívabb fagylalt-termékei közé tartoznak.
                </p>
              </div>
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🏜️ Szubszaharai Afrika</h3>
                <p>
                  Az alacsony átlagjövedelem, a megbízhatatlan áramellátás és a hűtési infrastruktúra hiánya miatt a jégkrém fogyasztás rendkívül alacsony. Ugyanakkor Nigériában, Kenyában és Dél-Afrikában az urbanizációval és a GDP-növekedéssel párhuzamosan robbanásszerűen nő a kereslet — a Nestlé és az Unilever aktívan terjeszkedik ezen a piacon.
                </p>
              </div>
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">📉 Téli piacok korlátai</h3>
                <p>
                  Szibéria, Skandinávia és Kanada természeti adottságai ellenére magasabb fogyasztást mutatnak, mint a mediterrán országok. Ez egy paradox jelenség: a hideg éghajlat szokásosabbá teszi a hideg ételt („mindig hideg van, a jégkrémtől sem leszel hidegebb"). Norvégia például a világ második legnagyobb fejenként mért jégkrém-fogyasztója, 18 liter/fő/évvel.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ── Olasz vita ──────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-4 flex items-center gap-3">
              <Star className="text-yellow-500 w-8 h-8" />
              Tényleg a legjobb az olasz fagylalt?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Ez az egyik leggyakoribb kérdés a fagylalt világában. Az igazság — mint általában — árnyaltabb.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {italyDebate.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className={`rounded-2xl p-5 border ${
                    item.pro
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">{item.pro ? "✅" : "❌"}</span>
                    <div>
                      <p className="font-bold text-foreground mb-1">{item.point}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="mt-8 bg-amber-50 border border-amber-200 rounded-2xl p-6">
              <p className="text-amber-900 font-medium text-lg">
                🏆 <strong>A végeredmény:</strong> Az olasz gelato technikailag kiemelkedő, ha friss alapanyagból, mesterien, napi szinten készítik. De a „legjobb" fagylalt mindig az lesz, amelyiket frissen, szeretettel és a legjobb helyi alapanyagokból csináltak — legyen az egy budai gelato bar, egy balatoni utcai stand vagy egy velencei piazza sarkán lévő gelateria.
              </p>
            </div>
          </motion.section>

          {/* ── Régi képek ──────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-4 flex items-center gap-3">
              <IceCream className="text-primary w-8 h-8" />
              Így árulták régen a fagylaltot
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Mielőtt a hűtőgép mindenütt elterjedt volna, a fagylalt luxuscikk volt — és árusítása komoly logisztikai kihívást jelentett.
            </p>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                {
                  src: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_gomboc_tipp_elegans_jegkrem_fagyi.com.webp",
                  caption: "Kézműves gelato-gombócok a hagyományos olasz vitrinben",
                },
                {
                  src: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.webp",
                  caption: "Fagylalt kanalazás — így adagoltak régen és ma is a kézműves fagyizókban",
                },
                {
                  src: "/images/fagylalt_receptek_jegkrem_fagyi/tolcseres_fagylalt_jegkrem_waffle_hideg_desszert_fagyi.com.webp",
                  caption: "Tölcséres fagylalt — az 1904-es találmány, amely örökre megváltoztatta az árusítást",
                },
              ].map((img, i) => (
                <div key={i} className="rounded-2xl overflow-hidden shadow-md">
                  <img
                    src={img.src}
                    alt={img.caption}
                    loading="lazy"
                    width={400}
                    height={208}
                    className="w-full h-52 object-cover"
                  />
                  <div className="bg-white p-3 border-t border-border">
                    <p className="text-xs text-muted-foreground">{img.caption}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4 text-muted-foreground text-lg leading-relaxed">
              <p>
                Az ipari hűtéstechnika előtt a fagylalt elkészítése és szállítása komoly logisztikai feladat volt. A jégbányászok a tél folyamán természetes tavakból és folyókból vágtak ki jégtömböket, amelyeket <strong>fűrészporba csomagolva</strong> tároltak speciális jéghazakban — néha egész nyárig megőrizve a hideget. Ebből a jégből hűtötték a fagylalt alapanyagát.
              </p>
              <p>
                Olasz és horvát vándorárusok <strong>kézzel tolt, szigetelt fából készült kocsikon</strong> árulták a fagylaltot az utcákon. A kocsi aljában jég volt, rajta a fagylalt tartályok, felül a tölcsérek. A mesterek naponta gyalogolva tudtak néhány kilométeres körzetben árusítani, mielőtt a fagylalt megolvadt.
              </p>
              <p>
                Az 1920–30-as évek Magyarországán a <strong>„fagyis horvát"</strong> egy köznyelvi kifejezéssé vált, utalva az akkori bevándorló mesterekre. Jellegzetes öltözetük — fehér köpeny, szalmakalap — egységes képet adott az utcai árusoknak, akik a Városliget, a Margitsziget és az aluljárók környékén kínálták portékájukat.
              </p>
            </div>
          </motion.section>

          {/* ── Mesterek ────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-4 flex items-center gap-3">
              <Award className="text-primary w-8 h-8" />
              A fagylalt nagymesterei — akiket ismerni kell
            </h2>
            <p className="text-muted-foreground text-lg mb-10">
              Ezek az emberek formálták a fagylalt világát — és nélkülük nem ugyanaz az édesség lenne, amit ma ismerünk.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {masters.map((m, i) => (
                <motion.div
                  key={m.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
                >
                  <div className={`relative h-36 bg-gradient-to-br ${m.gradient} flex flex-col items-center justify-center gap-2`}>
                    <span className="text-5xl drop-shadow">{m.emoji}</span>
                    <div className="text-center px-4">
                      <p className="text-white/80 text-xs">{m.country} · {m.years}</p>
                      <h3 className="text-white font-sans font-bold text-sm leading-tight mt-0.5">{m.name}</h3>
                    </div>
                  </div>
                  <div className={`p-4 ${m.bg}`}>
                    <span className="text-xs font-bold text-primary uppercase tracking-wide">{m.title}</span>
                    <p className="text-muted-foreground text-sm mt-2 leading-relaxed">{m.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ── Jövő ────────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20 bg-gradient-to-br from-primary/5 to-accent/5 rounded-3xl p-8 border border-primary/15"
          >
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-6 flex items-center gap-3">
              <TrendingUp className="text-primary w-8 h-8" />
              A fagylalt jövője — 2030-ig és azon túl
            </h2>
            <div className="grid md:grid-cols-2 gap-6 text-muted-foreground text-base leading-relaxed">
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🌱 Növényi alapú forradalom</h3>
                <p>
                  A tejalapú jégkrém fogyasztása stagnál a fejlett piacokon, míg a növényi bázisú alternatívák évi 12–15%-kal nőnek. Zab tej, kókusztej, rizs tej és mandula tej alapon egyre jobb textúrájú és ízű termékek jelennek meg. 2030-ra az elemzők szerint a növényi fagylalt a teljes piac 30%-át fogja adni.
                </p>
              </div>
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🧬 Folyékony nitrogén és molekuláris</h3>
                <p>
                  A luxusgasztronómia megtalálta a fagylaltot: a Heston Blumenthal-féle molekuláris konyha technikái, mint a folyékony nitrogénnel (-196 °C) egyenletesen fagyasztott mikrogömb-fagylalt, ma már egyes high-end éttermek menüjén szerepel. Ezek a technikák valószínűleg lefelé szivárognak a prémium kézműves piacra is.
                </p>
              </div>
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🤖 AI és personalizáció</h3>
                <p>
                  Japánban és Dél-Koreában már léteznek olyan fagylalt-automaták, amelyek a vásárló ízprofiljára szabottan nyomtatják ki a fagylaltot 3D technológiával. Személyre szabott kalóriabevitel, allergiák kizárása, teljesen egyedi ízprofil — ez a jövő képe.
                </p>
              </div>
              <div>
                <h3 className="font-sans font-bold text-foreground text-lg mb-3">🌍 Ázsiai piacok fellendülése</h3>
                <p>
                  Kína, India és Indonézia együttesen több mint 3 milliárd potenciális fogyasztót jelent. A jövedelemnövekedéssel párhuzamosan az éves fogyasztás drámaian nő. Kína már a világ legnagyobb jégkrém piaca abszolút értéken — és még korántsem telített.
                </p>
              </div>
            </div>
          </motion.section>

          <AdZone type="leaderboard" />

          {/* ── Összefoglaló CTA ─────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 text-center"
          >
            <div className="bg-gradient-to-br from-primary to-accent rounded-3xl p-10 text-white">
              <div className="text-5xl mb-4">🍦</div>
              <h2 className="text-3xl font-sans font-bold mb-4">
                Most, hogy tudod a történetét — ideje elkészíteni!
              </h2>
              <p className="text-white/80 text-lg mb-6 max-w-xl mx-auto">
                999 recept vár rád — klasszikus vaníliástól a különleges fekete szezám gelatóig. Melyiket próbálod ki először?
              </p>
              <a
                href="/receptek"
                className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-full text-lg hover:bg-white/90 transition-colors shadow-lg"
              >
                Felfedezem a recepteket <ChevronRight className="w-5 h-5" />
              </a>
            </div>
          </motion.section>

        </div>
      </div>
    </>
  );
}
