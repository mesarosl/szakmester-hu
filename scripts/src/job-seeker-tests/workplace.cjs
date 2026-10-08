const { builder } = require("./builder.cjs");
const roles = [
  "villanyszerelő", "kőműves", "asztalos", "festő", "vízvezeték-szerelő", "raktáros",
  "karbantartó", "irodai munkatárs", "ügyfélszolgálati munkatárs", "gépszerelő",
  "burkoló", "kertész", "takarító", "szállítmányozási munkatárs", "bolti eladó",
  "csomagoló", "minőségellenőr", "lakatos", "hegesztő", "ács", "tetőfedő",
  "építőipari segédmunkás", "gépkocsivezető", "portás", "recepciós", "szakács",
  "konyhai kisegítő", "pék", "cukrász", "szállodai munkatárs", "pincér",
  "varró", "textilipari munkatárs", "nyomdai munkatárs", "üzemi operátor",
  "műszaki rajzoló", "beszerzési munkatárs", "logisztikai ügyintéző", "adatbeviteli munkatárs",
  "informatikai támogató", "összeszerelő", "termelési munkatárs", "költöztető",
  "telephelyi munkatárs", "mezőgazdasági munkatárs", "állatgondozó", "faipari munkatárs",
  "fémipari munkatárs", "bútorszerelő", "ablakszerelő", "árnyékolástechnikai munkatárs",
  "kárpitos", "cipőjavító", "kerékpárszerelő", "autószerelő", "gumiszerelő",
  "mosodai munkatárs", "rendezvényszervezési munkatárs", "közterület-fenntartó",
  "energetikai ügyintéző", "épületüzemeltetési munkatárs", "műhelyvezető",
  "csoportvezető", "munkavédelmi asszisztens", "ügyviteli munkatárs"
];
// Clear, teachable professional conduct rather than inferred personality/experience scores.
const behavior = [
  ["A feladat utasítása nem egyértelmű. Mit teszel?", "Pontosítást kérsz a felelőstől, mielőtt elkezded.", ["Találomra végzed el.", "Letagadod, hogy kaptál feladatot.", "Másra hárítod magyarázat nélkül."], "A pontosítás csökkenti a hibát és a veszélyt."],
  ["Hibát vettél észre a saját munkádban. Mi a helyes lépés?", "Jelzed, és egyezteted a biztonságos javítást.", ["Elrejted a hibát.", "Más munkatársat hibáztatsz.", "Csak akkor szólsz, ha valaki rákérdez."], "A hiba időbeni jelzése a megbízható munkavégzés része."],
  ["Új kolléga nem érti az eljárást. Hogyan segítesz?", "A jóváhagyott eljárást érthetően elmagyarázod.", ["Kineveted.", "Veszélyes rövidítést tanítasz neki.", "Szándékosan félrevezeted."], "A segítség a jóváhagyott eljárásra épüljön."],
  ["Várhatóan késel a megbeszélt időpontról. Mit teszel?", "Időben jelzed a késést és a várható érkezést.", ["Nem szólsz senkinek.", "Más időpontot állítasz utólag.", "Nem jelenik meg senki helyetted, és eltűnsz."], "A korai, pontos jelzés segíti a munkaszervezést."],
  ["Egy ügyfél indulatosan beszél. Mi a helyes első reakció?", "Nyugodtan meghallgatod, és tényszerűen tisztázod az ügyet.", ["Visszasértegeted.", "Nyilvánosan megszégyeníted.", "Olyat ígérsz, amit biztosan nem teljesíthetsz."], "A nyugodt kommunikáció nem zárja ki a biztonságos határok meghúzását."],
  ["Feszültség támadt két kolléga között. Mit teszel?", "A tényekre és a megoldásra terelve egyeztetsz.", ["Pletykát terjesztesz.", "Személyeskedéssel fokozod.", "Bizonyíték nélkül hibást nevezel meg."], "A tárgyilagos egyeztetés segíti az együttműködést."],
  ["Olyan készséget kérnek, amelyben nincs gyakorlatod. Mit mondasz?", "Őszintén jelzed a tudásodat és a szükséges betanítást.", ["Tapasztalatot találsz ki.", "Más bizonyítványát használod.", "Megígéred, hogy mindent önállóan megoldasz."], "A tényleges képességek őszinte jelzése biztonságosabb."],
  ["Úgy látod, a határidő nem tartható. Mi a helyes lépés?", "Korán jelzed az akadályt, és egyeztetsz új tervet.", ["Az utolsó percig hallgatsz.", "Elrejted a készültségi adatokat.", "A minőségellenőrzést titokban elhagyod."], "Az időbeni jelzés valódi döntési lehetőséget ad."],
  ["Személyes ügyféladat kerül a kezedbe. Mit teszel?", "Csak a feladathoz szükségesen, az előírt módon kezeled.", ["Nyilvánosan megosztod.", "Saját célra lemásolod.", "Ismerősöknek továbbítod."], "A hozzáférés nem jogosít fel tetszőleges felhasználásra."],
  ["Nem értesz egy szakmai visszajelzést. Hogyan reagálsz?", "Konkrét példát és javítási szempontot kérsz.", ["Azonnal sértegetsz.", "Letiltod az egyeztetést.", "Bizonyíték nélkül támadsz másokat."], "A konkrét visszajelzésből lehet tanulni."],
  ["Az átadásnál egy feladat nincs kész. Mit teszel?", "Pontosan jelzed a készültséget és a hátralévő lépéseket.", ["Késznek jelölöd.", "Törlöd a nyilvántartást.", "Elhallgatod, mely részek hiányoznak."], "Az átadás legyen tényszerű és követhető."],
  ["Valaki sértő megjegyzést tesz egy kollégára. Mi a helyes?", "Nem csatlakozol; a biztonságos jelzési csatornát használod.", ["Továbbadod a sértést.", "Még több sértést találsz ki.", "Közzéteszed a kolléga magánadatait."], "A tiszteletteljes munkakörnyezet mindenkit megillet."],
  ["Munka közben téves adatot írtál be. Mit teszel?", "Az előírt módon javítod, és szükség esetén jelzed.", ["Eltünteted a teljes nyilvántartást.", "Más hozzáférésével módosítasz titokban.", "Biztosan helyesnek állítod a téves adatot."], "A javítás legyen szabályos és visszakövethető."],
  ["Egy kérés a hatáskörödön kívül esik. Mi a helyes?", "A megfelelő felelőshöz irányítod, világosan jelezve a határt.", ["Jogosultságot találsz ki.", "Minden ellenőrzés nélkül vállalod.", "Hamis jóváhagyást adsz."], "A hatáskör tisztázása megelőzi a hibás döntéseket."],
  ["Előre nem látott akadály miatt változik a terv. Mit teszel?", "Egyezteted a prioritásokat és a biztonságos módosítást.", ["Titokban mindent átírsz.", "Elhallgatod az akadályt.", "Másokat félretájékoztatsz a tervről."], "A változást az érintettekkel összehangolva kell kezelni."],
  ["Kollégád ötlete hatékonyabbnak tűnik. Mit teszel?", "Megvizsgáljátok a minőségi és biztonsági feltételekkel együtt.", ["Ellenőrzés nélkül bevezeted.", "Saját ötletednek állítod.", "Személyeskedéssel elutasítod."], "A fejlesztéshez bizonyíték és megfelelő jóváhagyás kell."],
  ["Bizalmas belső információt kér egy ismeretlen. Mit teszel?", "Ellenőrzöd a jogosultságot, és az előírt csatornát követed.", ["Azonnal mindent elküldesz.", "Jelszót is adsz mellé.", "Nyilvános csoportban megosztod."], "Az információt kérő személy kilétét és jogosultságát ellenőrizni kell."]
];
const practice = [
  ["A mérőeszköz sérültnek látszik. Mi a helyes?", "Nem használod; jelzed, és megfelelő eszközt kérsz.", ["Még pontosabbnak tekinted.", "Titokban visszateszed a készletbe.", "Találomra korrigálod az eredményt."], "A sérült eszköz mérési és biztonsági kockázatot jelenthet."],
  ["Eltér a terv mérete és a helyszíni mérés. Mi a helyes?", "Megállsz, ellenőrzöl és egyeztetsz a felelőssel.", ["Találomra vágsz vagy szerelsz.", "A tervet titokban átírod.", "A mérést kitalált értékkel helyettesíted."], "Az eltérést tisztázni kell, nem elrejteni."],
  ["Nincs meg az előírt védőfelszerelés. Mit teszel?", "A munkát nem kezded el, és jelzed a hiányt.", ["Védőfelszerelés nélkül kezdesz.", "Kölcsönadsz egy sérült felszerelést.", "Letagadod az előírást."], "A szükséges védőeszköz nem helyettesíthető a kockázat vállalásával."],
  ["Ismeretlen anyag címkéjét nem tudod elolvasni. Mi a helyes?", "Nem használod találomra; kérsz azonosítást és biztonsági tájékoztatást.", ["Megszagolva azonosítod.", "Más anyaggal összekevered.", "Felirat nélkül áttöltöd."], "Az anyag azonosítása és biztonsági információi használat előtt szükségesek."],
  ["Egy szerszám védőburkolata hiányzik. Mi a helyes?", "Kivonod a használatból az előírt módon, és jelzed.", ["Gyorsabban használod.", "Másnak adod a hibáról hallgatva.", "Biztonságosnak címkézed."], "A hiányzó védőburkolatot nem szabad figyelmen kívül hagyni."],
  ["Áru átvételénél eltér a mennyiség a bizonylattól. Mi a helyes?", "Újraszámolsz, rögzíted és jelzed az eltérést.", ["Hamis mennyiséget igazolsz.", "Eltünteted a bizonylatot.", "Automatikusan a nagyobb számot fogadod el."], "Az átvételi adatoknak a tényleges állapotot kell tükrözniük."],
  ["Emelésnél nem ismered a megengedett teherbírást. Mi a helyes?", "Előbb ellenőrzöd a teherbírást és a jóváhagyott eljárást.", ["Próbálgatással túlléped.", "Az eszközt tetszőlegesen átalakítod.", "Mások véleménye nélkül elindítod."], "A teherbírást terhelés előtt kell ellenőrizni."],
  ["A munkaterület menekülési útját anyag zárja el. Mi a helyes?", "Biztonságosan szabaddá teszitek az előírás szerint, és jelzitek.", ["Még több anyagot raksz oda.", "A jelzőtáblát eltakarod.", "Csak vészhelyzetben kezdesz vele foglalkozni."], "A menekülési útvonalnak használhatónak kell maradnia."],
  ["Megcsúszásveszélyes szennyeződést látsz. Mit teszel?", "Biztosítod és jelzed a veszélyt, majd szabályosan intézitek az eltávolítást.", ["Otthagyod jelzés nélkül.", "Elrejted az arra járók elől.", "Tovább növeled a szennyeződést."], "A veszély jelzése és szakszerű kezelése megelőzheti a balesetet."],
  ["Egy gép szokatlan hangot ad. Mi a helyes?", "Az előírt biztonságos eljárás szerint leállítod és jelzed.", ["Kikapcsolod a védelmet.", "Találomra belenyúlsz működés közben.", "A figyelmeztetést letakarod."], "A hibát az előírás szerint, megfelelően képzett személy vizsgálja."],
  ["Lejárt érvényességű ellenőrzési címkét látsz. Mi a helyes?", "Ellenőrzöd a használhatóságot a felelőssel a munkakezdés előtt.", ["Átírod a dátumot.", "Eltávolítod a címkét.", "Saját aláírással megújítod jogosultság nélkül."], "A címke módosítása nem helyettesíti az előírt ellenőrzést."],
  ["Hiányzik a feladat írásos jóváhagyása. Mi a helyes?", "A megfelelő felelőstől kéred a szükséges jóváhagyást.", ["Hamis aláírást készítesz.", "Más nevében jóváhagyod.", "Elhallgatod a hiányt."], "A szükséges jóváhagyás jogosult személytől származzon."],
  ["Egy adatlapon kétféle mértékegység szerepel. Mi a helyes?", "Ellenőrzöd és közös egységre váltod őket az összehasonlításhoz.", ["Az egységeket figyelmen kívül hagyod.", "A nagyobb számot automatikusan választod.", "A kisebb számot automatikusan választod."], "A számok csak azonos vagy megfelelően átváltott egységgel hasonlíthatók."],
  ["Változott a feladat műszaki változatszáma. Mi a helyes?", "Ellenőrzöd, melyik jóváhagyott változat érvényes.", ["Biztosan a legrégebbit használod.", "A változatszámot törlöd.", "A két tervet találomra összevegyíted."], "A munkavégzéshez az aktuális, jóváhagyott dokumentáció kell."],
  ["Ismeretlen hibajelzést látsz egy készüléken. Mi a helyes?", "A kézikönyv és a felelős szakember segítségével tisztázod.", ["Az összes védelmet kikapcsolod.", "Találomra átkötöd.", "A kijelzőt leragasztod."], "A hibajelzést nem szabad biztonsági védelem megkerülésével kezelni."],
  ["Munka végén át kell adni a területet. Mit ellenőrzöl?", "A biztonságot, rendet, készültséget és a dokumentált eltéréseket.", ["Csak azt, hogy senki ne kérdezzen.", "Az ismert hibákat elhallgatod.", "A szükséges dokumentációt megsemmisíted."], "A szabályos átadás a következő munkavégzés alapja."],
  ["A feladat szakképzettséget igényel, amely nincs meg. Mi a helyes?", "Nem végzed jogosulatlanul; megfelelő szakemberhez fordulsz.", ["Kitalált képesítést mutatsz.", "Próbálgatással helyettesíted a képzettséget.", "Más igazolványát használod."], "A képzettségi és jogosultsági követelmények nem kerülhetők meg."]
];
function make(id, title) {
  const b = builder(), situations = id === "behavior" ? behavior : practice;
  for (let s = 0; s < situations.length; s++) {
    const [prompt, correct, wrong, explanation] = situations[s];
    for (const role of roles) b.add(`scenario-${s}`, `${role[0].toUpperCase() + role.slice(1)} munkakörben: ${prompt}`, correct, wrong, explanation);
  }
  return b.finish(id, title);
}
module.exports = { make };
