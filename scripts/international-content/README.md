# Nemzetközi cikkmotor — felülvizsgálatra mentett, INAKTÍV kód

## Aktuális tulajdonosi utasítás

Az első három napon naponta 3 új tipp, utána automatikusan naponta 1 új tipp készüljön minden működő országos oldalra. A jóváhagyott kezdőnap 2026-10-06: október 6–8. napi 3, október 9-től napi 1. A tulajdonos jóváhagyta az automatikus nyilvános megjelenést, és előírta az adminból történő utólagos javítás lehetőségét. Ez felváltja a korábbi általános megállítási szándékot a napi tartalomkészítés tekintetében, de nem jelenti, hogy az időzítő már fut: a régi motor továbbra is inaktív, és még nincs működő szolgáltató/adattárolási/admin-bekötés vagy telepített napi háttérfeladat.

A jóváhagyott szabályok géppel olvashatóan az `owner-policy.json` fájlban szerepelnek. A külön `optimize-image.cjs` segéd minden elfogadott képet WebP-re alakít, legfeljebb 1200×800-as befoglaló méretre, legfeljebb 200 KiB-ra, felbontásnövelés nélkül; eltávolítja az eredeti metaadatokat. Nem publikál túl nagy vagy túlságosan lerontott képet. Ez a segéd még nem része az éles adminfeltöltésnek vagy a napi generálásnak.

Az alábbi régi domainenkénti, országok között váltakozó keret nem teljesíti az új, minden országos oldalra külön vonatkozó utasítást. Bekötés előtt ezt is módosítani kell; a régi konfigurációt nem szabad pusztán `enabled=true` kapcsolással aktiválni.

**Tulajdonosi megállítás:** a csatolt munkaleírás kéri a kód mentését, majd a futtatás leállítását a következő felülvizsgálatig. Nincs telepített cron, adatbázis-migráció, API-hívás, cikkgenerálás, éles feltöltés vagy automatikus aktiválási időpont. A jelenlegi cikkek, adminok, útvonalak, sitemapek és indulási szünetek változatlanok.

## Architektúra

- `module/TipsTricksService.php`: külön cikk-szolgáltatás; tervezés, generálás, publikálás, meglévő publikus feed bővítése, dinamikus sitemap.
- `MarketRegistry.php`: szigorú HTTP_HOST-lista és országútvonal. HU, AT, DE, NL, SI, HR, RS, BA, ME, MK külön nyelvi/kulturális briefet kap. A közös német/balkáni host nem határozza meg egyedül az országot. Hash-fragmentumot PHP nem lát; a meglévő routernek kell átadnia az országot.
- `PublicationSchedule.php`: helyi naptári napok és időzónák, UTC-tárolás, DST-kompatibilis dátumkezelés.
- `QueueRepository.php`: PDO, atomikus foglalás és lejáró generálási lease, legfeljebb három próbálkozás, idempotens ütemterv, globális tartalomlenyomat, egyedi kanonikus URL, tranzakciós napi keret.
- `Providers.php`: valódi AI/editorial és jogtisztán használható képforrás bekötési szerződése. A visszahívások nem működő integrációk helyettesítői: konfigurált szolgáltató nélkül nincs generálás.
- `ArticleComposer.php`: strukturált szövegből biztonságos HTML; minimum 600 szó, 3 szakasz, 2 helyi szótári kulcsszó, ellenőrzött források, 1–2 kép lokalizált alt-szöveggel és jogi/forrásadatokkal, két működő helyi belső link.
- `schema.mysql.sql`: elkülönített MySQL/InnoDB sématerv; a meglévő cikkadatbázis/JSON nem változik.
- `cron.php`: kizárólag CLI; nyilvános URL nem indíthat munkát. `public-feed.php`: kizárólag publikált cikkek, explicit host/ország-ellenőrzés; `sitemap.php`: közvetlen dinamikus XML-adapter. Egyik sincs élesre bekötve.

## Napi ütemezési értelmezés

Domainenként az első három helyi naptári napon 09:00, 13:00, 17:00: pontosan három **tervezett** cikk. A negyedik naptól 09:00: egy. Az indulási napot a tulajdonosnak kell megadnia; nem a program elindításának idejéből következtetünk rá.

A `fachmeister.eu` AT/DE és a `mojmajstor.eu` hat országa a közös domain napi keretén belül váltakozik. Nem keletkezik három cikk országonként ugyanazon a hoston. Minden ország konfigurálható, de ez a szó szerinti domainenkénti keret nem jelent minden országban minden nap külön cikket. Ha országonként kívánatos a keret, azt a felülvizsgálat során külön jóvá kell hagyni.

