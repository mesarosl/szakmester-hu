---
name: React DOM és utólagos elrendezési réteg
description: A régi éles React-bundle által kezelt elemek áthelyezése teljes lapösszeomlást okozhat.
---

Utólagos publikus JavaScript ne helyezzen át React által kezelt DOM-elemet másik szülőbe. Saját, nem React által létrehozott elemek mozgathatók; interaktív React-elemekhez inkább a komponens forrását vagy szülőn belüli CSS-sorrendet használd.

**Why:** A munkakeresői oldal hirdetési/lábléc-csomópontjainak áthelyezése után egy későbbi, aszinkron React-frissítés idegen szülőben kereste a beszúrási referenciaelemét. Az insertBefore hiba az egész előnézeti oldalt eltüntette, miközben a JS szintaktikailag helyes volt.

**How to apply:** Az éles legacy-bundle-re épülő elrendezési javításoknál őrizd meg az eredeti DOM-tulajdonost és a későbbi frissítések lehetőségét. Link/szöveg alapú tartalom alsó megjelenése csak szinkronizált tükrözéssel és helyreállítással elfogadható; gombokat, űrlapokat, lejátszókat vagy állapotot ne másolj funkcionális pótlékként.
