---
name: Sebességalapú tartalomvédelem biztonsági határai
description: A kamu válasz nem bizonyít bottevékenységet; korlátozó válasz, nem indexelhető tartalom vagy jogosultságpótlás.
---

A sebességalapú kamu HTML-válasz maradjon 429-es, időben korlátozott, nem gyorsítótárazható és nem indexelhető. Ne változtasd 200-as, valódi tartalomnak látszó, keresőből elérhető oldalra.

**Why:** Az irreálisan gyors lekérés nem bizonyít tartalomlopást: közös céges IP-ről valódi látogatók is jöhetnek, a keresőrobot pedig indexelheti a hamis adatot. A frontend billentyű- és kijelöléstiltás könnyen megkerülhető.

**How to apply:** Nyilvános HTML-kiszolgálásnál alkalmazd, az admin, belépés, szerkesztés és API működését megőrizve. Aktiválás előtt igazold a valódi kliens-IP forrását a proxy mögött; ne bízz ellenőrizetlen X-Forwarded-For vagy User-Agent fejlécben. A privát vagy jogosultsághoz kötött adat továbbra is külön szerveroldali ellenőrzést igényel.

Ugyanazon Loopia-tárhelyen sem feltétlenül azonos a domainek HTML-kiszolgálása. A sikeres PHP-próba és a visszaolvasott `.htaccess` önmagában nem bizonyítja, hogy a statikus főoldal átmegy a védelmen.

**Why:** A 2026-10-05-i aktiváláskor a román és a lengyel statikus főoldalon sem a könyvtárfeltételes, sem az explicit gyökér-rewrite után nem jelent meg a PHP által hozzáadott védelem, miközben a PHP és a valódi kliens-IP ellenőrzése sikerült. A pontos szolgáltatói ok nem igazolt.

**How to apply:** Domainenként a tényleges `/` és `/index.html` HTTP-válasz, majd valódi párhuzamos oldallekérés igazolja a szerveroldali bekötést. Igazolatlan bekötésnél maradjon kikapcsolva a PHP-rész; a böngészős védelem a meglévő HTML-ben külön aktiválható. Az indulás előtti tartalmat ne cseréld teljes platformra.