Az ütemező nem publikál előre. A korábbi napok elmaradt cikkei `expired` állapotot kapnak: nem kerül ki másnap tömeges pótlás, megsértve az egynapos keretet. A tervezési horizont az aktuális naptól gördül előre, nem áll meg az indulás utáni 14. napon. A szolgáltatói hibák 5, majd 10 perces újrapróbálkozási időt kapnak; a harmadik hiba után kézi ellenőrzés szükséges. Egy provider-hívásnak az ötperces lease-en belül, saját hálózati időkorláttal kell befejeződnie. A pontos tényleges megjelenéshez működő percenkénti cron, előre elkészített cikkek, működő adatbázis és szolgáltatók kellenek. Kiesés, hibás cikk vagy hiányzó integráció esetén nincs üres/hamis pótcikk vagy sikerjelzés.

## Tartalmi minőség

Nem fordítási pipeline: minden slot ország-, nyelv-, téma- és helyi kulcsszó-briefet kap. A nyelvi/kulturális minőség nem bizonyítható pusztán szószámmal; az első mintacikkeket anyanyelvi ellenőrzésre kell vinni. A megadott nyelvkód és szószám mechanikus ellenőrzés, nem szakmai minőségi garancia.

A meglévő mester-szótárat országonként ellenőrzött témalistába kell bekötni. Nem állítunk bizonyíték nélkül magas keresési volument. Engedélyekre/jogszabályokra vonatkozó állításokhoz ellenőrzött hivatalos helyi forrás kell; az AI nem találhat ki hivatkozásokat. A keyword stuffing nem része a megoldásnak.

A jelenlegi szerb generator-brief latin betűs (`sr-Latn-RS`). Cirill felülethez külön jóváhagyott nyelvi brief/route-bekötés kell; latin cikket nem szabad a meglévő cirill oldalba automatikusan betölteni.

Képhelyettesítő vagy találomra kiválasztott Unsplash-kép nem publikálható. A médiaadapter valós, megfelelő jogú képet, helyi alt-szöveget, kreditet és forrás-URL-t adjon; Unsplash használata esetén annak API-, attribution- és download-tracking szabályait is teljesítse.

## Bekötés — kizárólag felülvizsgálat és jóváhagyás után

1. Ellenőrizni a kért `svjezeee.com` és `sveze.rs` domainek célját/tárhelyét. A registry-be felvéve, de nem új appként létrehozva vagy publikálva.
2. Meghatározni az adatbázis helyét és a privát AI-/médiaadaptereket. Nem telepítünk vagy cserélünk adatbázist automatikusan. A schema külön jóváhagyással alkalmazható külső MySQL-en.
3. Kitölteni domainenként az indulási dátumot, országonként a valós cikk-, munkabörze- és szakemberkereső URL-eket, natív linkfeliratokat, helyi szótárakat és forrásokat. Az `active=false` célpont blokkolja a publikációt; nem kapcsolja vissza az indulási szünetet.
4. Privát factory: a `bootstrap.php` által rögzített, nem webes könyvtárban Closure ad vissza `TipsTricksService` példányt PDO repositoryval és valódi provider adapterekkel. Nincs automatikus titokkérés vagy hozzáférési adat a kódban.
5. Meglévő JSON-feed: csak a már megszűrt nyilvános listát adni a `mergeFeed()`-nek. Nem szabad felülírni az admin által kezelt fájlt vagy kiadni a piszkozatokat. A React országos cikkoldalának is fogadnia kell az új feedet és kanonikus route-okat; ez még nincs élesre kötve.
6. Dinamikus `sitemap.xml` adapter: `sitemap($host, $existingUrls)` az összes eredeti URL-t és a most publikált cikkeket egyesíti. A meglévő sitemapet nem helyettesíthetjük üres vagy csak új cikkeket tartalmazó listával. CDN-cache nem szolgálhat régi sitemapet.
7. Jóváhagyás után engedélyezni a kapcsolót, tervezni a queue-t, majd külön üzemeltetési döntéssel telepíteni a percenkénti CLI cront és a tervezési horizont napi frissítését. Felülvizsgálat nélkül **nem futtatandó**:
   - `php scripts/international-content/cron.php plan`
   - `php scripts/international-content/cron.php tick`

ROM/PL/IT és a hat szavazási jelölt nem szerepel ebben a csatolmányban kért nyelvi scope-ban; meglévő oldalaik és státuszuk változatlan marad.

## Előkészített ellenőrzések

`tests.php`: külön, memóriabeli SQLite-fixture, HTTP/AI/képletöltés/éles adat nélkül; ütemezés, DST, gördülő horizont, tenant-elkülönítés, kapcsoló, kvóta, idempotencia, újrapróbálás, elmaradás és sitemap/feed-megőrzés. Felülvizsgálat utáni futtatási parancs: `php scripts/international-content/tests.php`. A kódmentési körben csak PHP-szintaktikai ellenőrzés történik, nem futtatjuk sem a teszt-workert, sem az ütemezőt.
