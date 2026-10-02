## Éles ellenőrzés – 2026-10-02

A holland élő JS/CSS és belépő HTML már byte-azonos a jelenlegi builddel, ezért csak változtatás nélküli ellenőrzés történt. A valódi footer 22 hivatkozását tartalmazza; nem volt üres vagy csak „#” célpont. A meglévő navigáció, jogi/tájékoztató, kapcsolati és impresszumrészek megmaradtak. Nem töltöttünk fel új jogi szöveget vagy kitalált üzemeltetői adatot; a korábban feltárt jóváhagyási hiány továbbra is külön rendezendő.

# WerkBijOns footer and legal-content boundary

## Proven before/after behavior

- The live footer audit (`/tmp/footer-live-navigation-before.json`, lines 1009–1033) confirms that `Gebruiksvoorwaarden` navigated to a real page headed “Gebruiksvoorwaarden nog niet gepubliceerd.” It did not establish that an official terms document had previously existed.
- The earlier committed homepage source (`2a9dffa`, `artifacts/werkbijons/src/App.tsx`) had an informative homepage pricing section (“Informatie over tarieven”) with no amounts, but no separate legal-document routes. The current footer links the existing about, pricing, terms, privacy, cookie, imprint and contact routes to their dedicated route copy.
- Those Dutch terms/privacy/cookie/imprint routes intentionally explain that official documents or verified operator details are unpublished. Their explanatory paragraphs and inter-page links remain visible alongside their explicit status; no pause banner replaces the page body.

## Content and verification limits

No prior full Dutch legal framework, community-rules page, verified contact channel or operator details were found in the available source history. These were not invented or backfilled from Hungarian copy. Before any legal document is represented as official, the operator must supply and approve the applicable Dutch terms, privacy-processing details, cookie/storage facts and imprint/provider identity. Public submissions remain paused.