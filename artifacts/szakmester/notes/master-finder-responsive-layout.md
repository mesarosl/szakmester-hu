# Master-finder slider — responsive presentation

## Kezdeti felvillanás javítása
Az eredeti „A megfelelő szakember keresése itt kezdődik” fejléc nem jelenhet meg a slider előtt. A meglévő, országos képlistát a HTML-belépő tartalmazza; a slider nem vár külön JSON-kérésre vagy újrainduló 90 ms-os DOM-késleltetésre. A stíluslap és az aszinkron script korán indul. Csak saját DOM-elemet illeszt be, az eredeti keresőt és annak szülőjét nem változtatja meg. Képek, CSS-megjelenés és Munkabörze változatlanok; olasz élesítés nincs. Ellenőrzés: friss betöltés és főoldalról belső navigáció, az eredeti cím első képkockájában is legyen kész slider.

- Preserves the existing three groups, approved country artwork, wordmark, explanatory text, search, keyboard, pause and arrow behavior.
- Restores the established image-led slider grammar: three photographic selector panels and one unframed active-scene stage. The complete home montage remains `object-fit: contain`; a soft same-image backdrop fills wide side bands without cropping or distorting any work.
- Only the master-finder slider is changed. Category-scenes/home sliders, ads, content, footer and React-owned nodes remain untouched.
- Source: `scripts/master-finder-slider/master-finder-slider.{js,css}`; the production-safe allowlisted publisher is `scripts/master-finder-slider/publish.cjs --live --layout-only` (do not run without owner approval).
- Live baseline DOM was measured on the actual finder hash route at 390, 1440, 1920, 2560 and 3440 CSS pixels: slider aligned to layout viewport; no document-width overflow; feature art used `contain` but sat in fixed navy art fields. Existing six controls and image manifests were present.
- Patched local JS/CSS were then intercepted on the live route at those widths: three selector buttons stayed equal-width, `object-fit: contain` kept the active artwork complete, backdrop resolved from the active image, and `documentElement.scrollWidth` matched `clientWidth`. Pause, group selection, previous/next, logo and search presence passed browser checks.
- Preview mirrors live in the public slider files. No live transfer was performed.
