---
name: Nyilvános audit bizonyítékai
description: Rejtett hibaüzenetek, böngészőkontextusok és a jóváhagyott céges hirdetések értékelése.
---

Hibaüzenet puszta jelenléte a DOM-ban nem bizonyít látható hibát. Ellenőrizd a `hidden` értéket, a számított megjelenítést és a tényleges befoglaló méretet, mielőtt működő keresőt módosítasz.

**Why:** Egy böngészős audit hibának minősített egy helyesen elrejtett hibaüzenetet. A tényleges kategóriaválasztás működött, és a hálózati válaszok érvényesek voltak.

**How to apply:** Vitás eredménynél kérj célzott pontosítást ugyanattól a tesztelőtől; ne indíts új teljes auditot. Az általános TrustedHTML-hibát ne tulajdonítsd bizonyíték nélkül a főoldalnak: iframe vagy tesztelői segédkód is kibocsáthatja.

