# Admin- és főadmin-hibajelentés

**Ellenőrzés:** 2026. október 18. Az adatok pillanatfelvételt jelentenek.

**Hatókör:** szakmester.hu, masterbun.ro, dobrymistrz.pl, werkbijons.eu, fachmeister.eu és mojmajstor.eu; összesen 12 aktív országkód. Az olasz domain a tulajdonos döntése szerint parkolóoldal marad.

**Módszer:** hitelesített, olvasási célú éles lekérdezések; a magyar admin 25 nézetének lekérése; a központi országos, munkatársi és számlázási adatkapcsolatok vizsgálata; három kapcsolódó éles PHP-modul célzott ellenőrzése. A belépéshez szükséges normál hitelesítésen kívül nem küldtünk módosító kérést. Nem hagytunk jóvá jelentkezőt, nem változtattunk csomagot, nem hoztunk létre rendelést, és nem küldtünk értesítést.

## Összefoglaló

Nem általános adminleállást találtam. A magyar admin belépés után mind a 25 ellenőrzött nézetet HTTP 200 válasszal adta vissza, és a válaszokban nem találtam PHP-végzetes hibát. A központi országos hirdetési és munkatársi lekérdezések is válaszoltak.

Az eredeti ellenőrzéskor a számlázási lista mind a 12 országkódnál hibás volt; ezt az alább dokumentált célzott javítás azóta megoldotta. A Próba-kampány nincs az adminok natív adatkezeléséhez bekötve, és a főadmin regisztrációs összesítője nem tartalmaz csomagadatokat. Emellett több eltérő vagy hiányos adatforrás látható.

**Fontos:** a HTTP 200 és a kiszolgált HTML nem bizonyítja a böngészőben futó táblázatok teljes működését. Ez az igazolt hibák és adathiányok jelentése, nem minden lehetséges hiba kizárása.

## 1. A számlázási lista minden aktív országkódnál hibát ad

**Állapot: a lista 503-as hibája javítva és élesen ellenőrizve. Az alábbi első megállapítások a javítás előtti állapotot rögzítik.**

- A központi főadmin `invoice-list` lekérdezése 12-ből 12 országkódnál HTTP 503 választ adott.
- Érintett országkódok: HU, RO, PL, NL, AT, DE, HR, SI, RS, BA, ME, MK.
- Lista helyett hibaválasz érkezik. Ezt nem szabad úgy értelmezni, hogy egyszerűen nincs számlázandó adat.
- A kezdeti hibaválasz csak általános kapcsolati problémát jelzett.
- **Utólag azonosított közvetlen ok:** az éles számlázómodul által megkövetelt védett SQL-bekötés hiányzik. Az éles modul kódja megegyezik az ellenőrzött forrással, és a hiányzó konfigurációnál kivétellel leáll.
- A működő, már bekötött központi MySQL-forrásban az olvasási célú sémaellenőrzés kizárólag a `master_b2b_categories` és `shop_product_groups` táblákat találta. Fizetős mester-adatlapokat tároló táblát nem talált.
- A külön ADRIAGROUP-kapcsolat ellenőrzése 2002-es kapcsolódási hibát adott; abból adatokat nem sikerült lekérdezni.
- A tulajdonos jóváhagyásával külön SQL-számlázási nyilvántartás és küldési napló készült a már működő MySQL-adatbázisban. A meglévő fióktárolókat nem alakítottuk át; a 60 szakmai és 635 termékkategória tartalmi lenyomata változatlan maradt.
- A központi `invoice-list` mind a 12 aktív országban HTTP 200, valódi SQL-lekérdezésből származó üres listával tér vissza. A nyilvántartás új: meglévő fiókokat nem minősítettünk automatikusan fizetősnek, és nem másoltunk bele Próba-, ingyenes vagy ajándék-adatlapokat.
- Az országos kapcsolat külön hibáját is javítottuk: a központi bridge a védett konfiguráció betöltése előtt nem állította be annak belső include-jelzőjét. A HMAC-, ország-, időbélyeg- és ismétlésvédelmek megmaradtak.
- A magyar és román főadmin tényleges számlalistája HTTP 200. A román, német/osztrák, délszláv, lengyel és holland szerverekből indított aláírt olvasások mind a 11 külföldi országkódnál HTTP 200 választ adtak. A PL/NL natív adminhéj teljes bekötését ez nem állítja.
- A hitelesítés nélküli és ismeretlen országú olvasás tiltott maradt. Az olasz oldal továbbra is inaktív/parkolóoldal; nem módosítottuk.
- Számlát és értesítést nem küldtünk; az éles küldési napló üres. A meglévő fiókokból a tényleges, igazoltan díjköteles szerződések automatikus átvétele külön következő munka.

