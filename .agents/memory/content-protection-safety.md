---
name: Sebességalapú tartalomvédelem biztonsági határai
description: A kamu válasz nem bizonyít bottevékenységet; korlátozó válasz, nem indexelhető tartalom vagy jogosultságpótlás.
---

A sebességalapú kamu HTML-válasz maradjon 429-es, időben korlátozott, nem gyorsítótárazható és nem indexelhető. Ne változtasd 200-as, valódi tartalomnak látszó, keresőből elérhető oldalra.

**Why:** Az irreálisan gyors lekérés nem bizonyít tartalomlopást: közös céges IP-ről valódi látogatók is jöhetnek, a keresőrobot pedig indexelheti a hamis adatot. A frontend billentyű- és kijelöléstiltás könnyen megkerülhető.

**How to apply:** Nyilvános HTML-kiszolgálásnál alkalmazd, az admin, belépés, szerkesztés és API működését megőrizve. Aktiválás előtt igazold a valódi kliens-IP forrását a proxy mögött; ne bízz ellenőrizetlen X-Forwarded-For vagy User-Agent fejlécben. A privát vagy jogosultsághoz kötött adat továbbra is külön szerveroldali ellenőrzést igényel.
