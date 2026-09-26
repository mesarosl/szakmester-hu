# szakmester.hu — lezárás előtti állapotfelmérés

Állapot: 2026. szeptember 26. Ez **ellenőrzés és javítási terv**, nem kész kiadás vagy engedély a szüneteltetett funkciók élesítésére. A modulleltár az első felmérés pillanatképét is tartalmazza.

Az első, célzott biztonsági javítás Loopián ellenőrizve: a nyilvános levélteszt 404-et ad és nem küld levelet; a városparaméter HTML-metaadatban kódolt, a tömbként küldött paraméter nem okoz hibát. Csak a két érintett PHP-fájl változott; az admin és a 149 kategória/üres nyilvános hirdetéslisták változatlanok. A többi biztonsági akadály **még nyitott**.

## Elfogadott cél: fokozatosan induló, végül teljes portál

A tulajdonos mindhárom funkciót fontosnak tartja: kereshető ötletek és trükkök; munkalehetőségek keresése; hétköznapi feladatok feladása és vállalása. Példák: kertésznek fűnyírásra megbízás, autószerelőhöz olajcserére jelentkezés. Ezek valós feladatok és valódi jelentkezések legyenek, ne bemutató profilok vagy szimulált számlálók.

**Javasolt sorrend:**
1. Biztonságos alap és hasznos tájékoztató: működő tippek, kategóriaoldalak, kereshető információ; a jelenlegi 149 kategória változatlan, módosításuk csak külön dokumentált jóváhagyással. A biztonsági és kiadási akadályok javítása.
2. Munkák: megbízói feladatfeladás és munkakeresők jelentkezése valós mentéssel, admin-jóváhagyással, területi kereséssel, visszajelzéssel. A fűnyírás és olajcsere példák a meglévő szakmákhoz kapcsolhatók; új kategóriát nem veszünk fel egyeztetés nélkül.
3. Szakemberprofilok és szolgáltatásra jelentkezés: jóváhagyott nyilvános adatok, pontos elérhetőség, hiteles visszajelzés, jogosultságok és adatvédelem. Az országhatárokon átnyúló profilrendszert csak a piacok közti jóváhagyási szabályok szerint kapcsoljuk hozzá.

Egy szakasz csak akkor számít késznek, ha az éles Loopián működik és a mentett állapot újratöltés után, másik böngészőből is helyes. A piactér szüneteltetését nem oldjuk fel félkész funkcióra.

## Mit ellenőriztem

- A helyi React-útvonalakat, a statikus Loopia-buildet, a PHP-végpontokat és az adminfunkciók forrását.
- Az éles főoldalt és egy kategóriaoldalt képernyőképen, a fontos nyilvános végpontok válaszát HTTP-n.
- A Loopia FTP-n **csak fájlneveket és darabszámokat**: `php/` (11 PHP), `api/` (2 PHP), `admin/` (6 bejegyzés), `assets/` (72 fájl), `data/` (10 fájl). Védett adatokat, belépési adatokat és ügyfélrekordokat nem töltöttem le, és nem változtattam meg.
- Az éles JavaScript- és CSS-csomag megegyezik a helyi `dist-static` megfelelő fájljaival. Az éles oldal a hash-útvonalas statikus változatot szolgálja ki, **nem** a normál `dist/public` buildet.

## Modulleltár: a Loopia szerveren van-e, és valóban használatban van-e?

