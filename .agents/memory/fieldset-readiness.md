---
name: Űrlapok mezőcsoport-zára
description: Előindítási felületen miért nem elég a gomb és az egyes mezők disabled állapotát nézni.
---

A működő űrlaphoz az ős-fieldset állapotát és a tényleges böngészős érvényesítést is ellenőrizni kell.

**Why:** Egy mező saját disabled értéke lehet false, és az üres űrlap checkValidity eredménye true, ha a mezőt egy disabled fieldset zárja. A későbbi React-frissítés az egyszer már feloldott zárat visszaállíthatja. Ilyenkor az aktívnak látszó gomb nem igazolja a működő adatküldést.

**How to apply:** Nézd a willValidate értéket, az ősöket, a későbbi frissítés utáni állapotot és az érvényesített, szimulált hibás küldést. Csak a bizonyítottan előkészített végponthoz tartozó, engedélyezett űrlapot oldd fel. A hirdetési érdeklődés kapcsolatküldés, nem hirdetés-publikálás; a regisztráció és a Munkabörze külön előindítási zárait ez nem oldhatja fel.
