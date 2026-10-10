# Munkabörze explanatory hero compatibility widget v1

## Betöltési javítás
Az eredeti képek és CSS változatlanok. A stíluslap és az aszinkron segédscript a HTML-fejléc elején indul; a saját slider az első rajzolás előtt, a React DOM-frissítése után kerül be. Az oszlop és a nagy kép egyazon URL-t használ, nem két CSS-háttérréteget. A kiadó országonként ellenőrzi a meglévő képfájlokat, így a tartalék csak ott szerepel, ahol az eredeti hiányzik. Adminhoz és adatokhoz nem nyúl.

Canonical public assets: `public/js/job-board-hero-copy.js` and `public/css/job-board-hero-copy.css`. The stylesheet is byte-for-byte copied from `src/components/home/HeroSlider.css`; cache URL is `?v=1.0.0`.

Native source integration: `JobBoardHeroCopy` is rendered first in `PausedJobSearch` (before its existing guide prelude) and at the top of `Munkaborze`. It uses the five existing `hero-*.jpg` photos, the same expanding-column composition and no submission flow. The guide/search CTAs scroll to the existing content without changing the SPA hash.

Legacy injection hook: load the standalone JS and CSS from the page loader. It mounts as the first child of `main.job-search` on the exact HU route `/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok`; it recognizes localized sibling routes too. It skips a native `data-job-board-hero-copy="v1"` instance and removes only its own compatibility widget on route exit. No publication loader tags are included here.
