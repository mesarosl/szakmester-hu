---
name: Sebességalapú tartalomvédelem biztonsági határai
description: A kamu válasz nem bizonyít bottevékenységet; korlátozó válasz, nem indexelhető tartalom vagy jogosultságpótlás.
---

A sebességalapú kamu HTML-válasz maradjon 429-es, időben korlátozott, nem gyorsítótárazható és nem indexelhető. Ne változtasd 200-as, valódi tartalomnak látszó, keresőből elérhető oldalra.

**Why:** Az irreálisan gyors lekérés nem bizonyít tartalomlopást: közös céges IP-ről valódi látogatók is jöhetnek, a keresőrobot pedig indexelheti a hamis adatot. A frontend billentyű- és kijelöléstiltás könnyen megkerülhető.

**How to apply:** Nyilvános HTML-kiszolgálásnál alkalmazd, az admin, belépés, szerkesztés és API működését megőrizve. Aktiválás előtt igazold a valódi kliens-IP forrását a proxy mögött; ne bízz ellenőrizetlen X-Forwarded-For vagy User-Agent fejlécben. A privát vagy jogosultsághoz kötött adat továbbra is külön szerveroldali ellenőrzést igényel.

Igazolt fiókból történő beküldésnél a szűk gyakorisági korlát a szerver által azonosított fiókhoz tartozzon, ne kizárólag a közös hálózati IP-hez.

**Why:** A régi közös hálózati keret érvényes, hitelesített jelentkezéseket is leállított; egy céges hálózat vagy közös tesztkörnyezet nem egyetlen felhasználó.

**How to apply:** Az azonosítót a munkamenetből vedd, ne a kérés törzséből. A korlát maradjon valódi szerveroldali védelem; a tároló hibáját ne tüntesd fel bizonyított limitátlépésként.

Ugyanazon Loopia-tárhelyen sem feltétlenül azonos a domainek HTML-kiszolgálása. A sikeres PHP-próba és a visszaolvasott `.htaccess` önmagában nem bizonyítja, hogy a statikus főoldal átmegy a védelmen.

**Why:** A 2026-10-05-i aktiváláskor a román és a lengyel statikus főoldalon sem a könyvtárfeltételes, sem az explicit gyökér-rewrite után nem jelent meg a PHP által hozzáadott védelem, miközben a PHP és a valódi kliens-IP ellenőrzése sikerült. A pontos szolgáltatói ok nem igazolt.

**How to apply:** Domainenként a tényleges `/` és `/index.html` HTTP-válasz, majd valódi párhuzamos oldallekérés igazolja a szerveroldali bekötést. Igazolatlan bekötésnél maradjon kikapcsolva a PHP-rész; a böngészős védelem a meglévő HTML-ben külön aktiválható. Az indulás előtti tartalmat ne cseréld teljes platformra.

Az elérhetőségek kötelező kivételek a másolásvédelem alól minden országos
felületen: telefonszám, e-mail, cégnév és a Viber/WhatsApp kapcsolati elemek
maradjanak kijelölhetők és másolhatók. A hirdetés részleteiben kattintható
hívási és üzenetküldési lehetőség kell; a fő szövegtartalom védelme megmarad.

**Why:** A tulajdonos kifejezetten kérte, hogy a védelem ne akadályozza a
mesterek és a megrendelők közötti kapcsolatfelvételt.

**How to apply:** Már látható kapcsolati adatoknál engedélyezd a normál
kijelölést és másolást, ideértve a kijelölésből, body célpontú eseménnyel
történő másolást is. Ez nem engedély a rejtett, jóváhagyásra vagy feloldásra
váró elérhetőségek megjelenítésére, és nem indítási engedély további domainekhez.

A tulajdonos az oldalak befejezése után több országban videókat, tartalmakat és hirdetéseket tervez, és ettől jelentős forgalomnövekedést vár.

**Why:** A tulajdonos ezt az IP-szűrés és az automatikus riasztás tervezésekor külön jelezte; a kampányforgalom nem önmagában támadásjel.

**How to apply:** A normál böngészést különítsd el a sikertelen belépésektől és a visszaélésre utaló műveletektől. Ne állíts be a mostani alacsony forgalomra méretezett általános látogatási vagy országos IP-tiltást.
