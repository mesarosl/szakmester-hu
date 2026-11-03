---
name: Loopia ügyfélbelépés bizonyítékai
description: Az ügyfélfelület azonosítása és a sikertelen automatikus belépések értelmezése.
---

Az ügyfélbelépés országos címét külön igazold; a működő svéd SMTP-host önmagában nem bizonyítja, hogy az ügyfélfiók a svéd webes belépőhöz tartozik. Másik országos hostra ne küldj találomra hozzáférési adatot.

A tulajdonos a https://www.loopia.rs/ oldalt adta meg saját ügyfélbelépőként; a szerb ügyfélfelületen azonos hozzáférési adatokkal sikeres belépés igazolta az országos különbséget.

**Why:** A svéd levelezés működött, de a tulajdonos ügyfélfiókját a szerb portál fogadta el; a svéd webes felület ugyanazokkal az adatokkal elutasította. Ez nem bizonyított hibás jelszót.

**How to apply:** Ismételt titokbekérés helyett előbb a nyilvános belépőcímet kérdezd meg. További sikertelen belépésekkel ne találgasd a fiók helyét.

Rejtett jelszómező, belépési URL-re visszatérés vagy láblécben említett kétlépcsős azonosítás önmagában nem hitelesítési eredmény.

**Why:** A Loopia helyreállító oldalán is van rejtett fejlécbelépő; sütipanel akadályozhatja a kattintást. Ezek korábban félrevezető automatizálási eredményt adtak.

**How to apply:** A tényleges, látható ügyfélűrlapot és az elküldés eredményét ellenőrizd. Sikert csak pozitív ügyfélkontextussal, elutasítást tényleges hibaüzenettel állíts.
