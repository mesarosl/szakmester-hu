---
name: Loopia alkönyvtári hozzáférés-védelem
description: A modern szülői védelemhez hozzáadott örökölt Deny szabály szerverhibát okozhat.
---

Új privát Loopia-alkönyvtár tiltását a szerver engedélyezési moduljához igazítsd; ne másold át ellenőrzés nélkül a régi, önálló `Deny from all` mintát.

**Why:** Ugyanazon éles tárhelyen a védett szülő 403-at adott, míg az új, puszta `Deny from all` szabályú alkönyvtár 500-at. A modulhoz választott modern/örökölt tiltás szabályos 403-at eredményezett.

**How to apply:** Csak a saját modul könyvtárát módosítsd, és külön ellenőrizd a tényleges éles HTTP-tiltást. Az 500 önmagában nem bizonyít adatszivárgást; a válasz típusát és tartalmát is vizsgáld, privát tartalom vagy azonosítók naplózása nélkül.
