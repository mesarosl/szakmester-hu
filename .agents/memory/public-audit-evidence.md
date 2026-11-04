---
name: Nyilvános audit bizonyítékai
description: Rejtett hibaüzenetek, böngészőkontextusok és a jóváhagyott céges hirdetések értékelése.
---

Hibaüzenet puszta jelenléte a DOM-ban nem bizonyít látható hibát. Ellenőrizd a `hidden` értéket, a számított megjelenítést és a tényleges befoglaló méretet, mielőtt működő keresőt módosítasz.

**Why:** Egy böngészős audit hibának minősített egy helyesen elrejtett hibaüzenetet. A tényleges kategóriaválasztás működött, és a hálózati válaszok érvényesek voltak.

**How to apply:** Vitás eredménynél kérj célzott pontosítást ugyanattól a tesztelőtől; ne indíts új teljes auditot. Az általános TrustedHTML-hibát ne tulajdonítsd bizonyíték nélkül a főoldalnak: iframe vagy tesztelői segédkód is kibocsáthatja.

A Loopia tiltóoldalának tartalmát ne értékeld az eredeti weboldal SEO-jaként. A hozzáférés HTTP-kliensenként eltérhet.

**Why:** Egy ellenőrzésnél a Python HTTP-kliens ugyanazokra a nyilvános címekre Loopia 403-as tiltóoldalt kapott, miközben a szokásos curl és a valódi böngésző rendes 200-as tartalmat ért el.

**How to apply:** Először ellenőrizd a státuszt és a válasz tényleges azonosságát. A tiltóoldal hiányzó canonical vagy robots címkéje nem bizonyít SEO-hiányt az eredeti oldalon; kliensfüggő tiltásból ne következtess általános leállásra.

A tulajdonos a szakmester.hu SEO- és robotproblémáit javításra adja át, nem pusztán újabb jelentés készítésére.

**Why:** Kifejezetten pontosította: „seo hibak es a robot hibat nem azert adom meg hogy ne modositsd hanem hoigy javitsd ki”.

**How to apply:** A javításra adott felhatalmazást kövesd a helyi és a Loopia-éles változatban is. Egy korábbi, kizárólag ellenőrzésre szóló kérés nem korlátozza a később kifejezetten kért javítást.

