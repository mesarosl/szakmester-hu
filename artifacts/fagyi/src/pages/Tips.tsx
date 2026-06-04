import { motion } from "framer-motion";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const tips = [
  {
    id: 1,
    title: "A tökéletes krémes alap titka: Crème Anglaise",
    category: "Technika",
    readTime: "5 perc",
    description: "A legtöbb krémes fagylalt alapja a tojásos főzött krém. Megtanítjuk lépésről-lépésre, hogyan főzd le 82°C-ra anélkül, hogy megzabálnád a tojásokat.",
    tips: [
      "Mindig mérj hőmérővel — a 82°C az arany középút",
      "Ha nincs hőmérőd: a krém akkor kész, ha befedi a kanál hátát",
      "Mindig szűrd le a kész krémet — eltávolítja a koagulált tojást",
      "Hűtsd le jégfürdőben, hogy ne melegedjen tovább",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
  },
  {
    id: 2,
    title: "Fagylaltgép nélkül is krémes: 3 módszer",
    category: "Gép nélkül",
    readTime: "7 perc",
    description: "Nincs fagylaltgéped? Nem baj! Háromféle módszerrel is készíthetsz otthon krémes fagyit anélkül, hogy jégkristályossá válna.",
    tips: [
      "Parfé technika: a felvert tojás és tejszín nem kristályosodik",
      "2 óránkénti felkeverés mélyhűtőben — fárasztó, de működik",
      "Konyhai robotgépben simára turmixolt banán — 1 hozzávalóból kész",
      "Sűrített tejből felvert krémes alap — szuper egyszerű",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_gepnelkul_tipp_hazijegkrem_gep_nelkul_modszer_fagyi.com.png",
  },
  {
    id: 3,
    title: "Miért lett jégkristályos a fagyid? Okok és megoldások",
    category: "Hibakeresés",
    readTime: "4 perc",
    description: "A jégkristályos fagylalt a legtöbb kezdő problémája. Néhány egyszerű trükkel megelőzhető — és ha már megtörtént, megmenthető.",
    tips: [
      "Hűtsd le az alapot teljesen mielőtt fagylaltozod",
      "Cukor, alkohol és glükóz alacsonyabb fagypontot adnak",
      "A fagylalt miután megdermed, tárolj fóliával lefedve",
      "Ha kristályos lett: olvaszd fel kicsit és merd le újra gépben",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
  },
  {
    id: 4,
    title: "Szezonális gyümölcsök: mikor melyiket?",
    category: "Alapanyagok",
    readTime: "6 perc",
    description: "A legjobb fagylalt a legjobb alapanyagból készül. Megtanítjuk, mikor érdemes melyik gyümölcsöt begyűjteni — és hogyan konzerváld télire.",
    tips: [
      "Eper: május-június csúcs, utána fagyasztva is kiváló",
      "Barack: július-augusztus, érésnél legízletesebb",
      "Málna: június-szeptember, fagyaszthatóak kiválóan",
      "Szilva: augusztus-szeptember, sütőben karamellizálandó",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_gyumolcs_tipp_friss_szezonalis_jegkrem_fagyi.com.png",
  },
  {
    id: 5,
    title: "Cukor szerepe és helyettesítői: édes tudás",
    category: "Alapanyagok",
    readTime: "8 perc",
    description: "A cukor nem csak édesít — csökkenti a fagypontot és adja a krémes textúrát. Ismerd meg az egyes cukorféléket és egészséges helyettesítőiket.",
    tips: [
      "Glükózszirup: rugalmasabbá teszi a fagyit, csökkenti a kristályosodást",
      "Juharcukor: karamelles mellékízt ad és kiválóan működik",
      "Méz: természetes, de erős ízű — 30%-al kevesebbet adj mint a kristálycukorból",
      "Eritritol: 1:1 cukor arányban, fagypontot viszont kevésbé csökkenti",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_vanilia_tipp_bourbon_madagascar_jegkrem_fagyi.com.png",
  },
  {
    id: 6,
    title: "Hogyan díszítsd profiként a fagyidat?",
    category: "Prezentáció",
    readTime: "5 perc",
    description: "A szem is eszik! Megtanítjuk a profi fagylaltosok trükkjeit: honnan gombócolj, hogyan díszíts és hogyan fényképezz instagramra méltó fagyit.",
    tips: [
      "Meleg vízbe mártott gombócolóval mindig tökéletes a gombóc",
      "Friss gyümölcsök és morzsák az utolsó pillanatban kerüljenek rá",
      "Természetes fények az ablak mellett — fagylalt fotózáshoz ideális",
      "Kontraszt: sötét tálban a pasztell fagylalt jobban érvényesül",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_gomboc_tipp_elegans_jegkrem_fagyi.com.png",
  },
  {
    id: 7,
    title: "Vegán és laktózmentes fagylalt: nem kell lemondani!",
    category: "Diéta",
    readTime: "6 perc",
    description: "Tejérzékeny vagy vegán vagy? Bemutatjuk a legjobb tejhelyettesítőket és azok viselkedését fagyiban.",
    tips: [
      "Kókusztej: a leggazdagabb, legkrémesebb tej alternatíva",
      "Cashew tej: neurálisan ízletes, bármi ízesíthető",
      "Mandulattej: alacsonyabb zsírtartalom, vékonyabb állag",
      "Zabtej: édes mellékíz, kiváló sorbethez",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
  },
  {
    id: 8,
    title: "Az 5 legjobb ízpárosítás a fagylaltban",
    category: "Ízesítés",
    readTime: "4 perc",
    description: "Néhány klasszikus párosítás annyira tökéletes, hogy nem szabad módosítani. Bemutatjuk a top 5-öt és azt is, miért működnek.",
    tips: [
      "Csokoládé + málna: savas és keserű tökéletes egyensúlya",
      "Vanília + karamell: az alapok mesterpárosítása",
      "Citrom + levendula: provence-i elegancia",
      "Pisztácia + rózsa: perzsa ihletésű luxus",
      "Eper + bazsalikom: friss és meglepő, de imádni fogod",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_fuzszer_tipp_exotic_jegkrem_fagyi.com.png",
  },
  {
    id: 9,
    title: "Hogyan tárold a házi fagyidat?",
    category: "Tárolás",
    readTime: "3 perc",
    description: "A házi fagylalt gyorsabban kristályosodik mint a bolti. Néhány egyszerű módszerrel megelőzheted és hetekig élvezheted.",
    tips: [
      "Tárold légmentesen záródó dobozban — az oxigén kristályosít",
      "Tegyen egyenes fóliát a fagylalt felszínére a dobozban",
      "-18°C ideális; a hőmérséklet-ingadozás rontja a textúrát",
      "Legjobb a fogyasztást legtöbb 2 héten belül befejezni",
    ],
    image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_doboz_tipp_helyes_tarolás_jegkrem_fagyi.com.png",
  },
  {
      id: 10,
      title: "Profi gombócolás titka",
      category: "Technika",
      readTime: "3 perc",
      description: "A tökéletes gombóc nem véletlen — megtanítjuk a profi fogásokat meleg vízben tartott kanalakkal és helyes nyomással.",
      tips: [
        "Merítsd a gombócolót meleg (nem forró) vízbe minden gombóc előtt",
      "Nyomd a kanalat a fagyihoz, ne húzd — így gömbölyűbb lesz",
      "−12°C körüli hőmérsékletnél a legjobb gombócolni",
      "Két kanállal formálj kereksebb gombócot",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 11,
      title: "Tempering: csokoládé mártás tökéletesen",
      category: "Technika",
      readTime: "6 perc",
      description: "Ha csokiba mártod a fagyidat, a temperálás elengedhetetlen — ropogósan törik, nem olvad azonnal.",
      tips: [
        "Olvasd 45°C-ra, hűtsd 27°C-ra márványlapon",
      "Melegítsd vissza 31-32°C-ra és merítsd bele az ételt",
      "Kakóvaj tartalom min. 30% kell a jó tempering-hez",
      "Ha sikertelen: adj hozzá 1 ek. kókuszolajat",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.png",
    },
  {
      id: 12,
      title: "Overrun: levegő a fagylaltban",
      category: "Technika",
      readTime: "5 perc",
      description: "Az overrun az a levegőmennyiség, amit beleverünk a fagyiba gépelés közben — ettől lesz könnyű vagy tömör.",
      tips: [
        "Házi gép: 25-50% overrun az ideális tartomány",
      "Gelato: 20-25% — tömörebb, sűrűbb textúra",
      "Soft serve: 60-100% — könnyű, habos",
      "Lassabb gép = kevesebb levegő = sűrűbb gelato",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_levegoztes_overrun_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 13,
      title: "Homogenizálás: miért fontos?",
      category: "Technika",
      readTime: "4 perc",
      description: "A tejzsír részecskék egyenletes eloszlása a kulcsa a sima, krémes textúrának — megtanítjuk, hogyan érheted el otthon.",
      tips: [
        "Mindig keverd el jól az alap hozzávalókat, mielőtt hűtöd",
      "Botmixer 30 másodpercig egyenletes emulziót hoz létre",
      "Tej + tejszín: legalább 10 percig együtt főzzük",
      "Kihűlés előtt szűrd át egy finom szitán",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 14,
      title: "Aging: miért pihentessük az alapot?",
      category: "Technika",
      readTime: "5 perc",
      description: "A profi fagylaltosok 4-24 óráig pihentetik (aging) az alapot — ez mélyebb ízt és jobb textúrát ad.",
      tips: [
        "Minimum 4 óra hűtőben, de 12-24 óra az optimális",
      "Aging alatt a zsírglobulusok megszilárdulnak",
      "Az aging után az alap simább, egyenletesebb lesz",
      "Aging előtt mindig szűrd le az alap krémet",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 15,
      title: "Cukor nélküli édesítők fagy pontja",
      category: "Technika",
      readTime: "7 perc",
      description: "Az eritritol, xilitol és stevia különbözőképpen viselkednek fagyasztáskor — fontos tudni a különbséget.",
      tips: [
        "Eritritol: hasonló fagypontsüllyesztő mint a cukor",
      "Xilitol: valamivel jobb fagypontsüllyesztő",
      "Stevia: nem süllyeszt fagypontot — kombinálni kell",
      "Monk fruit: steviához hasonlóan viselkedik",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.png",
    },
  {
      id: 16,
      title: "Emulgeálószerek otthon",
      category: "Technika",
      readTime: "6 perc",
      description: "A tojássárgája a legjobb természetes emulgeátor, de vannak más trükök is a krémes textúra eléréséhez.",
      tips: [
        "Tojássárgája: 1-3% elég a krémes állaghoz",
      "Lecitin (napraforgó): vegán és hatékony alternatíva",
      "Xantán gumi: kevés (0,1%) sokat javít a textúrán",
      "Agar-agar: melegítős gélek fagylalt stabilizálásához",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_levegoztes_overrun_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 17,
      title: "Csokoládé beépítése fagylaltba",
      category: "Technika",
      readTime: "5 perc",
      description: "A csokoládét nem egyszerű csak beleolvasztani — különböző módszerek különböző eredményt adnak.",
      tips: [
        "Por kakaó: legegyenletesebb keverés, mély íz",
      "Olvasztott étcsokoládé: gazdag, de nehezebben keverős",
      "Csokoládé chips: fagyisan ropogós — tedd ki utoljára",
      "Ganache betétek: különleges csokoládé réteg effekt",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 18,
      title: "Stabilitás növelése otthon",
      category: "Technika",
      readTime: "5 perc",
      description: "A házi fagylalt gyorsabban olvad és kristályosodik mint a bolti — néhány egyszerű trükkel javíthatsz.",
      tips: [
        "Glükózszirup 20-30%: lassítja a kristályosodást",
      "1 ek. votka: csökkenti a fagypontot, lágyabb marad",
      "Karubmagszó liszt: profi stabilizátor hozzáférhető",
      "Kókuszolaj: extra zsír javítja a olvadásállóságot",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 19,
      title: "A tökéletes fagylalt alap arányok",
      category: "Technika",
      readTime: "6 perc",
      description: "A profi fagylaltos tudja: az arányok matematikája határozza meg a végeredményt.",
      tips: [
        "Zsír: 10-18% — annál gazdagabb minél több",
      "Cukor: 14-22% — kevesebb = keményebb fagylalt",
      "Szárazanyag nem zsír: 8-12%",
      "Víz: 60-70% — a jégkristályok anyjaforrása",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.png",
    },
  {
      id: 20,
      title: "Gyors hűtési technikák",
      category: "Technika",
      readTime: "4 perc",
      description: "A gyors lehűtés megőrzi az ízt és megakadályozza a baktériumok szaporodását — így csináld otthon.",
      tips: [
        "Jégfürdő: nagy tálba jég+víz, bele az alapot tartalmazó edényt",
      "Folyamatosan keverj hűtés közben az egyenletes lehűléshez",
      "Célhőmérséklet: 4°C alá 2 órán belül",
      "Sekély tál = gyorsabb hűlés mint mély edény",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_levegoztes_overrun_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 21,
      title: "Fagylalt géppel vs. gép nélkül",
      category: "Technika",
      readTime: "7 perc",
      description: "Mindkét módszernek van helye — megtanítjuk mikor melyiket válaszd és hogyan optimalizáld.",
      tips: [
        "Géppel: jobb textúra, több levegő, kisebb jégkristályok",
      "Gép nélkül (parfé módszer): tojás/tejszínhab megakadályozza a kristályokat",
      "Gép nélkül (kaparás módszer): 2 óránkénti felkeverés szükséges",
      "Gép nélkül (Cuisinart blender módszer): fagyasztott darabok + folyadék",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 22,
      title: "Ripple és swirl technikák",
      category: "Technika",
      readTime: "4 perc",
      description: "Gyümölcsszósz, karamell vagy pesto csíkok a fagylaltban — megtanítjuk a profi ripple technikát.",
      tips: [
        "A swirl-t az utolsó 2-3 percben add a gépbe",
      "Kézi módszer: merőkanállal forgasd bele a szószt",
      "A szósz ne legyen túl folyékony — sűrítsd be előre",
      "Hűtsd le a szószt teljesen mielőtt a fagyihoz adod",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 23,
      title: "Mix-in hozzáadása: mikor és hogyan?",
      category: "Technika",
      readTime: "4 perc",
      description: "Sütemény darabok, diók, gyümölcsök és más mix-inek a fagylaltba keverésekor fontos a sorrend és az idő.",
      tips: [
        "Mix-ineket mindig az utolsó 2-3 percben add a gépbe",
      "Előhűtsd a mix-ineket, ne olvasszon be a fagylaltba",
      "Puha gyümölcsök a végén, kemény diók hamarabb",
      "Max. 20-30% mix-in a fagylalt tömegéhez képest",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.png",
    },
  {
      id: 24,
      title: "Frissítő sorbet cukor egyensúly",
      category: "Technika",
      readTime: "5 perc",
      description: "A sorbet pontosan annyira édes amennyire a gyümölcs engedi — itt az egyensúly titka.",
      tips: [
        "Cukortartalom: 20-30% az ideális sorbet-hez",
      "Mérj refraktométerrel: 20-25 Brix = tökéletes sorbet",
      "Savanykás gyümölcsnél több cukor kell az egyensúlyhoz",
      "Alkohol hozzáadása alacsonyítja a fagypontot",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_levegoztes_overrun_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 25,
      title: "Gelato vs. fagylalt: a különbség",
      category: "Technika",
      readTime: "6 perc",
      description: "Sok tévhit kering a gelato és fagylalt különbségéről — itt a tényszerű összefoglalás.",
      tips: [
        "Gelato: kevesebb tejszín (több tej), kevesebb zsír (4-8%)",
      "Fagylalt: több tejszín, magasabb zsír (10-18%)",
      "Gelato: kevesebb overrun (levegő), sűrűbb textúra",
      "Gelato tálalási hőmérséklet: −10°C (melegebb mint fagylalt)",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 26,
      title: "Sorbet vs. granita: mi a különbség?",
      category: "Technika",
      readTime: "4 perc",
      description: "Mindkettő gyümölcs alapú és tojásmentes, de a textúrájuk és elkészítésük teljesen más.",
      tips: [
        "Sorbet: simán van gépelve — krémes, egyenletes textúra",
      "Granita: villa vagy kanál kapar — durva jégkristályok",
      "Granita Szicíliában reggelire eszik brioche-sal",
      "Sorbet sokkal több cukor = alacsonyabb fagypont",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 27,
      title: "Fagylalt adagolás és kínálás",
      category: "Technika",
      readTime: "3 perc",
      description: "A helyes fagylalt tálalás sokat hozzátesz az élményhez — hőmérséklet, mennyiség, edények.",
      tips: [
        "Tálaló hőmérséklet: −12 ⁻ −14°C fagylaltnak, −10°C gelatónak",
      "Melegítsd a tálat kissé, ha krémes kínálást szeretnél",
      "Tölcsérben: nagy gombóc alul, kisebb fölül stabilabb",
      "Tányéron: adagonként 2-3 gombóc, elrendezve",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.png",
    },
  {
      id: 28,
      title: "Sous vide fagylalt alap",
      category: "Technika",
      readTime: "8 perc",
      description: "Sous vide módszerrel tökéletes hőmérséklet-kontrollal főzhetsz fagylalt alapot — ez a gourmet megközelítés.",
      tips: [
        "Sous vide hőmérséklet: 82°C pontosan 30 percig",
      "Légmentes tasakba zárd a hozzávalókat",
      "Sous vide után jeges vízfürdőbe tedd azonnal",
      "Tojásmentes alap: 71°C elegendő — biztonságos",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_levegoztes_overrun_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 29,
      title: "Nitrogen fagylalt: liquid nitrogen technika",
      category: "Technika",
      readTime: "7 perc",
      description: "Folyékony nitrogénnel az alapból azonnal krémes fagylalt készíthető — így működik a molekuláris konyha.",
      tips: [
        "Folyékony nitrogén: −196°C, azonnali fagyasztás",
      "Apró jégkristályok: nincs idő növekedni = szuper krémes",
      "Biztonsági felszerelés kötelező: kesztyű, szemüveg!",
      "Éttermi technika: asztal előtt készítve nagyon látványos",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 30,
      title: "Fagylalt alapok: 4 alaptípus",
      category: "Technika",
      readTime: "6 perc",
      description: "A fagylalt alapjait 4 fő típusra lehet osztani — ezek kombinálásából születik minden egyéb recept.",
      tips: [
        "Philadelphia alap: tejszín + cukor, tojás nélkül (egyszerűbb)",
      "Custard (crème anglaise): tojásos főzött krém (krémes)",
      "Gelato alap: tej dominál, kevés tejszín és tojás",
      "Sorbet alap: gyümölcs + cukor + víz, tejtermék nélkül",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 31,
      title: "Fagylalt kóstolás: profi megközelítés",
      category: "Technika",
      readTime: "5 perc",
      description: "A profi fagylalt értékelők 5 szempont szerint kóstolnak — ezek alapján te is értékeld a saját fagyidat.",
      tips: [
        "Megjelenés: szín, fény, gombóc forma minősége",
      "Illat: erős-e, friss-e, érzékelhető az összetevő?",
      "Textúra: krémes, jégkristályos, habos, tömör?",
      "Íz: édesség egyensúly, alap és kiegészítő ízek",
      "Utóíz: kellemes és hosszan tartó?",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_adagolo_technika_jegkrem_tanal_fagyi.com.png",
    },
  {
      id: 32,
      title: "Natúr ételszínek fagylalthoz",
      category: "Technika",
      readTime: "5 perc",
      description: "Természetes alapanyagokkal gyönyörű, élénk színeket adhatsz a fagylalthoz — mesterséges színezék nélkül.",
      tips: [
        "Lila: cékla vagy kék áfonya por, természetes és élénk",
      "Zöld: spirulina por vagy matcha — intenzív zöld",
      "Sárga-narancs: kurkuma vagy sáfrány elegáns arany",
      "Piros-rózsaszín: hibiszkusz szárított por vagy eper",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_levegoztes_overrun_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 33,
      title: "Inverted Sugar (Inverszukor) használata",
      category: "Technika",
      readTime: "6 perc",
      description: "Az inverszukor vagy trimoline a profi fagylaltosok titkos fegyvere — ez teszi igazán simává a fagyit.",
      tips: [
        "Inverszukor 25-30%-ra cserélj a rendes cukorból",
      "Házilag: citromsavval és vízzel főzött cukor invertálható",
      "Jobb nedvességmegtartás = lágyabb fagylalt tárolás után",
      "Édesebb mint a sima cukor — csökkents kissé a mennyiségből",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_homero_technika_jegkrem_modszer_fagyi.com.png",
    },
  {
      id: 34,
      title: "Fagylalt gép karbantartása",
      category: "Technika",
      readTime: "4 perc",
      description: "A jól karbantartott fagylaltgép évekig megbízhatóan dolgozik — néhány egyszerű szabály elegendő.",
      tips: [
        "Mosás után hagyd teljesen megszáradni a tálat",
      "Kompresszoros gép hűtő elemét ne áztasd vízbe soha",
      "Kenőanyag a hajtókar csúcsára félévente szükséges",
      "Ellenőrizd a tömítőgyűrűket évente kopásra",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylaltkeszites_tipp_gep_technika_jegkremgep_modszer_fagyi.com.png",
    },
  {
      id: 35,
      title: "Tejzsír: melyik tejszínt válaszd?",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "Nem minden tejszín egyforma — a zsírtartalom kritikusan befolyásolja a fagylalt textúráját és ízét.",
      tips: [
        "30% tejszín: minimum fagylalthoz, gyengébb textúra",
      "35-38% tejszín: legjobb az otthoni fagylalthoz",
      "40%+ tejszín: prémium, legkrémesebb eredmény",
      "UHT vs. pasztőr: friss pasztőrözött jobb ízű",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_tejtermek_tipp_zsirtartalom_jegkrem_fagyi.com.png",
    },
  {
      id: 36,
      title: "Tojás: melyik fajta a legjobb?",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "A tojás minősége és frissessége közvetlenül befolyásolja a fagylalt ízét és krémes állagát.",
      tips: [
        "Legyen a tojás szoba-hőmérsékletű feldolgozás előtt",
      "Friss tanyasi tojás mélyebb sárga színt ad",
      "Nagyobb tojás = több sárgája = gazdagabb krém",
      "Mindig pasztőrözd a tojást biztonság érdekében",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_pure_tipp_gyumolcspure_jegkrem_fagyi.com.png",
    },
  {
      id: 37,
      title: "Vanília fajták és ízük",
      category: "Alapanyagok",
      readTime: "7 perc",
      description: "A madagaszkári, tahitiai és mexikói vanília mind más ízprofillal rendelkezik — melyik mikor a legjobb?",
      tips: [
        "Madagaszkári bourbon: klasszikus, cremés, édeskés, legjobb általánosnak",
      "Tahitiai: virágos, cseresznyés mellékíz, egzotikusabb",
      "Mexikói: kicsit fűszeres, anicsos mellékíz, izgalmas",
      "Guatemalai: fás, dohányos, intenzív, borhoz jó",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_gyumolcs_tipp_friss_szezonalis_jegkrem_fagyi.com.png",
    },
  {
      id: 38,
      title: "Csokoládé kiválasztása fagylalthoz",
      category: "Alapanyagok",
      readTime: "6 perc",
      description: "A csokoládé fajtája és kakaóaránya alapvetően meghatározza a csokis fagylalt karakterét.",
      tips: [
        "54-62%: kiegyensúlyozott, mindenkinek tetszik",
      "72-75%: intenzív, kesernyés, felnőtt ízvilág",
      "Francia Valrhona: prémium ár, de kivételes eredmény",
      "Holland kakaópor: enyhébb, alkalizált — jobb keverés",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_vanilia_tipp_bourbon_madagascar_jegkrem_fagyi.com.png",
    },
  {
      id: 39,
      title: "Gyümölcs fagyasztása, tárolása",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "A fagyasztott gyümölcs sok esetben jobb mint a friss — de fontos a megfelelő fagyasztás módja.",
      tips: [
        "Mosás és szárítás után fagyaszd egyrétegben előbb",
      "Ezután tedd légmentes tasakba — nem ragad össze",
      "Citromsavas áztatás gátolja a barnulást alma esetén",
      "Fagyasztott gyümölcs akár 1 évig is eltartható",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_tejtermek_tipp_zsirtartalom_jegkrem_fagyi.com.png",
    },
  {
      id: 40,
      title: "Diófélék előkészítése fagylalthoz",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "A diófélék megfelelő előkészítése sokat dob a fagylalt ízén és állagán.",
      tips: [
        "Pirítsd meg 160°C-on 10-12 percig — mélyebb ízt ad",
      "Azonnali hűtés megállítja a pirulást és megőrzi a ropogósságot",
      "Olajos diókat ne pirítsd — hamar megég, keserű lesz",
      "Praliné: cukorral karamellizált dió — extra luxus",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_pure_tipp_gyumolcspure_jegkrem_fagyi.com.png",
    },
  {
      id: 41,
      title: "Kókuszterméket választás",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "Kókusztej, kókuszkrém, friss kókusz — mind különbözőképpen viselkednek a fagylaltban.",
      tips: [
        "Kókuszkrém (coconut cream): legzsírosabb, legjobb vegán alaphoz",
      "Kókusztej (coconut milk): hígabb, könnyedebb textúra",
      "Kókuszolaj: stabilizátor szerepe, olvadásálló",
      "Toasted kókusz: mix-in dekoráció és textúra",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_gyumolcs_tipp_friss_szezonalis_jegkrem_fagyi.com.png",
    },
  {
      id: 42,
      title: "Friss fűszerek fagylaltba",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "Friss fűszernövények és gyökérzöldségek egészen más ízvilágot adnak mint a szárított változataik.",
      tips: [
        "Friss menta: áztatás tejbe 30 percig, majd szűrés",
      "Bazsalikom: blansírozás majd jeges víz megőrzi a zöldet",
      "Gyömbér: reszelés és préselés adja a legjobb levet",
      "Rozmaring: infúzió 70°C-os tejben — ne forraljad!",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_vanilia_tipp_bourbon_madagascar_jegkrem_fagyi.com.png",
    },
  {
      id: 43,
      title: "Só szerepe a fagylaltban",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "Egy csipetnyi só csodákat tesz a fagylaltban — az ízek fokozódnak és mélyebbek lesznek.",
      tips: [
        "Tengeri só (fleur de sel): legjobb dekoráció és textúra",
      "Maldon só pelyhek: vizuálisan szép és ropogós",
      "Himalaya rózsasó: extra ásványi íz mélység",
      "0,3% só az alap tömegéhez képest az arany arány",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_tejtermek_tipp_zsirtartalom_jegkrem_fagyi.com.png",
    },
  {
      id: 44,
      title: "Alkohol a fagylaltban: melyik működik?",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "Az alkohol csökkenti a fagypontot és gazdag ízt ad — de túl sok tönkre teheti a fagylaltot.",
      tips: [
        "Max. 3-5% alkohol az alapban — több nem fagy",
      "Rum, bourbon, brandy: mélyebb ízhatás",
      "Likőr: édes és intenzív — de még kevesebbet adj",
      "Kahlúa, Baileys, Amaretto: külön kategória, mértékkel",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_pure_tipp_gyumolcspure_jegkrem_fagyi.com.png",
    },
  {
      id: 45,
      title: "Matcha minőségi fokozatok",
      category: "Alapanyagok",
      readTime: "6 perc",
      description: "Nem minden matcha egyforma — a minőségi különbségek radikálisan befolyásolják a fagylalt ízét.",
      tips: [
        "Ceremoniális fokozat: sima, édes, vibráns zöld — prémium",
      "Kulináris (Latte) fokozat: erősebb íz, főzéshez tökéletes",
      "Olcsó matcha: keserű és sárgás — kerüld fagylalthoz",
      "Uji (Kyoto régió) matcha a legelismertebb terület",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_gyumolcs_tipp_friss_szezonalis_jegkrem_fagyi.com.png",
    },
  {
      id: 46,
      title: "Szezámtermékek fagylaltba",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "Fehér és fekete szezám, tahini és szezámolaj mind különleges ízforrások a fagylaltban.",
      tips: [
        "Fekete szezám: intenzívebb íz, drámai fekete szín",
      "Fehér szezám: enyhébb, nuttier — tahini alapanyaga",
      "Tahini (szezámkrém): közvetlen beforgatás az alap krémbe",
      "Pirított szezámolaj: csak néhány csepp — nagyon erős!",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_vanilia_tipp_bourbon_madagascar_jegkrem_fagyi.com.png",
    },
  {
      id: 47,
      title: "Méz típusok és ízhatásaik",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "Az akácméz és a gesztenye méz teljesen más ízprofilt adnak a fagylaltnak — ismerd meg a különbségeket.",
      tips: [
        "Akácméz: neutrális, enyhén virágos — legjobb általánosnak",
      "Gesztenye méz: erős, kesernyés — intenzív fagylaltokhoz",
      "Virágméz: összetett aromák, variábilis — vidéki jelleg",
      "Manuka: gyógyító és különleges ízű — prémium célra",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_tejtermek_tipp_zsirtartalom_jegkrem_fagyi.com.png",
    },
  {
      id: 48,
      title: "Liofilizált gyümölcsök fagylalthoz",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "A fagyasztva szárított (liofilizált) gyümölcsök koncentrált ízt és különleges textúrát adnak.",
      tips: [
        "Eper és málna por: vibráns szín és intenzív íz",
      "Mix-in: egész fagyasztva szárított darabok ropognak",
      "Nem vizes mint a friss — nem higítja az alapot",
      "Dekoráció: szinte bármilyen gyümölcs porítható",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_pure_tipp_gyumolcspure_jegkrem_fagyi.com.png",
    },
  {
      id: 49,
      title: "Probiótikus fagylalt készítése",
      category: "Alapanyagok",
      readTime: "6 perc",
      description: "Kefir és görög joghurt alapú fagylaltok élőflórával — egészséges és ízletes.",
      tips: [
        "Kefir alap: enyhén savanykás, természetes probiotik",
      "Görög joghurt: sűrű, krémes és magas fehérje tartalmú",
      "A fagyasztás csökkenti a baktériumokat de nem szünteti meg",
      "Fogyasszd hamar — a probiotikumok idővel csökkennek",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_gyumolcs_tipp_friss_szezonalis_jegkrem_fagyi.com.png",
    },
  {
      id: 50,
      title: "Friss gyömbér versus szárított",
      category: "Alapanyagok",
      readTime: "3 perc",
      description: "Friss és szárított gyömbér más ízprofilt adnak — megtanítjuk mikor melyiket használd.",
      tips: [
        "Friss gyömbér: frissesebb, tisztább, csípősebb íz",
      "Szárított gyömbér por: mélyebb, melegebb, fűszeresebb",
      "Friss = reszeld finomra és préseldd ki a levét",
      "Arány: 1 tk szárított = 1 ek reszelt friss",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_vanilia_tipp_bourbon_madagascar_jegkrem_fagyi.com.png",
    },
  {
      id: 51,
      title: "Superfoodok fagylaltba",
      category: "Alapanyagok",
      readTime: "5 perc",
      description: "Spirulina, maca, camu-camu és társaik egészségesebbé teszik a fagyidat, ha helyesen adagolod.",
      tips: [
        "Spirulina (kék): 1-2 tk természetes kék-zöld szín",
      "Acai por: lila szín és antioxidáns gazdag íz",
      "Maca gyökér por: malátás, tejkaramellás íz",
      "Camu-camu: savanykás C-vitamin bomba citrushoz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_tejtermek_tipp_zsirtartalom_jegkrem_fagyi.com.png",
    },
  {
      id: 52,
      title: "Különleges sók a fagylalthoz",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "A közönséges konyhasón túl számos különleges só emeli a fagylalt ízét és megjelenését.",
      tips: [
        "Füstölt só: BBQ és karamell fagylaltokhoz tökéletes",
      "Hawaii fekete só: aktivált szén, látványos dekoráció",
      "Perzsa kék só: ritka, kristályos, egyedi kék szín",
      "Trüffelős só: gombás umami fagylalt luxushoz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_pure_tipp_gyumolcspure_jegkrem_fagyi.com.png",
    },
  {
      id: 53,
      title: "Tejtermék-mentes tejszín alternatívák",
      category: "Alapanyagok",
      readTime: "6 perc",
      description: "Ha valaki allergiás a tejre, ezek az alternatívák segítenek krémes, tejszínes állagot elérni.",
      tips: [
        "Kókuszkrém: legjobb zsírtartalma, legkrémesebb alap",
      "Cashew krém (beáztatott, leturmixolt): szuper krémes",
      "Zabkrém: könnyedebb, kissé édesebb mint a tejszín",
      "Ricestejszín: a legvékonyabb, sorbethoz inkább jó",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_gyumolcs_tipp_friss_szezonalis_jegkrem_fagyi.com.png",
    },
  {
      id: 54,
      title: "Citrus héj felhasználása",
      category: "Alapanyagok",
      readTime: "4 perc",
      description: "A citrus héja sokkal intenzívebb ízű mint a leve — megtanítjuk, hogyan nyerd ki az aromákat.",
      tips: [
        "Mikroplaner reszelővel csak a héj legkülső rétege — fehér = keserű",
      "Kandírozott citrus héj: édes és dekoratív mix-in",
      "Citrus cukor: cukorral bedörzsölt héj, felhasználható alap",
      "Écorce d'orange: cukrász módszer, hosszabb tartósítás",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_alapanyag_vanilia_tipp_bourbon_madagascar_jegkrem_fagyi.com.png",
    },
  {
      id: 55,
      title: "Fagylalt túl kemény lett",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "Ha a fagylalt tégla keménységű a mélyhűtőből kivéve, néhány egyszerű módosítással lágyabb lesz.",
      tips: [
        "Csökkents a cukorból — cukor lajt fagypontot csökkent",
      "Adj hozzá 1-2 ek. votka az alaphoz",
      "Növeld a zsírtartalmat többtejszínnel",
      "Glükózszirup 10-15%: hatékony fagypont csökkentés",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 56,
      title: "Fagylalt szürke lett",
      category: "Hibakeresés",
      readTime: "3 perc",
      description: "A szürke fagylalt rendszerint oxidáció és nem megfelelő tárolás eredménye — megelőzhető.",
      tips: [
        "Fedj közvetlenül a fagylaltra folpackot légmentes záráshoz",
      "Citromsav antioxidáns védőrétegként gátolja az oxidációt",
      "Minőségi zsírtartalom: a zsír véd az oxidáció ellen",
      "Kerüld a vágott alma és körte beforgatását oxigénnel",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 57,
      title: "Sorbet nem fagy be rendesen",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "Ha a sorbet túl lágy marad, szinte biztosan cukor egyensúly probléma van.",
      tips: [
        "Cukortartalom max. 30% — több nem fagy be",
      "Mérj refraktométerrel: 20-22 Brix ideális",
      "Alkohol jelenléte nem teszi lehetővé a szilárd fagylaltot",
      "Kevesebb vizet adj a sziruphoz — koncentráltabb legyen",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 58,
      title: "Tojás koagulált a krémben",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "Ha kis tojás csomók láthatók a kész krémben, ne dobd ki! Menthető a helyzet.",
      tips: [
        "Azonnal szűrd le finom szitán — a csomók kinn maradnak",
      "Legközelebb ne haladj 82°C fölé hőmérővel mérve",
      "Folyamatos keverés megelőzi a koagulációt",
      "Temperálás: öntsd a meleg tejszínt LASSAN a tojáshoz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 59,
      title: "Fagylalt túl édes vagy kevésbé édes",
      category: "Hibakeresés",
      readTime: "3 perc",
      description: "Az édesség egyensúlyát utólag is korrigálhatod különböző módszerekkel.",
      tips: [
        "Túl édes: adj citromlevet vagy kevés sót az ellensúlyhoz",
      "Nem elég édes: cukorszirup keverhető még be melegítés nélkül",
      "Következő kísérletnél csökkents/növelj 10-15%-ot",
      "Kóstolj az alap közben 4°C-on — fagyasztva édesebb lesz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 60,
      title: "Csokoládés fagylalt szürke, matt lett",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "A csokoládé fagylalt felszíne szürke matt lett? Zsírvirágzás (fat bloom) okozza.",
      tips: [
        "Fat bloom: a zsír kikristályosodik a felszínen tárolás közben",
      "Megelőzés: légmentesen tárolj folpack réteggel fedve",
      "Stabilabb csokoládé: adj kókuszolajat az olvasztott csokihoz",
      "Ha megtörtént: olvaszd és keverd újra kicsit",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 61,
      title: "Kókusztejes vegán fagylalt iszapos",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "Ha a vegán kókusztejes fagylalt nem lett krémes hanem iszapos szemcsés, ez segít.",
      tips: [
        "Használj kókuszkrémet (coconut cream) nem kókusztejet",
      "Botmixerrel turmixold simára az összekevert alapot",
      "Kókuszzsír adalék simíthatja az iszapos textúrát",
      "Alacsonyabb cukor: a kristályok erősítik a szemcsés hatást",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 62,
      title: "Fagylalt megolvadt a szállítás alatt",
      category: "Hibakeresés",
      readTime: "3 perc",
      description: "Ha a fagylalt részben megolvadt szállítás közben, így mentheted meg a minőségét.",
      tips: [
        "Ne fagyaszd vissza ha teljesen megolvadt — biztonsági kockázat",
      "Ha félig olvadt: gyorsan mélyhűtőbe és néhány óra múlva jó",
      "Jégakkumulátor + hűtőtáska 1-2 óráig megvédi",
      "Részben megolvadt fagyit süteményekbe morzsold be",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 63,
      title: "Fagylalt gép nem fagy",
      category: "Hibakeresés",
      readTime: "5 perc",
      description: "Ha a fagylaltgép nem fagyasztja be az alapot, keresd az okot ezekben a pontokban.",
      tips: [
        "Fagyasztós gép: tárold 24 óra fagyasztóban gépelés előtt",
      "Meleg alap: minimum 4°C alá hűtsd gépelés előtt",
      "Tál túltöltés: csak 2/3-ig töltsük meg a gépet",
      "Szerviz: kompresszoros gépen esetleg gáz töltés szükséges",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 64,
      title: "Granita nem kristályos, hanem tömör",
      category: "Hibakeresés",
      readTime: "3 perc",
      description: "Ha a granita nem adja a jellegzetes jégkristályos textúrát, hanem tömör tömbként fagy, ez a hiba.",
      tips: [
        "Villával kaparj 30-60 percenként fagyás közben",
      "Lapos tálban fagyasszd — nagyobb felszín, könnyebb kaparás",
      "Ne adj túl sok cukrot — kevesebb kristályos lesz",
      "Fagyasztó hőmérséklet: −18°C optimális a kristályokhoz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 65,
      title: "Tölcsér megpuhul gyorsan",
      category: "Hibakeresés",
      readTime: "3 perc",
      description: "Ha a tölcsér azonnal megpuhul a fagylalt hatására, így tarthatod ropogósan tovább.",
      tips: [
        "Olvasztott csokoládéval kend be belülről — vízálló bevonat",
      "Fehér csokoládé bevonat: édes és hatékony vízgát",
      "Tálalj azonnal fogyasztásra kész — ne várd meg a megpuhulást",
      "Száraz tölcsérek légmentes dobozban tárolhatók 1 hétig",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 66,
      title: "Vegán caramel nem szilárdult be",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "A vegán kókuszcukorból főzött karamell néha nem szilárdul meg mint a tejszínes — ezért van.",
      tips: [
        "Kókuszkrém helyett teljes zsíros kókuszkrém szükséges",
      "Főzd 118°C-ra (hőmérővel mérve) — kemény golyó fok",
      "Kókuszzsír hozzáadása stabilizál és krémesebbé tesz",
      "Hűtőbe téve néhány óra után megkeményedik — türelem!",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 67,
      title: "Fagylalt keserű ízű lett",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "A keserű fagylalt több okból is előállhat — az ok meghatározza a megoldást is.",
      tips: [
        "Citrus fehér belső héj: csak a legkülső héjat reszelj",
      "Matcha minősége rossz: váltass jobb minőségre",
      "Csokoládé: 85%+ kakaó tartalom már nagyon keserű",
      "Pirítás túl sötét: ennél a dió és kávé megég",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 68,
      title: "Fehérjés (protein) fagylalt rágós",
      category: "Hibakeresés",
      readTime: "4 perc",
      description: "Ha a protein fagylalt rágós és gumiszerű lett, a fehérjepor és a folyadék arány a probléma.",
      tips: [
        "Kevesebb fehérjeport adj — max. 30g/adag az alap",
      "Tej helyett vizet adj a fehérjeporhoz először, majd keverd",
      "Kazein fehérje rugalmasabb textúrát ad mint a whey",
      "Banánnal kombinálva sokkal krémesebb végeredmény",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_jegkristaly_hiba_tipp_kristaly_javitas_jegkrem_fagyi.com.png",
    },
  {
      id: 69,
      title: "Fruit sorbet barna lett",
      category: "Hibakeresés",
      readTime: "3 perc",
      description: "Az alma és körte alapú sorbet gyorsan barnul oxidáció miatt — megelőzési módszerek.",
      tips: [
        "Citromlé: azonnal keverj bele az oxidáció megelőzéséhez",
      "C-vitamin (aszkorbinsav) tabletta: természetes antioxidáns",
      "Minél gyorsabban dolgozd fel a friss gyümölcsöt",
      "Légmentes tárolás: folpack réteggel a sorbet tetejére",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_textura_hiba_tipp_kremesseget_jegkrem_fagyi.com.png",
    },
  {
      id: 70,
      title: "Fagylalt tál tálalás mint egy étteremben",
      category: "Prezentáció",
      readTime: "5 perc",
      description: "A profi éttermi tálalás elvei alkalmazhatók otthon is — ezek a legfontosabb tippek.",
      tips: [
        "Fehér tányér: a legjobb alap bármilyen fagylalt színhez",
      "Szószt cseppentsd oldalt, ne öntsd rá a gombócra",
      "Magasság: tortony helyett inkább széles, alacsony elrendezés",
      "Friss fűszernövény szár: utolsó akcent, de funkcionális",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_talalás_tipp_Instagram_jegkrem_fagyi.com.png",
    },
  {
      id: 71,
      title: "Fagylalt fotózás tippek",
      category: "Prezentáció",
      readTime: "4 perc",
      description: "Instagramra méltó fagylalt fotót készíteni nem nehéz — néhány alapelv elegendő.",
      tips: [
        "Természetes oldalsó fény az ablakból a legjobb",
      "Sötétebb háttér: a fagylalt jobban kiemelkedik",
      "Gombóc mellett friss komponensek mint eper, menta",
      "Gyorsan dolgozz — 5 perc és elolvad a gombóc!",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_diszites_tipp_profi_jegkrem_fagyi.com.png",
    },
  {
      id: 72,
      title: "Csoki spirálok és díszek készítése",
      category: "Prezentáció",
      readTime: "6 perc",
      description: "Csokoládé dekoráció: spirálok, lapok és rácsok — otthon is elkészíthető profi dísz.",
      tips: [
        "Sütőpapírra öntött csoki spirált villával húzz",
      "Csoki lap: öntsd, tedd hűtőbe, tördelj egyenlőtlenre",
      "Csoki rács: papírra sütőpapíron keresztezve rajzolj",
      "Dekor csoki min. 70% - jobban törik és csillog",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_gomboc_tipp_elegans_jegkrem_fagyi.com.png",
    },
  {
      id: 73,
      title: "Friss virágok a fagyihoz",
      category: "Prezentáció",
      readTime: "3 perc",
      description: "Ehető virágok gyönyörű és elegáns díszítéssé varázsolják a fagylaltot.",
      tips: [
        "Ehető virágok: levendula, ibolya, körömvirág, rózsa",
      "Csak organikus, permetezésmentes virágok jönnek szóba",
      "Hűtőben tárolt virágok frissen tarthatók néhány napig",
      "Fagylaltra tedd az utolsó pillanatban — ne olvadjon meg",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_talalás_tipp_Instagram_jegkrem_fagyi.com.png",
    },
  {
      id: 74,
      title: "Karamell szósz csepegtetése",
      category: "Prezentáció",
      readTime: "4 perc",
      description: "A karamell szósz dekoratívan csepegtetése technikai kérdés — így csinálja a profi.",
      tips: [
        "Sűrítsd megfelelőre a karamellt — ne legyen folyós",
      "Szobahőmérsékletű karamell könnyebben vezethető",
      "Squeeze bottleba töltve pontosabb a csepegtetés",
      "Ferde csíkok a tányéron: elegáns és egyszerű technika",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_diszites_tipp_profi_jegkrem_fagyi.com.png",
    },
  {
      id: 75,
      title: "Porzásos felület: porcukor és kakaó",
      category: "Prezentáció",
      readTime: "3 perc",
      description: "A porcukor és kakaó porzás a legegyszerűbb profi dekorációs technikák egyike.",
      tips: [
        "Fine mesh szita: egyenletes, finom porozást biztosít",
      "Sablonnal formák is porozhatok a fagylalt mellé",
      "Holland kakaó: elegáns barna tónusú porózás",
      "Porcukor + karamell: édesen kérges felszín",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_gomboc_tipp_elegans_jegkrem_fagyi.com.png",
    },
  {
      id: 76,
      title: "Ostya és makarónikoronák",
      category: "Prezentáció",
      readTime: "5 perc",
      description: "Mini makaróni és ostyadekoráció királyivá varázsolja a gombócot — így illesszd fel.",
      tips: [
        "Kis gombóc tetejére vágd be − a macaroni beleszúr",
      "Ostya toll: csúcsos ostya vékony szárral ideális dekor",
      "Karmelizált ostya: cukros bevonata ropogóssá teszi",
      "Ne tedd fel 30 perccel fogyasztás előtt — megpuhul",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_talalás_tipp_Instagram_jegkrem_fagyi.com.png",
    },
  {
      id: 77,
      title: "Pralinom és karamell díszek",
      category: "Prezentáció",
      readTime: "5 perc",
      description: "Házi praliné dekorációk — karamellizált diók és cukorcsíkok a profi cukrászdák trükkjei.",
      tips: [
        "Karamellizált mandulák: 170°C szirupban forgass és öntsd sütőpapírra",
      "Cukor spirál: villa hegyén forgasd a meleg karamellt",
      "Praliné morzsa: aprítsd és szórd a gombóc köré",
      "Spun sugar (cukorfonál): gyorsan kell dolgozni, meleg cukorral",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_diszites_tipp_profi_jegkrem_fagyi.com.png",
    },
  {
      id: 78,
      title: "Fagylalt szendvics dekoráció",
      category: "Prezentáció",
      readTime: "4 perc",
      description: "A fagylalt szendvics nem csak gyerekes csemege — dekoratívan is tálalható.",
      tips: [
        "Keksz szél: morzsa bevonata szép és textúrás",
      "Magvak szélein: tökmag, napraforgó, chia dekoratív",
      "Szendvicset szeletelj és ferdén tálalj metszett lapjával",
      "Csokoládéba mártott sark: elegáns befejezés",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_gomboc_tipp_elegans_jegkrem_fagyi.com.png",
    },
  {
      id: 79,
      title: "Gyümölcs coulis díszítés",
      category: "Prezentáció",
      readTime: "4 perc",
      description: "Gyümölcs coulis a mártás alapű dekorációhoz — egyszerű és profi megjelenés.",
      tips: [
        "Szűrt gyümölcspürét turmixolj cukorral és szűrd át",
      "Kanalazd a tányér szélére, nem a gombócra",
      "Kontraszt: sárga coulis fekete tányéron ragyog",
      "Citromlé néhány csepp: frissebbé és élénkebbé teszi",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_prezentacio_talalás_tipp_Instagram_jegkrem_fagyi.com.png",
    },
  {
      id: 80,
      title: "Fagylalt makrotápanyagai",
      category: "Diéta",
      readTime: "5 perc",
      description: "Fagylalt fogyasztásakor tudnod kell, mit viszel be — a makrók segítik a tudatos döntést.",
      tips: [
        "Krémes fagylalt: 200-280 kcal/100g, magas zsír",
      "Sorbet: 100-130 kcal/100g, alacsony zsír",
      "Protein fagylalt: 100-150 kcal/100g, magas fehérje",
      "Vegán kókuszos: hasonlóan magas kalória mint krémes",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 81,
      title: "Kalória csökkentés fagylaltban",
      category: "Diéta",
      readTime: "5 perc",
      description: "A fagylalt kalóriatartalmát különböző módszerekkel csökkentheted anélkül, hogy az íz szenvedne.",
      tips: [
        "Cseréld a tejszín felét 0%-os görög joghurtra",
      "Gyümölcsön alapuló sorbetre váltás -50% kalória",
      "Cukor csökkentés 20%-al alig érezhető ízváltozással",
      "Kisebb adagok szokatlan tálalásban — optikai illúzió",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 82,
      title: "Napi egy gombóc: fenntartható fagylalt fogyasztás",
      category: "Diéta",
      readTime: "4 perc",
      description: "A fagylalt fogyasztható diéta közben is — a kulcs az adagkontroll és a tudatosság.",
      tips: [
        "Napi 1-2 gombóc (60-80g) belefér egy kiegyensúlyozott étrendbe",
      "Gyümölcsös sorbet a legkisebb kalóriateher",
      "Fagylalt étkezés végén teljesebb és kisebb adaggal elég",
      "Lassabban evés: az ízélmény teljesebb, adag kisebb lehet",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 83,
      title: "Alacsony glikémiás indexű fagylaltok",
      category: "Diéta",
      readTime: "6 perc",
      description: "Az alacsony GI-indexű fagylaltok lassabb vércukoremelkedést okoznak — ezek a legjobb összetevők.",
      tips: [
        "Eritritol GI: 0 — legjobb cukor alternatíva",
      "Agávé szirup GI: 15-20 — sokkal jobb mint a cukor (GI 65)",
      "Kókuszos alap GI: alacsonyabb mint tejes alap",
      "Magas rost tartalmú mix-inek (chia, len) lassítják a felszívódást",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 84,
      title: "Fehérje és fagylalt: miért jó páros?",
      category: "Diéta",
      readTime: "5 perc",
      description: "A fehérjével dúsított fagylalt lassabb vércukoremelkedést és hosszabb jóllakottságot biztosít.",
      tips: [
        "Whey protein 1-2 adag az alapba keverve: +20-25g fehérje",
      "Görög joghurt természetesen magas fehérje tartalmú alap",
      "Tojásos crème anglaise alap fehérjét is ad nem csak zsírt",
      "Fehérje lassítja az emésztést — tovább jól vagy",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 85,
      title: "Diabetikus szemléletű fagylalt fogyasztás",
      category: "Diéta",
      readTime: "7 perc",
      description: "Cukorbetegek is ehetnek fagylaltot — az orvosi szempontokat és praktikus tippeket itt összefoglaltuk.",
      tips: [
        "Mindig mérj étkezés előtt és 2 óra után is vércukrot",
      "Kis adagok és lassú evés: kevesebb hatás a vércukorra",
      "Sorbet és gyümölcsalapú: kevesebb zsír, de cukor ott van",
      "Eritritolos és steviás alternatívák biztonságosabbak",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 86,
      title: "Gyermekeknek való fagylalt egészségesen",
      category: "Diéta",
      readTime: "5 perc",
      description: "A gyerekek szempontjából az egészségesen elkészített házi fagylalt biztonságosabb alternatíva.",
      tips: [
        "Pasztőrözött tojás kötelező gyereknél — nincs szalmonella kockázat",
      "Cukor csökkentve 30%-al: a gyerekek kevésbé érzik a különbséget",
      "Gyümölcs alapú nicecream: 100% gyümölcs, 0 hozzáadott cukor",
      "Kis adagok nagy élménnyel — okos tálalás gyerekeknél",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 87,
      title: "Vegán fagylalt: tápanyag mérleg",
      category: "Diéta",
      readTime: "5 perc",
      description: "A vegán fagylalt nem feltétlenül egészségesebb mint a tejes — ismerd meg a különbségeket.",
      tips: [
        "Kókusztejes vegán: magas telített zsír tartalom — mértékkel",
      "Zabtejes vegán: alacsonyabb zsír, egészségesebb opció",
      "B12 vitamin: vegán étrendnél pótlásra szorul",
      "Kalcium: növényi tejekben is van, de tejnél kevesebb",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 88,
      title: "Fagylalt és testsúly kontroll",
      category: "Diéta",
      readTime: "4 perc",
      description: "Hogyan illesztheted be a fagylaltot egy testsúlykontroll programba? Praktikus útmutató.",
      tips: [
        "Deszertidő rögzítése előre: csökkenti a véletlen nassolást",
      "Fagylalt mint jutalom nem mint vigasz — tudatos fogyasztás",
      "Nagyobb gombóc pszichológiája: ha nagyobb a tál, kevesebbet veszel",
      "Alacsony kalóriás változatok közel: ha kész van, azt választod",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 89,
      title: "Sportolóknak szóló fagylalt stratégia",
      category: "Diéta",
      readTime: "5 perc",
      description: "Intenzív edzés után a megfelelő fagylalt segítheti a regenerációt és a tápanyag-visszapótlást.",
      tips: [
        "Edzés után 30-60 percen belül: magas fehérje + szénhidrát",
      "Protein + gyümölcsos: glükogén feltöltés és izomépítés",
      "Hidratáló sorbet: edzés után folyadékpótlás is",
      "Kerüld a zsíros krémes fagylaltot edzés után — lassítja az emésztést",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 90,
      title: "Allergiásoknak biztonságos fagylalt",
      category: "Diéta",
      readTime: "6 perc",
      description: "Tej, tojás, dió, glutén — a fő allergenek mind elkerülhetők házi fagylaltban.",
      tips: [
        "Tejmentes: kókusz, zab, mandula vagy rizsttej alap",
      "Tojásmentes: Philadelphia alap (tej+cukor) vagy sorbet",
      "Diómentes: mag-mentes (chia, tökmag) vagy gyümölcsök",
      "Gluténmentes: szinte minden fagylalt alap természetesen az",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 91,
      title: "Prebiotikus és probiotikus fagylalt",
      category: "Diéta",
      readTime: "5 perc",
      description: "A bélflórát támogató fagylalt lehetséges — ezek az összetevők segítenek.",
      tips: [
        "Kefir alap: természetes probiotikum élőflórával",
      "Görög joghurt: a fagyasztás csökkenti de nem szünteti meg",
      "Inulin (prebiotikus rost): 1-2 tk a sziruphoz keverhető",
      "Fermentált kókusz joghurt: vegán probiotikus alap",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 92,
      title: "Alacsony FODMAP fagylalt",
      category: "Diéta",
      readTime: "6 perc",
      description: "Irritábilis bél szindrómásoknál a FODMAP csökkentett fagylalt tünetmentes élvezetet nyújthat.",
      tips: [
        "Laktózmentes tej: laktóz intolerancia kezelhető ezzel",
      "Alacsony FODMAP gyümölcsök: eper, áfonya, kiwi, ananász",
      "Kerüld: alma, körte, mangó, méz, xilitol — magas FODMAP",
      "Kis adagok: 1 gombóc sokszor tolerálható adag",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 93,
      title: "Anti-gyulladásos fagylalt összetevők",
      category: "Diéta",
      readTime: "5 perc",
      description: "Bizonyos összetevők anti-gyulladásos tulajdonságaik miatt különösen értékesek a fagylaltban.",
      tips: [
        "Kurkuma (golden milk): erőteljes anti-gyulladásos hatású",
      "Gyömbér: természetes anti-gyulladásos, emészté javító",
      "Áfonya: antocianin anti-gyulladásos antioxidáns",
      "Omega-3 dúsítás: lenmagolajon alapuló vegán fagylalt",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_protein_tipp_egeszseg_jegkrem_fagyi.com.png",
    },
  {
      id: 94,
      title: "Fagylalt mint egészséges desszert?",
      category: "Diéta",
      readTime: "4 perc",
      description: "Mikor mondhatjuk egészségesnek a fagylaltot? Reális szemlélet és praktikus szempontok.",
      tips: [
        "Kevesebb feldolgozottság = egészségesebb: házi mindig jobb",
      "Gyümölcs alapú: vitaminok és rostok megmaradnak",
      "Cukor és zsír tartalom: fontos de a mennyiség is számít",
      "Umami hozzáadása: só és zsír elégedettebbé tesz kisebb adagnál",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_dieta_cukorhelyettes_tipp_stevia_jegkrem_fagyi.com.png",
    },
  {
      id: 95,
      title: "Fagylalt doboz anyagok összehasonlítása",
      category: "Tárolás",
      readTime: "4 perc",
      description: "A megfelelő tárolóedény kiválasztása sokat jelent a fagylalt minőségének megőrzéséhez.",
      tips: [
        "Rozsdamentes acél: legjobb hővezető, egyenletes fagyasztás",
      "Műanyag (BPA mentes): könnyű, de kevésbé egyenletes",
      "Kerámia: nehéz de kiválóan megőrzi a hidegséget",
      "Egyszerhasználatos doboz: kerüld — nem légmentes",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_folia_tipp_fagyasztobanetes_jegkrem_fagyi.com.png",
    },
  {
      id: 96,
      title: "Hosszú tárolás titka",
      category: "Tárolás",
      readTime: "3 perc",
      description: "Házi fagylalt 1-2 hétnél tovább is megmaradhat ha az alábbi elveket betartod.",
      tips: [
        "−18°C vagy hidegebb: a hidegebbe ne kerüljön hőingás",
      "Folpack közvetlenül a felszínre — megelőzi a jégkrém képződést",
      "Felirat dátummal: ne feledd mikor készült",
      "Kisebb adagok külön: ne olvasztsd fel az egészet egyszerre",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_doboz_tipp_helyes_tarolás_jegkrem_fagyi.com.png",
    },
  {
      id: 97,
      title: "Szállítás és piknik: hidegen tartás",
      category: "Tárolás",
      readTime: "4 perc",
      description: "Hogyan szállíts házi fagylaltot anélkül hogy megolvadjon — praktikus megoldások.",
      tips: [
        "Jégakkumlátoros hűtőtáska 2-3 óráig megvédi",
      "Fagylalt szállítás előtt 30 percig mélyhűtőbe: extra kemény",
      "Fóliával csavard be az edényt extra szigetelésért",
      "Teli edényt szállíts — kevesebb levegő = lassabb melegedés",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_folia_tipp_fagyasztobanetes_jegkrem_fagyi.com.png",
    },
  {
      id: 98,
      title: "Fagylalt felolvasztása és újra kiszolgálása",
      category: "Tárolás",
      readTime: "3 perc",
      description: "A mélyhűtőből kivett kőkemény fagylaltot helyesen kell felolvasztani a tökéletes kiszolgáláshoz.",
      tips: [
        "Tedd hűtőbe 15-20 perccel fogyasztás előtt",
      "Szobahőmérsékleten max. 5 percig hagyd állni",
      "Meleg gombócoló: gyors megoldás kemény fagyihoz",
      "Soha ne olvaszd mikrohullámú sütőben — egyenetlen melegítés",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_doboz_tipp_helyes_tarolás_jegkrem_fagyi.com.png",
    },
  {
      id: 99,
      title: "Permafrost hatás: fagylalt öregedése",
      category: "Tárolás",
      readTime: "4 perc",
      description: "A fagylalt minősége tárolás közben fokozatosan romlik — de lassítható ez a folyamat.",
      tips: [
        "Hőmérséklet ingadozás = azonnali minőségromlás",
      "Minél kevesebb ajtónyitás a fagyasztóban annál jobb",
      "Teli tároló + fólia: leglassabb romlás",
      "Alkohol tartalmú fagylalt tovább marad krémes",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_folia_tipp_fagyasztobanetes_jegkrem_fagyi.com.png",
    },
  {
      id: 100,
      title: "Fagyikrém lefagyasztása és tárolása",
      category: "Tárolás",
      readTime: "3 perc",
      description: "Az elkészített de gép előtt lévő fagylalt alap is tárolható — ezek a szabályok.",
      tips: [
        "Főzött crème anglaise alap: 3-4 napig hűtőben tartható",
      "Fagyasztva is tárolható az alap 1 hónapig",
      "Fagyasztás előtt hűts le teljesen az alapot",
      "Feolvasztáskor botmixerrel keverd simára majd gépelj",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_doboz_tipp_helyes_tarolás_jegkrem_fagyi.com.png",
    },
  {
      id: 101,
      title: "Befőtt és lekvár kombináció tárolással",
      category: "Tárolás",
      readTime: "4 perc",
      description: "Házi lekvár és gyümölcs befőtt kiváló fagylalt alap és réteg — tárolásuk különleges szempontjai.",
      tips: [
        "Sterilizált üvegben lezárt lekvár: 1 évig tartható",
      "Megnyitott lekvár: 4-6 hétig hűtőben biztonságos",
      "Gyümölcs befőtt tartalmaz cukrot — figyelj az édesség arányra",
      "Kis adagos kiszerelések: ne nyisd meg az egészet egyszerre",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_folia_tipp_fagyasztobanetes_jegkrem_fagyi.com.png",
    },
  {
      id: 102,
      title: "Fagyasztás utáni szín változás",
      category: "Tárolás",
      readTime: "3 perc",
      description: "Egyes fagylaltok fagyasztás után elszíntelenednek — miért és mit tehetsz ellene.",
      tips: [
        "Málna és eper hamar elveszti élénk színét fagyasztva",
      "Citromlé és aszkorbinsav lassítja a szín veszteséget",
      "Natúr ételszínek stabilabbak mint mesterséges alternatívák",
      "Spirulina és matcha szín fagyasztva is stabil marad",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_doboz_tipp_helyes_tarolás_jegkrem_fagyi.com.png",
    },
  {
      id: 103,
      title: "Több íz egyszerre tárolása",
      category: "Tárolás",
      readTime: "3 perc",
      description: "Ha több ízű fagyit tárolsz egymás mellett, megelőzheted az ízek összefonódását.",
      tips: [
        "Légmentesen záródó dobozt használj minden íznél",
      "Ne tárolj erős illatos ételekkel együtt (hagyma, fokhagyma)",
      "Fagylalt szívja magába az idegen illatokat — légy óvatos",
      "Mélyhűtő légfrissítő (szódabikarbóna): csökkenti az idegen illatokat",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_folia_tipp_fagyasztobanetes_jegkrem_fagyi.com.png",
    },
  {
      id: 104,
      title: "Fagyasztó kalibráció és hőmérés",
      category: "Tárolás",
      readTime: "4 perc",
      description: "A fagyasztó valós hőmérséklete és a jelzett érték eltérhet — ez befolyásolja a fagylalt minőségét.",
      tips: [
        "Fagyasztó hőmérő vásárolása: olcsó és értékes befektetés",
      "Célhőmérséklet: −18°C vagy hidegebb a fagylalthoz",
      "Teli fagyasztó egyenletesebb hőmérsékletű mint félig üres",
      "Ajtó tömítő ellenőrzése: rossz tömítés folyamatos hőingást okoz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_tarolas_doboz_tipp_helyes_tarolás_jegkrem_fagyi.com.png",
    },
  {
      id: 105,
      title: "Ízintenzitás növelése természetesen",
      category: "Ízesítés",
      readTime: "5 perc",
      description: "Ha a fagylalt íztelensé vált, ezek a módszerek segítenek koncentráltabb ízek elérésében.",
      tips: [
        "Főzd be a gyümölcslevet a felére — koncentrált ízű szörp",
      "Pörkölt diófélék: intensív íz pirítással fejleszthető",
      "Karamellizálás: cukor + vaj egy szinttel mélyebb ízt ad",
      "Alkohol (vodka/rum): felszabadítja az éteri olajokat, erősebb íz",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_kivonat_tipp_esszencia_jegkrem_fagyi.com.png",
    },
  {
      id: 106,
      title: "Umami az fagylaltban",
      category: "Ízesítés",
      readTime: "6 perc",
      description: "Az ötödik alapíz — az umami — a fagylaltban is jelen van és mélységet ad.",
      tips: [
        "Só a legegyszerűbb umami fokozó minden fagylalthoz",
      "Miso paszta: erjesztett szója fehér miso karamellbe",
      "Szardella szész (fish sauce) karamellbe: nem halíz lesz!",
      "Parmezán kéreg: olasz módszer — sajt infúzió tejszínbe",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_fuzszer_tipp_exotic_jegkrem_fagyi.com.png",
    },
  {
      id: 107,
      title: "Fűszer extrakciós módszerek",
      category: "Ízesítés",
      readTime: "6 perc",
      description: "A fűszerek aromái eltérő hőmérsékleten és módszerrel nyerhetők ki — a módszer meghatározza az ízt.",
      tips: [
        "Hideg infúzió (24 óra hűtőben): frissebb, könnyebb aromák",
      "Meleg infúzió (70°C, 20 perc): mélyebb, intenzívebb aromák",
      "Zsíros infúzió: lipofil aromák jobban oldódnak zsírban",
      "Alkoholos infúzió: legjobb az erős aromákhoz (vanília, tonkabab)",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_kivonat_tipp_esszencia_jegkrem_fagyi.com.png",
    },
  {
      id: 108,
      title: "Aromás olajok fagylalthoz",
      category: "Ízesítés",
      readTime: "4 perc",
      description: "Illóolajok és aromás olajok erőteljes ízforrások — de csak néhány csepp kell belőlük.",
      tips: [
        "Levendula élelmiszer fokozatú illóolaj: 2-3 csepp elegendő",
      "Rózsa vízalapú aromavíz: nagyobb mennyiség is biztonságos",
      "Citrus essencia: természetes citrus koncentrátum néhány csepp",
      "Bergamot olaj: Earl Grey jellegű íz pár cseppje elég",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_fuzszer_tipp_exotic_jegkrem_fagyi.com.png",
    },
  {
      id: 109,
      title: "Fermentált összetevők az ízben",
      category: "Ízesítés",
      readTime: "5 perc",
      description: "Fermentált alapanyagok különleges mélységet és komplexitást adnak a fagylalt ízéhez.",
      tips: [
        "Fehér miso: édes-umami ízmélység karamell jellegű fagylaltba",
      "Sötét szója szósz: erőteljesebb umami, sósabb jelleg",
      "Kókusz aminos: vegán szója szósz alternatíva, édesebb",
      "Kimchi paszta: bátor kísérletező — csípős-savanyú!",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_kivonat_tipp_esszencia_jegkrem_fagyi.com.png",
    },
  {
      id: 110,
      title: "Ízpárosítási tudomány",
      category: "Ízesítés",
      readTime: "7 perc",
      description: "A flavour pairing tudomány: moleculáris konyha elvei alapján milyen ízek illenek egymáshoz.",
      tips: [
        "Eper + koriander: megosztó közös illatmolekulák",
      "Csokoládé + kéksajt: mindkettő erős umamis karakter",
      "Kávé + kardamom: arab kávékultúra klasszikusa",
      "Ananász + rozmaring: mediterrán kellemes meglepetés",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_fuzszer_tipp_exotic_jegkrem_fagyi.com.png",
    },
  {
      id: 111,
      title: "Keleti fűszerkeverékek a fagylaltban",
      category: "Ízesítés",
      readTime: "5 perc",
      description: "Ras el Hanout, za'atar és más keleti fűszerkeverékek izgalmas ízdimenziót nyitnak a fagyiban.",
      tips: [
        "Ras el Hanout: marokkói keverék — rózsa, fahéj, kardamom",
      "Za'atar: citrusos-szezámos — joghurtos fagylalthoz",
      "Baharat: arab keverék — fahéjas-bors jelleg húsos ételekhez",
      "Garam masala kis meny: vaníliás alapba meglepő mélység",
      ],
      image: "/images/fagylalt_receptek_jegkrem_fagyi/fagylalt_izesites_kivonat_tipp_esszencia_jegkrem_fagyi.com.png",
    },

];

const tipsJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Fagylalt Tippek & Trükkök | fagyi.com",
  description: "Profi fagylalt készítési tippek: textúra, technika, alapanyagok, tárolás és díszítés. Minden amit tudni kell a tökéletes házi fagylalthoz.",
  url: "https://fagyi.com/tippek",
};

export default function Tips() {
  return (
    <>
      <SEOHead
        title="Fagylalt Tippek & Trükkök – Hogyan Csináljunk Házi Fagyit | fagyi.com"
        description="Profi fagylalt készítési tippek és trükkök: textúra, krémesség, gép nélküli módszerek, ízpárosítás, tárolás. Minden amit tudni kell a tökéletes házi fagylalthoz."
        keywords="fagylalt tippek, házi fagylalt trükkök, hogyan csináljak fagylaltot, fagyi technika, krémes fagylalt tipp, fagylalt hibák, fagyi gép nélkül tipp"
        canonical="/tippek"
        jsonLd={tipsJsonLd}
      />

      <div className="min-h-screen pt-24 pb-24 bg-background">
        {/* Header */}
        <div className="bg-gradient-to-br from-secondary/5 to-primary/5 py-20 mb-16 border-b border-border">
          <div className="container mx-auto px-4 text-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-primary font-bold uppercase tracking-widest text-sm mb-3"
            >
              Profik titkos fegyverei
            </motion.p>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="text-4xl md:text-6xl font-serif font-bold mb-6"
            >
              Tippek &amp; <span className="text-primary italic">Trükkök</span>
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              A különbség a jó és a tökéletes fagylalt között néhány egyszerű trükk. Tanulj a profiktól.
            </motion.p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <AdZone type="leaderboard" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
            {tips.map((tip, i) => (
              <motion.article
                key={tip.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.06 }}
                className="bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                data-testid={`tip-card-${tip.id}`}
              >
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={tip.image}
                    alt={`${tip.title} – fagylalt tipp`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width={400}
                    height={250}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                    {tip.category}
                  </span>
                  <span className="absolute bottom-3 right-3 text-white text-xs bg-black/40 px-2 py-1 rounded-full">
                    {tip.readTime} olvasás
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-serif font-bold mb-3 leading-tight">{tip.title}</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">{tip.description}</p>
                  <ul className="space-y-2 mb-5">
                    {tip.tips.map((t, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="w-4 h-4 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                          {idx + 1}
                        </span>
                        <span className="text-foreground">{t}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/receptek">
                    <Button variant="outline" className="w-full rounded-xl" data-testid={`btn-tip-recipes-${tip.id}`}>
                      Receptek megtekintése
                    </Button>
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="mt-16">
            <AdZone type="leaderboard" />
          </div>
        </div>
      </div>
    </>
  );
}
