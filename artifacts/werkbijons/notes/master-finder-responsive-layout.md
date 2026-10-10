# Master-finder slider — responsive presentation

## Kezdeti felvillanás javítása
Korai CSS és aszinkron script, a meglévő országos képlistával a HTML-ben. A slider az eredeti keresőfejléc első kirajzolása előtt felépül, külön JSON-kérés és visszaálló DOM-késleltetés nélkül. Az eredeti kereső, jóváhagyott képek, megjelenés és más sliderek változatlanok. Friss betöltés és belső navigáció is ellenőrzendő.

- Preserves the existing three groups, approved country artwork, wordmark, explanatory text, search, keyboard, pause and arrow behavior.
- Uses the established image-led slider grammar: three photographic selector panels and one unframed active-scene stage. The complete home montage remains `object-fit: contain`; a soft same-image backdrop fills wide side bands without cropping or distorting any work.
- Only the master-finder slider changes. Category-scenes/home sliders, ads, content, footer and React-owned nodes remain untouched.
- Shared source: `scripts/master-finder-slider/master-finder-slider.{js,css}`; mirrors are this artifact’s `public/js/master-finder-slider.js` and `public/css/master-finder-slider.css`. Existing targeted publisher: `scripts/master-finder-slider/publish.cjs --live --layout-only` (owner approval required).
- Local responsive checks on the live Szakmesteren route covered 390, 1440, 1920, 2560 and 3440 CSS pixels; no horizontal overflow, full montage `contain`, and six controls remained available.
- No live transfer was performed.
