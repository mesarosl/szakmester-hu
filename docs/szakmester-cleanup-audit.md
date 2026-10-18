# szakmester.hu — első tisztítási leltár

## Határ és eredmény

- Csak a szakmester.hu tisztítása; a testvéroldalak működése és közös adatai megőrzendők.
- Az első kör 40 forrássegédjét a tulajdonos jóváhagyása után töröltük. Rekord-, tábla- vagy adatbázis-törlés nem történt.
- Az éles vizsgáló segédfájl eltávolítva. A honlap futó kódja nem változott.
- A teljes tisztítás még nincs kész. Az első jóváhagyott forráskód-törlési csomag elkészült.

## Első forráskód-törlési csomag — elkészült

A keresztprojekt-vizsgálat 2020 JS/TS fájlt vizsgált; a magyar UI-mappában 55 komponensből 40 nem kapott egyetlen feloldott importhivatkozást sem. Összesen 146335 bájt. A magyar src alatt nem talált feloldhatatlan dinamikus importot vagy modulglobot.

Ezek sablonból megmaradt forrássegédek voltak, nem megjelenő oldalak vagy funkciók. Törlés előtt friss keresztprojekt-hivatkozásvizsgálat történt, a jelöltek nem tartalmaztak globális típusdeklarációt, és nem volt rajtuk másik munka módosítása.

- Törölve: az alább felsorolt 40 fájl, összesen 146335 bájt és 4797 forrássor.
- Mentés: `generated-artifacts/hu-cleanup/source-helpers-before-removal.tar.gz`; az archívumból mind a 40 fájl tartalma SHA-256 szerint visszaellenőrizve.
- Jóváhagyási és mentési jegyzék: `generated-artifacts/hu-cleanup/approved-source-removal.json`.
- Típusellenőrzés törlés előtt és után: sikeres.
- Kiadási fordítás elkülönített ellenőrzési könyvtárba: sikeres; a fordító sourcemap- és csomagméret-figyelmeztetései nem állították le.
- Az újraindított előnézet főoldala képi ellenőrzéssel betöltődik.
- Az éles belépő HTML és átirányítási konfiguráció SHA-256 szerint változatlan; a főoldal HTTP 200.
- Az éles tárhelyen nincsenek ezeknek megfelelő forrássegédek, ezért nem történt felesleges éles fájlművelet.

- artifacts/szakmester/src/components/ui/accordion.tsx
- artifacts/szakmester/src/components/ui/alert-dialog.tsx
- artifacts/szakmester/src/components/ui/alert.tsx
- artifacts/szakmester/src/components/ui/aspect-ratio.tsx
- artifacts/szakmester/src/components/ui/avatar.tsx
- artifacts/szakmester/src/components/ui/breadcrumb.tsx
- artifacts/szakmester/src/components/ui/button-group.tsx
- artifacts/szakmester/src/components/ui/calendar.tsx
- artifacts/szakmester/src/components/ui/carousel.tsx
- artifacts/szakmester/src/components/ui/chart.tsx
- artifacts/szakmester/src/components/ui/checkbox.tsx
- artifacts/szakmester/src/components/ui/collapsible.tsx
- artifacts/szakmester/src/components/ui/command.tsx
- artifacts/szakmester/src/components/ui/context-menu.tsx
- artifacts/szakmester/src/components/ui/drawer.tsx
- artifacts/szakmester/src/components/ui/dropdown-menu.tsx
- artifacts/szakmester/src/components/ui/empty.tsx
- artifacts/szakmester/src/components/ui/field.tsx
- artifacts/szakmester/src/components/ui/hover-card.tsx
- artifacts/szakmester/src/components/ui/input-group.tsx
- artifacts/szakmester/src/components/ui/input-otp.tsx
- artifacts/szakmester/src/components/ui/item.tsx
- artifacts/szakmester/src/components/ui/kbd.tsx
- artifacts/szakmester/src/components/ui/menubar.tsx
- artifacts/szakmester/src/components/ui/navigation-menu.tsx
- artifacts/szakmester/src/components/ui/pagination.tsx
- artifacts/szakmester/src/components/ui/popover.tsx
- artifacts/szakmester/src/components/ui/progress.tsx
- artifacts/szakmester/src/components/ui/radio-group.tsx
- artifacts/szakmester/src/components/ui/resizable.tsx
- artifacts/szakmester/src/components/ui/scroll-area.tsx
- artifacts/szakmester/src/components/ui/select.tsx
- artifacts/szakmester/src/components/ui/sidebar.tsx
- artifacts/szakmester/src/components/ui/slider.tsx
- artifacts/szakmester/src/components/ui/sonner.tsx
- artifacts/szakmester/src/components/ui/spinner.tsx
- artifacts/szakmester/src/components/ui/switch.tsx
- artifacts/szakmester/src/components/ui/table.tsx
- artifacts/szakmester/src/components/ui/tabs.tsx
- artifacts/szakmester/src/components/ui/toggle-group.tsx