| Modul | Loopia és jelenlegi használat | Kiadás előtti ellenőrzés |
| --- | --- | --- |
| Főoldal, Magyarország-térkép, kategórialista és kategóriaoldal | Éles, böngészőben látható; a kategóriafájlban 149 elem | Mobil/asztali használhatóság; az összes kategória leírása jelenleg nincs kitöltve, tartalmi jóváhagyás nélkül ne módosítsuk a katalógust |
| Tájékoztatók, rólunk, kapcsolat, tippek, jogi oldalak | A szüneteltetett nyilvános útválasztóban elérhetők | Linkek, elérhetőségek, jogi szöveg, képek és nyelvi pontosság áttekintése |
| Szakemberkereső és nyilvános profilok | Az útvonal megvan, de a publikáció szándékosan szünetel; az éles `masters.json` üres | Ne állítsunk be valódi szakembereket, amíg a publikálás, adatvédelem és moderálás nincs jóváhagyva |
| Munkabörze, munkások, hirdetésfeladás | A forrásban léteznek, de a jelenlegi nyilvános útválasztó szünetelteti őket; az éles `jobs.json` üres | Élesítés csak valós végpontokkal, jóváhagyási folyammal és ellenőrzött adatokkal |
| Regisztráció, belépés, e-mailes ellenőrzés | A felületkód telepített csomagban lehet, de a publikus flow szünetel; a statikus belépés nem működik, az e-mail-ellenőrzés szimulált választ ad | Valódi hitelesítés, ellenőrzés, adatmegőrzés és hibakezelés szükséges bármely aktiválás előtt |
| Adminisztráció | `/admin/` válaszol; a forrásban mesterek, munkások, hirdetések, jelentkezések, kategóriák, tartalmak, moderátorok, beállítások stb. kezelése található | A belépés utáni írásokat és jogosultságokat **nem** próbáltam ki éles adatokon; célzott, nem adatromboló teszt kell |
| Élő tartalmi API-k | `/api/content.php`, `/api/banners.php`, `/php/pricing.php`, `/php/country-vote.php`, `/php/track.php` válaszolnak | Tényleges fogyasztóikat és számlálóikat ellenőrizni; a statikus oldalon több mérő csak böngészőn belüli adat |
| Hírek és kategórialeírások | `/php/news.php`, `/php/category-pages.php` válaszol, jelenleg üres tömbbel | Adminból kitöltött tartalom és publikálás viszonya; a kategórialeírásokhoz előzetes egyeztetés |
| Űrlap- és ajánlásvégpontok | `/php/submit.php`, `/php/recommend-master.php` létezik, GET-kérésre 405; a legtöbb beküldés szünetel | Ne tegyünk próba-POST-ot élesben; biztosítani kell az adatvédelmet és tényleges folyamatokat |
| Emlékeztető és levélteszt | `/php/reminder.php` GET-re 500; `/php/test-mail.php` GET-re 200, diagnosztikai adatot ad ki | A tesztvégpontot megszüntetni vagy lezárni; az emlékeztetőt rendeltetése szerint, mellékhatás nélküli teszttel ellenőrizni |
| Védett admin-adat végpontok | `/php/approved-data.php`, `/php/master-overrides.php` GET-re 403 | Adminjoggal, tesztadatokon ellenőrizni a szükséges belső hozzáférést |
| Kiadási csomag és feltöltés | A jelenlegi éles csomag a `dist-static`; a szokásos FTP-script viszont a normál `dist` csomagot célozza | Egységes, adatokat nem felülíró statikus kiadási útvonal és kiadás előtti/utáni összehasonlítás kell |

A fájl jelenléte **nem bizonyítja**, hogy egy modul működik vagy a felület ténylegesen meghívja. A védett adminfunkciók működését éles belépés és adatírás nélkül nem lehetett igazolni.

## Javítási sorrend

1. **Biztonság és személyes adatok.** A jelenlegi admin-hitelesítő adatok kódban szerepelnek; a beküldési kód egyes értesítésekhez hitelesítési adatot csatol, és a regisztrációs adatok kezelése nem megfelelő egy aktív regisztrációs kiadáshoz. Az adminnál hiányzik a megfelelő CSRF-védelem. A dinamikus SEO-paraméterek kimeneti szűrését javítani és a publikus levéltesztet lezárni kell. Titkokat és személyes adatokat nem írunk a jelentésbe.
2. **Kiadási cél tisztázása.** A jelenlegi információs, szüneteltetett állapot lehet kész tájékoztató oldal, de **nem** kész működő szakember-piactér. El kell dönteni, melyiket jelenti a végleges kiadás; szüneteltetést nem kapcsolunk ki pusztán azért, hogy a menüpontok működőnek látszanak.
3. **Loopia kiadási folyamat.** Csak a statikus csomag belépőjét, verziózott assetjeit és szándékosan megváltoztatott PHP-kódját töltsük fel. Az adminból jóváhagyott adat, kategória és tartalom az éles szerveren a forrás; teljes rekurzív feltöltés tilos. A jelenlegi FTP-script titkosítatlan átvitelt használ, ezt is rendezni kell.
4. **Modulonkénti működéspróba.** Publikus útvonalak, űrlapok, jogosultság, e-mail és az admin általi mentés/újraolvasás. Az éles rendszerben adatírás előtt mentés, tesztadat és jóváhagyott eljárás kell.
5. **Tartalom és megjelenés.** Hibás linkek, hiányzó képek, mobilnézet, kontraszt, jogi szövegek, keresőmeta-adatok, mintaszámok és nem igazolt marketingállítások. A kategóriarendszer bármely változtatását előbb részletesen egyeztetjük és dokumentáljuk.

## Verziókapu

Javasolt név csak az ellenőrzött teljes piactérhez: **Szakmester 1.0 – Mindennapi segítség**. Az addigi információs szakasz ne viselje a „kész piactér” nevet. A végleges név és verzió csak az éles működési ellenőrzések után rögzül.