---
name: Kezdeti nyilvános megjelenés
description: Miért nem elég egy később inicializálódó javítószkript a kért tartalom azonnali eltávolításához.
---

A kezdettől érvényes láthatósági szabályt a kezdeti HTML-ben vagy célzott CSS-ben is fejezd ki, ne kizárólag a kompatibilitási szkriptek későbbi inicializálására bízd.

**Why:** Az éles oldalon egy javítószkript URL-je már jelen volt a dokumentumban, miközben a javítás még nem futott. A helyes feltöltés és az izolált teszt ezért nem bizonyította az első megjelenés helyességét.

**How to apply:** Beavatkozás nélküli, friss oldalbetöltést ellenőrizz. Ne csak navigáció után tesztelj: az esemény és az eltelt idő közben aktiválhatja a későbbi javítást. Régi React-felületnél őrizd meg a React által kezelt elemeket; a célzott megjelenítési szabály az új, már javított forrás tartalmát ne rejtse el.

Blokkhatáron látható hibánál a szomszédos elemek pszeudoelemeit is ellenőrizd a renderelt oldalon, ne csak a hibának látszó blokk forrását.

**Why:** Az infócsík alján megjelenő fél sáv valójában a következő blokk felső díszítése volt; a forrás alapján az infócsíkban keresni félrevezető.

**How to apply:** A látható határhoz viszonyított tényleges pozíciót és a `::before` / `::after` számított méretét hasonlítsd össze.

## Betöltési ugrás és kezdeti tartalom

A JavaScript nélküli böngészőknek és keresőknek fenntartott kezdeti szöveg ne villanjon fel úgy, mintha az lenne az alkalmazás végleges oldala. A no-JS és hibás betöltési tartalékot ettől még meg kell őrizni.

**Why:** A tulajdonos a fokozatos felületcserét úgy érzékelte, mintha másik oldalról vagy szerverről töltődne a tartalom; a gyors HTTP-válasz nem jelentett kész felületet.

**How to apply:** Betöltési lassulásnál mérd külön a szerverválaszt, az első valódi megjelenést és az utólagos eltolódást. A később megérkező meglévő blokknak kezdeti helyfoglalást adj, ne a funkció eltávolításával javítsd az ugrást.

A tiszta URL-ről induló hash-router inicializálásnál a dokumentumbetöltések számát is vizsgáld: egy címállapot-váltás szükségtelenül újra letöltheti a teljes HTML-t és újraindíthatja a kiegészítőket.

**Why:** A fejlécből nyíló szakemberkeresőn és Munkabörzén a látható tartalékszöveg mellett második dokumentumbetöltés is késleltette a végleges felületet. A szöveg késői elrejtése önmagában ezt nem javítaná.

**How to apply:** A halasztott alkalmazás indulása előtt beállított útvonalállapotot és a kész felületet együtt ellenőrizd hideg betöltéssel és valódi menükattintással. A meglévő canonicalt, szűrőparamétereket, JavaScript nélküli tartalmat és betöltési hiba esetére szolgáló tartalékot őrizd meg; más útvonalakra csak külön vizsgálat után általánosíts.
