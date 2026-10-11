# Fachmeister.eu source-parity record

- Existing country home remains structured around the original-source hero, localized Austria/Germany adapters, native region/category data, promotions, listings, workflow, pricing and role sections.
- Confirmed the native public entry (`index.html`) loads the shared original map-finder bundle with `data-site="fachmeister"`. The shared bundle is SHA-256 `cf2df3b55d807d0123918d2cb2b42fbfb29ebeb6fcb51c106a493299601d8610`; it reads the existing `public/data/map-finder-config.json` with separate AT/DE market configurations rather than borrowing Polish or Romanian regions.
- Header/nav and footer already use the source hierarchy and German locale. No account records, Hungarian operator claims or contacts were copied.
- Remaining: live/API sections and map results are still dependent on each country's configured public API/status; this task did not change API contracts or publish.
