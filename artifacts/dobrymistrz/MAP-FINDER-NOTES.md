# Közös térképes mesterkereső — élesítés blokkolva

Az alkategória-szűrő a közös keresőben előkészítve, a meglévő lengyel katalógusból. A TLS-akadály és az indulás előtti állapot megmarad; ebben a javításban nem volt lengyel éles kiadás.

Az új közös térképes javítás előkészítve; ebben a kiadásban a lengyel indulás előtti oldal nem változott és nem lett aktiválva. A tanúsítványakadály rendezése után a magyar referencia szerinti méret és régió → főcsoport → szakma keresési út élőben ellenőrzendő.

A helyi kód és segédfájlok elkészültek: województwo → kategoria → a két feltételnek megfelelő, jóváhagyott fachowcy. A valódi térkép 16 vajdaságot mutat lengyel feliratokkal; geoBoundaries-adat, ODbL 1.0 attribúcióval. A meglévő 139 lengyel kategória nem változik.

Közös forrás: `scripts/map-finder/`. A meglévő indulás előtti tartalom és regisztrációs szünet marad; nincs próbaadat.

Az élesítési biztonsági ellenőrzés megállt: az apex cím a www címre irányít át, ahol a HTTPS-tanúsítványlánc nem ellenőrizhető. A biztonságos kapcsolatot nem kapcsoltuk ki, és az oldalt nem állítjuk élesen működőnek. A tárhely TLS-beállításának javítása után szükséges a célzott kiadás és élő ellenőrzés.