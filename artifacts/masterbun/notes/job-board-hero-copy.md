# Job board hero copy v1

Közös képcsere: az öt jóváhagyott munkafeladási jelenet, saját országos nevű optimalizált WebP-fájlokkal és helyi nyelvű alternatív leírással. A megjelenő szöveg, a kereső, az útmutató és a szüneteltetés nem változott.

Közös nyelvjavítás: pontos országdomain és szabályos nyelvkód, nem részszöveg-keresés a fejlesztői címben. Az országos Munkabörze saját nyelve megmarad; a képek és a tájékoztató változatlanok.

## Betöltési javítás
Az eredeti képek és CSS változatlanok. Korai stíluslap, aszinkron segédscript és rajzolás előtti beillesztés; a nagy kép és az oszlop ugyanazt a meglévő képfájlt használja. Nincs dupla háttérképletöltés. Az országos képfájllistát a kiadó ellenőrzi; admin és adatok érintetlenek.

Mirrored public assets: `public/js/job-board-hero-copy.js` and `public/css/job-board-hero-copy.css`; stylesheet cache key `?v=1.0.0`. CSS is copied exactly from the existing Szakmester HeroSlider. The JS recognizes the HU and supported localized exact jobs routes and mounts only before the route's main content; copy is locale-detected. Existing guide/search are preserved. Publication loader tags are owned by the main agent.
