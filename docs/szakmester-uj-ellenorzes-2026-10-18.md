# Szakmester.hu – új nyilvános ellenőrzés

Ez a javítás előtti felmérés. Az azóta elvégzett éles javításokat és a megmaradt korlátokat a [javítási összefoglaló](szakmester-javitasok-2026-10-18.md) tartalmazza.

Hatókör: kizárólag az éles szakmester.hu; asztali és mobilos nyilvános
oldalak. Nem történt javítás, adatbeküldés, fióknyitás, közzététel vagy riasztás.

## Legfontosabb friss megállapítás

A főmenü „Online piac és bérlés” pontja továbbra is a `/#/webshop`
előkészítő bemutatóra vezet, míg a `/premium-shop/index.php` oldalon
az 535 eladási és 100 bérlési SQL-kategória ténylegesen működik.
A bemutató végén bérlési link létezik; az eltérés nem teljes
elérhetetlenség, hanem hiányos és következetlen összekötés.
A korábbi SQL-javítást ez nem cáfolja, de a teljes webhelyes
integráció továbbra sem kész.

## Nyitott pontok

1. **U01 / P1:** A régi webshop-belépő és az új piactér összekötése hiányos.
2. **U02 / P1:** A nyilvános Munkabörze jelenleg tájékoztató, nem teljes
   munkafeladási felület. Az előindítási korlátozást audit közben nem oldottuk fel.
3. **U03 / P1:** Teljes kosár, eladónkénti rendelés, külön bérlési kérelem,
   változatok és tulajdonosi külön keretek még nincsenek igazoltan készen.
4. **U04 / P1:** A hirdetési kapcsolatfelvételi oldal nem továbbító űrlapként
   írja le magát, mégis aktív visszahívási küldőgombot mutat. Nem történt beküldés;
   az aktuális szöveg és működés összehangolása szükséges. Ez külön űrlap,
   nem a korábban javított Kapcsolat oldal.
5. **U05 / P2:** Az Árjegyzék részletes csomagleírást és jóváhagyott díjtáblát
   még nem ad; ez üzleti adategyeztetés is.
6. **U06 / P2:** Az Impresszum, ÁSZF és Kapcsolat üzemeltetői/címadatai nem
   következetesek; a tárhelyleírás Replitet mond az éles Loopia-környezet mellett.
   Az audit nem hitelesíti a feltüntetett cégadatokat.
7. **U07 / P2:** Nem létező cím is általános oldalt és HTTP 200 választ kap,
   egyértelmű 404-jelzés nélkül.
8. **U08 / P3:** A régi statisztikai export 119 kategóriát közöl, a tényleges
   katalógus és a helyes új feliratok 194-et. Nem újranyitott látható számlálóhiba.

## Ami frissen működött

- Kategóriakereső, Asztalos részletező; a helyes slug 25 alkategóriát adott.
- 535 eladási, 100 bérlési és 60 B2B SQL-kategória.
- Eredeti piactéri kategória kijelölése és újratöltés utáni megtartása.
- Tippek oldal és egy tényleges cikk részletező.
- Saját platformhirdetés adatlapjának megnyitása, végső betöltött állapotban.
- Mobilmenü megnyitása; a vizsgált három 390 px-es nézet nem lógott túl.
- Látható regisztrációs/belépési mezők, Kapcsolat mezők és SOS-bejelentő.
  Ezeknél a látható űrlap nem jelent igazolt teljes beküldési folyamatot.
- Főoldali és kapcsolati lábléc a mért dokumentum végén.

## Korlátok és téves hibajegyek kizárása

- Nincs teljes bejelentkezett admin/mester CRUD-, levelezési vagy értesítési próba.
- Az anonim regisztrációs állapotlekérdezés 401-e nem bejelentkezési hiba.
- A rossz rövid Asztalos slug 404-e nem a valódi alkategória-végpont hibája.
- A publikus 388 hirdetés saját platformmegjelenés, nem igazolt taglétszám.
  Az üres termék-, B2B- és munkakereső-listát nem minősítettük szerverhibának.
- A böngészőkörnyezet kezdeti megszakadását nem soroltuk az éles oldal hibái közé.
- A gyors tippszűrő-próba és az összetett térképes kombinációk nem adtak teljes
  lefedettséget; nem állítunk ezekre teljes megfelelést.

Önálló, képes jelentés és strukturált bizonyíték:
`generated-artifacts/hu-fresh-audit/`.
