/* Real, offline-fillable sample PDFs. All identities and employers are fictional. */
const fs = require("node:fs/promises");
const path = require("node:path");
const { createRequire } = require("node:module");
const requireSite = createRequire(path.resolve("artifacts/szakmester/package.json"));
const { PDFDocument, rgb } = requireSite("pdf-lib");
const fontkit = requireSite("@pdf-lib/fontkit");
const { execFileSync } = require("node:child_process");
const out = path.resolve("artifacts/szakmester/public/job-seeker-resources");
const brand = "Dolgozzunk együtt! www.szakmester.hu";
const cvSamples = [
  {
    title: "Villanyszerelő – szakmai tapasztalattal", name: "Kovács Dániel", city: "Győr",
    role: "Villanyszerelő", color: "#16345b", style: 0,
    summary: "Öt év lakossági villanyszerelési tapasztalattal rendelkező szakember. Fontos számomra az átlátható munkavégzés, a pontos dokumentálás és a biztonsági előírások betartása.",
    experience: "2021–2026 | Minta Villamos Kft. (kitalált)\nVillanyszerelő\nLakások vezetékezése, szerelvénycsere és hibakeresés. A munkafolyamatok egyeztetése a munkavezetővel, munkaterület rendezett átadása.\n\n2019–2021 | Példa Szerelőműhely (kitalált)\nSzakmai gyakorlat, tapasztalt szerelő mellett.",
    education: "2016–2019 | Példa Szakképző Iskola (kitalált)\nVillanyszerelő szakképesítés.\n2024 | Munkavédelmi továbbképzés (minta).",
    skills: "Vezetékezés és szerelvényezés\nMűszaki rajz olvasása\nHibakeresés, mérőeszközök használata\nPontos dokumentálás",
    languages: "Magyar: anyanyelvi szint\nAngol: A2, alapvető szakmai kifejezések",
    extras: "B kategóriás jogosítvány.\nTeljes munkaidő; kezdés: egyeztetéssel.",
  },
  {
    title: "Kőműves – gyakorlati munkák", name: "Nagy Balázs", city: "Székesfehérvár",
    role: "Kőműves", color: "#9b542e", style: 1,
    summary: "Nyolc év építkezési és felújítási tapasztalat. Megbízható csapatmunkára, pontos méretellenőrzésre és a vállalt feladatok következetes teljesítésére törekszem.",
    experience: "2020–2026 | Minta Építő Kft. (kitalált)\nKőműves\nFalazás, vakolás, kisebb szerkezetjavítások. Napi feladatok egyeztetése az építésvezetővel, anyagszükséglet jelzése.\n\n2018–2020 | Példa Felújítás Bt. (kitalált)\nKőművessegéd, később önálló részfeladatok.",
    education: "2015–2018 | Példa Építőipari Iskola (kitalált)\nKőműves szakképesítés.",
    skills: "Falazás és vakolás\nMéretek és szintek ellenőrzése\nMűszaki rajz értelmezése\nBiztonságos, rendezett munkavégzés",
    languages: "Magyar: anyanyelvi szint\nNémet: A1, kezdő szint",
    extras: "Teljes munkaidőt keresek.\nHelyszín és utazás: egyeztetés alapján.",
  },
  {
    title: "Asztalos – műhely és helyszín", name: "Szabó Márton", city: "Szeged",
    role: "Asztalos", color: "#3b6158", style: 0,
    summary: "Egyedi bútorok gyártásában és helyszíni szerelésében gyakorlott asztalos. A pontos illesztésekre, az anyagok gondos kezelésére és a megrendelőkkel való udvarias egyeztetésre figyelek.",
    experience: "2022–2026 | Minta Bútorműhely Kft. (kitalált)\nAsztalos\nSzekrények és polcrendszerek gyártása rajz alapján. Helyszíni beszerelés, felület-előkészítés, méretfelvétel.\n\n2019–2022 | Példa Faipari Műhely (kitalált)\nGyakornok, majd műhelymunkatárs.",
    education: "2016–2019 | Példa Faipari Iskola (kitalált)\nAsztalos szakképesítés.",
    skills: "Bútorrajzok olvasása\nPontos szabás és szerelés\nKézi és műhelygépek biztonságos használata\nAnyagismeret, felület-előkészítés",
    languages: "Magyar: anyanyelvi szint\nAngol: B1, középszint alatti önálló nyelvhasználat",
    extras: "B kategóriás jogosítvány.\nKezdés: 30 napos egyeztetéssel.",
  },
  {
    title: "Festő-mázoló – felújítási projektek", name: "Tóth Levente", city: "Pécs",
    role: "Festő-mázoló", color: "#67467d", style: 2,
    summary: "Négy év belső felújítási tapasztalattal rendelkezem. A gondos előkészítést, a tiszta munkaterületet és az egyenletes felületképzést tartom a jó munka alapjának.",
    experience: "2022–2026 | Minta Színek Kft. (kitalált)\nFestő-mázoló\nGlettelés, csiszolás, alapozás és festés. Ajtók, bútorok szakszerű takarása; anyagszükséglet és napi haladás jelzése.",
    education: "2019–2022 | Példa Szakiskola (kitalált)\nFestő, mázoló, tapétázó szakképesítés.",
    skills: "Felület-előkészítés és glettelés\nBelső falfestés, egyszerű tapétázás\nAnyagok előírásszerű használata\nTiszta munkaterület, együttműködés",
    languages: "Magyar: anyanyelvi szint\nAngol: A1, kezdő szint",
    extras: "Teljes munkaidő vagy projektmunka.\nMunkaterület: Pécs és környéke.",
  },
  {
    title: "Vízvezeték-szerelő – hibakeresés", name: "Farkas Ádám", city: "Debrecen",
    role: "Vízvezeték-szerelő", color: "#216887", style: 1,
    summary: "Hat éve foglalkozom lakossági vízhálózatok szerelésével és karbantartásával. Átgondolt hibakeresésre, pontos egyeztetésre és a javítás utáni ellenőrzésre törekszem.",
    experience: "2020–2026 | Minta Víztechnika Kft. (kitalált)\nVízvezeték-szerelő\nCsővezetékek szerelése, szerelvénycsere, szivárgások vizsgálata. Munka előtti állapotfelmérés és javítás utáni ellenőrzés.",
    education: "2017–2020 | Példa Gépészeti Iskola (kitalált)\nVíz- és csatornarendszer-szerelő képzés.",
    skills: "Csővezetékek szerelése\nSzerelvények cseréje\nHibakeresés és ellenőrzés\nUdvarias ügyfélkommunikáció",
    languages: "Magyar: anyanyelvi szint\nAngol: A2, alapfok",
    extras: "B kategóriás jogosítvány.\nHétköznapi munkavégzés; ügyelet egyeztetéssel.",
  },
  {
    title: "Raktáros – logisztikai tapasztalat", name: "Varga Bence", city: "Kecskemét",
    role: "Raktáros", color: "#b4731c", style: 0,
    summary: "Raktári áruátvételben, összekészítésben és leltározásban szerzett gyakorlat. Szeretem a követhető munkafolyamatokat és pontosan vezetem az általam kezelt árumozgásokat.",
    experience: "2023–2026 | Minta Logisztika Kft. (kitalált)\nRaktáros\nÁruátvétel, tételes ellenőrzés, komissiózás. Sérült csomagok jelzése, leltározás és a tárolóhelyek rendben tartása.\n\n2021–2023 | Példa Üzlet (kitalált)\nÁrufeltöltő.",
    education: "2017–2021 | Példa Technikum (kitalált)\nÉrettségi; logisztikai alapismeretek.",
    skills: "Áruátvétel és komissiózás\nLeltározás, vonalkódolvasó használata\nAlapvető táblázatkezelés\nPontos adminisztráció",
    languages: "Magyar: anyanyelvi szint\nAngol: A2, alapfok",
    extras: "Műszakrend: előzetes egyeztetéssel.\nTargoncavezetői engedélyem nincs.",
  },
  {
    title: "Ügyfélszolgálat – kommunikáció", name: "Kiss Eszter", city: "Budapest",
    role: "Ügyfélszolgálati munkatárs", color: "#994955", style: 1,
    summary: "Telefonos és írásos ügyfélszolgálati tapasztalattal rendelkező munkatárs. Nyugodt kommunikációval, pontos kérdésekkel és világos visszajelzésekkel segítem az ügyfeleket.",
    experience: "2022–2026 | Minta Szolgáltató Kft. (kitalált)\nÜgyfélszolgálati munkatárs\nBeérkező kérdések kezelése, ügymenet rögzítése. Nehezebb esetek továbbítása a megfelelő kollégának, ügyfelek tájékoztatása a következő lépésről.",
    education: "2018–2022 | Példa Gimnázium (kitalált)\nÉrettségi.\n2023 | Ügyfélkommunikációs belső képzés (minta).",
    skills: "Írásos és telefonos kapcsolattartás\nÜgyfélkezelő rendszer használata\nPontos adatkezelés\nWord és Excel alapismeretek",
    languages: "Magyar: anyanyelvi szint\nAngol: B2, önálló nyelvhasználat",
    extras: "Teljes munkaidő.\nIrodai vagy hibrid munkavégzés.",
  },
  {
    title: "Pályakezdő – gyakorlat és készségek", name: "Horváth Lilla", city: "Veszprém",
    role: "Pályakezdő műszaki munkatárs", color: "#465f99", style: 2,
    summary: "Frissen végzett műszaki technikus vagyok. Iskolai projektekben és szakmai gyakorlaton dolgoztam csapatban; szeretném megszerzett alapismereteimet valódi munkafolyamatokban továbbfejleszteni.",
    experience: "2026 | Minta Műszaki Kft. (kitalált)\nNyolchetes szakmai gyakorlat\nAlkatrészek nyilvántartása, egyszerű mérési feladatok felügyelet mellett.\n\n2025–2026 | Iskolai projekt (minta)\nMűszaki dokumentáció és csapatmunka.",
    education: "2021–2026 | Példa Műszaki Technikum (kitalált)\nMűszaki technikus; érettségi.",
    skills: "Műszaki rajz alapjai\nMérőeszközök alapszintű használata\nDokumentáció és táblázatkezelés\nTanulási készség, együttműködés",
    languages: "Magyar: anyanyelvi szint\nAngol: B1, önálló alapszint",
    extras: "Pályakezdő állást keresek.\nKezdés: egyeztetés után azonnal.",
  },
  {
    title: "Pályaváltó – átvihető tapasztalat", name: "Molnár Anna", city: "Szombathely",
    role: "Adminisztratív munkatárs", color: "#507464", style: 0,
    summary: "Kereskedelmi tapasztalataimat adminisztratív munkakörben szeretném hasznosítani. Pontos nyilvántartásokat vezetek, udvariasan kommunikálok, és önállóan tanulom az új irodai rendszereket.",
    experience: "2019–2026 | Minta Kereskedés Kft. (kitalált)\nEladó, adminisztratív részfeladatokkal\nRendelések rögzítése, készletellenőrzés, ügyfélkapcsolat.\n\n2026 | Saját gyakorlóprojekt (minta)\nTáblázatos nyilvántartás és dokumentumszerkesztés.",
    education: "2026 | Példa Felnőttképző (kitalált)\nIrodai informatikai alapképzés.\n2015–2019 | Példa Gimnázium (kitalált)\nÉrettségi.",
    skills: "Pontos adatbevitel\nWord és Excel alapfunkciók\nRendelések követése\nUdvarias kapcsolattartás",
    languages: "Magyar: anyanyelvi szint\nAngol: A2, alapfok",
    extras: "Részmunkaidő vagy teljes munkaidő.\nKezdés: 30 napos egyeztetéssel.",
  },
  {
    title: "Karbantartó – sokoldalú feladatok", name: "Balogh Péter", city: "Miskolc",
    role: "Karbantartó munkatárs", color: "#3e4b5b", style: 1,
    summary: "Hét év épületüzemeltetési tapasztalat. A kisebb javításokat önállóan végzem, a jogosultságot igénylő feladatokat pedig szakszerűen jelzem és megfelelő szakembernek adom át.",
    experience: "2019–2026 | Minta Üzemeltetés Kft. (kitalált)\nKarbantartó\nÁllapotellenőrzések, kisebb javítások, hibajegyek vezetése. Szakvállalkozók munkájának egyeztetése és eszközök nyilvántartása.",
    education: "2016–2019 | Példa Szakiskola (kitalált)\nGépészeti alapképzés.\n2024 | Munkavédelmi továbbképzés (minta).",
    skills: "Állapotellenőrzés, hibajegyek kezelése\nKéziszerszámok biztonságos használata\nMunkafolyamatok szervezése\nJogosultsági határok betartása",
    languages: "Magyar: anyanyelvi szint\nAngol: A1, kezdő szint",
    extras: "B kategóriás jogosítvány.\nTeljes munkaidő; ügyelet egyeztetéssel.",
  },
];
const letters = [
  {
    title: "Tapasztalt szakember jelentkezése", name: "Kovács Dániel", role: "Villanyszerelő", color: "#16345b",
    recipient: "Minta Villamos Kft. (kitalált)\nTisztelt Toborzási Munkatárs!",
    subject: "Jelentkezés villanyszerelő munkakörre",
    body: "Tisztelt Toborzási Munkatárs!\n\nA meghirdetett villanyszerelő munkakörre szeretnék jelentkezni. Öt év lakossági szerelési tapasztalatom során vezetékezési, szerelvényezési és hibakeresési feladatokat végeztem.\n\nA munkában a biztonsági előírások betartását, a pontos dokumentációt és a megbeszélt vállalások teljesítését tartom fontosnak. Előző munkahelyemen a munkavezetővel egyeztetve önálló részfeladatokat kaptam, és a munkaterületet rendezett állapotban adtam át.\n\nHirdetésükben különösen a változatos lakossági feladatok és a szakmai fejlődés lehetősége keltette fel az érdeklődésemet. Önéletrajzomban összefoglaltam végzettségemet és tapasztalataimat.\n\nSzívesen egyeztetek egy személyes találkozóról, amelyen részletesebben bemutathatom, milyen munkákban szereztem gyakorlatot. Kezdési időpontom egyeztethető.\n\nKöszönöm, hogy időt szánnak a jelentkezésemre.\n\nÜdvözlettel:\nKovács Dániel",
  },
  {
    title: "Pályakezdő motivációs levél", name: "Horváth Lilla", role: "Műszaki munkatárs", color: "#465f99",
    recipient: "Minta Műszaki Kft. (kitalált)\nTisztelt Toborzási Munkatárs!",
    subject: "Jelentkezés pályakezdő műszaki munkatárs pozícióra",
    body: "Tisztelt Toborzási Munkatárs!\n\nFrissen végzett műszaki technikusként szeretnék jelentkezni a pályakezdők számára meghirdetett munkakörre. Bár hosszú munkatapasztalatom még nincs, szakmai gyakorlatomon és iskolai projektekben valós részfeladatokon dolgoztam.\n\nNyolchetes gyakorlatom alatt alkatrészek nyilvántartásában és felügyelet mellett egyszerű mérési feladatokban vettem részt. Megtanultam, hogy a pontos kérdésfeltevés és a követhető dokumentáció a csapatmunkát is segíti.\n\nAz Önök hirdetésében említett betanulási lehetőség és tapasztalt kollégák támogatása különösen vonzó számomra. Szívesen tanulok új rendszereket, és a vállalt feladatoknál jelzem, ha segítségre vagy ellenőrzésre van szükségem.\n\nÖnéletrajzomat mellékelem. Örömmel egyeztetek személyes beszélgetést, amelyen bemutathatom iskolai projektjeimet és szakmai céljaimat.\n\nKöszönöm a lehetőséget.\n\nÜdvözlettel:\nHorváth Lilla",
  },
  {
    title: "Pályaváltás világos indoklással", name: "Molnár Anna", role: "Adminisztratív munkatárs", color: "#507464",
    recipient: "Minta Iroda Kft. (kitalált)\nTisztelt Toborzási Munkatárs!",
    subject: "Jelentkezés adminisztratív munkatárs pozícióra",
    body: "Tisztelt Toborzási Munkatárs!\n\nAdminisztratív munkatárs munkakörükre szeretnék jelentkezni. Kereskedelmi munkám során a kapcsolattartás mellett rendszeresen végeztem rendelésrögzítési és nyilvántartási feladatokat, amelyeket különösen szívesen vállaltam.\n\nPályaváltásomat tudatosan készítettem elő: irodai informatikai alapképzésen vettem részt, és saját gyakorlófeladatokkal fejlesztettem táblázatkezelési, dokumentumszerkesztési ismereteimet. Tudásomat nem szeretném túlértékelni; az új rendszerek megismerésére nyitott vagyok.\n\nÚgy gondolom, hogy a pontos adatkezelésben, az ügyfelekkel való udvarias egyeztetésben és a határidők követésében szerzett tapasztalatom hasznos lehet az Önök csapatában.\n\nÖnéletrajzomat mellékelem. Szívesen beszélek a feladatokról, a betanulás menetéről és arról, hogyan kapcsolódhatok be eredményesen a munkába.\n\nKöszönöm, hogy megfontolják jelentkezésemet.\n\nÜdvözlettel:\nMolnár Anna",
  },
  {
    title: "Részmunkaidős állás megpályázása", name: "Kiss Eszter", role: "Ügyfélszolgálati munkatárs", color: "#994955",
    recipient: "Minta Szolgáltató Kft. (kitalált)\nTisztelt Toborzási Munkatárs!",
    subject: "Jelentkezés részmunkaidős ügyfélszolgálati munkakörre",
    body: "Tisztelt Toborzási Munkatárs!\n\nA meghirdetett részmunkaidős ügyfélszolgálati munkakörre szeretnék jelentkezni. Több éve kezelek telefonos és írásos ügyfélmegkereséseket, valamint követhetően rögzítem az ügyintézés lépéseit.\n\nFontos számomra a türelmes kommunikáció, a pontos visszajelzés és az, hogy az ügyfél tudja, mi lesz a következő lépés. Önállóan dolgozom a saját hatáskörömben, az összetettebb ügyeket pedig időben továbbítom az illetékes kollégának.\n\nHeti húszórás munkavégzést keresek. Az elérhető idősávokat és a beosztást szeretném előzetesen, pontosan egyeztetni; nem szeretnék olyan rendelkezésre állást ígérni, amelyet nem tudok teljesíteni.\n\nÖnéletrajzomat mellékelem. Szívesen egyeztetek egy beszélgetést a feladatokról és a munkarendről.\n\nKöszönöm a figyelmüket.\n\nÜdvözlettel:\nKiss Eszter",
  },
  {
    title: "Rövid jelentkezés online hirdetésre", name: "Varga Bence", role: "Raktáros", color: "#b4731c",
    recipient: "Minta Logisztika Kft. (kitalált)\nTisztelt Toborzási Munkatárs!",
    subject: "Jelentkezés a RAKTAR-MINTA azonosítójú hirdetésre",
    body: "Tisztelt Toborzási Munkatárs!\n\nA RAKTAR-MINTA azonosítójú raktáros álláshirdetésre szeretnék jelentkezni. Három éve dolgozom áruátvételi, komissiózási és leltározási feladatokban.\n\nGyakorlatom van a vonalkódolvasó használatában, a tételek ellenőrzésében és az árumozgások rögzítésében. Targoncavezetői engedélyem nincs; ezt azért jelzem, hogy a munkakör követelményeit pontosan egyeztethessük.\n\nA hirdetésben szereplő munkavégzési hely és feladatkör megfelelő lehet számomra. A műszakbeosztásról és a kezdési időpontról szívesen egyeztetek.\n\nA kért PDF-formátumban mellékelem önéletrajzomat. Köszönöm, ha visszajeleznek a kiválasztás következő lépéséről.\n\nÜdvözlettel:\nVarga Bence",
  },
];
const hex = (s) => rgb(...s.replace("#", "").match(/../g).map(x => parseInt(x, 16) / 255));
async function generate(sample, index, type, regularBytes, boldBytes) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  // Full fonts, not subsets: users must be able to type new accented characters offline.
  const regular = await pdf.embedFont(regularBytes, { subset: false });
  const bold = await pdf.embedFont(boldBytes, { subset: false });
  const page = pdf.addPage([595.28, 841.89]);
  const form = pdf.getForm();
  const accent = hex(sample.color), ink = hex("#152840"), muted = hex("#4a596a");
  const pale = hex("#f0f3f6"), white = rgb(1, 1, 1);
  const text = (value, x, y, size = 10, font = regular, color = ink) =>
    page.drawText(value, { x, y, size, font, color });
  page.drawRectangle({ x: 0, y: 784, width: 595.28, height: 58, color: accent });
  text(type === "cv" ? "ÖNÉLETRAJZ" : "MOTIVÁCIÓS LEVÉL", 34, 808, 18, bold, white);
  function noteField(name, value, x, y, width, height, size, background = white, color = muted) {
    const box = form.createTextField(name);
    box.setText(value);
    if (height > 18) box.enableMultiline();
    box.addToPage(page, { x, y, width, height, font: regular, borderWidth: 0, backgroundColor: background, textColor: color });
    box.setFontSize(size);
  }
  // Only the actual brand is permanent. Sample labels can be cleared after personalization.
  noteField("minta_jeloles", "KITÖLTÖTT, KITALÁLT MINTA  •  HELYBEN SZERKESZTHETŐ PDF", 32, 787, 530, 13, 7.2, accent, white);
  function field(name, label, value, x, top, width, height, fontSize = 9.5) {
    text(label.toLocaleUpperCase("hu"), x, top, 8, bold, accent);
    const box = form.createTextField(name);
    box.setText(value);
    if (height > 30) box.enableMultiline();
    box.setMaxLength(5000);
    box.addToPage(page, {
      x, y: top - height - 9, width, height, font: regular,
      borderWidth: 0, textColor: ink, backgroundColor: white,
    });
    box.setFontSize(fontSize);
  }
  const mail = sample.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s/g, ".");
  field("nev", "Név", sample.name, 34, 762, 350, 31, 21);
  field("munkakor", "Megpályázott munkakör", sample.role, 34, 707, 527, 29, 13);
  if (type === "cv") {
    const sidebarRight = sample.style === 1, full = sample.style === 2;
    const sx = sidebarRight ? 383 : 34, mx = sidebarRight ? 34 : 245;
    const sw = 178, mw = 316;
    if (!full) page.drawRectangle({ x: sx - 9, y: 112, width: sw + 18, height: 537, color: pale });
    const contact = `${sample.city}\n06 00 000 0000 (nem hívható minta)\n${mail}@example.com`;
    if (full) {
      field("elerhetoseg", "Elérhetőség", contact.replace(/\n/g, "  |  "), 34, 654, 527, 34, 8.1);
      field("bemutatkozas", "Szakmai bemutatkozás", sample.summary, 34, 594, 527, 63);
      field("tapasztalat", "Szakmai tapasztalat – legfrissebb elöl", sample.experience, 34, 503, 527, 139);
      field("tanulmanyok", "Tanulmányok", sample.education, 34, 335, 254, 83);
      field("keszsegek", "Készségek", sample.skills, 307, 335, 254, 83);
      field("nyelvek", "Nyelvtudás", sample.languages, 34, 222, 254, 60);
      field("egyeb", "Munkavállalási információk", sample.extras, 307, 222, 254, 60);
    } else {
      field("elerhetoseg", "Elérhetőség", contact, sx, 633, sw, 85, 8.3);
      field("keszsegek", "Készségek", sample.skills, sx, 509, sw, 142, 9);
      field("nyelvek", "Nyelvtudás", sample.languages, sx, 338, sw, 78, 9);
      field("egyeb", "Munkavállalás", sample.extras, sx, 231, sw, 93, 9);
      field("bemutatkozas", "Szakmai bemutatkozás", sample.summary, mx, 633, mw, 98);
      field("tapasztalat", "Szakmai tapasztalat", sample.experience, mx, 506, mw, 224);
      field("tanulmanyok", "Tanulmányok", sample.education, mx, 253, mw, 114);
    }
  } else {
    field("elerhetoseg", "Elérhetőség", `06 00 000 0000 (nem hívható)  |  ${mail}@example.com`, 34, 654, 527, 28, 9);
    field("cimzett", "Címzett", sample.recipient, 34, 600, 350, 47);
    field("datum", "Keltezés", "2026. október 7.", 410, 600, 151, 47);
    field("targy", "Tárgy", sample.subject, 34, 526, 527, 35, 10.5);
    field("level", "", sample.body, 34, 464, 527, 340, 10);
  }
  page.drawLine({ start: { x: 34, y: 99 }, end: { x: 561, y: 99 }, thickness: 1.4, color: accent });
  noteField("minta_figyelmeztetes", "Minden adat kitalált. Használat előtt az összes mintaadatot cserélje saját, valós adataira!", 32, 78, 530, 14, 7.2);
  noteField("adatvedelmi_emlekezteto", "Ne töltsön fel személyes adatokat ismeretlen felületre. Bank- és okmányadat nem önéletrajzba való.", 32, 65, 530, 13, 6.9);
  // Branding is drawn page content, deliberately NOT a deletable form field.
  text(brand, 34, 43, 11, bold, accent);
  noteField("sablon_utmutato", "A márkajelzés nem kitöltőmező. Külön PDF-szerkesztővel a dokumentum módosítható.", 32, 24, 530, 13, 6.6);
  form.updateFieldAppearances(regular);
  pdf.setTitle(`${sample.title} – Szakmester.hu`);
  pdf.setAuthor("Szakmester.hu");
  pdf.setSubject("Kitalált minta; offline kitölthető, JavaScript és makró nélkül.");
  const id = `${type === "cv" ? "oneletrajz" : "motivacios-level"}-${String(index + 1).padStart(2, "0")}`;
  const file = path.join(out, `${id}.pdf`);
  await fs.writeFile(file, await pdf.save());
  execFileSync("pdftoppm", ["-f", "1", "-singlefile", "-scale-to", "1050", "-png", file, path.join(out, id)], { stdio: "pipe" });
  return {
    id, title: sample.title, subtitle: type === "cv" ? sample.role : "Kitöltött, személyre szabható levélminta",
    pdf: `job-seeker-resources/${id}.pdf`, preview: `job-seeker-resources/${id}.png`,
  };
}
async function run() {
  await fs.mkdir(out, { recursive: true });
  const regular = await fs.readFile("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf");
  const bold = await fs.readFile("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf");
  const manifest = { brand, cv: [], letters: [] };
  for (const [index, sample] of cvSamples.entries()) manifest.cv.push(await generate(sample, index, "cv", regular, bold));
  for (const [index, sample] of letters.entries()) manifest.letters.push(await generate(sample, index, "letter", regular, bold));
  await fs.writeFile(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(JSON.stringify({ cvs: manifest.cv.length, letters: manifest.letters.length, output: out }));
}
if (require.main === module) run().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { run, cvSamples, letters };
