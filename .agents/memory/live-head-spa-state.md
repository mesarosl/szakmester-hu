---
name: Éles SEO és SPA-átirányítás
description: Miért kell a szerveroldali fejléc és a böngészőben végül látható állapot külön bizonyítéka.
---

A SEO-javítást a nyers HTTP-válaszban és a böngészőben, az összes átirányítás után is ellenőrizni kell.

Az audit lefedettségét külön jelentsd az alapoldaltérképre, a hirdetési adatlapokra és a böngészős mintákra. A sitemap-URL-ek száma nem regisztrált hirdetők száma.

**Why:** A településenkénti saját és bemutatóhirdetések nagyszámú URL-je lexikografikus sorrendben kimerítheti a bejárási keretet, mielőtt a szakmaleírások sorra kerülnének. A nagy összesített oldalszám így elfedheti a fontos aloldalak hiányzó ellenőrzését.

**How to apply:** Az alapoldaltérkép kapjon elsőbbséget; a további hirdetések mintavételét és a kimaradt URL-eket külön nevezd meg. A képtérkép `image:loc` mezői nem HTML-oldalak. A nyers HTML-ben hiányzó H1 nem bizonyít böngészős hiányt vagy működési hibát.

**Why:** A régi HTML-ből eltűnhetnek a helyőrzők, miközben a PHP továbbra is azokra próbálja alkalmazni a helyes metaadatot. Így a böngészőben jó cím mellett sok tartalomoldal ugyanazt a főoldali címet küldheti a keresőknek. A tiszta útvonal hash-es gyökéroldalra irányítása pedig elveszítheti a szerver 404-jelzőjét és visszaállíthatja az indexelhetőséget.

**How to apply:** Megőrzött éles HTML-ből indulj; ne feltételezd a helyőrzők meglétét. A végső fejlécnek legyen egyértelmű gazdája. A hiányzó oldal vizsgálata tartalmazza a kezdeti HTTP-státuszt, a végső URL-t, a látható hibát, a noindexet és az érvényes oldalra visszanavigálást. A privát noindex belépőt és a szándékosan ugyanoda átirányító régi URL-t ne számold tartalmi SEO-hibának.

Új keresési URL illesztésekor a fő alkalmazás és az utólag betöltött kereső/térkép kiegészítők közös, frissülő útvonalállapotot igényelnek.

**Why:** A helyes HTTP-státusz, cím és canonical mellett a kiegészítők még szűretlen találatokat mutathatnak. Egy egyszer beállított belső keresési cím pedig kategóriaváltáskor visszaállíthatja a korábbi szűrőt, ha az előzménykezelés nem frissíti azt.

**How to apply:** Az eredeti élő kereső teljes aktív betöltési láncát vedd figyelembe, ne csak a fő alkalmazást. Külön igazold a kezdeti kategóriát, a további szűrők megőrzését és egy felhasználói kategóriaváltás tényleges találatait, végső URL-jét és címét.

A tulajdonos által megadott általános SEO-szöveg nem helyettesíti a többi tartalmi oldal saját SEO-adatait.

**Why:** A magyar éles beépítést a főoldal és a kategóriafüggő szakemberkereső szövegeire, a többi oldal egyedi adatainak megőrzésével hagyta jóvá.

**How to apply:** Újabb általános SEO-minta beillesztésekor ne terjeszd ki hallgatólagosan a felülírást a Kapcsolat, Csomagok vagy más önálló tartalmi oldalakra.

A főoldalra jóváhagyott új SEO-minta nem írja át a szűretlen szakemberkereső korábban jóváhagyott alapcímét és leírását sem.

**Why:** A tulajdonos az új mintát kifejezetten a Loopia-éles főoldalra hagyta jóvá, miközben a főoldal és a kereső közös SEO-kiegészítőt használt.

**How to apply:** A közös szerveroldali és böngészős fejlécvezérlők ugyanabból a főoldali konfigurációból dolgozzanak. A külön Open Graph-leírást is közösen kezeljék, különben egymást folyamatosan felülírhatják. A főoldalra történő belső visszanavigáláskor a strukturált adatokat is frissítsd.

A közös gyűjtőoldalon megnyitott cikk egyedi metaadatai a meglévő fejlécvezérlőben is kapjanak elsőbbséget a gyűjtő általános adataival szemben; ne új, egymással versengő fejlécfigyelőkkel próbáld ezt kikényszeríteni.

**Why:** A napi tipp helyes szerveroldali címe és canonicalja az alkalmazás indulása után visszaállt a Tippek és trükkök gyűjtő adataira. A látható cikk közben rendesen megnyílt, így a helyes tartalom és HTTP-válasz nem bizonyította a kész SEO-állapotot.

**How to apply:** A végső böngészős címet, canonicalt és Open Graph-adatokat is ellenőrizd a cikk megnyitása után. A többi útvonal saját metadata-kezelése maradjon érintetlen.

Több WebSite JSON-LD-blokk önmagában nem bizonyít kétszer lefutó PHP-megjelenítést: külön márkaleírás és oldalszerkezeti gráf is lehet.

**Why:** A korábbi éles HTML két külön WebSite-blokkot tartalmazott; a másodikban megőrzendő `hasPart` oldalhivatkozások voltak.

**How to apply:** Főoldali SEO-minta egységesítésekor őrizd meg és vond össze a létező oldalszerkezeti hivatkozásokat. A látható törzs és a nem érintett strukturált adattípusok maradjanak változatlanok.

A kategórialista böngészős kész állapotát a katalógusnak megfelelő elemszám és a befejezett betöltés igazolja, nem egy rövid, fix várakozás.

**Why:** A Loopia-oldalon az alkalmazás és a hosszú leírásokat is tartalmazó katalógus átvitele alatt a helyes, tiszta kategóriaútvonalon is átmenetileg nulla ikon látszott. Ez idő előtti hibajelzéshez vezetett; a betöltés után minden aktív kategória rendben megjelent.

**How to apply:** Korlátos ideig várj a tényleges lista elkészültére; az elvárt elemszámot az aktuális aktív katalógusból vedd. A szerveroldali HTML külön ellenőrzése maradjon meg. A javított kategória-metaadatokat a már működő nemzetközi fejlécvezérlő bemenetében is add át, ne hozz létre vele versengő fejlécjavítást.

Ugyanazt a dokumentumot a közös SEO-megjelenítő csak egyszer dolgozza fel; az egyszeri fájlbetöltés önmagában ezt nem garantálja.

**Why:** A tartalomvédelmi belépő már regisztrált egy végső kimenetfeldolgozást, miközben a belépőoldal a HTML-védő segéden keresztül közvetlenül is meghívta ugyanazt a megjelenítést. Ez kétszeres képkatalógust, tartalék HTML-t és betöltőszkripteket hozott létre.

**How to apply:** A közvetlen és a pufferelt megjelenítés közül dokumentumonként csak egy fusson. A védelem ellenőrzése és böngészős jelzői ettől még maradjanak meg. A duplikációt a tényleges HTML-elemek és saját azonosítók alapján ellenőrizd, ne azonos szavak puszta előfordulásával: a JSON-LD és a képaláírás jogszerűen ismételheti ugyanazt a szöveget.