## 2. A hat Próba-megjelenésnek nincs natív adminos kezelése

**Minősítés: igazolt hiányzó adminbekötés. Prioritás: magas.**

- A főhirdető, szakmester, munkakereső, mesterhirdetés, virágcsokor és betonkeverő külön, nyilvános tesztkatalógusból jelenik meg.
- Nem jött létre hozzájuk rendes fiók, moderációs ügy, termék- vagy bérlési nyilvántartási bejegyzés.
- A magyar admin ellenőrzött nézetei és a kapcsolódó központi kezelőmodulok nem ezt a tesztkatalógust kezelik.
- Emiatt az adminban hiába keresett Próba-adatok hiánya nem adatvesztés: a két adatút nincs összekötve.
- **Az előző megoldásom korlátja:** a nyilvános megjelenítést elkészítette, de az adminból kezelhető teljes tesztfolyamatot nem.
- **Javítási irány:** elkülönített tesztjelöléssel, valódi adminos listázással és szerkeszthetőséggel kell bekötni a tesztadatokat, anélkül, hogy valódi tagként vagy bevételként számítanának.

## 3. A Próba-gombok nem igazolják a valódi üzleti folyamatok működését

**Minősítés: igazolt tesztlefedettségi hiány. Prioritás: magas.**

- A próbaművelet csak helyi visszajelzést ad.
- Nem fut végig regisztráció, jóváhagyás, csomagaktiválás, rendelés, bérleti foglalás vagy üzenetküldés.
- Így a látható próbaadatlapból nem következik, hogy ezek a háttérfolyamatok működnek.
- Ez nem bizonyítja, hogy a valódi funkciók hibásak; azt bizonyítja, hogy ezzel a kampánnyal nem lettek ellenőrizve.

## 4. A főadmin regisztrációs összesítőjéből hiányoznak a csomagmezők

**Minősítés: igazolt adathiány ebben az összesítőben. Prioritás: magas.**

- A magyar összesítő három fiókbejegyzést adott vissza.
- A rekordokban szerepel többek között szerepkör, e-mail-megerősítés, státusz, fiókazonosító és jelentkezési hivatkozás.
- Nem szerepel bennük csomagnév/csomagszint, lejárat vagy ajándékcsomag-állapot.
- Az ellenőrzött három rekord egyike sem kapott `package` mezőt.
- Következésképpen az összesítő ebből a válaszból nem tud teljes csomagáttekintést megjeleníteni.
- Ez nem állítás arról, hogy az alkalmazás minden más nézetéből is hiányoznak ezek az adatok.

## 5. A helyi csomagpanel és a főadmin eltérő nyilvántartást mutat

**Minősítés: igazolt adatforrás-eltérés; az adatvesztés nem igazolt. Prioritás: magas.**

- A magyar „Mesterregisztrációk és csomagok” nézet azt adta vissza: „Nincs a szűrésnek megfelelő mesterregisztráció.”
- Eközben a főadmin két mesterszerepű és egy munkakeresői fiókbejegyzést látott.
- Az éles kód szerint a helyi panel az új mesterjelentkezések külön nyilvántartását olvassa; a főadmin az e-mailes fiókokat és a korábbi forrásokat is összesíti.
- Ezért egy létező fiók önmagában még nem jelenik meg új csomagjelentkezésként.
- **Javítási irány:** összekapcsolt fiók–jelentkezés–csomag nézet és egyértelmű státuszok. A régi fiókokat nem szabad automatikusan jóváhagyott, fizetett profilokká alakítani.

## 6. A jelentkezési forrás lefedettségi jelzője félreérthető

**Minősítés: igazolt diagnosztikai korlát. Prioritás: közepes.**

- Mind a 12 országkódnál `masterApplications: false` szerepelt a lefedettségben.
- Az éles megvalósítás ezt egy fájl meglétéből állapítja meg.
- Egy még üres, létre nem hozott nyilvántartás és egy ténylegesen elérhetetlen adatforrás ettől nem különül el.
- A helyi jelentkezési panel közben szabályos, üres választ tud adni.
- A jelző tehát önmagában nem bizonyítja a teljes regisztrációs folyamat hibáját.
- **Javítási irány:** külön állapot a működő, de üres forrásra; a nem bekötött forrásra; és az olvasási hibára.

## 7. Nyolc országkódhoz nem érkezik mért forgalmi összesítés

**Minősítés: igazolt hiány a főadmin adatválaszában; a pontos ok további ellenőrzést igényel. Prioritás: közepes.**

