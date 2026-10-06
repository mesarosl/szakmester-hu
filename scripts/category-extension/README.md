# Jóváhagyott, kizárólag hozzáadó kategóriabővítés

## Current central-only direction

The current instruction supersedes the earlier country-by-country JSON distribution below.
The approved pack belongs in the existing **central Szakmester PostgreSQL** tables
`szakmester_categories` and `szakmester_subcategories`; do not rename or copy those tables.
`CategorySeeder.php` imports atomically, preserves admin-owned values and supports safe reruns.
Run `php scripts/category-extension/run-central-seed.php --apply szakmester.hu` using the
central backend's existing `DATABASE_URL`. Never run it with a satellite database connection.
No category-page, profile, token, satellite or marketing-page data is written by this seeder.

`CentralCategoryRepository.php` resolves the established `$_SERVER['HTTP_HOST']` market
and reads the same injected central PDO connection. No host selects a different database.
The central API exposes `/api/szakmester/category-repository?domain=fachmeister.eu&locale=de`
(use an allowlisted domain and its locale). Responses preserve canonical core slugs,
include localized text/slugs separately and supply primary category `corePath` values.
Unknown domains/locales fail explicitly; there is no fallback satellite store.

Marketing nodes such as mesterek-szakemberek.hu remain static HTML forwarding traffic
to the primary portal. This source change does not publish, replace landing pages,
reconfigure production connections or cut over existing live JSON admins.

A tulajdonos tételes felsorolása 80 önálló szakmát és 41 alkategóriát ad, összesen **121 elemet**.
Nem kerekítjük százra, nem pótoljuk új ötletekkel. Az eredeti nevek az approved.json-ban és
az approvedSourceName mezőkben megmaradnak, beleértve a „sanyaszoba”, „jastrych wylewka”,
„laweta” és „Pralnia” megfogalmazásokat. Nem találjuk ki, milyen helyiséget jelent a „sanyaszoba”.

- A Loopia élő, admin által szerkesztett katalógusa az éles alap, nem a régebbi helyi seed.
- A meglévő neveket, ID-ket, slugokat, csoportokat, sorrendet, ikont és aktivitást nem írjuk felül.
- A közös jelentésű meglévő szakmához alias kötődik; nincs duplikált új kategória.
- Az öt meglévő szülő URL-jét a valódi aktuális név alapján oldjuk fel; nincs „asztalos” seed-slugra visszaállítás.
- Korábbi SEO-szöveget nem írunk át; a hiányzó mezőket töltjük és a külön nyelvi szótárat bővítjük.
- A 14 nyelvi/piaci változat külön név-, slug-, leírás-, kulcsszó- és metacsomagot kap.
- HU, DE, AT, NL, PL, RO, IT, SI, HR, BA, szerb latin/cirill, ME, MK. A szerb írásmódok nem keverhetők.
- A tárolás megmarad: Loopia JSON; fejlesztői PostgreSQL külön, tranzakciós importerrel.
- A fejlesztői séma csak új mezőket és az új, szülőazonosítós alkategóriatáblát kap.
- A régi seed-szakmester-categories.ts nem futtatható ezen bővítéshez: deaktiválja a korábbi sorokat.
- Nincs új adatbázisra költözés, teljes újraseedelés, routercsere vagy regisztráció-/hirdetésaktiválás.
- Az országos indulás előtti oldalak nem cserélhetők a teljes platformra a kategóriabővítés miatt.

`capture.mjs` privát /tmp-baseline-t készít. `patch-json.php` tiszta függvénnyel új payloadot állít elő,
nem ír élesbe. A kiadás minden módosított éles fájlnál ellenőrzi a baseline hash-t és a visszaolvasást.
Az offline SEO-generálás nem a leállított TipsTricksService és nem aktiválja annak cronját.
