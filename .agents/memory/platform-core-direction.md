---
name: Szakmester központi Python-vezérlő igénye
description: A tulajdonos központi vezérlést és a hivatalos megjelenés védelmét kérte, másoláskor is.
---

A tulajdonos Python-alapú, az oldalhoz kapcsolódó központi vezérlőt kér a www.szakmester.hu számára. A hivatalos változatot figyelje, a működés és a tartalom a megfelelő helyen maradjon, és ne lehessen megváltoztatni az oldal kinézetét. Az oldal másolásakor ez irányítsa a részeket, a megjelenítést, a funkciók fordításait, az adminpaneleket és a kapcsolódási pontokat.

**Why:** A tulajdonos ezt az oldal „szívének” kérte; nem önálló, az oldaltól független ellenőrző jelentést szeretne.

**How to apply:** A megvalósítást a meglévő oldalhoz kapcsolódó, másolható központi vezérlésként kezeld, újratervezés nélkül. A kérés nem engedély más országok élő oldalainak módosítására.

A tulajdonos kifejezetten a **tulajdonosi jóváhagyáshoz kötött** változásvédelmet választotta, nem a puszta figyelmeztetést.

**Why:** A két felajánlott mód közül ezt választotta.

**How to apply:** Ne kezeld a figyelmeztető fájlfigyelőt önmagában teljes jóváhagyási védelemnek, és ne állítsd aktívnak az első referencia elfogadása előtt.

A PHP–Python szerződés ellenőrzése a tényleges HTTP-n kiküldött JSON-ra is terjedjen ki, ne csak a belső PHP-adatszerkezetre és a generált böngészőbekötésre.

**Why:** A PHP egy üres JSON-objektumot asszociatív dekódolás után üres tömbként szerializálhat vissza. Ez megtörte a Python szigorú objektumkezelését akkor is, amikor a külön kanonikus kiadási ellenőrzések sikeresek voltak.

**How to apply:** Az üres objektum/lista különbségét a nyilvános vezérlőválasz szerializálásában is őrizd meg; ne a Python-validáció hallgatólagos lazításával fedd el az eltérést.