## Megőrzendő SQL-táblák

A meglévő, igazolt éles központi MySQL-kapcsolaton kizárólag katalógusadat-lekérdezés történt, írásvédett tranzakcióban. Nem történt személyes rekordok kiolvasása. A sorszámok az adatbázis becslései, nem pontos COUNT-eredmények.

| Tábla | Becsült sor | Megjegyzés |
|---|---:|---|
| adria_invoice_dispatches | 0 | Forráshivatkozás van; nem törölhető felesleges táblaként. |
| adria_invoice_profiles | 0 | Forráshivatkozás van; nem törölhető felesleges táblaként. |
| master_b2b_categories | 60 | Forráshivatkozás van; nem törölhető felesleges táblaként. |
| shop_product_groups | 635 | Forráshivatkozás van; nem törölhető felesleges táblaként. |

Az üres számlázási táblák szükségesek a jelenlegi számlázási funkcióhoz. Az egyetlen vizsgált adatbázis leltára nem bizonyítja az összes további adatbázis állapotát. A közös PostgreSQL-t több termék API-kódja is használja; nem magyar lomként kezelendő.

## Egyéb jelöltek és kizárások

- 8 bájtszinten azonos nyilvános fájlcsoport, összesen 1284814 bájt másolat. Ezek URL-jei és mentett adat-hivatkozásai külön ellenőrzendők; a névkülönbség lehet szándékos.
- A .tsbuildinfo regenerálható fordítási gyorsítótár, nem éles tartalom.
- 329 buildállomány verziókövetett. A beállított Replit-publikáció a dist/public könyvtárból szolgál ki; a buildmappák nem törölhetők vakon.
- Adminnal jóváhagyott adatok, fiókok, piszkozatok, jóváhagyások, számlázási nyilvántartások és országszerte megosztott kategóriák megőrzendők.

## Útvonalak első ellenőrzése

Az alábbi eredmények csak a HTTP-elérhetőséget és átirányítást igazolják, nem minden funkciót vagy a megfelelő böngészős tartalmat. A 200-as válasz önmagában nem zárja ki az SPA-visszaesést.

- / → 200 (/)
- /arjegyzek → 200 (/arjegyzek)
- /kontakt → 200 (/kontakt)
- /rolunk → 200 (/rolunk)
- /impresszum → 200 (/impresszum)
- /aszf → 200 (/aszf)
- /adatvedelem → 200 (/adatvedelem)
- /cookie-kezeles → 200 (/cookie-kezeles)
- /mesterek-hirdetesei → 200 (/mesterek-hirdetesei)
- /munkat-keresok → 200 (/munkat-keresok)
- /szakmesterek → 200 (/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester)
- /webshop → 200 (/webshop)
- /registration.php?country=hu → 200 (/registration.php)
- /munka-feladas.php → 200 (/munka-feladas.php)
- /premium-shop/index.php → 200 (/premium-shop/index.php)

## Következő vizsgálati kör

Az első csomag kizárólag a felsorolt 40 forrássegédre korlátozódott. Nem tartalmazott menüt, oldalt, éles JS-csomagot, képet vagy adatbázisobjektumot. A következő kör a 8 azonos tartalmú fájlcsoport teljes hivatkozási és mentettadat-vizsgálata lehet. Az azonosság önmagában továbbra sem törlési engedély.