- HU, RO, PL és NL esetén a forgalom állapota `measured`.
- RS, HR, SI, ME, BA, MK, DE és AT esetén az állapot `missing`.
- Ez utóbbi nem ugyanaz, mint a hitelesen mért nulla látogató.
- Ebből a válaszból nem dönthető el, hogy nincs mérési adat, nincs bekötve a megfelelő forrás, vagy a mérés nem ehhez az összesítőhöz ír.
- A közös domainen működő országoknál a domain teljes forgalma sem kezelhető automatikusan országonként külön látogatószámként.

## 8. A lengyel és holland országadmin-fiókok nem láthatók a központi munkatársi forrásban

**Minősítés: igazolt üres központi lista; hiányzó bekötés vagy hiányzó fiók tisztázandó. Prioritás: közepes.**

- A munkatársi lekérdezés minden aktív országnál HTTP 200 választ adott.
- Tíz országkódnál egy adminbejegyzést adott vissza.
- PL és NL esetén az adminlista üres.
- Ez nem bizonyítja, hogy máshol sem létezik országos belépő; azt bizonyítja, hogy ebből a központi nyilvántartásból nem jelenik meg ilyen fiók.
- Moderátorból minden országkódnál nulla szerepelt. Ez önmagában nem hiba.

## 9. A lengyel és holland korábbi adatforrások lefedettsége hiányos

**Minősítés: igazolt forrásjelzés, nem bizonyított adatvesztés. Prioritás: közepes.**

- PL és NL esetén a korábbi mester-, munkakereső- és megrendelőforrás jelzője egyaránt `false`.
- Az e-mailes fiókforrás jelzője mindkettőnél `true`.
- Az országok jogosultságkatalógusa is eltér: HU/RO 11, több más ország 8, PL/NL 4 elemet ad vissza.
- A különbség önmagában nem jogosultsági hiba, mert az országok támogatott funkciói eltérhetnek.
- Viszont országonként tisztázni kell, mely adatokat és műveleteket kell már a főadminban látni, és melyek vannak még szándékosan korlátozva.

## Ellenőrzött országos pillanatkép

A fiókszám nem igazolt valós személyszám, és nem a nyilvános reklámkártyák darabszáma.

| Ország | Mesterszerepű fiók | Munkakeresői fiók | Admin a központi munkatársi listában | Forgalmi adat | Számlázási lista |
|---|---:|---:|---:|---|---|
| HU | 2 | 1 | 1 | mért | 503 |
| RO | 0 | 0 | 1 | mért | 503 |
| PL | 0 | 0 | 0 | mért | 503 |
| NL | 0 | 0 | 0 | mért | 503 |
| AT | 0 | 0 | 1 | hiányzik | 503 |
| DE | 0 | 0 | 1 | hiányzik | 503 |
| HR | 1 | 0 | 1 | hiányzik | 503 |
| SI | 0 | 0 | 1 | hiányzik | 503 |
| RS | 0 | 0 | 1 | hiányzik | 503 |
| BA | 0 | 0 | 1 | hiányzik | 503 |
| ME | 0 | 0 | 1 | hiányzik | 503 |
| MK | 0 | 0 | 1 | hiányzik | 503 |

## Ami nem tekinthető automatikusan hibának

1. A saját országos kategóriahirdetések listája nem regisztrált emberek listája. Az ellenőrzött országos hirdetési forrás a legtöbb országban 388 rekordot ad vissza; Szerbiában 776-ot. Ezeket nem szabad a fiókszámokkal azonosítani.
2. A nyilvános, külön jelölt Próba-kártya nem valódi regisztrált fiók.
3. A nulla moderátor nem feltétlenül adatkapcsolati hiba.
4. Az olasz parkolóoldal a tulajdonos kifejezett döntése, nem javítandó hiba.

## Javasolt sorrend

1. A számlázási lista 503-as hibájának feltárása és javítása.
2. A Próba-adatok adminos/főadminos kezelhetőségének kialakítása, külön tesztjelöléssel.
3. A fiókok, jelentkezések és csomagok összekapcsolt áttekintése.
4. A forrás- és forgalmi állapotjelzések pontosítása.
5. A PL/NL országadmin- és korábbi adatforrás-bekötések tisztázása.

## Ami nem lett teljes körűen ellenőrizve

- Minden országadmin minden képernyőjének belépés utáni, böngészős megjelenése.
- A JavaScriptből felépülő táblázatok, szűrők, felugró ablakok és mobilos kezelők teljes működése.
- Valódi mentés, törlés, jóváhagyás, csomagaktiválás, fizetés, rendelés, bérleti foglalás és levélkézbesítés.
- A külön ADRIAGROUP-kapcsolat elérhetetlenségének pontos infrastruktúra-oka.

Ezekről nem állítok sem sikeres működést, sem bizonyított meghibásodást. A jelentés elkészítésekor weboldal-működést és üzleti adatot nem módosítottam.
