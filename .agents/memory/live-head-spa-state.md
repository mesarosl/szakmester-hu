---
name: Éles SEO és SPA-átirányítás
description: Miért kell a szerveroldali fejléc és a böngészőben végül látható állapot külön bizonyítéka.
---

A SEO-javítást a nyers HTTP-válaszban és a böngészőben, az összes átirányítás után is ellenőrizni kell.

**Why:** A régi HTML-ből eltűnhetnek a helyőrzők, miközben a PHP továbbra is azokra próbálja alkalmazni a helyes metaadatot. Így a böngészőben jó cím mellett sok tartalomoldal ugyanazt a főoldali címet küldheti a keresőknek. A tiszta útvonal hash-es gyökéroldalra irányítása pedig elveszítheti a szerver 404-jelzőjét és visszaállíthatja az indexelhetőséget.

**How to apply:** Megőrzött éles HTML-ből indulj; ne feltételezd a helyőrzők meglétét. A végső fejlécnek legyen egyértelmű gazdája. A hiányzó oldal vizsgálata tartalmazza a kezdeti HTTP-státuszt, a végső URL-t, a látható hibát, a noindexet és az érvényes oldalra visszanavigálást. A privát noindex belépőt és a szándékosan ugyanoda átirányító régi URL-t ne számold tartalmi SEO-hibának.
