# Fachmeister.eu source-parity record

- Existing country home remains structured around the original-source hero, localized Austria/Germany adapters, native region/category data, promotions, listings, workflow, pricing and role sections.
- Confirmed the native public entry (`index.html`) loads the shared original map-finder bundle with `data-site="fachmeister"`. The shared bundle is SHA-256 `cf2df3b55d807d0123918d2cb2b42fbfb29ebeb6fcb51c106a493299601d8610`; it reads the existing `public/data/map-finder-config.json` with separate AT/DE market configurations rather than borrowing Polish or Romanian regions.
- Header/nav and footer already use the source hierarchy and German locale. No account records, Hungarian operator claims or contacts were copied.
- Remaining: live/API sections and map results are still dependent on each country's configured public API/status; this task did not change API contracts or publish.

## 2026-10-13 — jelenlegi magyar minta, AT és DE

- Mindkét országra a jelenlegi szakmester.hu megjelenése és működési szabályai az irányadó, nem külön grafikai újratervezés.
- A német kérdésgenerátorok az eredeti logikát és azonosítókat őrzik: 20 × 999 kérdés, körönként 35 kérdés, kérdésenként 18 másodperc.
- Az eredeti 10 önéletrajz és 5 levélminta dokumentumtörzse és előnézete német; a szerkeszthető PDF és a felkínált Word/RTF formátum külön ellenőrzendő.
- Az ajándék Profi országonként 600 aktiválás, hat hónap; a keret csak aktiváláskor fogy, a jóváhagyási és privát állapot megmarad.
- A központi magyar SQL-katalógus az egyetlen forrás. Az AT/DE adapter nem hoz létre helyettesítő adatbázist. A központi kategóriaszolgáltatás 503-as válasza esetén a teljes piactéri útvonal nem tekinthető igazoltnak.
- A nyilvános éles kiadás védett konfigurációk és fiókadatok másolása nélkül, összehasonlított fájlokkal történik. A regisztráció, levelezés és adminjóváhagyás teljes hitelesített útvonalát külön kell igazolni; a vendégoldali JSON-válasz nem helyettesíti ezt.
