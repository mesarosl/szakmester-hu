# Közös térképes mesterkereső — élesítés blokkolva

A helyi kód és segédfájlok elkészültek: województwo → kategoria → a két feltételnek megfelelő, jóváhagyott fachowcy. A valódi térkép 16 vajdaságot mutat lengyel feliratokkal; geoBoundaries-adat, ODbL 1.0 attribúcióval. A meglévő 139 lengyel kategória nem változik.

Közös forrás: `scripts/map-finder/`. A meglévő indulás előtti tartalom és regisztrációs szünet marad; nincs próbaadat.

Az élesítési biztonsági ellenőrzés megállt: az apex cím a www címre irányít át, ahol a HTTPS-tanúsítványlánc nem ellenőrizhető. A biztonságos kapcsolatot nem kapcsoltuk ki, és az oldalt nem állítjuk élesen működőnek. A tárhely TLS-beállításának javítása után szükséges a célzott kiadás és élő ellenőrzés.