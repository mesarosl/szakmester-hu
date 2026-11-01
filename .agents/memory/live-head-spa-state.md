---
name: Éles SEO és SPA-átirányítás
description: Miért kell a szerveroldali fejléc és a böngészőben végül látható állapot külön bizonyítéka.
---

A SEO-javítást a nyers HTTP-válaszban és a böngészőben, az összes átirányítás után is ellenőrizni kell.

**Why:** A régi HTML-ből eltűnhetnek a helyőrzők, miközben a PHP továbbra is azokra próbálja alkalmazni a helyes metaadatot. Így a böngészőben jó cím mellett sok tartalomoldal ugyanazt a főoldali címet küldheti a keresőknek. A tiszta útvonal hash-es gyökéroldalra irányítása pedig elveszítheti a szerver 404-jelzőjét és visszaállíthatja az indexelhetőséget.

**How to apply:** Megőrzött éles HTML-ből indulj; ne feltételezd a helyőrzők meglétét. A végső fejlécnek legyen egyértelmű gazdája. A hiányzó oldal vizsgálata tartalmazza a kezdeti HTTP-státuszt, a végső URL-t, a látható hibát, a noindexet és az érvényes oldalra visszanavigálást. A privát noindex belépőt és a szándékosan ugyanoda átirányító régi URL-t ne számold tartalmi SEO-hibának.

Új keresési URL illesztésekor a fő alkalmazás és az utólag betöltött kereső/térkép kiegészítők közös, frissülő útvonalállapotot igényelnek.

**Why:** A helyes HTTP-státusz, cím és canonical mellett a kiegészítők még szűretlen találatokat mutathatnak. Egy egyszer beállított belső keresési cím pedig kategóriaváltáskor visszaállíthatja a korábbi szűrőt, ha az előzménykezelés nem frissíti azt.

**How to apply:** Az eredeti élő kereső teljes aktív betöltési láncát vedd figyelembe, ne csak a fő alkalmazást. Külön igazold a kezdeti kategóriát, a további szűrők megőrzését és egy felhasználói kategóriaváltás tényleges találatait, végső URL-jét és címét.

A tulajdonos által megadott általános SEO-szöveg nem helyettesíti a többi tartalmi oldal saját SEO-adatait.

**Why:** A magyar éles beépítést a főoldal és a kategóriafüggő szakemberkereső szövegeire, a többi oldal egyedi adatainak megőrzésével hagyta jóvá.

**How to apply:** Újabb általános SEO-minta beillesztésekor ne terjeszd ki hallgatólagosan a felülírást a Kapcsolat, Csomagok vagy más önálló tartalmi oldalakra.

A kategórialista böngészős kész állapotát a katalógusnak megfelelő elemszám és a befejezett betöltés igazolja, nem egy rövid, fix várakozás.

**Why:** A Loopia-oldalon az alkalmazás és a hosszú leírásokat is tartalmazó katalógus átvitele alatt a helyes, tiszta kategóriaútvonalon is átmenetileg nulla ikon látszott. Ez idő előtti hibajelzéshez vezetett; a betöltés után minden aktív kategória rendben megjelent.

**How to apply:** Korlátos ideig várj a tényleges lista elkészültére; az elvárt elemszámot az aktuális aktív katalógusból vedd. A szerveroldali HTML külön ellenőrzése maradjon meg. A javított kategória-metaadatokat a már működő nemzetközi fejlécvezérlő bemenetében is add át, ne hozz létre vele versengő fejlécjavítást.
