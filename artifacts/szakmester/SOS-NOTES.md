# SOS-oldal — jóváhagyott működési irány

## Megjelenés: közös fejléc, lábléc és vízkár-illusztráció

2026-10-09: az SOS-oldal a szakmester.hu meglévő Inter betűtípusához, sötétkék–narancssárga arculatához, fejléc- és láblécmintájához igazodik. A főoldali útvonalak élesen hash-alapúak, az előnézetben az artifact saját útvonalát használják; a PHP-szolgáltatások valódi útvonalon maradnak.

A telefonáló mestert és a csapból kifolyó vízzel elárasztott helyiséget bemutató kép illusztráció. A teljes jelenet látható, nem vágjuk le a telefonáló arcát vagy az elárasztott padlót. Az Inter betűk saját tárhelyről töltődnek, a meglévő tartalombiztonsági szabályok módosítása nélkül.

2026-10-10: the two-scene image now expands to the SOS shell's full inner width at its natural ratio, with the mobile forced crop removed. A separate third, post-repair illustration uses the supplied 1024×640 / 640×400 assets at natural ratio. All frames remain illustrative; dispatch/call is not guaranteed.

A mezők, azonosítók, privát API, megosztás, készenlét, hitelesítés és 112-es figyelmeztetés megmaradnak. A testvéroldalaknak jelenleg nincs működő helyi SOS-oldala; a közös megjelenítési forrás nem aktivál országos szolgáltatást vagy olasz bemutatóoldali funkciót.

Az SOS felső és alsó logója azonos jelölést és közös tipográfiai szabályt használ: ugyanaz a betűcsalád, betűvastagság, betűköz, szín és domainelhelyezés. A felső logó a referencia; a lábléc nem külön arculatváltozat.

A hosszú SOS/brigád/gépbérlet tájékoztató a teljes lábléc fölött jelenik meg; a footer a lap végső tartalmi blokkja. A meglévő beágyazott mesterfelület elrejtési szabálya továbbra is csak a mesterpanelt mutatja.

A tulajdonos mindkét módot kérte: kézi Viber/WhatsApp-megosztás és valódi, 60 km-es körzeti riasztás. A feltöltött kód szintaktikai hibáit és hamis szolgáltatási állításait nem publikáljuk.

Az új belépő: `/sos-mentoszolgalat.php`. A tulajdonos következő csatolmányában kifejezetten kérte az SOS 0–24 menüpontot az asztali és mobilos főmenübe. Ez egy új link, nem új kategóriasáv; a meglévő menük és slider maradnak. A nyolc SOS-szolgáltatás csak ennek az oldalnak a szűrője; a meglévő, központi szakmai kategóriatáblák nem változnak.

## Pontosan mit jelent az automatikus riasztás?

A szerver a friss admin-jóváhagyott profilhoz kapcsolódó, igazolt mesterfiókok és legfeljebb 12 órára vállalt, kategóriánkénti SOS-készenlétek között számolja a tényleges légvonalbeli távolságot. Legfeljebb 60 km-re lévő mesterek kapnak privát, egyórás riasztást a SOS-fiókfelületükre. A fogadó mesterek elfogadhatják vagy elutasíthatják. Nincs automatikus telefonhívás, SMS vagy háttérben működő web-push; a böngészőértesítés csak nyitott felületen, engedéllyel működik.

Nincs kitalált telefonszám, garantált kiérkezés, igazolatlan 0–24 szolgálat vagy kézbesítési ígéret. Nulla megfelelő mester esetén ezt az oldal kifejezetten jelzi. Életveszély esetén a 112 külön tájékoztató, nem szakipari diszpécser.

## Adatvédelem és meglévő fiókok

Az e-mail/jelszavas belépés a meglévő szakemberi fiókszolgáltatást használja, saját új hitelesítés nélkül. A nyilvános regisztrációs szünet marad. A készenlét nem hoz létre vagy hagy jóvá nyilvános profilt. A riasztások a dokumentumgyökéren kívüli, lezárt privát tárolóban vannak. Csak a célzott, továbbra is jóváhagyott mester látja a segítségkérő elérhetőségét. Lejárt riasztások személyes adatai legfeljebb további 24 óráig maradnak, majd a következő SOS-művelet törli őket.

Az előnézet eldobható `/tmp`-fiókokkal tesztel; ezek, a tesztbelépő és a fejlesztési router soha nem kerülnek az éles kiadásba. A magyar központi megoldás nem nyitja meg automatikusan a testvéroldalak regisztrációját vagy az olasz bemutatóoldalt.

## A csatolt dokumentum további részei

A tulajdonos később kifejezetten kérte a brigád- és bérleti háttér és felület megépítését is. A mesterfiók belépője `/master/dashboard.php`, a külön eladó/bérelhető hirdetési felület `/premium-shop/index.php`. Részletek: MASTER-SUITE-NOTES.md. A globális szakmai kategóriák bővítése továbbra is külön egyeztetés tárgya; a meglévő webshop-adattáblák és munkakeresői slider változatlanok.

## Ellenőrzött kiadás

A Loopia-éles PHP-oldal és szolgáltatás 200-as HTTPS-választ ad. A nyilvános CSS/JS hash-e egyezik a kiadott fájlokéval. Az anonim lekérés nem kapja meg a privát bejelentéseket (403). Az éles admin-, kategória-, jóváhagyási és hitelesítési fájlok a célzott feltöltés után változatlanok.

Eldobható, elkülönített előnézeti fiókokkal böngészőben ellenőriztük a teljes pozitív utat: készenlét bekapcsolása, egyetlen 60 km-en belüli címzett, riasztás megérkezése a mesterhez, elfogadás és megmaradó válaszállapot. Az elutasított jogosultságot, kézi megosztást és mobilnézetet is ellenőriztük. Éles próbariasztást vagy ál-mesterregisztrációt nem hoztunk létre.
