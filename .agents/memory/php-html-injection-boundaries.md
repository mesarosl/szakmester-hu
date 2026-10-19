---
name: PHP és HTML beszúrási határok
description: Kimeneti burkolók miatt a PHP-forrás első body-zárása nem feltétlenül HTML.
---
PHP-forrásba ne szúrj HTML-betöltőt az első szöveges body-zárás vak cseréjével. Kimeneti burkolók ugyanazt a karaktersort idézett PHP-kódban is használhatják.

**Why:** Egy ilyen beszúrás a burkoló feltételének idézőjeleit törheti el, és az egész nyilvános oldal PHP-szintaktikai hibával leállhat.

**How to apply:** A tényleges HTML-kimenetet vagy a saját, azonosítható burkolóblokkját módosítsd. A teljes előállított PHP-fájlt még feltöltés előtt szintaktikailag ellenőrizd; ne a már éles oldalon derüljön ki a hiba.

## Az éles belépő tényleges válasza

A feltöltött HTML-fájl ellenőrzése nem helyettesíti az éles főoldal által
ténylegesen visszaadott PHP-kimenet ellenőrzését.

**Why:** A számlálók javításakor a külön belépők eltérő verziójú
betöltőket szolgáltak ki. Egy másolt vagy frissített sablon önmagában
nem bizonyította, hogy a látogató is az új kódot kapja.

**How to apply:** A szokásos, lekérdezési paraméter nélküli főoldali
válaszban is igazold a friss betöltőt és annak kiszolgált tartalmát.
A gyorsítótárazást a tényleges kimenetnél ellenőrizd. Saját tájékoztató
hirdetésben is lehet elavult kategóriaszám; ezt külön kezeld, a fizetett
hirdetők saját ajánlati számait ne írd át.
