---
name: PHP és HTML beszúrási határok
description: Kimeneti burkolók miatt a PHP-forrás első body-zárása nem feltétlenül HTML.
---
PHP-forrásba ne szúrj HTML-betöltőt az első szöveges body-zárás vak cseréjével. Kimeneti burkolók ugyanazt a karaktersort idézett PHP-kódban is használhatják.

**Why:** Egy ilyen beszúrás a burkoló feltételének idézőjeleit törheti el, és az egész nyilvános oldal PHP-szintaktikai hibával leállhat.

**How to apply:** A tényleges HTML-kimenetet vagy a saját, azonosítható burkolóblokkját módosítsd. A teljes előállított PHP-fájlt még feltöltés előtt szintaktikailag ellenőrizd; ne a már éles oldalon derüljön ki a hiba.
